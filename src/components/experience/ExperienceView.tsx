import { useState } from 'react';
import { ChevronLeft, ChevronRight, Download, RotateCw } from 'lucide-react';
import type { ExperienceEntry } from '../../data/experience';

interface ExperienceViewProps {
  workExperience: ExperienceEntry[];
  responsibilityExperience: ExperienceEntry[];
  cvUrl: string;
  onInteract?: () => void;
}

type CategoryFilter = 'all' | 'work' | 'responsibility';

interface BadgeItem extends ExperienceEntry {
  category: 'work' | 'responsibility';
  headerBg: string;
  lanyardBg: string;
}

const BADGE_THEMES = [
  { headerBg: 'bg-[#b91c1c]', lanyardBg: 'bg-[#dc2626]' },
  { headerBg: 'bg-[#0f766e]', lanyardBg: 'bg-[#0d9488]' },
  { headerBg: 'bg-[#18181b]', lanyardBg: 'bg-[#27272a]' },
  { headerBg: 'bg-[#1d4ed8]', lanyardBg: 'bg-[#2563eb]' },
  { headerBg: 'bg-[#6d28d9]', lanyardBg: 'bg-[#7c3aed]' },
];

export function ExperienceView({
  workExperience,
  responsibilityExperience,
  cvUrl,
  onInteract,
}: ExperienceViewProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [activeIdx, setActiveIdx] = useState(0);
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});

  const allBadges: BadgeItem[] = [
    ...workExperience.map((e, i) => ({
      ...e,
      category: 'work' as const,
      ...BADGE_THEMES[i % BADGE_THEMES.length],
    })),
    ...responsibilityExperience.map((e, i) => ({
      ...e,
      category: 'responsibility' as const,
      ...BADGE_THEMES[(i + workExperience.length) % BADGE_THEMES.length],
    })),
  ];

  const visibleBadges =
    filter === 'all' ? allBadges : allBadges.filter((b) => b.category === filter);
  const safeIdx = visibleBadges.length > 0 ? activeIdx % visibleBadges.length : 0;

  const toggleFlip = (id: string) => {
    onInteract?.();
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const stepBadge = (delta: -1 | 1) => {
    if (visibleBadges.length === 0) return;
    onInteract?.();
    setActiveIdx((prev) => (prev + delta + visibleBadges.length) % visibleBadges.length);
  };

  return (
    <section className="pegboard-bg relative w-full max-w-5xl overflow-hidden rounded-[14px] border border-white/15 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.8)] sm:p-7">
      {/* Subtle pegboard backlight halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          boxShadow: 'inset 0 0 48px rgba(200, 214, 255, 0.09)',
        }}
      />

      {/* Top Controls Row */}
      <div className="relative z-10 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-dusk-pink">
            02 Experience
          </span>

          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0e101a]/85 p-1 font-mono text-[10.5px] uppercase">
            {(
              [
                ['all', 'All'],
                ['work', 'Work'],
                ['responsibility', 'Responsibility'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  onInteract?.();
                  setFilter(key);
                  setActiveIdx(0);
                }}
                className={`min-h-[34px] rounded px-3 py-1 transition sm:min-h-0 ${
                  filter === key
                    ? 'bg-dusk-pink font-bold text-dusk-screenInk'
                    : 'text-dusk-muted hover:text-dusk-text'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <a
          href={cvUrl}
          download="Raghav-Gupta-CV.pdf"
          onClick={() => onInteract?.()}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-dusk-pink px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-dusk-screenInk shadow-pill transition hover:brightness-105"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Download CV</span>
        </a>
      </div>

      {/* Hanging Lanyard ID Badges: Mobile displays 1 focused card at a time cleanly; Desktop shows full grid */}
      <div className="relative z-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {visibleBadges.map((badge, idx) => {
          const isFlipped = Boolean(flippedIds[badge.id]);
          const isHighlighted = idx === safeIdx;

          return (
            <div
              key={badge.id}
              className={`flex-col items-center ${
                isHighlighted ? 'flex' : 'hidden sm:flex'
              }`}
            >
              {/* Colored Lanyard Strap + Metal Clip */}
              <div className={`h-8 w-5 ${badge.lanyardBg} opacity-90 shadow-sm`} />
              <div className="-mt-1 h-2.5 w-7 rounded-sm bg-[#6b7280]" />

              {/* Flippable Badge Card */}
              <button
                type="button"
                onClick={() => {
                  setActiveIdx(idx);
                  toggleFlip(badge.id);
                }}
                className={`group relative -mt-0.5 w-full max-w-[260px] text-left transition-transform duration-300 sm:max-w-[230px] ${
                  isHighlighted ? 'scale-[1.02]' : 'opacity-95 hover:scale-[1.01]'
                }`}
                style={{ perspective: '1000px' }}
              >
                <div
                  className="relative h-[296px] w-full transition-transform duration-500"
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  }}
                >
                  {/* Front of ID Card */}
                  <div
                    className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[8px] bg-[#ebe9ef] text-[#17121c] shadow-[0_14px_30px_rgba(0,0,0,0.55)] ${
                      isHighlighted ? 'ring-2 ring-dusk-pink' : ''
                    }`}
                    style={{ backfaceVisibility: 'hidden' }}
                  >
                    {/* Top Colored Header */}
                    <div className={`${badge.headerBg} px-3 pb-2.5 pt-2 text-center text-white`}>
                      <div className="mx-auto mb-1.5 h-2 w-10 rounded-full bg-[#161826]/70" />
                      <div className="line-clamp-2 min-h-[2.25rem] font-sans text-xs font-bold leading-snug tracking-[-0.01em]">
                        {badge.org}
                      </div>
                      <div className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] opacity-85">
                        {badge.category === 'work' ? 'work experience' : 'responsibility'}
                      </div>
                    </div>

                    {/* Center Portrait Monogram + Role */}
                    <div className="flex flex-1 flex-col items-center justify-center px-3 text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1b1f33] font-mono text-sm font-bold text-dusk-pink">
                        RG
                      </div>
                      <h3 className="mt-2.5 font-sans text-sm font-bold leading-snug text-[#17121c]">
                        {badge.role}
                      </h3>
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#5d5670]">
                        {badge.period}
                      </p>
                    </div>

                    {/* Barcode + Click to Flip */}
                    <div className="border-t border-black/10 px-4 pb-2.5 pt-2 text-center">
                      <div
                        className="mx-auto h-5 w-36 opacity-80"
                        aria-hidden="true"
                        style={{
                          backgroundImage:
                            'repeating-linear-gradient(90deg, #17121c 0 2px, transparent 2px 5px, #17121c 5px 6px, transparent 6px 9px)',
                        }}
                      />
                      <span className="mt-1.5 inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#6b6480]">
                        <RotateCw className="h-2.5 w-2.5" />
                        <span>Click to flip</span>
                      </span>
                    </div>
                  </div>

                  {/* Back of ID Card (Bullet Highlights) */}
                  <div
                    className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[8px] border border-dusk-pink/40 bg-[#141726] p-3.5 text-dusk-text shadow-[0_14px_30px_rgba(0,0,0,0.65)]"
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                  >
                    <div>
                      <div className="flex flex-col gap-0.5 border-b border-white/10 pb-2">
                        <span className="truncate font-mono text-[10px] uppercase tracking-[0.08em] text-dusk-pink">
                          {badge.org}
                        </span>
                        <span className="whitespace-nowrap font-mono text-[9px] text-dusk-amber">
                          {badge.period}
                        </span>
                      </div>

                      <ul className="mt-2.5 space-y-2 text-[11px] leading-relaxed text-[#cfc8da]">
                        {badge.highlights.slice(0, 3).map((bullet) => (
                          <li key={bullet} className="border-l-2 border-dusk-pink pl-2">
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-2 text-center font-mono text-[9px] uppercase tracking-[0.14em] text-dusk-dim">
                      Click to flip back
                    </div>
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {/* Bottom Badge Carousel Indicator (< 01 / 04 >) */}
      {visibleBadges.length > 0 && (
        <div className="relative z-10 mt-5 flex items-center justify-center gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={() => stepBadge(-1)}
            aria-label="Previous badge"
            className="crt-hud flex h-11 w-11 items-center justify-center rounded-lg text-dusk-muted transition hover:text-dusk-pink sm:h-9 sm:w-9"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="crt-hud flex min-h-[44px] items-center rounded-lg px-3.5 tabular-nums text-dusk-inkText sm:min-h-[36px]">
            {String(safeIdx + 1).padStart(2, '0')} /{' '}
            {String(visibleBadges.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={() => stepBadge(1)}
            aria-label="Next badge"
            className="crt-hud flex h-11 w-11 items-center justify-center rounded-lg text-dusk-muted transition hover:text-dusk-pink sm:h-9 sm:w-9"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </section>
  );
}
