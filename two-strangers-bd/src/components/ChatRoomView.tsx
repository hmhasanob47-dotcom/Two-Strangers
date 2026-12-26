import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  CheckCheck,
  Flag,
  Loader2,
  LogOut,
  Send,
  SkipForward,
} from 'lucide-react';
import { COPY } from '../data/content';
import type { ChatMessageData, Language, RegionPreference } from '../types/app';
import { formatMessageTime, SCHEMA_LIMITS, validateChatMessageText } from '../utils/validation';

interface ChatRoomViewProps {
  language: Language;
  viewState: 'matching' | 'chat';
  roomStatus: 'active' | 'closed' | 'reported';
  endedReason: string | null;
  regionPreference: RegionPreference;
  onlineCount: number;
  waitingCount: number;
  currentUserId: string;
  partnerName: string;
  partnerCountry: string;
  messages: ChatMessageData[];
  partnerTyping: boolean;
  isFriendSaved: boolean;
  statusMessage: string | null;
  connectionReady: boolean;
  onCancelMatching: () => void;
  onSendMessage: (text: string) => void;
  onTypingChange: (isTyping: boolean) => void;
  onNextStranger: () => void;
  onLeaveChat: () => void;
  onSaveFriend: () => void;
  onOpenReport: () => void;
  onBackHome: () => void;
}

