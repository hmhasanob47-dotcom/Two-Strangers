import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { COPY, LANDMARK_SLIDES, PREVIEW_PAIRS } from '../data/content';
import type { InfoModalKey, Language, RegionPreference, UserProfileData } from '../types/app';

interface LandingViewProps {
  language: Language;
  regionPreference: RegionPreference;
  onlineCount: number;
  userProfile: UserProfileData | null;
  onRegionChange: (region: RegionPreference) => void;
  onStartChat: () => void;
  onOpenAuth: () => void;
  onOpenInfo: (key: InfoModalKey) => void;
}

export function LandingView({
  language,
  regionPreference,
  onlineCount,
  userProfile,
  onRegionChange,
  onStartChat,
  onOpenAuth,
  onOpenInfo,
}: LandingViewProps) {
  const t = COPY[language];
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [pairIndex, setPairIndex] = useState(0);
  const [slideIndex, setSlideIndex] = useState(0);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const pairTimer = window.setInterval(() => {
      setPairIndex((prev) => (prev + 1) % PREVIEW_PAIRS.length);
    }, 4500);
    const slideTimer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % LANDMARK_SLIDES.length);
    }, 7500);
    return () => {
      window.clearInterval(pairTimer);
      window.clearInterval(slideTimer);
    };
  }, []);

  const currentPair = PREVIEW_PAIRS[pairIndex];
  const currentSlide = LANDMARK_SLIDES[slideIndex];
  const bnFont = language === 'bn' ? 'font-[var(--font-bn)]' : '';

  const regionOptions: { value: RegionPreference; label: string }[] = [
    { value: 'any', label: t.regionAny },
    { value: 'bd', label: t.regionBd },
    { value: 'global', label: t.regionGlobal },
  ];

  return (
    <main className={`w-full ${bnFont}`}>
      {/* Hero Section */}
      <section className="max-w-[1180px] mx-auto px-5 sm:px-8 pt-5 sm:pt-9 pb-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Focal Column */}
          <div className="lg:col-span-7 animate-ts-fade-up">
            <p className="text-sm font-semibold text-[#007352] dark:text-[#4bc79b] tracking-tight mb-3">
              {t.kicker}
            </p>
            <h1 className="text-[clamp(2rem,4vw,3.35rem)] leading-[1.12] font-bold tracking-tight text-[#10231b] dark:text-[#e8f3ed] max-w-xl mb-4">
              {t.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-[#455e53] dark:text-[#9eb5aa] max-w-lg mb-5">
              {t.heroSubtitle}
            </p>

            {/* Live Counter */}
            <p className="text-sm text-[#3c564b] dark:text-[#adc2b8] mb-7 flex items-baseline gap-2">
              <span className="text-lg font-bold tabular-nums text-[#006a4e] dark:text-[#58d3a8]">
                {onlineCount.toLocaleString()}
              </span>
              <span>{t.onlineLabel}</span>
            </p>

            {/* Region Selector + Primary CTA */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
              <div
                role="group"
                aria-label="Match region"
                className="inline-flex items-center p-1 rounded-full bg-[#e2eee7] dark:bg-[#172821] border border-[#cce0d5] dark:border-[#243c32] self-start"
              >
                {regionOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={regionPreference === opt.value}
                    onClick={() => onRegionChange(opt.value)}
                    className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      regionPreference === opt.value
                        ? 'bg-white dark:bg-[#00845f] text-[#10231b] dark:text-white shadow-xs'
                        : 'text-[#425a4f] dark:text-[#98b0a4] hover:text-[#10231b] dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onStartChat}
                className="ts-primary-btn px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00845f]"
              >
                <span>{t.startChatting}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {!userProfile && (
              <p className="text-sm text-[#4a6257] dark:text-[#98b0a4] mb-7">
                {t.wantFriends}{' '}
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="font-semibold text-[#006a4e] dark:text-[#58d3a8] underline underline-offset-4 hover:opacity-80 transition-opacity"
                >
                  {t.signUpFree}
                </button>
              </p>
            )}

            {/* Unboxed privacy assurances */}
            <div className="pt-5 border-t border-[#d2e3d9] dark:border-[#1f342b] max-w-xl">
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-[#213b30] dark:text-[#c7ddd2] mb-3">
                <li className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#00845f] dark:text-[#58d3a8]" aria-hidden="true" />
                  <span>{t.bullet1}</span>
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#00845f] dark:text-[#58d3a8]" aria-hidden="true" />
                  <span>{t.bullet2}</span>
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#00845f] dark:text-[#58d3a8]" aria-hidden="true" />
                  <span>{t.bullet3}</span>
                </li>
              </ul>
              <p className="text-xs leading-relaxed text-[#526a5f] dark:text-[#8ea59a]">
                {t.privacyNote}
              </p>
            </div>
          </div>

          {/* Right Live Pairing Preview Column */}
          <div className="lg:col-span-5 flex lg:justify-end">
            <div className="w-full max-w-[420px] rounded-2xl bg-white dark:bg-[#12201a] border border-[#d2e3d9] dark:border-[#22392f] shadow-[0_18px_48px_-28px_rgba(16,35,27,0.32)] overflow-hidden">
              <div className="px-6 py-4 border-b border-[#e4eee8] dark:border-[#1f342b] flex items-center justify-between gap-4">
                <div className="text-xs font-semibold text-[#006a4e] dark:text-[#58d3a8]">
                  {t.previewConnected}
                </div>
                <div className="text-xs font-medium text-[#4b6358] dark:text-[#98b0a4] truncate">
                  {currentPair.pair}
                </div>
              </div>

              <div className="px-6 py-8 space-y-4">
                <div className="flex flex-col items-start">
                  <span className="text-[11px] text-[#5c7569] dark:text-[#88a095] mb-1">
                    {currentPair.pair.split('↔')[0]?.trim()}
                  </span>
                  <div className="rounded-2xl rounded-tl-sm bg-[#eef5f1] dark:bg-[#192c24] px-4 py-3 text-sm text-[#10231b] dark:text-[#e8f3ed] max-w-[88%]">
                    {currentPair.message}
                  </div>
                </div>

                <div className="flex flex-col items-end">
                  <span className="text-[11px] text-[#5c7569] dark:text-[#88a095] mb-1">
                    {currentPair.pair.split('↔')[1]?.trim()}
                  </span>
                  <div className="rounded-2xl rounded-tr-sm bg-[#007a57] text-white px-4 py-3 text-sm max-w-[85%]">
                    Hey! Nice meeting you here.
                  </div>
                </div>
              </div>

              <div className="px-6 py-3.5 bg-[#f6faf7] dark:bg-[#0f1b16] border-t border-[#e4eee8] dark:border-[#1f342b] flex items-center justify-between text-xs text-[#4f675c] dark:text-[#8ea59a]">
                <span>{t.previewTag}</span>
                <button
                  type="button"
                  onClick={() => setPairIndex((prev) => (prev + 1) % PREVIEW_PAIRS.length)}
                  className="inline-flex items-center gap-1 font-medium text-[#006a4e] dark:text-[#58d3a8] hover:underline"
                >
                  <span>{language === 'bn' ? 'অন্য উদাহরণ' : 'Next sample'}</span>
                  <ChevronDown className="w-3.5 h-3.5 -rotate-90" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bangladesh Heritage Landmark Panorama */}
      <section aria-label="Bangladesh heritage landmarks" className="max-w-[1180px] mx-auto px-5 sm:px-8 pt-2 pb-14">
        <div className="relative rounded-2xl overflow-hidden border border-[#d2e3d9] dark:border-[#1f342b] bg-gradient-to-b from-[#eef5f1] via-[#dcebe3] to-[#265643] dark:from-[#0f1b16] dark:to-[#18382b]">
          <div className="relative aspect-[21/7] sm:aspect-[24/6] w-full">
            {!imgFailed[currentSlide.id] ? (
              <img
                src={currentSlide.imageUrl}
                alt={language === 'bn' ? currentSlide.titleBn : currentSlide.titleEn}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed((prev) => ({ ...prev, [currentSlide.id]: true }))}
                className="w-full h-full object-cover object-[center_58%] transition-opacity duration-500 dark:opacity-80"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#dcece3] to-[#6e9e86] dark:from-[#12201a] dark:to-[#1f4d3a]">
                <span className="text-lg font-semibold text-[#10231b] dark:text-[#e8f3ed]">
                  {language === 'bn' ? currentSlide.titleBn : currentSlide.titleEn}
                </span>
              </div>
            )}

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0b1f17]/75 via-[#0b1f17]/15 to-transparent"
            />

            <div className="absolute inset-x-0 bottom-0 px-5 sm:px-7 py-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-sm sm:text-base font-semibold text-white">
                  {language === 'bn' ? currentSlide.titleBn : currentSlide.titleEn}
                </p>
                <p className="text-xs text-white/80">
                  {language === 'bn' ? currentSlide.subtitleBn : currentSlide.subtitleEn}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous landmark"
                  onClick={() =>
                    setSlideIndex((prev) => (prev - 1 + LANDMARK_SLIDES.length) % LANDMARK_SLIDES.length)
                  }
                  className="p-2 rounded-full bg-black/35 hover:bg-black/55 text-white transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next landmark"
                  onClick={() => setSlideIndex((prev) => (prev + 1) % LANDMARK_SLIDES.length)}
                  className="p-2 rounded-full bg-black/35 hover:bg-black/55 text-white transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-[780px] mx-auto px-5 sm:px-8 pb-16">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#10231b] dark:text-[#e8f3ed] mb-6">
          {t.faqHeading}
        </h2>
        <div className="divide-y divide-[#d0e1d7] dark:divide-[#1f342b] border-y border-[#d0e1d7] dark:border-[#1f342b]">
          {t.faqItems.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left text-base font-semibold text-[#10231b] dark:text-[#e8f3ed] hover:text-[#006a4e] dark:hover:text-[#58d3a8] transition-colors"
                >
                  <span>{item.q}</span>
                  <span className="shrink-0 text-[#4b6358] dark:text-[#98b0a4]" aria-hidden="true">
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>
                {isOpen && (
                  <p className="pb-5 text-sm sm:text-[15px] leading-relaxed text-[#455e53] dark:text-[#a2b8ad]">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-[1180px] mx-auto px-5 sm:px-8 py-8 border-t border-[#d2e3d9] dark:border-[#1f342b] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-[#4a6257] dark:text-[#94aba0]">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
          {t.footerLinks.map((link, index) => (
            <span key={link.key} className="inline-flex items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenInfo(link.key)}
                className="hover:text-[#006a4e] dark:hover:text-[#58d3a8] transition-colors whitespace-nowrap"
              >
                {link.label}
              </button>
              {index < t.footerLinks.length - 1 && <span aria-hidden="true">·</span>}
            </span>
          ))}
        </div>
        <p className="text-xs text-[#597166] dark:text-[#7f978c]">
          © {new Date().getFullYear()} Two Strangers BD
        </p>
      </footer>
    </main>
  );
}
