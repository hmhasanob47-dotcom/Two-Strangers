import { Moon, Sun, Users } from 'lucide-react';
import { COPY } from '../data/content';
import type { Language, UserProfileData } from '../types/app';

interface TopBarProps {
  language: Language;
  darkMode: boolean;
  userProfile: UserProfileData | null;
  friendsCount: number;
  onLanguageChange: (lang: Language) => void;
  onToggleTheme: () => void;
  onOpenFriends: () => void;
  onOpenAuth: () => void;
  onBrandClick: () => void;
}

export function TopBar({
  language,
  darkMode,
  userProfile,
  friendsCount,
  onLanguageChange,
  onToggleTheme,
  onOpenFriends,
  onOpenAuth,
  onBrandClick,
}: TopBarProps) {
  const t = COPY[language];

  return (
    <header className="w-full max-w-[1180px] mx-auto px-3.5 sm:px-8 py-3.5 sm:py-4 flex items-center justify-between gap-2 sm:gap-8">
      {/* Zone 1: Single-line Brand Wordmark */}
      <button
        type="button"
        onClick={onBrandClick}
        className="text-base sm:text-lg font-bold tracking-tight text-[#10231b] dark:text-[#e8f3ed] hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00845f] rounded"
      >
        {t.brand}
      </button>

      {/* Zone 2: Clean concise controls */}
      <nav aria-label="Site controls" className="flex items-center gap-1.5 sm:gap-5">
        <div
          role="group"
          aria-label="Language / ভাষা"
          className="flex items-center p-0.5 rounded-full bg-[#e2eee7] dark:bg-[#172821] border border-[#cce0d5] dark:border-[#243c32]"
        >
          <button
            type="button"
            aria-label="English"
            aria-pressed={language === 'en'}
            onClick={() => onLanguageChange('en')}
            className={`px-2 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              language === 'en'
                ? 'bg-white dark:bg-[#00845f] text-[#10231b] dark:text-white shadow-xs'
                : 'text-[#425a4f] dark:text-[#98b0a4] hover:text-[#10231b] dark:hover:text-white'
            }`}
          >
            <span className="sm:hidden">EN</span>
            <span className="hidden sm:inline">English</span>
          </button>
          <button
            type="button"
            aria-label="বাংলা"
            aria-pressed={language === 'bn'}
            onClick={() => onLanguageChange('bn')}
            className={`px-2 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              language === 'bn'
                ? 'bg-white dark:bg-[#00845f] text-[#10231b] dark:text-white shadow-xs'
                : 'text-[#425a4f] dark:text-[#98b0a4] hover:text-[#10231b] dark:hover:text-white'
            }`}
          >
            <span className="sm:hidden">বাং</span>
            <span className="hidden sm:inline">বাংলা</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenFriends}
          className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-[#2d463b] dark:text-[#c7ddd2] hover:text-[#006a4e] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00845f] rounded"
        >
          <Users className="w-4 h-4" aria-hidden="true" />
          <span>{t.friends}</span>
          {userProfile && friendsCount > 0 && (
            <span className="tabular-nums text-xs text-[#4b6358] dark:text-[#8aa397]">
              ({friendsCount})
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={darkMode ? t.lightMode : t.darkMode}
          className="p-1.5 sm:p-2 rounded-full text-[#2d463b] dark:text-[#c7ddd2] hover:bg-[#dfece5] dark:hover:bg-[#1a2e25] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00845f]"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </nav>

      {/* Zone 3: Single Primary Action */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenFriends}
          aria-label={t.friends}
          className="sm:hidden p-1.5 rounded-full text-[#2d463b] dark:text-[#c7ddd2] hover:bg-[#dfece5] dark:hover:bg-[#1a2e25] transition-colors shrink-0"
        >
          <Users className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onOpenAuth}
          className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00845f] ${
            userProfile
              ? 'bg-[#dfece5] dark:bg-[#1b3027] text-[#10231b] dark:text-[#e8f3ed] hover:bg-[#cfe3d8] dark:hover:bg-[#233d32]'
              : 'ts-primary-btn'
          }`}
        >
          {userProfile ? (
            <span className="inline-flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#00845f] text-white text-[11px] font-bold inline-flex items-center justify-center">
                {userProfile.avatarInitial}
              </span>
              <span className="max-w-[96px] truncate">{userProfile.displayName}</span>
            </span>
          ) : (
            t.logIn
          )}
        </button>
      </div>
    </header>
  );
}
