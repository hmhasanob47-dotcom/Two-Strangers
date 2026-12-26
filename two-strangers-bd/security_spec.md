# Two Strangers BD — Firestore Security Specification

## 1. Data Invariants

1. **Identity Integrity**: Every user-owned document (`users/{userId}`, `users/{userId}/private/info`, `users/{userId}/friends/{friendId}`, `matchQueue/{userId}`, `feedback/{feedbackId}`, `reports/{reportId}`) must have its owner/sender UID strictly equal to `request.auth.uid`.
2. **PII Isolation**: User email addresses live exclusively in `/users/{userId}/private/{docId}` and are strictly readable and writable only by `request.auth.uid == userId`. Public profiles (`/users/{userId}`) contain zero PII.
3. **Room Membership Master Gate**: Reading a chat room (`/chatRooms/{roomId}`) or reading/writing its messages (`/chatRooms/{roomId}/messages/{messageId}`) requires `request.auth.uid` to be either `participantA` or `participantB` on the parent room document.
4. **Terminal State Locking**: Once a `ChatRoom.status` transitions to `'closed'` or `'reported'`, no further updates to the room or creation of new messages inside it are permitted.
5. **Append-Only Audit Trails**: `messages`, `reports`, and `feedback` are immutable after creation (no client updates or deletes).
6. **Temporal Integrity**: All `createdAt` and `updatedAt` fields must equal `request.time` on creation/update.
7. **Strict Key & Size Enforcement**: Every create verifies `keys().hasAll(...) && keys().hasOnly(...)`. Every update verifies `incoming().diff(existing()).affectedKeys().hasOnly(...)`. Every string and document ID has strict length and character pattern bounds.
8. **Verified Identity**: Write operations require `request.auth.token.email_verified == true`.
9. **Secure List Queries**: No blanket `allow list: if isSignedIn();` rules exist. Every `list` rule validates `resource.data` against `request.auth.uid` (or strictly `status == 'waiting'` for the anonymous match queue).

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Target Collection | Attack Vector | Expected Result |
|---|-------------------|---------------|-----------------|
| 1 | `/users/{uid}` | Shadow field injection (`isAdmin: true`) on profile create | PERMISSION_DENIED |
| 2 | `/users/{uid}` | Identity spoofing (`uid` field != path `userId` / `request.auth.uid`) | PERMISSION_DENIED |
| 3 | `/users/{otherUid}/private/info` | Cross-user PII read attempt | PERMISSION_DENIED |
| 4 | `/users/{uid}/private/info` | Unverified email token writing private info (`email_verified: false`) | PERMISSION_DENIED |
| 5 | `/users/{uid}/friends/{fid}` | Value poisoning (2000-char `note` string exceeding 200 char max) | PERMISSION_DENIED |
| 6 | `/matchQueue/{uid}` | Poisoned document ID (`../../evil` or >128 chars) | PERMISSION_DENIED |
| 7 | `/chatRooms/{rid}` | Self-chat creation (`participantA == participantB`) | PERMISSION_DENIED |
| 8 | `/chatRooms/{rid}` | Reopening a closed/reported chat room (`status: 'closed' -> 'active'`) | PERMISSION_DENIED |
| 9 | `/chatRooms/{rid}` | Non-participant attempting `get` or `list` without matching participant UID | PERMISSION_DENIED |
| 10 | `/chatRooms/{rid}/messages/{mid}` | Spoofed `senderId` or writing into a closed room | PERMISSION_DENIED |
| 11 | `/reports/{rid}` | Filing a safety report for a chat room the user did not participate in | PERMISSION_DENIED |
| 12 | `/feedback/{fid}` | Client-forged `createdAt` timestamp (not `request.time`) or `rating: 99` | PERMISSION_DENIED |
