import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Box, GitBranch, Layers, MapPin, Move, Volume2, VolumeX } from 'lucide-react';
import { useIstClock } from '../hooks/useIstClock';
import { NAV_SECTIONS, type SectionId, type ViewMode } from '../types/portfolio';

interface HudShellProps {
  activeSection: SectionId | null;
  onSelectSection: (section: SectionId) => void;
  viewMode: ViewMode;
  onToggleViewMode: () => void;
  canUse3d?: boolean;
  showBackToRoom?: boolean;
  onBackToRoom?: () => void;
  showExploreHint?: boolean;
  visitorCount?: number | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  children: ReactNode;
}

const EQ_BARS = [
  { min: 4, max: 10, duration: 0.75 },
  { min: 6, max: 12, duration: 0.58 },
  { min: 5, max: 11, duration: 0.82 },
  { min: 3, max: 8, duration: 0.64 },
];

export function HudShell({
  activeSection,
  onSelectSection,
  viewMode,
  onToggleViewMode,
  canUse3d = true,
  showBackToRoom = false,
  onBackToRoom,
  showExploreHint = false,
  visitorCount = null,
  soundEnabled,
  onToggleSound,
  children,
}: HudShellProps) {
  const { dateLabel, timeLabel } = useIstClock();

  return (
    <div className="pointer-events-none relative flex min-h-screen flex-col justify-between overflow-x-hidden">
      {/* Persistent Top HUD */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-2 p-2.5 sm:p-4"
      >
        <div className="crt-hud pointer-events-auto flex min-w-0 items-center gap-2 rounded-hud px-2.5 py-1.5 shadow-hud sm:gap-2.5 sm:px-3.5 sm:py-2">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-dusk-pink opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-dusk-pink" />
            </span>
            <span className="whitespace-nowrap font-sans text-[11px] font-bold uppercase tracking-[0.1em] text-dusk-text sm:text-sm sm:tracking-[0.14em]">
              <span className="sm:hidden">Raghav</span>
              <span className="hidden sm:inline">Raghav Gupta</span>
            </span>
          </div>

          <span className="hidden h-3.5 w-px shrink-0 bg-white/10 md:inline-block" aria-hidden="true" />

          <div className="hidden items-center gap-1.5 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.12em] text-dusk-muted md:flex">
            <MapPin className="h-3 w-3 shrink-0 text-dusk-amber" />
            <span>Kota, IN</span>
          </div>

          <span className="h-3 w-px shrink-0 bg-white/10 sm:h-3.5" aria-hidden="true" />

          <div
            className="shrink-0 whitespace-nowrap font-mono text-[10px] tracking-[0.06em] text-dusk-inkText sm:text-[11px] sm:tracking-[0.1em]"
            aria-label="Current local time in Kota, India"
          >
            <span className="hidden text-dusk-dim lg:inline">{dateLabel} · </span>
            <span className="tabular-nums text-dusk-pink">{timeLabel}</span>
            <span className="ml-1 text-dusk-dim">IST</span>
          </div>

          {visitorCount !== null && (
            <>
              <span className="hidden h-3.5 w-px shrink-0 bg-white/10 lg:inline-block" aria-hidden="true" />
              <span
                className="hidden whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.1em] text-dusk-teal lg:inline"
                title="Total visits tracked via Cloudflare KV"
              >
                {visitorCount.toLocaleString()} visits
              </span>
            </>
          )}
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <a
            href="https://github.com/raghavgupta000001"
            target="_blank"
            rel="noreferrer"
            className="crt-hud flex h-8 items-center gap-1.5 rounded-hud px-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-dusk-muted shadow-hud transition hover:border-dusk-pink/50 hover:text-dusk-text sm:h-9 sm:gap-2 sm:px-3"
            aria-label="Raghav Gupta on GitHub"
          >
            <GitBranch className="h-3.5 w-3.5 text-dusk-pink" />
            <span className="hidden lg:inline">raghavgupta000001</span>
            <ArrowUpRight className="hidden h-3 w-3 text-dusk-dim lg:inline" />
          </a>

          <button
            type="button"
            onClick={onToggleViewMode}
            disabled={!canUse3d && viewMode === 'flat'}
            aria-pressed={viewMode === 'flat'}
            className="crt-hud flex h-8 items-center gap-1.5 rounded-hud px-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-dusk-text shadow-hud transition hover:border-dusk-pink/60 disabled:cursor-not-allowed disabled:opacity-50 sm:h-9 sm:gap-2 sm:px-3.5 sm:text-[11px] sm:tracking-[0.12em]"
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
                <span className="sm:hidden">3D</span>
              </>
            ) : (
              <>
                <Layers className="h-3.5 w-3.5 text-dusk-teal" />
                <span className="hidden sm:inline">Flat View</span>
                <span className="sm:hidden">Flat</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute desk audio' : 'Unmute desk audio'}
            title={soundEnabled ? 'Sound on (click to mute)' : 'Sound muted (click to unmute)'}
            className="crt-hud flex h-8 items-center gap-1.5 rounded-hud px-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-dusk-text shadow-hud transition hover:border-dusk-pink/60 sm:h-9 sm:gap-2 sm:px-3"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-dusk-pink" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-dusk-dim" />
            )}
            <span className="hidden h-3 items-end gap-[2px] sm:flex" aria-hidden="true">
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
                    soundEnabled ? 'bg-dusk-pink' : 'bg-dusk-dim/50'
                  }`}
                />
              ))}
            </span>
          </button>
        </div>
      </motion.header>

      {/* Back to Room Control (3D Docked) */}
      {showBackToRoom && onBackToRoom && (
        <button
          type="button"
          onClick={onBackToRoom}
          className="crt-hud pointer-events-auto fixed left-3 top-14 z-40 flex items-center gap-2 rounded-hud px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-dusk-text shadow-hud transition hover:border-dusk-pink/60 hover:text-dusk-pink sm:left-4 sm:top-[4.25rem]"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-dusk-pink" />
          <span>Back to the room</span>
        </button>
      )}

      {/* Room Explore Hint (3D Undocked) */}
      {showExploreHint && (
        <div className="crt-hud pointer-events-none fixed bottom-20 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-hud px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-dusk-muted shadow-hud">
          <Move className="h-3 w-3 text-dusk-pink" />
          <span>Drag to look around · Click glowing markers</span>
        </div>
      )}

      {/* Main Content Stage */}
      <main className="pointer-events-none mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-3.5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-16 sm:px-6 sm:pb-28 sm:pt-24">
        {children}
      </main>

      {/* Persistent Bottom HUD Dock */}
      <motion.nav
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        aria-label="Portfolio sections"
        className="pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-2.5 sm:bottom-4 sm:px-3"
      >
        <div className="crt-hud pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-2xl p-1 shadow-hud sm:gap-1 sm:rounded-hud sm:p-1.5">
          {NAV_SECTIONS.map((section) => {
            const isActive = section.id === activeSection;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onSelectSection(section.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex shrink-0 items-center gap-1 rounded-[9px] px-2.5 py-2 font-mono text-[10px] uppercase tracking-[0.06em] transition-colors sm:gap-1.5 sm:px-4 sm:text-xs sm:tracking-[0.08em] ${
                  isActive
                    ? 'font-bold text-dusk-pinkInk'
                    : 'text-dusk-muted hover:text-dusk-text'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="hud-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="crt-pill absolute inset-0 -z-10 rounded-[9px] shadow-pill"
                  />
                )}
                <span className={`text-[8px] sm:text-[9px] ${isActive ? 'opacity-75' : 'text-dusk-dim'}`}>
                  {section.index}
                </span>
                <span>{section.label}</span>
              </button>
            );
          })}
        </div>
      </motion.nav>
    </div>
  );
}
