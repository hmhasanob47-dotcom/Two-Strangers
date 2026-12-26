import test from 'node:test';
import assert from 'node:assert/strict';
import {
  findMatchCandidate,
  isRegionCompatible,
  normalizePeerLabel,
  type QueuedPeer,
} from './matchmaker';

function peer(overrides: Partial<QueuedPeer> & { clientId: string }): QueuedPeer {
  return {
    name: 'Stranger',
    country: 'Bangladesh',
    regionPreference: 'any',
    lastPartnerId: null,
    joinedAt: 1000,
    ...overrides,
  };
}

test('isRegionCompatible enforces bidirectional region filters', () => {
  const bdSeeker = peer({ clientId: 'a', country: 'Bangladesh', regionPreference: 'bd' });
  const bdUser = peer({ clientId: 'b', country: 'Bangladesh', regionPreference: 'any' });
  const ukUser = peer({ clientId: 'c', country: 'United Kingdom', regionPreference: 'any' });
  const globalSeeker = peer({ clientId: 'd', country: 'Bangladesh', regionPreference: 'global' });

  assert.equal(isRegionCompatible(bdSeeker, bdUser), true);
  assert.equal(isRegionCompatible(bdSeeker, ukUser), false);
  assert.equal(isRegionCompatible(globalSeeker, ukUser), true);
  assert.equal(isRegionCompatible(globalSeeker, bdUser), false);
});

test('findMatchCandidate never pairs a user with themselves', () => {
  const alice = peer({ clientId: 'alice', joinedAt: 10 });
  assert.equal(findMatchCandidate(alice, [alice]), null);
});

test('findMatchCandidate picks oldest compatible waiting peer', () => {
  const alice = peer({ clientId: 'alice', joinedAt: 300 });
  const bob = peer({ clientId: 'bob', joinedAt: 100 });
  const carol = peer({ clientId: 'carol', joinedAt: 200 });

  assert.equal(findMatchCandidate(alice, [carol, bob])?.clientId, 'bob');
});

test('findMatchCandidate skips previous partner so Next connects to a different user', () => {
  const alice = peer({ clientId: 'alice', lastPartnerId: 'bob', joinedAt: 300 });
  const bob = peer({ clientId: 'bob', joinedAt: 100 });
  const carol = peer({ clientId: 'carol', joinedAt: 200 });

  assert.equal(findMatchCandidate(alice, [bob]), null);
  assert.equal(findMatchCandidate(alice, [bob, carol])?.clientId, 'carol');
});

test('normalizePeerLabel trims whitespace and uses fallback on invalid input', () => {
  assert.equal(normalizePeerLabel('  Rafiq   Hasan ', 'Stranger'), 'Rafiq Hasan');
  assert.equal(normalizePeerLabel(' ', 'Stranger'), 'Stranger');
  assert.equal(normalizePeerLabel(undefined, 'Bangladesh'), 'Bangladesh');
});
