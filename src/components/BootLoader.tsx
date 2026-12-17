import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Terminal, Volume2, VolumeX } from 'lucide-react';

interface BootLoaderProps {
  onEnterWithSound: () => void;
  onEnterWithout: () => void;
}

interface TelemetryLine {
  threshold: number;
  label: string;
  detail: string;
}

const TELEMETRY_LINES: TelemetryLine[] = [
  { threshold: 12, label: 'runtime', detail: 'mounting raghavgupta.tech · static /dist' },
  { threshold: 34, label: 'theme', detail: 'loading dusk-crt palette (#0f1220 / #ff9ebb)' },
  { threshold: 58, label: 'locale', detail: 'syncing clock · kota, india (asia/kolkata)' },
  { threshold: 80, label: 'audio', detail: 'priming web-audio synth · lo-fi hum + key click' },
  { threshold: 100, label: 'ready', detail: 'workspace ./desk online · awaiting input' },
];

export function BootLoader({ onEnterWithSound, onEnterWithout }: BootLoaderProps) {
  const prefersReducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(prefersReducedMotion ? 100 : 0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setProgress(100);
      return;
    }

    const start = performance.now();
    const duration = 1450;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - ratio, 2.1);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReducedMotion]);

  const isComplete = progress >= 100;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.015 }}
      transition={{ duration: 0.32, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-dusk-inkDeep px-3 py-6 sm:p-6"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 45%, rgba(255, 158, 187, 0.09), rgba(0, 0, 0, 0.62) 70%)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.32, ease: 'easeOut' }}
        className="os-window-active w-full max-w-xl overflow-hidden rounded-os shadow-os"
      >
        {/* Titlebar */}
        <div className="flex h-9 items-center justify-between border-b border-black/40 bg-dusk-titlebar px-3.5">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.06em] text-dusk-inkText">
            <Terminal className="h-3.5 w-3.5 text-dusk-pink" />
            <span>boot://raghavgupta.tech</span>
          </div>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#3b3b50]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#3b3b50]" />
            <span className="h-2.5 w-2.5 rounded-full bg-dusk-pink/80" />
          </div>
        </div>

        {/* Terminal Body */}
        <div className="bg-dusk-terminal/95 p-4 sm:p-7">
          <div className="flex items-center justify-between gap-3 font-mono text-[11px] sm:text-sm">
            <div className="flex min-w-0 items-center gap-1.5 truncate text-dusk-text">
              <span className="text-dusk-pink">$</span>
              <span className="truncate">./boot --user raghav --env ./desk</span>
              {!isComplete && (
                <motion.span
                  aria-hidden="true"
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                  className="inline-block h-3.5 w-1.5 shrink-0 bg-dusk-pink"
                />
              )}
            </div>
            <span className="shrink-0 font-bold tabular-nums text-dusk-amber">
              {String(progress).padStart(3, '0')}%
            </span>
          </div>

          {/* Progress Bar */}
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-dusk-pink via-dusk-amber to-dusk-teal transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Live Telemetry */}
          <ul className="mt-5 space-y-2 font-mono text-[11px] leading-relaxed sm:text-xs">
            {TELEMETRY_LINES.map((line) => {
              const visible = progress >= line.threshold;
              return (
                <motion.li
                  key={line.label}
                  initial={false}
                  animate={{
                    opacity: visible ? 1 : 0.22,
                    x: visible ? 0 : -4,
                  }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="flex items-start gap-2 sm:gap-2.5"
                >
                  <span
                    className={
                      visible ? 'shrink-0 text-[#39ff88]' : 'shrink-0 text-dusk-dim'
                    }
                  >
                    {visible ? '[ OK ]' : '[ .. ]'}
                  </span>
                  <span className="text-dusk-muted">
                    <span className="text-dusk-inkText">{line.label}:</span> {line.detail}
                  </span>
                </motion.li>
              );
            })}
          </ul>

          {/* Entry Actions */}
          <motion.div
            initial={false}
            animate={{ opacity: isComplete ? 1 : 0.55, y: isComplete ? 0 : 3 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-dusk-dim sm:text-[11px]">
              {isComplete ? 'audio optional · web audio api' : 'initializing desk session...'}
            </p>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2.5">
              <button
                type="button"
                disabled={!isComplete}
                onClick={onEnterWithSound}
                className="crt-pill flex min-h-[42px] w-full items-center justify-center gap-2 rounded-hud px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-dusk-pinkInk shadow-pill transition hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Enter with sound</span>
              </button>

              <button
                type="button"
                disabled={!isComplete}
                onClick={onEnterWithout}
                className="crt-hud flex min-h-[42px] w-full items-center justify-center gap-2 rounded-hud px-4 py-2.5 font-mono text-xs uppercase tracking-[0.08em] text-dusk-muted shadow-hud transition hover:border-dusk-pink/50 hover:text-dusk-text active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
              >
                <VolumeX className="h-3.5 w-3.5" />
                <span>Enter without</span>
              </button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
