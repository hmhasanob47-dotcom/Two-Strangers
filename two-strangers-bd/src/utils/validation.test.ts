import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRoomId,
  clampText,
  computeAvatarInitial,
  isValidFirestoreId,
  pickPracticeReply,
  sanitizeIdSegment,
  SCHEMA_LIMITS,
  validateChatMessageText,
  validateFeedbackInput,
  validateFriendInput,
  validateProfileInput,
  validateReportInput,
} from './validation';

test('isValidFirestoreId accepts safe IDs and rejects poisoned IDs', () => {
  assert.equal(isValidFirestoreId('user_123-abc'), true);
  assert.equal(isValidFirestoreId(''), false);
  assert.equal(isValidFirestoreId('../../etc/passwd'), false);
  assert.equal(isValidFirestoreId('bad id with spaces'), false);
  assert.equal(isValidFirestoreId('a'.repeat(SCHEMA_LIMITS.ID_MAX + 1)), false);
});

test('sanitizeIdSegment strips unsafe characters deterministically', () => {
  assert.equal(sanitizeIdSegment('Dhaka Friend! #1'), 'Dhaka_Friend_1');
  assert.equal(sanitizeIdSegment('///'), 'stranger');
});

test('validateProfileInput enforces name and country boundaries', () => {
  assert.equal(validateProfileInput('Rafiq', 'Bangladesh'), null);
  assert.notEqual(validateProfileInput('', 'Bangladesh'), null);
  assert.notEqual(validateProfileInput('x'.repeat(61), 'Bangladesh'), null);
  assert.notEqual(validateProfileInput('Rafiq', 'B'), null);
});

test('validateChatMessageText trims and blocks empty or oversized text', () => {
  assert.deepEqual(validateChatMessageText('  Hello there  '), {
    valid: true,
    text: 'Hello there',
    error: null,
  });
  assert.equal(validateChatMessageText('   ').valid, false);
  assert.equal(validateChatMessageText('a'.repeat(1001)).valid, false);
});

test('validateFriendInput enforces note max length', () => {
  assert.equal(validateFriendInput('Nadia', 'Bangladesh', 'Met talking about books'), null);
  assert.notEqual(validateFriendInput('Nadia', 'Bangladesh', 'a'.repeat(201)), null);
  assert.notEqual(validateFriendInput('', 'Bangladesh', ''), null);
});

test('validateFeedbackInput enforces rating integer range and min message length', () => {
  assert.equal(validateFeedbackInput('general', 'Clean and fast chat!', 5), null);
  assert.notEqual(validateFeedbackInput('general', 'Hi', 5), null);
  assert.notEqual(validateFeedbackInput('general', 'Valid feedback', 6), null);
  assert.notEqual(validateFeedbackInput('general', 'Valid feedback', 4.5), null);
});

test('validateReportInput accepts valid reasons and rejects oversized details', () => {
  assert.equal(validateReportInput('spam', 'Repeated links sent in room'), null);
  assert.notEqual(validateReportInput('spam', 'a'.repeat(501)), null);
});

test('buildRoomId produces deterministic valid Firestore IDs', () => {
  const id1 = buildRoomId('uid_b', 'uid_a', '17000');
  const id2 = buildRoomId('uid_a', 'uid_b', '17000');
  assert.equal(id1, id2);
  assert.equal(isValidFirestoreId(id1), true);
});

test('computeAvatarInitial and clampText handle edge cases', () => {
  assert.equal(computeAvatarInitial('  maya'), 'M');
  assert.equal(computeAvatarInitial('   '), 'S');
  assert.equal(clampText('  hello world  ', 5), 'hello');
});

test('pickPracticeReply responds contextually', () => {
  const replies = ['Hey! Good to meet you.', 'I am from Sylhet!', 'Love late-night tea chats.'];
  assert.equal(pickPracticeReply('hello!', replies, 0), replies[0]);
  assert.equal(pickPracticeReply('where are you from?', replies, 0), replies[1]);
  assert.equal(pickPracticeReply('nice weather', replies, 2), replies[2]);
});
