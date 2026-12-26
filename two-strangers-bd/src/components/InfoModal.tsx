import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { INFO_CONTENT } from '../data/content';
import type { FeedbackCategory, FeedbackEntryData, InfoModalKey, UserProfileData } from '../types/app';
import { SCHEMA_LIMITS, validateFeedbackInput } from '../utils/validation';

interface InfoModalProps {
  modalKey: InfoModalKey | null;
  userProfile: UserProfileData | null;
  pastFeedback: FeedbackEntryData[];
  onClose: () => void;
  onRequireSignIn: () => void;
  onSubmitFeedback: (category: FeedbackCategory, message: string, rating: number) => Promise<void>;
}

export function InfoModal({
  modalKey,
  userProfile,
  pastFeedback,
  onClose,
  onRequireSignIn,
  onSubmitFeedback,
}: InfoModalProps) {
  const [category, setCategory] = useState<FeedbackCategory>('general');
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState(5);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setError(null);
    setSubmitted(false);
  }, [modalKey]);

  if (!modalKey) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!userProfile) {
      onRequireSignIn();
      return;
    }
    const err = validateFeedbackInput(category, message, rating);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onSubmitFeedback(category, message.trim(), rating);
      setMessage('');
      setRating(5);
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
    >
      <div className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#12201a] border border-[#cfe2d7] dark:border-[#243c32] p-6 sm:p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-4">
          <h2 id="info-modal-title" className="text-xl font-bold text-[#10231b] dark:text-[#e8f3ed]">
            {modalKey === 'feedback' ? 'Send Feedback' : INFO_CONTENT[modalKey].title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 rounded-full text-[#4b6358] dark:text-[#98b0a4] hover:bg-[#e8f2ec] dark:hover:bg-[#1b2f26] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {modalKey !== 'feedback' ? (
          <div className="space-y-3.5 text-sm leading-relaxed text-[#455e53] dark:text-[#a2b8ad]">
            {INFO_CONTENT[modalKey].paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        ) : (
          <div className="space-y-5">
            {!userProfile ? (
              <div className="rounded-xl bg-[#f4f9f6] dark:bg-[#162720] border border-[#d6e7dd] dark:border-[#243c32] p-5 text-center">
                <p className="text-sm text-[#455e53] dark:text-[#a2b8ad] mb-4">
                  Sign in with Google to save feedback securely to Firestore.
                </p>
                <button
                  type="button"
                  onClick={onRequireSignIn}
                  className="ts-primary-btn px-5 py-2.5 rounded-full text-sm font-semibold"
                >
                  Continue with Google
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="fb-category" className="block text-xs font-medium text-[#465f54] dark:text-[#9bb2a7] mb-1">
                      Category
                    </label>
                    <select
                      id="fb-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                      className="w-full rounded-lg bg-[#f7fbf8] dark:bg-[#162720] border border-[#c9ddd2] dark:border-[#2a4539] px-3 py-2 text-sm text-[#10231b] dark:text-[#e8f3ed]"
                    >
                      <option value="general">General</option>
                      <option value="feature">Feature idea</option>
                      <option value="bug">Bug report</option>
                      <option value="safety">Safety</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="fb-rating" className="block text-xs font-medium text-[#465f54] dark:text-[#9bb2a7] mb-1">
                      Rating (1–5)
                    </label>
                    <select
                      id="fb-rating"
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="w-full rounded-lg bg-[#f7fbf8] dark:bg-[#162720] border border-[#c9ddd2] dark:border-[#2a4539] px-3 py-2 text-sm text-[#10231b] dark:text-[#e8f3ed] tabular-nums"
                    >
                      <option value={5}>5 — Great</option>
                      <option value={4}>4 — Good</option>
                      <option value={3}>3 — Okay</option>
                      <option value={2}>2 — Needs work</option>
                      <option value={1}>1 — Poor</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="fb-message" className="block text-xs font-medium text-[#465f54] dark:text-[#9bb2a7] mb-1">
                    Message
                  </label>
                  <textarea
                    id="fb-message"
                    rows={4}
                    maxLength={SCHEMA_LIMITS.FEEDBACK_MAX}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Share what worked well or what we should improve..."
                    className="w-full rounded-lg bg-[#f7fbf8] dark:bg-[#162720] border border-[#c9ddd2] dark:border-[#2a4539] px-3 py-2.5 text-sm text-[#10231b] dark:text-[#e8f3ed] focus:outline-none focus:ring-2 focus:ring-[#00845f]/40"
                  />
                </div>

                {error && <p className="text-xs text-[#8f2d21] dark:text-[#f29b91]">{error}</p>}
                {submitted && (
                  <p className="text-xs font-medium text-[#006a4e] dark:text-[#58d3a8]">
                    Thank you! Your feedback was saved to Firestore.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="ts-primary-btn px-6 py-2.5 rounded-full text-sm font-semibold disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : 'Submit feedback'}
                </button>
              </form>
            )}

            {userProfile && pastFeedback.length > 0 && (
              <div className="pt-4 border-t border-[#e2eee7] dark:border-[#1f342b]">
                <h3 className="text-xs font-semibold text-[#465f54] dark:text-[#9bb2a7] mb-3">
                  Your recent submissions
                </h3>
                <ul className="space-y-2.5">
                  {pastFeedback.slice(0, 5).map((item) => (
                    <li
                      key={item.id}
                      className="text-xs text-[#455e53] dark:text-[#a2b8ad] rounded-lg bg-[#f5faf7] dark:bg-[#162720] px-3.5 py-2.5"
                    >
                      <div className="font-medium text-[#10231b] dark:text-[#e8f3ed] mb-0.5 tabular-nums">
                        {item.category} · {item.rating}/5
                      </div>
                      <p>{item.message}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
