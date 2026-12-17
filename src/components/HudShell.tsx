import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Box, GitBranch, Layers, MapPin, Volume2, VolumeX } from 'lucide-react';
import { useIstClock } from '../hooks/useIstClock';
import { NAV_SECTIONS, type SectionId, type ViewMode } from '../types/portfolio';

interface HudShellProps {
  activeSection: SectionId;
  onSelectSection: (section: SectionId) => void;
  viewMode: ViewMode;
  onToggleViewMode: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  children: ReactNode;
}

export function HudShell({
  activeSection,
  onSelectSection,
  viewMode,
  onToggleViewMode,
  soundEnabled,
  onToggleSound,
  children,
}: HudShellProps) {
  const { dateLabel, timeLabel } = useIstClock();

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-hidden">
      {/* Persistent Top HUD */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-wrap items-center justify-between gap-2.5 p-3 sm:p-4">
        <div className="crt-hud pointer-events-auto flex items-center gap-3 rounded-hud px-3.5 py-2 shadow-hud">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-dusk-pink opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-dusk-pink" />
            </span>
            <span className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-dusk-text sm:text-sm">
              Raghav Gupta
            </span>
          </div>

          <span className="hidden h-3.5 w-px bg-white/10 sm:inline-block" aria-hidden="true" />

          <div className="hidden items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-dusk-muted sm:flex">
            <MapPin className="h-3 w-3 text-dusk-amber" />
            <span>Kota, IN</span>
          </div>

          <span className="h-3.5 w-px bg-white/10" aria-hidden="true" />

          <div
            className="font-mono text-[11px] tracking-[0.12em] text-dusk-inkText"
            aria-label="Current local time in Kota, India"
          >
            <span className="hidden text-dusk-dim md:inline">{dateLabel} · </span>
            <span className="text-dusk-pink">{timeLabel}</span>
            <span className="ml-1 text-dusk-dim">IST</span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <a
            href="https://github.com/raghavgupta000001"
            target="_blank"
            rel="noreferrer"
            className="crt-hud flex h-9 items-center gap-2 rounded-hud px-3 font-mono text-[11px] uppercase tracking-[0.12em] text-dusk-muted shadow-hud transition hover:border-dusk-pink/50 hover:text-dusk-text"
            aria-label="Raghav Gupta on GitHub"
          >
            <GitBranch className="h-3.5 w-3.5 text-dusk-pink" />
            <span className="hidden md:inline">raghavgupta000001</span>
            <ArrowUpRight className="h-3 w-3 text-dusk-dim" />
          </a>

          <button
            type="button"
            onClick={onToggleViewMode}
            aria-pressed={viewMode === 'flat'}
            className="crt-hud flex h-9 items-center gap-2 rounded-hud px-3.5 font-mono text-[11px] uppercase tracking-[0.12em] text-dusk-text shadow-hud transition hover:border-dusk-pink/60"
            title="Switch between 3D Room and Flat View"
          >
            {viewMode === '3d' ? (
              <>
                <Box className="h-3.5 w-3.5 text-dusk-pink" />
                <span>3D Room</span>
              </>
            ) : (
              <>
                <Layers className="h-3.5 w-3.5 text-dusk-teal" />
                <span>Flat View</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute desk audio' : 'Unmute desk audio'}
            title={soundEnabled ? 'Sound on (click to mute)' : 'Sound muted (click to unmute)'}
            className="crt-hud flex h-9 items-center gap-2 rounded-hud px-3 font-mono text-[11px] uppercase tracking-[0.12em] text-dusk-text shadow-hud transition hover:border-dusk-pink/60"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-dusk-pink" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-dusk-dim" />
            )}
            <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
              {[0.55, 0.95, 0.7, 0.45].map((height, idx) => (
                <span
                  key={idx}
                  className={`w-[2px] rounded-full transition-all duration-200 ${
                    soundEnabled ? 'bg-dusk-pink' : 'bg-dusk-dim/50'
                  }`}
                  style={{ height: soundEnabled ? `${Math.round(height * 12)}px` : '3px' }}
                />
              ))}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 pb-28 pt-20 sm:px-6 sm:pt-24">
        {children}
      </main>

      {/* Persistent Bottom HUD Dock */}
      <nav
        aria-label="Portfolio sections"
        className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex justify-center px-3 sm:bottom-4"
      >
        <div className="crt-hud pointer-events-auto flex items-center gap-1 rounded-2xl p-1.5 shadow-hud sm:rounded-hud">
          {NAV_SECTIONS.map((section) => {
            const isActive = section.id === activeSection;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onSelectSection(section.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex items-center gap-1.5 rounded-[9px] px-3 py-2 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors sm:px-4 sm:text-xs ${
                  isActive
                    ? 'text-dusk-pinkInk font-bold'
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
                <span className={`text-[9px] ${isActive ? 'opacity-75' : 'text-dusk-dim'}`}>
                  {section.index}
                </span>
                <span>{section.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
