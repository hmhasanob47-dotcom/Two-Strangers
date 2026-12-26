import type { RegionPreference } from '../types/app';

export interface QueuedPeer {
  clientId: string;
  name: string;
  country: string;
  regionPreference: RegionPreference;
  lastPartnerId: string | null;
  joinedAt: number;
}

export function isBangladesh(country: string): boolean {
  return country.trim().toLowerCase() === 'bangladesh';
}

export function isRegionCompatible(a: QueuedPeer, b: QueuedPeer): boolean {
  if (a.regionPreference === 'bd' && !isBangladesh(b.country)) return false;
  if (a.regionPreference === 'global' && isBangladesh(b.country)) return false;
  if (b.regionPreference === 'bd' && !isBangladesh(a.country)) return false;
  if (b.regionPreference === 'global' && isBangladesh(a.country)) return false;
  return true;
}

/**
 * Selects the oldest compatible waiting peer for a seeker.
 * Strictly skips self and skips the seeker's immediately previous partner
 * so clicking "Next" connects to a different real user instead of looping back.
 */
export function findMatchCandidate(
  seeker: QueuedPeer,
  waitingQueue: QueuedPeer[],
): QueuedPeer | null {
  let bestCandidate: QueuedPeer | null = null;

  for (const candidate of waitingQueue) {
    if (candidate.clientId === seeker.clientId) continue;
    if (!isRegionCompatible(seeker, candidate)) continue;
    if (seeker.lastPartnerId && candidate.clientId === seeker.lastPartnerId) continue;
    if (candidate.lastPartnerId && candidate.lastPartnerId === seeker.clientId) continue;

    if (!bestCandidate || candidate.joinedAt < bestCandidate.joinedAt) {
      bestCandidate = candidate;
    }
  }

  return bestCandidate;
}

/**
 * Normalizes a display name and country safely for anonymous or signed-in peers.
 */
export function normalizePeerLabel(raw: unknown, fallback: string, maxLen = 60): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, maxLen);
  return cleaned.length >= 2 ? cleaned : fallback;
}
