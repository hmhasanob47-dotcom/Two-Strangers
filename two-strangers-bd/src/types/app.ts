export type Language = 'en' | 'bn';

export type RegionPreference = 'any' | 'bd' | 'global';

export type FeedbackCategory = 'bug' | 'feature' | 'safety' | 'general';

export type ReportReason = 'harassment' | 'spam' | 'inappropriate' | 'underage' | 'other';

export type InfoModalKey = 'about' | 'help' | 'feedback' | 'updates' | 'terms' | 'privacy';

export type AppView = 'landing' | 'matching' | 'chat';

export type ChatMode = 'live';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface UserProfileData {
  uid: string;
  displayName: string;
  country: string;
  language: Language;
  avatarInitial: string;
  online: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FriendRecordData {
  ownerId: string;
  friendUid: string;
  friendName: string;
  friendCountry: string;
  note: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MatchQueueEntryData {
  uid: string;
  displayName: string;
  country: string;
  regionPreference: RegionPreference;
  status: 'waiting' | 'matched';
  matchedRoomId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatRoomData {
  roomId: string;
  participantA: string;
  participantB: string;
  nameA: string;
  nameB: string;
  countryA: string;
  countryB: string;
  status: 'active' | 'closed' | 'reported';
  lastMessagePreview: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatMessageData {
  id: string;
  roomId: string;
  senderId: string;
  senderCountry: string;
  text: string;
  createdAtMs: number;
  delivery?: 'sent' | 'seen';
}

export interface FeedbackEntryData {
  id: string;
  userId: string;
  category: FeedbackCategory;
  message: string;
  rating: number;
  createdAtMs: number;
}

export interface PracticePartner {
  uid: string;
  name: string;
  country: string;
  greeting: string;
  replies: string[];
}
