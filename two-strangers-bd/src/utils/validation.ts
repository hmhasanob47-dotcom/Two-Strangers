import type { FeedbackCategory, Language, ReportReason } from '../types/app';

/**
 * Validation constants synchronized verbatim with firebase-blueprint.json
 * and firestore.rules.
 */
export const SCHEMA_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  EMAIL_PATTERN: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
  ID_MAX: 128,
  DISPLAY_NAME_MIN: 1,
  DISPLAY_NAME_MAX: 60,
  COUNTRY_MIN: 2,
  COUNTRY_MAX: 60,
  NOTE_MAX: 200,
  PREVIEW_MAX: 160,
  MESSAGE_MIN: 1,
  MESSAGE_MAX: 1000,
  FEEDBACK_MIN: 5,
  FEEDBACK_MAX: 1000,
  REPORT_DETAILS_MAX: 500,
  EMAIL_MAX: 160,
} as const;

export function isValidFirestoreId(id: string): boolean {
  return (
    typeof id === 'string' &&
    id.length >= 1 &&
    id.length <= SCHEMA_LIMITS.ID_MAX &&
    SCHEMA_LIMITS.ID_PATTERN.test(id)
  );
}

export function sanitizeIdSegment(raw: string, fallback = 'stranger'): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_');
  const sliced = cleaned.slice(0, 64).replace(/^_+|_+$/g, '');
  return sliced.length > 0 ? sliced : fallback;
}

export function clampText(raw: string, maxLength: number): string {
  return raw.trim().slice(0, maxLength);
}

export function computeAvatarInitial(displayName: string): string {
  const trimmed = displayName.trim();
  if (!trimmed) return 'S';
  return trimmed.slice(0, 1).toUpperCase();
}

export function validateProfileInput(displayName: string, country: string): string | null {
  const name = displayName.trim();
  const c = country.trim();
  if (name.length < SCHEMA_LIMITS.DISPLAY_NAME_MIN) {
    return 'Please enter a display name.';
  }
  if (name.length > SCHEMA_LIMITS.DISPLAY_NAME_MAX) {
    return `Display name must be ${SCHEMA_LIMITS.DISPLAY_NAME_MAX} characters or fewer.`;
  }
  if (c.length < SCHEMA_LIMITS.COUNTRY_MIN || c.length > SCHEMA_LIMITS.COUNTRY_MAX) {
    return 'Please select a valid country or region.';
  }
  return null;
}

export function validateChatMessageText(raw: string): { valid: boolean; text: string; error: string | null } {
  const text = raw.trim();
  if (text.length < SCHEMA_LIMITS.MESSAGE_MIN) {
    return { valid: false, text: '', error: 'Message cannot be empty.' };
  }
  if (text.length > SCHEMA_LIMITS.MESSAGE_MAX) {
    return {
      valid: false,
      text: text.slice(0, SCHEMA_LIMITS.MESSAGE_MAX),
      error: `Message must be ${SCHEMA_LIMITS.MESSAGE_MAX} characters or fewer.`,
    };
  }
  return { valid: true, text, error: null };
}

export function validateFriendInput(
  name: string,
  country: string,
  note: string,
): string | null {
  const n = name.trim();
  const c = country.trim();
  const memo = note.trim();
  if (n.length < 1 || n.length > SCHEMA_LIMITS.DISPLAY_NAME_MAX) {
    return `Friend name must be 1–${SCHEMA_LIMITS.DISPLAY_NAME_MAX} characters.`;
  }
  if (c.length < SCHEMA_LIMITS.COUNTRY_MIN || c.length > SCHEMA_LIMITS.COUNTRY_MAX) {
    return 'Please specify a country or city.';
  }
  if (memo.length > SCHEMA_LIMITS.NOTE_MAX) {
    return `Note must be ${SCHEMA_LIMITS.NOTE_MAX} characters or fewer.`;
  }
  return null;
}

export function validateFeedbackInput(
  category: FeedbackCategory,
  message: string,
  rating: number,
): string | null {
  const allowedCategories: FeedbackCategory[] = ['bug', 'feature', 'safety', 'general'];
  if (!allowedCategories.includes(category)) {
    return 'Please choose a valid feedback category.';
  }
  const msg = message.trim();
  if (msg.length < SCHEMA_LIMITS.FEEDBACK_MIN) {
    return `Please write at least ${SCHEMA_LIMITS.FEEDBACK_MIN} characters.`;
  }
  if (msg.length > SCHEMA_LIMITS.FEEDBACK_MAX) {
    return `Feedback must be ${SCHEMA_LIMITS.FEEDBACK_MAX} characters or fewer.`;
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return 'Please pick a rating between 1 and 5.';
  }
  return null;
}

export function validateReportInput(reason: ReportReason, details: string): string | null {
  const allowed: ReportReason[] = ['harassment', 'spam', 'inappropriate', 'underage', 'other'];
  if (!allowed.includes(reason)) {
    return 'Please select a reason for this report.';
  }
  if (details.trim().length > SCHEMA_LIMITS.REPORT_DETAILS_MAX) {
    return `Details must be ${SCHEMA_LIMITS.REPORT_DETAILS_MAX} characters or fewer.`;
  }
  return null;
}

export function formatMessageTime(timestampMs: number, language: Language): string {
  try {
    return new Intl.DateTimeFormat(language === 'bn' ? 'bn-BD' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestampMs));
  } catch {
    return '';
  }
}

export function pickPracticeReply(userMessage: string, partnerReplies: string[], replyIndex: number): string {
  const lower = userMessage.toLowerCase();
  if (lower.includes('hi') || lower.includes('hello') || lower.includes('hey') || lower.includes('assalam')) {
    return partnerReplies[0] ?? 'Hey there! Nice to meet you.';
  }
  if (lower.includes('how are you') || lower.includes('kemon')) {
    return 'Doing great today! How is everything on your side?';
  }
  if (lower.includes('where') || lower.includes('from') || lower.includes('desh')) {
    return partnerReplies[1] ?? 'Just relaxing at home with some tea. Where are you chatting from?';
  }
  return partnerReplies[replyIndex % partnerReplies.length] ?? 'That sounds interesting — tell me more!';
}

export function buildRoomId(uidA: string, uidB: string, nonce: string): string {
  const sorted = [sanitizeIdSegment(uidA, 'a'), sanitizeIdSegment(uidB, 'b')].sort();
  const safeNonce = sanitizeIdSegment(nonce, 'r');
  return `room_${sorted[0].slice(0, 24)}_${sorted[1].slice(0, 24)}_${safeNonce.slice(0, 18)}`;
}
