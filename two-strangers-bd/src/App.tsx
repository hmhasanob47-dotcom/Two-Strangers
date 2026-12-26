import { onAuthStateChanged } from 'firebase/auth';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { ChatRoomView } from './components/ChatRoomView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FriendsDrawer } from './components/FriendsDrawer';
import { InfoModal } from './components/InfoModal';
import { LandingView } from './components/LandingView';
import { ReportModal } from './components/ReportModal';
import { TopBar } from './components/TopBar';
import { auth, testConnection } from './firebase/config';
import {
  fetchUserFeedback,
  removeFriendRecord,
  saveFriendRecord,
  signInWithGoogle,
  signOutUser,
  submitFeedbackEntry,
  subscribeFriends,
  updateUserProfileFields,
  upsertUserProfile,
} from './firebase/services';
import type {
  AppView,
  ChatMessageData,
  FeedbackCategory,
  FeedbackEntryData,
  FriendRecordData,
  InfoModalKey,
  Language,
  RegionPreference,
  ReportReason,
  UserProfileData,
} from './types/app';

interface LiveServerEvent {
  type: string;
  clientId?: string;
  onlineCount?: number;
  waitingCount?: number;
  roomId?: string;
  partnerId?: string;
  partnerName?: string;
  partnerCountry?: string;
  isTyping?: boolean;
  reason?: string;
  messageId?: string;
  message?: {
    id: string;
    roomId: string;
    senderId: string;
    senderCountry: string;
    text: string;
    createdAtMs: number;
  };
}

