import { useEffect, useState } from 'react';
import { LogOut, X } from 'lucide-react';
import { COPY, COUNTRIES } from '../data/content';
import type { Language, UserProfileData } from '../types/app';
import { SCHEMA_LIMITS, validateProfileInput } from '../utils/validation';

interface AuthModalProps {
  open: boolean;
  language: Language;
  userProfile: UserProfileData | null;
  authLoading: boolean;
  authError: string | null;
  onClose: () => void;
  onGoogleSignIn: () => Promise<void>;
  onSaveProfile: (updates: { displayName: string; country: string; language: Language }) => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function AuthModal({
  open,
  language,
  userProfile,
  authLoading,
  authError,
  onClose,
  onGoogleSignIn,
  onSaveProfile,
  onSignOut,
}: AuthModalProps) {
  const t = COPY[language];
  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [country, setCountry] = useState(userProfile?.country || 'Bangladesh');
  const [lang, setLang] = useState<Language>(userProfile?.language || language);
  const [formError, setFormError] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName);
      setCountry(userProfile.country);
      setLang(userProfile.language);
    }
  }, [userProfile, open]);

  if (!open) return null;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const err = validateProfileInput(displayName, country);
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    await onSaveProfile({ displayName: displayName.trim(), country, language: lang });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2200);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#12201a] border border-[#cfe2d7] dark:border-[#243c32] p-6 sm:p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 id="auth-modal-title" className="text-xl font-bold text-[#10231b] dark:text-[#e8f3ed]">
              {userProfile ? t.account : t.signInPromptTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#4f685d] dark:text-[#90a89d] mt-1">
              {userProfile ? 'Manage your public display name and country.' : t.signInPromptBody}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="p-2 rounded-full text-[#4b6358] dark:text-[#98b0a4] hover:bg-[#e8f2ec] dark:hover:bg-[#1b2f26] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {authError && (
          <div className="mb-4 rounded-lg bg-[#faecea] dark:bg-[#311f1d] border border-[#eacbc7] dark:border-[#4b2d2a] px-3.5 py-2.5 text-xs text-[#8f2d21] dark:text-[#f29b91]">
            {authError}
          </div>
        )}

        {!userProfile ? (
          <div className="space-y-4">
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void onGoogleSignIn()}
              className="ts-primary-btn w-full py-3 rounded-full text-sm font-semibold disabled:opacity-60"
            >
              {authLoading ? 'Signing in...' : t.signInGoogle}
            </button>
            <p className="text-[11px] text-center text-[#5c7569] dark:text-[#849c91]">
              Only Google Sign-In is used. Your email address is isolated privately in Firestore.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label htmlFor="profile-name-input" className="block text-xs font-medium text-[#465f54] dark:text-[#9bb2a7] mb-1">
                Display name
              </label>
              <input
                id="profile-name-input"
                type="text"
                value={displayName}
                maxLength={SCHEMA_LIMITS.DISPLAY_NAME_MAX}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-lg bg-[#f7fbf8] dark:bg-[#162720] border border-[#c9ddd2] dark:border-[#2a4539] px-3 py-2.5 text-sm text-[#10231b] dark:text-[#e8f3ed] focus:outline-none focus:ring-2 focus:ring-[#00845f]/40"
              />
            </div>

            <div>
              <label htmlFor="profile-country-select" className="block text-xs font-medium text-[#465f54] dark:text-[#9bb2a7] mb-1">
                Country / Region
              </label>
              <select
                id="profile-country-select"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full rounded-lg bg-[#f7fbf8] dark:bg-[#162720] border border-[#c9ddd2] dark:border-[#2a4539] px-3 py-2.5 text-sm text-[#10231b] dark:text-[#e8f3ed] focus:outline-none focus:ring-2 focus:ring-[#00845f]/40"
              >
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="profile-lang-select" className="block text-xs font-medium text-[#465f54] dark:text-[#9bb2a7] mb-1">
                Language
              </label>
              <select
                id="profile-lang-select"
                value={lang}
                onChange={(e) => setLang(e.target.value === 'bn' ? 'bn' : 'en')}
                className="w-full rounded-lg bg-[#f7fbf8] dark:bg-[#162720] border border-[#c9ddd2] dark:border-[#2a4539] px-3 py-2.5 text-sm text-[#10231b] dark:text-[#e8f3ed] focus:outline-none focus:ring-2 focus:ring-[#00845f]/40"
              >
                <option value="en">English</option>
                <option value="bn">বাংলা</option>
              </select>
            </div>

            {formError && <p className="text-xs text-[#8f2d21] dark:text-[#f29b91]">{formError}</p>}
            {savedToast && (
              <p className="text-xs font-medium text-[#006a4e] dark:text-[#58d3a8]">
                Profile updated in Firestore.
              </p>
            )}

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8f2d21] dark:text-[#f29b91] hover:underline"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.signOut}</span>
              </button>
              <button
                type="submit"
                disabled={authLoading}
                className="ts-primary-btn px-6 py-2.5 rounded-full text-sm font-semibold disabled:opacity-60"
              >
                Save profile
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
