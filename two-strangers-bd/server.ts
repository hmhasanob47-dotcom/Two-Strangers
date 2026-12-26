import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import type { RegionPreference } from './src/types/app';
import {
  findMatchCandidate,
  normalizePeerLabel,
  type QueuedPeer,
} from './src/utils/matchmaker';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

interface ClientSession {
  ws: WebSocket;
  clientId: string;
  name: string;
  country: string;
  regionPreference: RegionPreference;
  roomId: string | null;
  lastPartnerId: string | null;
  isAlive: boolean;
}

interface LiveRoom {
  roomId: string;
  userA: string;
  userB: string;
  status: 'active' | 'closed' | 'reported';
  createdAt: number;
  seenMessageIds: Set<string>;
}

const clients = new Map<string, ClientSession>();
const waitingQueue = new Map<string, QueuedPeer>();
const rooms = new Map<string, LiveRoom>();

function sendJson(ws: WebSocket, payload: Record<string, unknown>): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastPresence(): void {
  const payload = {
    type: 'presence:update',
    onlineCount: clients.size,
    waitingCount: waitingQueue.size,
    activeChatCount: rooms.size * 2,
  };
  for (const session of clients.values()) {
    sendJson(session.ws, payload);
  }
}

function closeActiveRoom(
  roomId: string,
  initiatorId: string,
  reason: 'next' | 'left' | 'disconnected' | 'reported',
): { partnerId: string | null } {
  const room = rooms.get(roomId);
  if (!room) return { partnerId: null };
  rooms.delete(roomId);

  const partnerId = room.userA === initiatorId ? room.userB : room.userA;
  const initiator = clients.get(initiatorId);
  const partner = clients.get(partnerId);

  if (initiator) {
    initiator.roomId = null;
    initiator.lastPartnerId = partnerId;
  }
  if (partner) {
    partner.roomId = null;
    partner.lastPartnerId = initiatorId;
    sendJson(partner.ws, {
      type: 'partner:left',
      roomId,
      reason,
    });
  }

  return { partnerId };
}

function tryPairClient(client: ClientSession): boolean {
  const seeker: QueuedPeer = {
    clientId: client.clientId,
    name: client.name,
    country: client.country,
    regionPreference: client.regionPreference,
    lastPartnerId: client.lastPartnerId,
    joinedAt: Date.now(),
  };

  const candidates = Array.from(waitingQueue.values());
  const matchPeer = findMatchCandidate(seeker, candidates);

  if (!matchPeer) {
    waitingQueue.set(client.clientId, seeker);
    sendJson(client.ws, {
      type: 'queue:waiting',
      regionPreference: client.regionPreference,
      waitingCount: waitingQueue.size,
    });
    broadcastPresence();
    return false;
  }

  const partner = clients.get(matchPeer.clientId);
  if (!partner || partner.ws.readyState !== WebSocket.OPEN || partner.roomId) {
    waitingQueue.delete(matchPeer.clientId);
    return tryPairClient(client);
  }

  waitingQueue.delete(client.clientId);
  waitingQueue.delete(partner.clientId);

  const roomId = `live_${crypto.randomBytes(8).toString('hex')}`;
  rooms.set(roomId, {
    roomId,
    userA: partner.clientId,
    userB: client.clientId,
    status: 'active',
    createdAt: Date.now(),
    seenMessageIds: new Set(),
  });

  client.roomId = roomId;
  partner.roomId = roomId;

  sendJson(client.ws, {
    type: 'match:found',
    roomId,
    partnerId: partner.clientId,
    partnerName: partner.name,
    partnerCountry: partner.country,
  });

  sendJson(partner.ws, {
    type: 'match:found',
    roomId,
    partnerId: client.clientId,
    partnerName: client.name,
    partnerCountry: client.country,
  });

  broadcastPresence();
  return true;
}

function sanitizeRegion(raw: unknown): RegionPreference {
  if (raw === 'bd' || raw === 'global' || raw === 'any') return raw;
  return 'any';
}

