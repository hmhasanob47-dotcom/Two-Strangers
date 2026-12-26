import { useState } from 'react';
import { MessageSquarePlus, Trash2, UserPlus, X } from 'lucide-react';
import { COPY, COUNTRIES } from '../data/content';
import type { FriendRecordData, Language, UserProfileData } from '../types/app';
import { SCHEMA_LIMITS, validateFriendInput } from '../utils/validation';

interface FriendsDrawerProps {
  open: boolean;
  language: Language;
  userProfile: UserProfileData | null;
  friends: FriendRecordData[];
  onClose: () => void;
  onSignIn: () => void;
  onAddFriend: (data: { friendUid: string; friendName: string; friendCountry: string; note: string }) => Promise<void>;
  onDeleteFriend: (friendUid: string) => Promise<void>;
  onChatWithFriend: (friend: FriendRecordData) => void;
}

export function FriendsDrawer({
  open,
  language,
  userProfile,
  friends,
  onClose,
  onSignIn,
  onAddFriend,
  onDeleteFriend,
  onChatWithFriend,
}: FriendsDrawerProps) {
  const t = COPY[language];
  const [name, setName] = useState('');
  const [country, setCountry] = useState('Bangladesh');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!userProfile || saving) return;
    const validationErr = validateFriendInput(name, country, note);
    if (validationErr) {
      setError(validationErr);
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onAddFriend({
        friendUid: `friend_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        friendName: name.trim(),
        friendCountry: country,
        note: note.trim(),
      });
      setName('');
      setNote('');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="friends-drawer-title"
    >
      <div className="w-full max-w-md bg-white dark:bg-[#12201a] h-full border-l border-[#cfe2d7] dark:border-[#243c32] flex flex-col shadow-2xl">
        <div className="px-6 py-4 border-b border-[#e2eee7] dark:border-[#1f342b] flex items-center justify-between">
          <div>
            <h2 id="friends-drawer-title" className="text-lg font-bold text-[#10231b] dark:text-[#e8f3ed]">
              {t.friendsTitle}
            </h2>
            <p className="text-xs text-[#546d62] dark:text-[#90a89d]">
              {t.friendsSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close friends panel"
            className="p-2 rounded-full text-[#4b6358] dark:text-[#98b0a4] hover:bg-[#e8f2ec] dark:hover:bg-[#1b2f26] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {!userProfile ? (
            <div className="rounded-2xl bg-[#f4f9f6] dark:bg-[#162720] border border-[#d6e7dd] dark:border-[#243c32] p-6 text-center">
              <h3 className="text-base font-semibold text-[#10231b] dark:text-[#e8f3ed] mb-2">
                {t.signInPromptTitle}
              </h3>
              <p className="text-sm text-[#4b6358] dark:text-[#98b0a4] mb-5">
                {t.signInPromptBody}
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="ts-primary-btn px-6 py-2.5 rounded-full text-sm font-semibold"
              >
                {t.signInGoogle}
              </button>
            </div>
          ) : (
            <>
              {/* Add friend form */}
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl bg-[#f4f9f6] dark:bg-[#162720] border border-[#d6e7dd] dark:border-[#243c32] p-4 space-y-3"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-[#10231b] dark:text-[#e8f3ed]">
                  <UserPlus className="w-4 h-4 text-[#00845f] dark:text-[#58d3a8]" aria-hidden="true" />
                  <span>{t.addFriend}</span>
                </div>

                <div>
                  <label htmlFor="friend-name-input" className="block text-xs font-medium text-[#465f54] dark:text-[#9bb2a7] mb-1">
                    Name
                  </label>
                  <input
                    id="friend-name-input"
                    type="text"
                    value={name}
                    maxLength={SCHEMA_LIMITS.DISPLAY_NAME_MAX}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="e.g. Rafiq from Sylhet"
                    className="w-full rounded-lg bg-white dark:bg-[#12201a] border border-[#c9ddd2] dark:border-[#2a4539] px-3 py-2 text-sm text-[#10231b] dark:text-[#e8f3ed] focus:outline-none focus:ring-2 focus:ring-[#00845f]/40"
                  />
                </div>

                <div>
                  <label htmlFor="friend-country-select" className="block text-xs font-medium text-[#465f54] dark:text-[#9bb2a7] mb-1">
                    Country
                  </label>
                  <select
                    id="friend-country-select"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full rounded-lg bg-white dark:bg-[#12201a] border border-[#c9ddd2] dark:border-[#2a4539] px-3 py-2 text-sm text-[#10231b] dark:text-[#e8f3ed] focus:outline-none focus:ring-2 focus:ring-[#00845f]/40"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="friend-note-input" className="block text-xs font-medium text-[#465f54] dark:text-[#9bb2a7] mb-1">
                    Note (optional)
                  </label>
                  <input
                    id="friend-note-input"
                    type="text"
                    value={note}
                    maxLength={SCHEMA_LIMITS.NOTE_MAX}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Where you met or shared interest"
                    className="w-full rounded-lg bg-white dark:bg-[#12201a] border border-[#c9ddd2] dark:border-[#2a4539] px-3 py-2 text-sm text-[#10231b] dark:text-[#e8f3ed] focus:outline-none focus:ring-2 focus:ring-[#00845f]/40"
                  />
                </div>

                {error && <p className="text-xs text-[#9e2a2b] dark:text-[#f29b91]">{error}</p>}

                <button
                  type="submit"
                  disabled={saving}
                  className="ts-primary-btn w-full py-2 rounded-full text-xs font-semibold disabled:opacity-60"
                >
                  {saving ? 'Saving...' : t.addFriend}
                </button>
              </form>

              {/* Friends List */}
              {friends.length === 0 ? (
                <p className="text-sm text-[#577064] dark:text-[#8ea59a] text-center py-6">
                  {t.friendsEmpty}
                </p>
              ) : (
                <ul className="divide-y divide-[#e2eee7] dark:divide-[#1f342b]">
                  {friends.map((f) => (
                    <li key={f.friendUid} className="py-3.5 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#10231b] dark:text-[#e8f3ed] truncate">
                          {f.friendName}
                        </p>
                        <p className="text-xs text-[#4f685d] dark:text-[#90a89d]">
                          {f.friendCountry}
                        </p>
                        {f.note && (
                          <p className="text-xs text-[#5e776c] dark:text-[#839b90] mt-1 break-words">
                            {f.note}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onChatWithFriend(f)}
                          aria-label={`Chat with ${f.friendName}`}
                          className="p-2 rounded-full text-[#006a4e] dark:text-[#58d3a8] hover:bg-[#e5f2eb] dark:hover:bg-[#1a2f26] transition-colors"
                        >
                          <MessageSquarePlus className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteFriend(f.friendUid)}
                          aria-label={`Remove ${f.friendName}`}
                          className="p-2 rounded-full text-[#8f2d21] dark:text-[#f29b91] hover:bg-[#f6e8e6] dark:hover:bg-[#311f1d] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
