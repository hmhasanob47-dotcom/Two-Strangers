import { useState } from 'react';
import { X } from 'lucide-react';
import type { ReportReason } from '../types/app';
import { SCHEMA_LIMITS, validateReportInput } from '../utils/validation';

interface ReportModalProps {
  open: boolean;
  partnerName: string;
  onClose: () => void;
  onSubmitReport: (reason: ReportReason, details: string) => Promise<void>;
}

export function ReportModal({ open, partnerName, onClose, onSubmitReport }: ReportModalProps) {
  const [reason, setReason] = useState<ReportReason>('harassment');
  const [details, setDetails] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validateReportInput(reason, details);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onSubmitReport(reason, details.trim());
      setDetails('');
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#12201a] border border-[#cfe2d7] dark:border-[#243c32] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 id="report-modal-title" className="text-lg font-bold text-[#10231b] dark:text-[#e8f3ed]">
              Report conversation
            </h2>
            <p className="text-xs text-[#546d62] dark:text-[#90a89d] mt-1">
              Flagging this chat with {partnerName} closes the room and submits a safety report.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report modal"
            className="p-2 rounded-full text-[#4b6358] dark:text-[#98b0a4] hover:bg-[#e8f2ec] dark:hover:bg-[#1b2f26]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="report-reason" className="block text-xs font-medium text-[#465f54] dark:text-[#9bb2a7] mb-1">
              Reason
            </label>
            <select
              id="report-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value as ReportReason)}
              className="w-full rounded-lg bg-[#f7fbf8] dark:bg-[#162720] border border-[#c9ddd2] dark:border-[#2a4539] px-3 py-2 text-sm text-[#10231b] dark:text-[#e8f3ed]"
            >
              <option value="harassment">Harassment or abusive language</option>
              <option value="spam">Spam or scam links</option>
              <option value="inappropriate">Inappropriate content</option>
              <option value="underage">Suspected underage user (under 18)</option>
              <option value="other">Other safety concern</option>
            </select>
          </div>

          <div>
            <label htmlFor="report-details" className="block text-xs font-medium text-[#465f54] dark:text-[#9bb2a7] mb-1">
              Details (optional)
            </label>
            <textarea
              id="report-details"
              rows={3}
              maxLength={SCHEMA_LIMITS.REPORT_DETAILS_MAX}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Briefly describe what happened..."
              className="w-full rounded-lg bg-[#f7fbf8] dark:bg-[#162720] border border-[#c9ddd2] dark:border-[#2a4539] px-3 py-2 text-sm text-[#10231b] dark:text-[#e8f3ed]"
            />
          </div>

          {error && <p className="text-xs text-[#8f2d21] dark:text-[#f29b91]">{error}</p>}

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-semibold bg-[#e6f0ea] dark:bg-[#1b2f26] text-[#10231b] dark:text-[#e8f3ed]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-full text-xs font-semibold bg-[#9e2a2b] text-white hover:bg-[#822021] disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