function handleClientMessage(session: ClientSession, rawText: string): void {
  let msg: Record<string, unknown>;
  try {
    msg = JSON.parse(rawText) as Record<string, unknown>;
  } catch {
    return;
  }

  const type = typeof msg.type === 'string' ? msg.type : '';

  if (type === 'queue:join') {
    if (session.roomId) {
      closeActiveRoom(session.roomId, session.clientId, 'left');
    }
    session.name = normalizePeerLabel(msg.name, 'Stranger');
    session.country = normalizePeerLabel(msg.country, 'Bangladesh');
    session.regionPreference = sanitizeRegion(msg.regionPreference);
    if (msg.resetLastPartner === true) {
      session.lastPartnerId = null;
    }
    tryPairClient(session);
    return;
  }

  if (type === 'queue:leave') {
    waitingQueue.delete(session.clientId);
    sendJson(session.ws, { type: 'queue:left' });
    broadcastPresence();
    return;
  }

  if (type === 'chat:send') {
    const roomId = typeof msg.roomId === 'string' ? msg.roomId : session.roomId;
    if (!roomId || session.roomId !== roomId) return;
    const room = rooms.get(roomId);
    if (!room || room.status !== 'active') return;
    if (room.userA !== session.clientId && room.userB !== session.clientId) return;

    const rawBody = typeof msg.text === 'string' ? msg.text.trim() : '';
    if (rawBody.length < 1 || rawBody.length > 1000) return;

    const messageId =
      typeof msg.clientMessageId === 'string' && msg.clientMessageId.length <= 64
        ? msg.clientMessageId
        : `m_${crypto.randomBytes(6).toString('hex')}`;

    // Idempotency guard against duplicate sends on reconnect
    if (room.seenMessageIds.has(messageId)) return;
    room.seenMessageIds.add(messageId);
    if (room.seenMessageIds.size > 500) {
      const oldest = room.seenMessageIds.values().next().value;
      if (oldest) room.seenMessageIds.delete(oldest);
    }

    const eventPayload = {
      type: 'message:new',
      roomId,
      message: {
        id: messageId,
        roomId,
        senderId: session.clientId,
        senderCountry: session.country,
        text: rawBody,
        createdAtMs: Date.now(),
      },
    };

    const partnerId = room.userA === session.clientId ? room.userB : room.userA;
    const partner = clients.get(partnerId);
    sendJson(session.ws, { ...eventPayload, delivered: Boolean(partner) });
    if (partner) {
      sendJson(partner.ws, eventPayload);
    }
    return;
  }

  if (type === 'chat:seen') {
    const roomId = session.roomId;
    if (!roomId) return;
    const room = rooms.get(roomId);
    if (!room || room.status !== 'active') return;
    const partnerId = room.userA === session.clientId ? room.userB : room.userA;
    const partner = clients.get(partnerId);
    if (partner) {
      sendJson(partner.ws, {
        type: 'message:seen',
        roomId,
        messageId: typeof msg.messageId === 'string' ? msg.messageId : '',
      });
    }
    return;
  }

  if (type === 'typing:start' || type === 'typing:stop') {
    const roomId = session.roomId;
    if (!roomId) return;
    const room = rooms.get(roomId);
    if (!room || room.status !== 'active') return;
    const partnerId = room.userA === session.clientId ? room.userB : room.userA;
    const partner = clients.get(partnerId);
    if (partner) {
      sendJson(partner.ws, {
        type: 'partner:typing',
        roomId,
        isTyping: type === 'typing:start',
      });
    }
    return;
  }

  if (type === 'chat:next') {
    if (session.roomId) {
      closeActiveRoom(session.roomId, session.clientId, 'next');
    } else {
      waitingQueue.delete(session.clientId);
    }
    session.name = normalizePeerLabel(msg.name, session.name);
    session.country = normalizePeerLabel(msg.country, session.country);
    session.regionPreference = sanitizeRegion(msg.regionPreference);
    tryPairClient(session);
    return;
  }

  if (type === 'chat:leave') {
    waitingQueue.delete(session.clientId);
    if (session.roomId) {
      closeActiveRoom(session.roomId, session.clientId, 'left');
    }
    sendJson(session.ws, { type: 'chat:left' });
    broadcastPresence();
    return;
  }

  if (type === 'chat:report') {
    if (session.roomId) {
      const reason = typeof msg.reason === 'string' ? msg.reason.slice(0, 40) : 'other';
      console.info(`[safety-report] room=${session.roomId} reporter=${session.clientId} reason=${reason}`);
      closeActiveRoom(session.roomId, session.clientId, 'reported');
      broadcastPresence();
    }
    return;
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      onlineCount: clients.size,
      waitingCount: waitingQueue.size,
      activeRooms: rooms.size,
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    const clientId = `u_${crypto.randomBytes(8).toString('hex')}`;
    const session: ClientSession = {
      ws,
      clientId,
      name: 'Stranger',
      country: 'Bangladesh',
      regionPreference: 'any',
      roomId: null,
      lastPartnerId: null,
      isAlive: true,
    };

    clients.set(clientId, session);
    sendJson(ws, {
      type: 'connected',
      clientId,
      onlineCount: clients.size,
      waitingCount: waitingQueue.size,
    });
    broadcastPresence();

    ws.on('pong', () => {
      session.isAlive = true;
    });

    ws.on('message', (data) => {
      handleClientMessage(session, String(data));
    });

    ws.on('close', () => {
      waitingQueue.delete(session.clientId);
      if (session.roomId) {
        closeActiveRoom(session.roomId, session.clientId, 'disconnected');
      }
      clients.delete(session.clientId);
      broadcastPresence();
    });
  });

  const heartbeat = setInterval(() => {
    for (const [id, session] of clients.entries()) {
      if (!session.isAlive) {
        waitingQueue.delete(id);
        if (session.roomId) {
          closeActiveRoom(session.roomId, id, 'disconnected');
        }
        session.ws.terminate();
        clients.delete(id);
        continue;
      }
      session.isAlive = false;
      session.ws.ping();
    }
    broadcastPresence();
  }, 25000);

  wss.on('close', () => {
    clearInterval(heartbeat);
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Two Strangers BD live server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