export function ChatRoomView({
  language,
  viewState,
  roomStatus,
  endedReason,
  regionPreference,
  onlineCount,
  waitingCount,
  currentUserId,
  partnerName,
  partnerCountry,
  messages,
  partnerTyping,
  isFriendSaved,
  statusMessage,
  connectionReady,
  onCancelMatching,
  onSendMessage,
  onTypingChange,
  onNextStranger,
  onLeaveChat,
  onSaveFriend,
  onOpenReport,
  onBackHome,
}: ChatRoomViewProps) {
  const t = COPY[language];
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<number | null>(null);
  const isTypingRef = useRef(false);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, partnerTyping, roomStatus]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
      if (isTypingRef.current) {
        onTypingChange(false);
        isTypingRef.current = false;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function emitTypingStop() {
    if (typingTimeoutRef.current) {
      window.clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
    if (isTypingRef.current) {
      isTypingRef.current = false;
      onTypingChange(false);
    }
  }

  function handleDraftChange(val: string) {
    setDraft(val);
    if (error) setError(null);
    if (roomStatus !== 'active') return;

    if (val.trim().length > 0) {
      if (!isTypingRef.current) {
        isTypingRef.current = true;
        onTypingChange(true);
      }
      if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = window.setTimeout(() => {
        emitTypingStop();
      }, 1400);
    } else {
      emitTypingStop();
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (roomStatus !== 'active') return;
    const validation = validateChatMessageText(draft);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }
    setError(null);
    emitTypingStop();
    onSendMessage(validation.text);
    setDraft('');
  }

  if (viewState === 'matching') {
    const regionText =
      regionPreference === 'bd'
        ? t.regionBd
        : regionPreference === 'global'
          ? t.regionGlobal
          : t.regionAny;

    return (
      <main className="max-w-[680px] w-full mx-auto px-5 sm:px-8 pt-10 pb-16">
        <div className="rounded-2xl bg-white dark:bg-[#12201a] border border-[#cfe2d7] dark:border-[#243c32] p-8 sm:p-10 text-center shadow-[0_14px_38px_-24px_rgba(16,35,27,0.22)]">
          <Loader2
            className="w-9 h-9 text-[#00845f] dark:text-[#58d3a8] animate-spin mx-auto mb-5"
            aria-hidden="true"
          />
          <h1 className="text-2xl font-bold text-[#10231b] dark:text-[#e8f3ed] mb-2">
            {t.searchingTitle}
          </h1>
          <p className="text-sm text-[#4b6358] dark:text-[#98b0a4] max-w-md mx-auto mb-3">
            {t.searchingSubtitle}
          </p>
          <p className="text-xs font-medium text-[#006a4e] dark:text-[#58d3a8] mb-7 tabular-nums">
            {regionText} · {onlineCount} online · {waitingCount} waiting
          </p>

          {!connectionReady && (
            <p className="text-xs text-[#8f5d15] dark:text-[#e5b869] mb-4">
              Reconnecting to live chat server…
            </p>
          )}

          <button
            type="button"
            onClick={onCancelMatching}
            className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[#e6f0ea] dark:bg-[#1a2e25] text-[#10231b] dark:text-[#e8f3ed] hover:bg-[#d6e7dd] dark:hover:bg-[#233b31] transition-colors whitespace-nowrap"
          >
            {t.cancel}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-[920px] w-full mx-auto px-4 sm:px-8 pt-2 pb-6">
      <div className="flex flex-col h-[calc(100vh-100px)] min-h-[520px] max-h-[820px] rounded-2xl bg-white dark:bg-[#12201a] border border-[#cfe2d7] dark:border-[#243c32] overflow-hidden shadow-[0_14px_38px_-24px_rgba(16,35,27,0.28)]">
        {/* Chat Room Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-[#e2eee7] dark:border-[#1f342b] flex flex-wrap items-center justify-between gap-3 bg-[#f7fbf8] dark:bg-[#0f1b16]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackHome}
              aria-label={t.backHome}
              className="p-2 rounded-full text-[#375146] dark:text-[#b1c7bc] hover:bg-[#e3efe8] dark:hover:bg-[#1b2f26] transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-semibold text-[#10231b] dark:text-[#e8f3ed] truncate">
                  {partnerName}
                </h1>
              </div>
              <p className="text-xs text-[#4b6358] dark:text-[#90a89d] truncate">
                {partnerCountry} · {roomStatus === 'active' ? t.liveMode : 'Disconnected'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSaveFriend}
              disabled={isFriendSaved}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                isFriendSaved
                  ? 'bg-[#dff0e7] dark:bg-[#1b392c] text-[#006a4e] dark:text-[#58d3a8]'
                  : 'bg-[#edf5f0] dark:bg-[#1a2e25] text-[#10231b] dark:text-[#e8f3ed] hover:bg-[#dcebe2] dark:hover:bg-[#233d32]'
              }`}
            >
              {isFriendSaved ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
              <span>{isFriendSaved ? t.saved : t.saveFriend}</span>
            </button>

            <button
              type="button"
              onClick={onOpenReport}
              disabled={roomStatus !== 'active'}
              aria-label={t.report}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#f5ebe9] dark:bg-[#311f1d] text-[#8f2d21] dark:text-[#f29b91] hover:bg-[#ebd8d4] dark:hover:bg-[#3e2624] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <Flag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.report}</span>
            </button>

            <button
              type="button"
              onClick={onNextStranger}
              className="ts-primary-btn px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>{t.next}</span>
            </button>

            <button
              type="button"
              onClick={onLeaveChat}
              className="px-2.5 py-1.5 rounded-full text-xs font-semibold text-[#4b6358] dark:text-[#98b0a4] hover:text-[#10231b] dark:hover:text-white transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.leave}</span>
            </button>
          </div>
        </div>

        {/* Inline Notice */}
        {statusMessage && (
          <div className="px-6 py-2 bg-[#eaf4ee] dark:bg-[#172b22] border-b border-[#d4e6dc] dark:border-[#21382e] text-xs text-[#285140] dark:text-[#8fd3b7]">
            {statusMessage}
          </div>
        )}

        {/* Messages Stream */}
        <div
          role="log"
          aria-live="polite"
          className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-4 min-h-0"
        >
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center py-12 text-center">
              <p className="text-sm text-[#577064] dark:text-[#8ea59a]">
                You are now chatting live with {partnerName} ({partnerCountry}). Say hello!
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = msg.senderId === currentUserId;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed max-w-[82%] sm:max-w-[70%] break-words ${
                      isMine
                        ? 'bg-[#007a57] text-white rounded-tr-sm'
                        : 'bg-[#edf5f0] dark:bg-[#1b2f26] text-[#10231b] dark:text-[#e8f3ed] rounded-tl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[11px] text-[#637b70] dark:text-[#7f978c] mt-1 tabular-nums inline-flex items-center gap-1">
                    <span>
                      {isMine ? 'You' : partnerName} · {formatMessageTime(msg.createdAtMs, language)}
                    </span>
                    {isMine && (
                      msg.delivery === 'seen' ? (
                        <CheckCheck className="w-3.5 h-3.5 text-[#00845f] dark:text-[#58d3a8]" aria-label="Seen" />
                      ) : (
                        <Check className="w-3.5 h-3.5 text-[#7a9287]" aria-label="Delivered" />
                      )
                    )}
                  </span>
                </div>
              );
            })
          )}

          {partnerTyping && roomStatus === 'active' && (
            <div className="flex items-start">
              <div className="rounded-2xl rounded-tl-sm bg-[#edf5f0] dark:bg-[#1b2f26] px-4 py-2.5 text-xs text-[#4b6358] dark:text-[#98b0a4]">
                {partnerName} is typing…
              </div>
            </div>
          )}

          {roomStatus !== 'active' && (
            <div className="rounded-2xl bg-[#f4f8f5] dark:bg-[#162720] border border-[#d6e5dc] dark:border-[#243c32] p-5 text-center mt-4">
              <p className="text-sm font-semibold text-[#10231b] dark:text-[#e8f3ed] mb-1">
                {endedReason || t.endedTitle}
              </p>
              <p className="text-xs text-[#546d62] dark:text-[#92aa9f] mb-4">
                {t.endedSubtitle}
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onNextStranger}
                  className="ts-primary-btn px-5 py-2 rounded-full text-xs font-semibold"
                >
                  {t.findAnother}
                </button>
                <button
                  type="button"
                  onClick={onBackHome}
                  className="px-5 py-2 rounded-full text-xs font-semibold bg-[#e5efe9] dark:bg-[#20362c] text-[#10231b] dark:text-[#e8f3ed]"
                >
                  {t.backHome}
                </button>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="px-4 sm:px-6 py-3.5 border-t border-[#e2eee7] dark:border-[#1f342b] bg-[#f7fbf8] dark:bg-[#0f1b16]"
        >
          {error && (
            <p className="text-xs text-[#9e2a2b] dark:text-[#f29b91] mb-2">{error}</p>
          )}
          <div className="flex items-center gap-2.5">
            <label htmlFor="chat-message-input" className="sr-only">
              {t.typePlaceholder}
            </label>
            <input
              id="chat-message-input"
              type="text"
              value={draft}
              disabled={roomStatus !== 'active'}
              maxLength={SCHEMA_LIMITS.MESSAGE_MAX}
              onChange={(e) => handleDraftChange(e.target.value)}
              placeholder={t.typePlaceholder}
              className="flex-1 rounded-full bg-white dark:bg-[#162720] border border-[#c9ddd2] dark:border-[#2a4539] px-4 py-2.5 text-sm text-[#10231b] dark:text-[#e8f3ed] placeholder:text-[#6a8277] focus:outline-none focus:ring-2 focus:ring-[#00845f]/40 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={roomStatus !== 'active' || !draft.trim()}
              aria-label={t.send}
              className="ts-primary-btn px-5 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t.send}</span>
            </button>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#667e73] dark:text-[#7c9489]">
            <span>Text only · Live 1-on-1 messaging</span>
            <span className="tabular-nums">
              {draft.length}/{SCHEMA_LIMITS.MESSAGE_MAX}
            </span>
          </div>
        </form>
      </div>
    </main>
  );
}
