import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type {
  ChatMessageData,
  ChatRoomData,
  FeedbackCategory,
  FeedbackEntryData,
  FriendRecordData,
  Language,
  MatchQueueEntryData,
  RegionPreference,
  ReportReason,
  UserProfileData,
} from '../types/app';
import { OperationType } from '../types/app';
import {
  buildRoomId,
  clampText,
  computeAvatarInitial,
  isValidFirestoreId,
  sanitizeIdSegment,
  SCHEMA_LIMITS,
} from '../utils/validation';
import { auth, db, googleProvider, handleFirestoreError } from './config';

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function upsertUserProfile(
  user: User,
  country = 'Bangladesh',
  language: Language = 'en',
): Promise<UserProfileData> {
  const uid = user.uid;
  const profilePath = `users/${uid}`;
  const privatePath = `users/${uid}/private/info`;
  const profileRef = doc(db, 'users', uid);
  const privateRef = doc(db, 'users', uid, 'private', 'info');

  const safeName = clampText(user.displayName || 'Stranger', SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Stranger';
  const safeCountry = clampText(country, SCHEMA_LIMITS.COUNTRY_MAX) || 'Bangladesh';
  const avatarInitial = computeAvatarInitial(safeName);

  try {
    const existingSnap = await getDoc(profileRef);
    if (!existingSnap.exists()) {
      const batch = writeBatch(db);
      const profilePayload = {
        uid,
        displayName: safeName,
        country: safeCountry,
        language,
        avatarInitial,
        online: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      batch.set(profileRef, profilePayload);

      if (user.email) {
        batch.set(privateRef, {
          uid,
          email: clampText(user.email, SCHEMA_LIMITS.EMAIL_MAX),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      return {
        uid,
        displayName: safeName,
        country: safeCountry,
        language,
        avatarInitial,
        online: true,
      };
    }

    const data = existingSnap.data() as UserProfileData;
    await updateDoc(profileRef, {
      online: true,
      updatedAt: serverTimestamp(),
    });

    if (user.email) {
      const privSnap = await getDoc(privateRef);
      if (!privSnap.exists()) {
        await setDoc(privateRef, {
          uid,
          email: clampText(user.email, SCHEMA_LIMITS.EMAIL_MAX),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    return {
      uid: data.uid,
      displayName: data.displayName || safeName,
      country: data.country || safeCountry,
      language: data.language === 'bn' ? 'bn' : 'en',
      avatarInitial: data.avatarInitial || avatarInitial,
      online: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${profilePath} | ${privatePath}`);
  }
}

export async function updateUserProfileFields(
  uid: string,
  updates: { displayName: string; country: string; language: Language },
): Promise<UserProfileData> {
  const path = `users/${uid}`;
  const safeName = clampText(updates.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Stranger';
  const safeCountry = clampText(updates.country, SCHEMA_LIMITS.COUNTRY_MAX) || 'Bangladesh';
  const avatarInitial = computeAvatarInitial(safeName);

  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: safeName,
      country: safeCountry,
      language: updates.language,
      avatarInitial,
      updatedAt: serverTimestamp(),
    });
    return {
      uid,
      displayName: safeName,
      country: safeCountry,
      language: updates.language,
      avatarInitial,
      online: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeFriends(
  uid: string,
  onUpdate: (friends: FriendRecordData[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = `users/${uid}/friends`;
  const q = query(
    collection(db, 'users', uid, 'friends'),
    where('ownerId', '==', uid),
    limit(50),
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: FriendRecordData[] = snap.docs.map((d) => d.data() as FriendRecordData);
      items.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      onUpdate(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    },
  );
}

export async function saveFriendRecord(
  ownerId: string,
  input: { friendUid: string; friendName: string; friendCountry: string; note: string },
): Promise<void> {
  const safeFriendUid = isValidFirestoreId(input.friendUid)
    ? input.friendUid
    : sanitizeIdSegment(input.friendUid, `friend_${Date.now()}`);
  const path = `users/${ownerId}/friends/${safeFriendUid}`;
  const ref = doc(db, 'users', ownerId, 'friends', safeFriendUid);

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        friendName: clampText(input.friendName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Friend',
        friendCountry: clampText(input.friendCountry, SCHEMA_LIMITS.COUNTRY_MAX) || 'Bangladesh',
        note: clampText(input.note, SCHEMA_LIMITS.NOTE_MAX),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId,
        friendUid: safeFriendUid,
        friendName: clampText(input.friendName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Friend',
        friendCountry: clampText(input.friendCountry, SCHEMA_LIMITS.COUNTRY_MAX) || 'Bangladesh',
        note: clampText(input.note, SCHEMA_LIMITS.NOTE_MAX),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeFriendRecord(ownerId: string, friendUid: string): Promise<void> {
  const path = `users/${ownerId}/friends/${friendUid}`;
  try {
    await deleteDoc(doc(db, 'users', ownerId, 'friends', friendUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function findOrJoinMatchQueue(
  profile: UserProfileData,
  regionPreference: RegionPreference,
): Promise<{ matchedRoomId: string | null }> {
  const queuePath = 'matchQueue';
  try {
    // Look for an existing waiting partner first (bounded read)
    const waitingQ = query(
      collection(db, queuePath),
      where('status', '==', 'waiting'),
      limit(10),
    );
    const waitingSnap = await getDocs(waitingQ);

    const candidate = waitingSnap.docs.find((d) => {
      const entry = d.data() as MatchQueueEntryData;
      if (entry.uid === profile.uid) return false;
      if (regionPreference === 'bd' && entry.country.toLowerCase() !== 'bangladesh') return false;
      if (regionPreference === 'global' && entry.country.toLowerCase() === 'bangladesh') return false;
      if (entry.regionPreference === 'bd' && profile.country.toLowerCase() !== 'bangladesh') return false;
      if (entry.regionPreference === 'global' && profile.country.toLowerCase() === 'bangladesh') return false;
      return true;
    });

    if (candidate) {
      const partner = candidate.data() as MatchQueueEntryData;
      const roomId = buildRoomId(profile.uid, partner.uid, String(Date.now()));
      const batch = writeBatch(db);

      const roomRef = doc(db, 'chatRooms', roomId);
      batch.set(roomRef, {
        roomId,
        participantA: partner.uid,
        participantB: profile.uid,
        nameA: clampText(partner.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Stranger',
        nameB: clampText(profile.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Stranger',
        countryA: clampText(partner.country, SCHEMA_LIMITS.COUNTRY_MAX) || 'Bangladesh',
        countryB: clampText(profile.country, SCHEMA_LIMITS.COUNTRY_MAX) || 'Bangladesh',
        status: 'active',
        lastMessagePreview: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const partnerQueueRef = doc(db, queuePath, partner.uid);
      batch.update(partnerQueueRef, {
        status: 'matched',
        matchedRoomId: roomId,
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
      return { matchedRoomId: roomId };
    }

    // No match yet — enqueue self as waiting
    const selfQueueRef = doc(db, queuePath, profile.uid);
    const selfSnap = await getDoc(selfQueueRef);
    if (selfSnap.exists()) {
      await updateDoc(selfQueueRef, {
        displayName: clampText(profile.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Stranger',
        country: clampText(profile.country, SCHEMA_LIMITS.COUNTRY_MAX) || 'Bangladesh',
        regionPreference,
        status: 'waiting',
        matchedRoomId: '',
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(selfQueueRef, {
        uid: profile.uid,
        displayName: clampText(profile.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Stranger',
        country: clampText(profile.country, SCHEMA_LIMITS.COUNTRY_MAX) || 'Bangladesh',
        regionPreference,
        status: 'waiting',
        matchedRoomId: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return { matchedRoomId: null };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, queuePath);
  }
}

export async function leaveMatchQueue(uid: string): Promise<void> {
  const path = `matchQueue/${uid}`;
  try {
    await deleteDoc(doc(db, 'matchQueue', uid));
  } catch {
    // Ignore if already removed
  }
}

export function subscribeQueueEntry(
  uid: string,
  onMatched: (roomId: string) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = `matchQueue/${uid}`;
  return onSnapshot(
    doc(db, 'matchQueue', uid),
    (snap) => {
      if (!snap.exists()) return;
      const entry = snap.data() as MatchQueueEntryData;
      if (entry.status === 'matched' && entry.matchedRoomId) {
        onMatched(entry.matchedRoomId);
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    },
  );
}

export function subscribeChatRoom(
  roomId: string,
  onUpdate: (room: ChatRoomData | null) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = `chatRooms/${roomId}`;
  return onSnapshot(
    doc(db, 'chatRooms', roomId),
    (snap) => {
      onUpdate(snap.exists() ? (snap.data() as ChatRoomData) : null);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    },
  );
}

export function subscribeRoomMessages(
  roomId: string,
  onUpdate: (messages: ChatMessageData[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = `chatRooms/${roomId}/messages`;
  const q = query(
    collection(db, 'chatRooms', roomId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(100),
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: ChatMessageData[] = snap.docs.map((d) => {
        const raw = d.data();
        return {
          id: d.id,
          roomId: String(raw.roomId || roomId),
          senderId: String(raw.senderId || ''),
          senderCountry: String(raw.senderCountry || ''),
          text: String(raw.text || ''),
          createdAtMs: toMillis(raw.createdAt),
        };
      });
      onUpdate(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    },
  );
}

export async function sendChatMessage(
  roomId: string,
  senderId: string,
  senderCountry: string,
  text: string,
): Promise<void> {
  const safeText = clampText(text, SCHEMA_LIMITS.MESSAGE_MAX);
  const messageId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `chatRooms/${roomId}/messages/${messageId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'chatRooms', roomId, 'messages', messageId), {
      roomId,
      senderId,
      senderCountry: clampText(senderCountry, SCHEMA_LIMITS.COUNTRY_MAX) || 'Bangladesh',
      text: safeText,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'chatRooms', roomId), {
      lastMessagePreview: clampText(safeText, SCHEMA_LIMITS.PREVIEW_MAX),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function closeChatRoom(
  roomId: string,
  status: 'closed' | 'reported',
): Promise<void> {
  const path = `chatRooms/${roomId}`;
  try {
    await updateDoc(doc(db, 'chatRooms', roomId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitSafetyReport(
  reporterId: string,
  roomId: string,
  reason: ReportReason,
  details: string,
): Promise<void> {
  const reportId = `rep_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `reports/${reportId}`;
  try {
    await setDoc(doc(db, 'reports', reportId), {
      reporterId,
      roomId,
      reason,
      details: clampText(details, SCHEMA_LIMITS.REPORT_DETAILS_MAX),
      createdAt: serverTimestamp(),
    });
    await closeChatRoom(roomId, 'reported');
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitFeedbackEntry(
  userId: string,
  category: FeedbackCategory,
  message: string,
  rating: number,
): Promise<void> {
  const feedbackId = `fb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `feedback/${feedbackId}`;
  try {
    await setDoc(doc(db, 'feedback', feedbackId), {
      userId,
      category,
      message: clampText(message, SCHEMA_LIMITS.FEEDBACK_MAX),
      rating: Math.round(rating),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserFeedback(userId: string): Promise<FeedbackEntryData[]> {
  const path = 'feedback';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', userId),
      limit(15),
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const raw = d.data();
      return {
        id: d.id,
        userId: String(raw.userId || userId),
        category: (raw.category || 'general') as FeedbackCategory,
        message: String(raw.message || ''),
        rating: Number(raw.rating || 5),
        createdAtMs: toMillis(raw.createdAt),
      };
    });
    items.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