function getWsUrl(): string {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws`;
}

function AppShell() {
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem('ts_lang') === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ts_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [regionPreference, setRegionPreference] = useState<RegionPreference>('any');
  const [onlineCount, setOnlineCount] = useState(1);
  const [waitingCount, setWaitingCount] = useState(0);
  const [wsReady, setWsReady] = useState(false);
  const [socketClientId, setSocketClientId] = useState<string>('me');
  const [view, setView] = useState<AppView>('landing');

  const [friends, setFriends] = useState<FriendRecordData[]>([]);
  const [pastFeedback, setPastFeedback] = useState<FeedbackEntryData[]>([]);

  // Active live chat room state
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [partnerId, setPartnerId] = useState<string>('');
  const [partnerName, setPartnerName] = useState<string>('Stranger');
  const [partnerCountry, setPartnerCountry] = useState<string>('Bangladesh');
  const [roomStatus, setRoomStatus] = useState<'active' | 'closed' | 'reported'>('active');
  const [endedReason, setEndedReason] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageData[]>([]);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Overlays
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [friendsOpen, setFriendsOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<InfoModalKey | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const reconnectAttemptRef = useRef(0);
  const viewRef = useRef<AppView>('landing');
  const pendingJoinRef = useRef(false);
  const userProfileRef = useRef<UserProfileData | null>(null);
  const regionRef = useRef<RegionPreference>('any');
  const clientIdRef = useRef<string>('me');

  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  useEffect(() => {
    userProfileRef.current = userProfile;
  }, [userProfile]);

  useEffect(() => {
    regionRef.current = regionPreference;
  }, [regionPreference]);

  // Sync theme class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('ts_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem('ts_lang', language);
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  const sendWs = useCallback((payload: Record<string, unknown>) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
      return true;
    }
    return false;
  }, []);

  // Connect real-time WebSocket client with auto-reconnect
  useEffect(() => {
    let disposed = false;

    function connect() {
      if (disposed) return;
      const ws = new WebSocket(getWsUrl());
      wsRef.current = ws;

      ws.addEventListener('open', () => {
        if (disposed) return;
        reconnectAttemptRef.current = 0;
        setWsReady(true);

        // If user clicked Start before socket opened, join queue now
        if (pendingJoinRef.current || viewRef.current === 'matching') {
          pendingJoinRef.current = false;
          const profile = userProfileRef.current;
          ws.send(
            JSON.stringify({
              type: 'queue:join',
              name: profile?.displayName || 'Stranger',
              country: profile?.country || 'Bangladesh',
              regionPreference: regionRef.current,
            }),
          );
        }
      });

      ws.addEventListener('message', (event) => {
        let data: LiveServerEvent;
        try {
          data = JSON.parse(String(event.data)) as LiveServerEvent;
        } catch {
          return;
        }

        if (typeof data.onlineCount === 'number') setOnlineCount(data.onlineCount);
        if (typeof data.waitingCount === 'number') setWaitingCount(data.waitingCount);

        switch (data.type) {
          case 'connected': {
            if (data.clientId) {
              clientIdRef.current = data.clientId;
              setSocketClientId(data.clientId);
            }
            break;
          }
          case 'queue:waiting': {
            setView('matching');
            setRoomStatus('active');
            setPartnerTyping(false);
            setEndedReason(null);
            break;
          }
          case 'match:found': {
            if (!data.roomId) return;
            setActiveRoomId(data.roomId);
            setPartnerId(data.partnerId || 'stranger');
            setPartnerName(data.partnerName || 'Stranger');
            setPartnerCountry(data.partnerCountry || 'Bangladesh');
            setMessages([]);
            setPartnerTyping(false);
            setRoomStatus('active');
            setEndedReason(null);
            setStatusMessage(`Connected live with ${data.partnerName || 'a stranger'} (${data.partnerCountry || 'Worldwide'}).`);
            setView('chat');
            break;
          }
          case 'message:new': {
            const incoming = data.message;
            if (!incoming) return;
            setMessages((prev) => {
              // Idempotency guard against duplicate broadcasts
              if (prev.some((m) => m.id === incoming.id)) return prev;
              return [
                ...prev,
                {
                  ...incoming,
                  delivery: incoming.senderId === clientIdRef.current ? 'sent' : undefined,
                },
              ];
            });
            if (incoming.senderId !== clientIdRef.current) {
              setPartnerTyping(false);
              ws.send(
                JSON.stringify({
                  type: 'chat:seen',
                  messageId: incoming.id,
                }),
              );
            }
            break;
          }
          case 'message:seen': {
            setMessages((prev) =>
              prev.map((m) =>
                m.senderId === clientIdRef.current ? { ...m, delivery: 'seen' } : m,
              ),
            );
            break;
          }
          case 'partner:typing': {
            setPartnerTyping(Boolean(data.isTyping));
            break;
          }
          case 'partner:left': {
            setPartnerTyping(false);
            setRoomStatus(data.reason === 'reported' ? 'reported' : 'closed');
            if (data.reason === 'next') {
              setEndedReason('Stranger pressed Next to talk to someone else.');
            } else if (data.reason === 'reported') {
              setEndedReason('This conversation was closed after a safety report.');
            } else {
              setEndedReason('Stranger left the conversation.');
            }
            break;
          }
          default:
            break;
        }
      });

      ws.addEventListener('close', () => {
        if (disposed) return;
        setWsReady(false);
        const delay = Math.min(4000, 600 * Math.pow(1.5, reconnectAttemptRef.current));
        reconnectAttemptRef.current += 1;
        reconnectTimerRef.current = window.setTimeout(connect, delay);
      });
    }

    connect();

    return () => {
      disposed = true;
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      wsRef.current?.close();
    };
  }, []);

  // Boot Firebase connection check + Google Auth listener
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const profile = await upsertUserProfile(firebaseUser, 'Bangladesh', language);
          setUserProfile(profile);
          setAuthError(null);
        } catch (err) {
          setAuthError(err instanceof Error ? err.message : 'Unable to load user profile.');
        }
      } else {
        setUserProfile(null);
        setFriends([]);
        setPastFeedback([]);
      }
      setAuthReady(true);
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Subscribe to saved friends when signed in (Firestore)
  const uid = userProfile?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;
    const unsub = subscribeFriends(
      uid,
      (list) => setFriends(list),
      (err) => console.error('Friends listener error:', err.message),
    );
    return unsub;
  }, [authReady, uid]);

  // Load feedback history when opening Feedback modal
  useEffect(() => {
    if (infoModal === 'feedback' && uid) {
      void fetchUserFeedback(uid)
        .then(setPastFeedback)
        .catch(() => {});
    }
  }, [infoModal, uid]);

  const handleStartChat = useCallback(() => {
    setStatusMessage(null);
    setEndedReason(null);
    setMessages([]);
    setPartnerTyping(false);
    setRoomStatus('active');
    setView('matching');

    const sent = sendWs({
      type: 'queue:join',
      name: userProfile?.displayName || 'Stranger',
      country: userProfile?.country || 'Bangladesh',
      regionPreference,
      resetLastPartner: true,
    });
    if (!sent) {
      pendingJoinRef.current = true;
    }
  }, [regionPreference, sendWs, userProfile]);

  const handleCancelMatching = useCallback(() => {
    pendingJoinRef.current = false;
    sendWs({ type: 'queue:leave' });
    setView('landing');
  }, [sendWs]);

  const handleSendMessage = useCallback(
    (text: string) => {
      if (!activeRoomId || roomStatus !== 'active') return;
      const clientMessageId = `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      sendWs({
        type: 'chat:send',
        roomId: activeRoomId,
        clientMessageId,
        text,
      });
    },
    [activeRoomId, roomStatus, sendWs],
  );

  const handleTypingChange = useCallback(
    (isTyping: boolean) => {
      if (roomStatus !== 'active') return;
      sendWs({ type: isTyping ? 'typing:start' : 'typing:stop' });
    },
    [roomStatus, sendWs],
  );

  const handleNextStranger = useCallback(() => {
    setStatusMessage(null);
    setEndedReason(null);
    setMessages([]);
    setPartnerTyping(false);
    setRoomStatus('active');
    setActiveRoomId(null);
    setView('matching');

    const sent = sendWs({
      type: 'chat:next',
      name: userProfile?.displayName || 'Stranger',
      country: userProfile?.country || 'Bangladesh',
      regionPreference,
    });
    if (!sent) {
      pendingJoinRef.current = true;
    }
  }, [regionPreference, sendWs, userProfile]);

  const handleLeaveChat = useCallback(() => {
    sendWs({ type: 'chat:leave' });
    setPartnerTyping(false);
    setRoomStatus('closed');
    setEndedReason('You left this conversation.');
  }, [sendWs]);

  const isFriendSaved = friends.some((f) => f.friendUid === partnerId);

  const handleSaveCurrentFriend = useCallback(async () => {
    if (!userProfile) {
      setAuthModalOpen(true);
      return;
    }
    const safeFriendKey = partnerId || `friend_${Date.now()}`;
    await saveFriendRecord(userProfile.uid, {
      friendUid: safeFriendKey,
      friendName: partnerName,
      friendCountry: partnerCountry,
      note: 'Met in live random chat',
    });
    setStatusMessage(`${partnerName} saved to your Firestore friends list.`);
  }, [partnerCountry, partnerId, partnerName, userProfile]);

  const handleSubmitReport = useCallback(
    async (reason: ReportReason, details: string) => {
      sendWs({
        type: 'chat:report',
        reason,
        details,
      });
      setRoomStatus('reported');
      setEndedReason('You reported this conversation. The room is now closed.');
    },
    [sendWs],
  );

  const handleGoogleSignIn = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const user = await signInWithGoogle();
      const profile = await upsertUserProfile(user, 'Bangladesh', language);
      setUserProfile(profile);
      setAuthModalOpen(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in was cancelled or blocked.';
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  }, [language]);

  const handleSaveProfile = useCallback(
    async (updates: { displayName: string; country: string; language: Language }) => {
      if (!userProfile) return;
      setAuthLoading(true);
      try {
        const updated = await updateUserProfileFields(userProfile.uid, updates);
        setUserProfile(updated);
        setLanguage(updated.language);
      } finally {
        setAuthLoading(false);
      }
    },
    [userProfile],
  );

  const handleSignOut = useCallback(async () => {
    sendWs({ type: 'chat:leave' });
    await signOutUser();
    setUserProfile(null);
    setAuthModalOpen(false);
    setFriendsOpen(false);
    setView('landing');
  }, [sendWs]);

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar
        language={language}
        darkMode={darkMode}
        userProfile={userProfile}
        friendsCount={friends.length}
        onLanguageChange={setLanguage}
        onToggleTheme={() => setDarkMode((prev) => !prev)}
        onOpenFriends={() => setFriendsOpen(true)}
        onOpenAuth={() => setAuthModalOpen(true)}
        onBrandClick={() => {
          sendWs({ type: 'chat:leave' });
          pendingJoinRef.current = false;
          setView('landing');
        }}
      />

      {view === 'landing' ? (
        <LandingView
          language={language}
          regionPreference={regionPreference}
          onlineCount={onlineCount}
          userProfile={userProfile}
          onRegionChange={setRegionPreference}
          onStartChat={handleStartChat}
          onOpenAuth={() => setAuthModalOpen(true)}
          onOpenInfo={(key) => setInfoModal(key)}
        />
      ) : (
        <ChatRoomView
          language={language}
          viewState={view}
          roomStatus={roomStatus}
          endedReason={endedReason}
          regionPreference={regionPreference}
          onlineCount={onlineCount}
          waitingCount={waitingCount}
          currentUserId={socketClientId}
          partnerName={partnerName}
          partnerCountry={partnerCountry}
          messages={messages}
          partnerTyping={partnerTyping}
          isFriendSaved={isFriendSaved}
          statusMessage={statusMessage}
          connectionReady={wsReady}
          onCancelMatching={handleCancelMatching}
          onSendMessage={handleSendMessage}
          onTypingChange={handleTypingChange}
          onNextStranger={handleNextStranger}
          onLeaveChat={handleLeaveChat}
          onSaveFriend={() => void handleSaveCurrentFriend()}
          onOpenReport={() => setReportOpen(true)}
          onBackHome={() => {
            sendWs({ type: 'chat:leave' });
            pendingJoinRef.current = false;
            setView('landing');
          }}
        />
      )}

      <FriendsDrawer
        open={friendsOpen}
        language={language}
        userProfile={userProfile}
        friends={friends}
        onClose={() => setFriendsOpen(false)}
        onSignIn={() => {
          setFriendsOpen(false);
          setAuthModalOpen(true);
        }}
        onAddFriend={async (data) => {
          if (!userProfile) return;
          await saveFriendRecord(userProfile.uid, data);
        }}
        onDeleteFriend={async (friendUid) => {
          if (!userProfile) return;
          await removeFriendRecord(userProfile.uid, friendUid);
        }}
        onChatWithFriend={() => {
          setFriendsOpen(false);
          handleStartChat();
        }}
      />

      <AuthModal
        open={authModalOpen}
        language={language}
        userProfile={userProfile}
        authLoading={authLoading}
        authError={authError}
        onClose={() => setAuthModalOpen(false)}
        onGoogleSignIn={handleGoogleSignIn}
        onSaveProfile={handleSaveProfile}
        onSignOut={handleSignOut}
      />

      <InfoModal
        modalKey={infoModal}
        userProfile={userProfile}
        pastFeedback={pastFeedback}
        onClose={() => setInfoModal(null)}
        onRequireSignIn={() => {
          setInfoModal(null);
          setAuthModalOpen(true);
        }}
        onSubmitFeedback={async (category: FeedbackCategory, message: string, rating: number) => {
          if (!userProfile) return;
          await submitFeedbackEntry(userProfile.uid, category, message, rating);
          const refreshed = await fetchUserFeedback(userProfile.uid);
          setPastFeedback(refreshed);
        }}
      />

      <ReportModal
        open={reportOpen}
        partnerName={partnerName}
        onClose={() => setReportOpen(false)}
        onSubmitReport={handleSubmitReport}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
