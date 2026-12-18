import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Box, ChevronLeft, ChevronRight, Download, Layers, Mouse, RotateCw } from 'lucide-react';
import type { PortfolioProfile } from '../data/profile';
import { useIstClock } from '../hooks/useIstClock';
import { NAV_SECTIONS, type SectionId, type ViewMode } from '../types/portfolio';

interface HudShellProps {
  activeSection: SectionId | null;
  onSelectSection: (section: SectionId) => void;
  viewMode: ViewMode;
  onToggleViewMode: () => void;
  profile: PortfolioProfile;
  canUse3d?: boolean;
  showBackToRoom?: boolean;
  onBackToRoom?: () => void;
  showExploreHint?: boolean;
  showSignature?: boolean;
  hideChrome?: boolean;
  badgeNav?: {
    current: number;
    total: number;
    cvUrl: string;
    onPrev: () => void;
    onNext: () => void;
    onFlip: () => void;
  } | null;
  visitorCount?: number | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  children: ReactNode;
}

const EQ_BARS = [
  { min: 4, max: 11, duration: 0.72 },
  { min: 7, max: 14, duration: 0.56 },
  { min: 5, max: 12, duration: 0.8 },
  { min: 4, max: 9, duration: 0.64 },
];

export function HudShell({
  activeSection,
  onSelectSection,
  viewMode,
  onToggleViewMode,
  profile,
  canUse3d = true,
  showBackToRoom = false,
  onBackToRoom,
  showExploreHint = false,
  showSignature = true,
  hideChrome = false,
  badgeNav = null,
  visitorCount = null,
  soundEnabled,
  onToggleSound,
  children,
}: HudShellProps) {
  const { timeLabel } = useIstClock();

  return (
    <div className="pointer-events-none relative flex min-h-screen flex-col justify-between overflow-x-hidden">
      {/* Minimal Top HUD: Mobile Brand/Time + Back to Room + View Toggle + Sound Equalizer */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-white/[0.08] bg-[#0b0e18]/85 px-4 py-2.5 backdrop-blur-md md:border-b-0 md:bg-transparent md:p-4 md:backdrop-blur-none">
        <div className="flex items-center gap-2.5">
          {showBackToRoom && onBackToRoom ? (
            <button
              type="button"
              onClick={onBackToRoom}
              className="crt-hud pointer-events-auto flex min-h-[44px] items-center gap-2 rounded-hud px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.1em] text-dusk-text shadow-hud transition hover:border-dusk-pink/60 hover:text-dusk-pink"
            >
              <span className="text-[10px] text-dusk-pink" aria-hidden="true">
                ◀
              </span>
              <span>Back to the room</span>
            </button>
          ) : (
            <div className="flex flex-col md:hidden">
              <span className="font-sans text-sm font-bold uppercase tracking-[-0.02em] text-dusk-text">
                {profile.name}
              </span>
              <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-pink">
                <span className="h-1.5 w-1.5 rounded-full bg-dusk-pink" aria-hidden="true" />
                <span>{timeLabel.slice(0, 5)} IST</span>
              </span>
            </div>
          )}
        </div>

        <div
          className={`pointer-events-auto flex items-center gap-2 transition-opacity duration-500 ${
            hideChrome ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          {(canUse3d || viewMode === '3d') && (
            <button
              type="button"
              onClick={onToggleViewMode}
              disabled={!canUse3d && viewMode === 'flat'}
              aria-pressed={viewMode === 'flat'}
              className="crt-hud flex h-11 items-center gap-2 rounded-hud px-3 font-mono text-[11px] uppercase tracking-[0.1em] text-dusk-muted shadow-hud transition hover:border-dusk-pink/60 hover:text-dusk-text disabled:cursor-not-allowed disabled:opacity-45"
              title={
                canUse3d
                  ? 'Switch between 3D Room and Flat View'
                  : '3D Room requires WebGL on a wider screen'
              }
            >
              {viewMode === '3d' ? (
                <>
                  <Box className="h-3.5 w-3.5 text-dusk-pink" />
                  <span className="hidden sm:inline">3D Room</span>
                </>
              ) : (
                <>
                  <Layers className="h-3.5 w-3.5 text-dusk-teal" />
                  <span className="hidden sm:inline">Flat View</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute desk audio' : 'Unmute desk audio'}
            title={soundEnabled ? 'Sound on (click to mute)' : 'Sound muted (click to unmute)'}
            className="crt-hud flex h-11 w-11 items-center justify-center rounded-hud shadow-hud transition hover:border-dusk-pink/60"
          >
            <span className="flex h-3.5 items-center gap-[3px]" aria-hidden="true">
              {EQ_BARS.map((bar, idx) => (
                <motion.span
                  key={idx}
                  animate={
                    soundEnabled
                      ? { height: [bar.min, bar.max, bar.min] }
                      : { height: 3 }
                  }
                  transition={
                    soundEnabled
                      ? {
                          duration: bar.duration,
                          repeat: Infinity,
                          repeatType: 'mirror',
                          ease: 'easeInOut',
                        }
                      : { duration: 0.2 }
                  }
                  className={`w-[2px] rounded-full ${
                    soundEnabled ? 'bg-dusk-pink' : 'bg-dusk-muted/60'
                  }`}
                />
              ))}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="pointer-events-none mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-3.5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-[4.75rem] sm:px-6 sm:pb-[4.75rem] sm:pt-16">
        {children}
      </main>

      {/* Bottom-Left Hero Signature (shares layoutId with centered intro hero name for smooth FLIP flight) */}
      {viewMode === '3d' && !showBackToRoom && showSignature && (
        <div className="pointer-events-none fixed bottom-6 left-6 z-30 hidden flex-col gap-1.5 rounded-xl border border-white/[0.07] bg-[#0c0f1c]/65 px-3.5 py-2.5 backdrop-blur-md md:flex">
          <motion.div
            layoutId="hero-signature"
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            className="w-fit whitespace-nowrap font-sans text-[19px] font-bold uppercase leading-[0.9] tracking-[-0.035em] text-dusk-text drop-shadow-[0_2px_10px_rgba(15,18,32,0.8)]"
          >
            {profile.name}
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.35, ease: 'easeOut' }}
            className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-dusk-pink"
          >
            <span className="relative flex h-[7px] w-[7px]" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-dusk-pink opacity-75" />
              <span className="relative inline-flex h-[7px] w-[7px] rounded-full bg-dusk-pink shadow-[0_0_8px_#ff9ebb]" />
            </span>
            <span>Developer · {profile.location}</span>
            <span className="text-dusk-inkText/80">· {timeLabel} IST</span>
            {visitorCount !== null && (
              <span className="text-dusk-inkText/80">· {visitorCount.toLocaleString()} visits</span>
            )}
          </motion.div>
        </div>
      )}

      {/* 3D Pegboard Badge Carousel Controls (#badge-nav) */}
      {badgeNav && badgeNav.total > 0 && (
        <div className="pointer-events-none fixed bottom-[76px] left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={badgeNav.onPrev}
            aria-label="Previous experience badge"
            className="crt-hud pointer-events-auto flex h-9 w-9 items-center justify-center rounded-hud text-dusk-text shadow-hud transition hover:border-dusk-pink/60 hover:text-dusk-pink"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <span className="crt-hud pointer-events-auto flex h-9 items-center rounded-hud px-3.5 tabular-nums text-dusk-inkText shadow-hud">
            {String(badgeNav.current + 1).padStart(2, '0')} /{' '}
            {String(badgeNav.total).padStart(2, '0')}
          </span>

          <button
            type="button"
            onClick={badgeNav.onNext}
            aria-label="Next experience badge"
            className="crt-hud pointer-events-auto flex h-9 w-9 items-center justify-center rounded-hud text-dusk-text shadow-hud transition hover:border-dusk-pink/60 hover:text-dusk-pink"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={badgeNav.onFlip}
            aria-label="Flip active badge"
            className="crt-hud pointer-events-auto flex h-9 items-center gap-1.5 rounded-hud px-3 text-[11px] uppercase tracking-[0.08em] text-dusk-pink shadow-hud transition hover:border-dusk-pink/60"
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Flip</span>
          </button>

          <a
            href={badgeNav.cvUrl}
            download="Raghav-Gupta-CV.pdf"
            className="pointer-events-auto flex h-9 items-center gap-1.5 rounded-hud bg-dusk-pink px-3 text-[11px] font-bold uppercase tracking-[0.08em] text-dusk-screenInk shadow-pill transition hover:brightness-105"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">CV</span>
          </a>
        </div>
      )}

      {/* Drag to Look Around Hint (3D Undocked) */}
      {showExploreHint && (
        <div className="crt-hud pointer-events-none fixed bottom-[76px] left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1 rounded-hud px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-dusk-muted shadow-hud">
          <div className="flex items-center gap-2 text-dusk-text">
            <ChevronLeft className="h-3 w-3 text-dusk-dim" />
            <Mouse className="h-3.5 w-3.5 text-dusk-text" />
            <ChevronRight className="h-3 w-3 text-dusk-dim" />
          </div>
          <span>Drag to look around</span>
        </div>
      )}

      {/* Persistent Bottom-Center Section Dock */}
      <nav
        aria-label="Portfolio sections"
        className={`pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-3 transition-all duration-500 sm:bottom-[max(1rem,env(safe-area-inset-bottom))] ${
          hideChrome ? 'translate-y-4 opacity-0' : 'translate-y-0 opacity-100'
        }`}
      >
        <div
          className={`crt-hud grid w-full max-w-[420px] grid-cols-4 gap-1 rounded-2xl p-[5px] shadow-hud sm:flex sm:w-auto sm:max-w-full sm:items-center sm:gap-0.5 sm:rounded-hud ${
            hideChrome ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          {NAV_SECTIONS.map((section) => {
            const isActive = section.id === activeSection;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onSelectSection(section.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-[10px] px-1 py-1.5 font-mono text-[10px] uppercase tracking-[0.06em] transition-colors sm:min-h-0 sm:flex-row sm:gap-1.5 sm:rounded-[8px] sm:px-4 sm:py-2 sm:text-[12px] sm:tracking-[0.08em] ${
                  isActive
                    ? 'font-bold text-dusk-screenInk'
                    : 'text-dusk-muted hover:text-dusk-text'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="hud-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="crt-pill absolute inset-0 -z-10 rounded-[10px] shadow-pill sm:rounded-[8px]"
                  />
                )}
                <span
                  className={`text-[9px] leading-none ${
                    isActive ? 'text-dusk-screenInk/80' : 'text-dusk-pink/80'
                  }`}
                >
                  {section.index}
                </span>
                <span className="truncate leading-tight">{section.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
