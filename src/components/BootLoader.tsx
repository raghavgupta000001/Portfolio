import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface BootLoaderProps {
  onEnterWithSound: () => void;
  onEnterWithout: () => void;
}

interface TelemetryLine {
  threshold: number;
  text: string;
}

const TELEMETRY_LINES: TelemetryLine[] = [
  { threshold: 10, text: 'dataset: the room, the city, his desk (14 shards)' },
  { threshold: 25, text: 'epoch 1/6 loss 1.541 acc 0.59 val ✓' },
  { threshold: 42, text: 'epoch 2/6 loss 0.896 acc 0.74 val ✓' },
  { threshold: 58, text: 'epoch 3/6 loss 0.532 acc 0.83 val ✓' },
  { threshold: 74, text: 'epoch 4/6 loss 0.348 acc 0.89 val ✓' },
  { threshold: 88, text: 'epoch 5/6 loss 0.243 acc 0.92 val ✓' },
  { threshold: 100, text: 'epoch 6/6 loss 0.174 acc 0.94 val ✓' },
];

const CURVE_POINTS: Array<[number, number]> = [
  [0, 12],
  [56, 28],
  [118, 42],
  [185, 55],
  [255, 62],
  [340, 68],
  [445, 74],
  [560, 77],
];

function sampleCurvePoints(progress: number): { polyline: string; tip: [number, number] } {
  const maxX = (Math.max(4, progress) / 100) * 560;
  const pts: Array<[number, number]> = [];

  for (let i = 0; i < CURVE_POINTS.length; i += 1) {
    const [x, y] = CURVE_POINTS[i];
    if (x <= maxX) {
      pts.push([x, y]);
    } else {
      const prev = CURVE_POINTS[Math.max(0, i - 1)];
      const span = Math.max(1, x - prev[0]);
      const t = (maxX - prev[0]) / span;
      const interpY = prev[1] + (y - prev[1]) * t;
      pts.push([maxX, interpY]);
      break;
    }
  }

  const tip = pts[pts.length - 1] ?? [0, 12];
  return {
    polyline: pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' '),
    tip,
  };
}

export function BootLoader({ onEnterWithSound, onEnterWithout }: BootLoaderProps) {
  const prefersReducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(prefersReducedMotion ? 100 : 0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setProgress(100);
      return;
    }

    const start = performance.now();
    const duration = 1550;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - ratio, 2);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReducedMotion]);

  const isComplete = progress >= 100;
  const { polyline, tip } = useMemo(() => sampleCurvePoints(progress), [progress]);
  const currentLoss = (1.54 - (progress / 100) * 1.366).toFixed(3);
  const currentStep = Math.round((progress / 100) * 6000);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0b0e17] px-5 py-6 sm:px-6 sm:py-8"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 45%, rgba(0, 0, 0, 0) 40%, rgba(0, 0, 0, 0.55) 100%)',
      }}
    >
      {/* Subtle full-screen CRT scanline overlay */}
      <div className="crt-scanlines pointer-events-none fixed inset-0" aria-hidden="true" />

      <div className="relative z-10 flex w-full max-w-[560px] flex-col gap-4 font-mono text-[12px] sm:text-[13px]">
        {/* Command Prompt */}
        <div className="text-dusk-text">
          <span className="mr-2 text-dusk-dim">$</span>
          <span>./boot --user </span>
          <span className="text-dusk-pink">raghav</span>
          <span> --env ./desk</span>
        </div>

        {/* Loss Curve Chart */}
        <div className="space-y-1.5">
          <svg
            viewBox="0 0 560 90"
            className="h-[84px] w-full overflow-visible"
            aria-hidden="true"
          >
            {[22, 45, 68].map((y) => (
              <line
                key={y}
                x1="0"
                y1={y}
                x2="560"
                y2={y}
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="1"
              />
            ))}
            <polyline
              fill="none"
              stroke="#ff9ebb"
              strokeWidth="1.75"
              points={polyline}
              style={{ filter: 'drop-shadow(0 0 5px rgba(255, 158, 187, 0.65))' }}
            />
            <circle cx={tip[0]} cy={tip[1]} r="2.8" fill="#ffffff" />
          </svg>

          <div className="flex items-center justify-between text-[11px] text-dusk-dim">
            <span>loss</span>
            <span className="tabular-nums text-dusk-inkText">{currentLoss}</span>
          </div>
        </div>

        {/* Telemetry Log Lines */}
        <ol className="space-y-1 text-[11px] leading-relaxed sm:text-[12px]">
          {TELEMETRY_LINES.map((line, idx) => {
            const visible = progress >= line.threshold;
            const isLast = idx === TELEMETRY_LINES.length - 1;
            if (!visible && idx > 0) return null;

            return (
              <li
                key={line.text}
                className={`flex items-center gap-3 ${
                  visible ? 'opacity-100' : 'opacity-40'
                }`}
              >
                <span className="shrink-0 text-[#39ff88]">[ OK ]</span>
                <span className="text-[#c9c3d6]">
                  {line.text}
                  {isLast && isComplete && (
                    <motion.span
                      aria-hidden="true"
                      animate={{ opacity: [1, 0, 1] }}
                      transition={{ duration: 0.85, repeat: Infinity }}
                      className="ml-1.5 inline-block h-[1.05em] w-[0.55em] translate-y-[2px] bg-dusk-pink"
                    />
                  )}
                </span>
              </li>
            );
          })}
        </ol>

        {/* Step Counter */}
        <div className="text-[11px] tabular-nums text-dusk-dim">
          step {currentStep}/6000 · {isComplete ? '0.0k tok/s · gpu 0%' : '12.4k tok/s · gpu 94%'}
        </div>

        {/* Status + Segmented Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em]">
            <span className="text-dusk-pink">{isComplete ? 'converged' : 'booting'}</span>
            <span className="tabular-nums text-dusk-inkText">{progress}%</span>
          </div>
          <div className="segmented-bar-mask h-2 w-full overflow-hidden rounded-sm bg-white/10">
            <div
              className="h-full bg-dusk-pink transition-[width] duration-75"
              style={{
                width: `${progress}%`,
                boxShadow: '0 0 12px rgba(255, 158, 187, 0.8)',
              }}
            />
          </div>
        </div>

        {/* Entry Buttons */}
        <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            disabled={!isComplete}
            onClick={onEnterWithSound}
            className="flex min-h-[42px] flex-1 items-center justify-center rounded-[12px] bg-dusk-pink px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-dusk-screenInk transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-35"
          >
            Enter with sound
          </button>

          <button
            type="button"
            disabled={!isComplete}
            onClick={onEnterWithout}
            className="flex min-h-[42px] flex-1 items-center justify-center rounded-[12px] border border-dusk-pink/35 bg-transparent px-5 py-2.5 font-mono text-xs uppercase tracking-[0.1em] text-dusk-text transition hover:border-dusk-pink/70 hover:bg-dusk-pink/10 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-35"
          >
            Enter without
          </button>
        </div>
      </div>
    </motion.div>
  );
}
