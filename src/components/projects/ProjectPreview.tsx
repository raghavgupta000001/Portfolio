import { motion } from 'framer-motion';
import { Activity, Cpu, Play, Sparkles } from 'lucide-react';
import type { ProjectItem } from '../../data/projects';

interface ProjectPreviewProps {
  project: ProjectItem;
  videoUrl?: string;
}

function TraceOpsPreview() {
  const spans = [
    { label: 'gateway.http', ms: '112ms', width: '92%', offset: '0%', color: 'bg-dusk-pink' },
    { label: 'auth.verify', ms: '18ms', width: '24%', offset: '6%', color: 'bg-dusk-teal' },
    { label: 'db.query', ms: '34ms', width: '38%', offset: '28%', color: 'bg-dusk-amber' },
    { label: 'trace.flush', ms: '11ms', width: '18%', offset: '68%', color: 'bg-dusk-pinkSoft' },
  ];

  return (
    <div className="flex h-full flex-col justify-between gap-1.5 p-3 font-mono text-[10px]">
      <div className="flex items-center justify-between text-dusk-dim">
        <span className="flex items-center gap-1.5 text-dusk-pink">
          <Activity className="h-3 w-3" />
          <span>trace_id: 99a4f2 · p99 112ms</span>
        </span>
        <span className="rounded bg-[#39ff88]/15 px-1.5 py-0.5 text-[9px] text-[#39ff88]">
          200 OK
        </span>
      </div>

      <div className="space-y-1.5">
        {spans.map((span, idx) => (
          <div key={span.label} className="space-y-0.5">
            <div className="flex justify-between text-[9px] text-dusk-muted">
              <span>{span.label}</span>
              <span className="tabular-nums text-dusk-inkText">{span.ms}</span>
            </div>
            <div className="relative h-1.5 w-full overflow-hidden rounded bg-white/5">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: [0.85, 1, 0.9, 1] }}
                transition={{
                  duration: 2.6,
                  delay: idx * 0.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                style={{ left: span.offset, width: span.width, transformOrigin: 'left' }}
                className={`absolute inset-y-0 rounded ${span.color}`}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-white/10 pt-1 text-[9px] text-dusk-dim">
        <span>ring-buffer: 1.4% cpu</span>
        <span>4 spans · live stream</span>
      </div>
    </div>
  );
}

function EigenPreview() {
  const modes = [
    { label: 'λ₁', value: '4.820', pct: 88, color: 'bg-dusk-pink' },
    { label: 'λ₂', value: '2.145', pct: 52, color: 'bg-dusk-amber' },
    { label: 'λ₃', value: '0.618', pct: 24, color: 'bg-dusk-teal' },
  ];

  return (
    <div className="flex h-full flex-col justify-between gap-1.5 p-3 font-mono text-[10px]">
      <div className="flex items-center justify-between text-dusk-dim">
        <span className="text-dusk-teal">A · v = λ · v</span>
        <span className="text-[9px] text-dusk-amber">Float64Array[3×3]</span>
      </div>

      <div className="grid grid-cols-3 gap-1 rounded border border-white/10 bg-black/30 p-1.5 text-center text-[10px] tabular-nums text-dusk-inkText">
        {['3.40', '1.12', '0.08', '1.12', '2.85', '0.44', '0.08', '0.44', '1.33'].map((val, i) => (
          <motion.span
            key={i}
            animate={{ opacity: [0.65, 1, 0.65] }}
            transition={{ duration: 2.4, delay: i * 0.12, repeat: Infinity }}
            className="rounded bg-white/[0.04] py-0.5"
          >
            {val}
          </motion.span>
        ))}
      </div>

      <div className="space-y-1">
        {modes.map((mode, idx) => (
          <div key={mode.label} className="flex items-center gap-2 text-[9px]">
            <span className="w-4 text-dusk-muted">{mode.label}</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <motion.div
                animate={{ width: [`${mode.pct - 8}%`, `${mode.pct}%`, `${mode.pct - 8}%`] }}
                transition={{ duration: 2.8, delay: idx * 0.25, repeat: Infinity }}
                className={`h-full rounded-full ${mode.color}`}
              />
            </div>
            <span className="w-9 text-right tabular-nums text-dusk-inkText">{mode.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AuraAiPreview() {
  return (
    <div className="flex h-full flex-col justify-between gap-1.5 p-3 font-mono text-[10px]">
      <div className="flex items-center justify-between text-dusk-dim">
        <span className="flex items-center gap-1.5 text-dusk-pink">
          <Sparkles className="h-3 w-3" />
          <span>aura://context-router</span>
        </span>
        <span className="text-[9px] text-dusk-teal">sse · 64 tok/s</span>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-1.5">
        <div className="rounded border border-white/10 bg-white/[0.04] px-2 py-1.5 text-[10px] text-dusk-muted">
          <span className="text-dusk-amber">ctx:</span> 3 workspace chunks (1.2k tok)
        </div>
        <div className="rounded border border-dusk-pink/30 bg-dusk-pink/10 px-2 py-1.5 text-dusk-inkText">
          <div className="flex items-center gap-1.5 text-dusk-pink">
            <motion.span
              animate={{ scale: [1, 1.35, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              className="h-1.5 w-1.5 rounded-full bg-dusk-pink"
            />
            <span className="text-[9px] uppercase tracking-[0.12em]">streaming response</span>
          </div>
          <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-dusk-text">
            Trimmed redundant imports &amp; preserved deterministic constraints.
          </p>
        </div>
      </div>

      <div className="flex justify-between border-t border-white/10 pt-1 text-[9px] text-dusk-dim">
        <span>budget: 1,240 / 4,096</span>
        <span>local index warm</span>
      </div>
    </div>
  );
}

function X86ToArmPreview() {
  const pairs = [
    { x86: 'MOV RAX, [RBP-8]', arm: 'LDR X0, [X29, #-8]' },
    { x86: 'ADD RAX, RBX', arm: 'ADD X0, X0, X1' },
    { x86: 'CMP RAX, 0', arm: 'CMP X0, #0' },
  ];

  return (
    <div className="flex h-full flex-col justify-between gap-1.5 p-3 font-mono text-[10px]">
      <div className="flex items-center justify-between text-dusk-dim">
        <span className="flex items-center gap-1.5 text-dusk-amber">
          <Cpu className="h-3 w-3" />
          <span>x86-64 → AArch64</span>
        </span>
        <span className="text-[9px] text-dusk-teal">NZCV pass</span>
      </div>

      <div className="space-y-1">
        {pairs.map((row, idx) => (
          <motion.div
            key={row.x86}
            animate={{ borderColor: ['rgba(255,255,255,0.08)', 'rgba(255,158,187,0.4)', 'rgba(255,255,255,0.08)'] }}
            transition={{ duration: 3, delay: idx * 0.7, repeat: Infinity }}
            className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 rounded border bg-black/30 px-2 py-1 text-[9px]"
          >
            <span className="truncate text-dusk-muted">{row.x86}</span>
            <span className="text-dusk-pink">→</span>
            <span className="truncate text-right text-dusk-teal">{row.arm}</span>
          </motion.div>
        ))}
      </div>

      <div className="flex justify-between border-t border-white/10 pt-1 text-[9px] text-dusk-dim">
        <span>RAX↦X0 · RBP↦X29</span>
        <span>0 flag clobbers</span>
      </div>
    </div>
  );
}

export function ProjectPreview({ project, videoUrl }: ProjectPreviewProps) {
  const resolvedVideoUrl = videoUrl ?? project.videoUrl;

  if (resolvedVideoUrl) {
    return (
      <div className="relative h-full min-h-[168px] overflow-hidden rounded-md border border-white/10 bg-dusk-terminal">
        <video
          src={resolvedVideoUrl}
          autoPlay
          loop
          muted
          playsInline
          className="h-full w-full object-cover"
        />
        <span className="crt-hud absolute bottom-2 right-2 flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] text-dusk-pink">
          <Play className="h-2.5 w-2.5" />
          <span>demo.mp4</span>
        </span>
      </div>
    );
  }

  return (
    <div className="relative h-full min-h-[168px] overflow-hidden rounded-md border border-white/10 bg-[#0b0d15]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 80% 15%, rgba(255, 158, 187, 0.16), transparent 55%)',
        }}
      />
      <div className="relative h-full">
        {project.previewKind === 'traceops99' && <TraceOpsPreview />}
        {project.previewKind === 'eigen' && <EigenPreview />}
        {project.previewKind === 'aura-ai' && <AuraAiPreview />}
        {project.previewKind === 'x86-to-arm' && <X86ToArmPreview />}
      </div>
    </div>
  );
}
