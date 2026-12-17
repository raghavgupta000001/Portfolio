import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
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
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 1550;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      // Ease out slightly so early telemetry pops quickly and 100% settles cleanly
      const eased = 1 - Math.pow(1 - ratio, 2.1);
      const next = Math.round(eased * 100);
      setProgress(next);

      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const isComplete = progress >= 100;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.015 }}
      transition={{ duration: 0.35, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-dusk-inkDeep p-4"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 45%, rgba(255, 158, 187, 0.08), rgba(0, 0, 0, 0.55) 70%)',
      }}
    >
      <div className="os-window-active w-full max-w-xl overflow-hidden rounded-os shadow-os">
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
        <div className="bg-dusk-terminal/95 p-5 sm:p-7">
          <div className="flex items-center justify-between gap-4 font-mono text-xs sm:text-sm">
            <div className="truncate text-dusk-text">
              <span className="text-dusk-pink">$</span> ./boot --user raghav --env ./desk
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
                <li
                  key={line.label}
                  className={`flex items-start gap-2.5 transition-opacity duration-200 ${
                    visible ? 'opacity-100' : 'opacity-20'
                  }`}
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
                </li>
              );
            })}
          </ul>

          {/* Entry Actions */}
          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-dusk-dim">
              {isComplete ? 'audio optional · web audio api' : 'initializing desk session...'}
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={!isComplete}
                onClick={onEnterWithSound}
                className="crt-pill flex items-center justify-center gap-2 rounded-hud px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-dusk-pinkInk shadow-pill transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Enter with sound</span>
              </button>

              <button
                type="button"
                disabled={!isComplete}
                onClick={onEnterWithout}
                className="crt-hud flex items-center justify-center gap-2 rounded-hud px-4 py-2.5 font-mono text-xs uppercase tracking-[0.08em] text-dusk-muted shadow-hud transition hover:border-dusk-pink/50 hover:text-dusk-text disabled:cursor-not-allowed disabled:opacity-40"
              >
                <VolumeX className="h-3.5 w-3.5" />
                <span>Enter without</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

