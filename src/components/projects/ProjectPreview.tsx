import { motion } from 'framer-motion';
import { Activity, Cpu, Play, Sparkles } from 'lucide-react';
import type { ProjectItem } from '../../data/projects';

interface ProjectPreviewProps {
  project: ProjectItem;
  videoUrl?: string;
  expanded?: boolean;
}

function TraceOpsPreview({ expanded }: { expanded?: boolean }) {
  const spans = [
    { label: 'gateway.http', ms: '112 ms', width: '88%', offset: '0%', color: 'bg-dusk-pink' },
    { label: 'db.query', ms: '34 ms', width: '42%', offset: '24%', color: 'bg-dusk-amber' },
    { label: 'trace.flush', ms: '11 ms', width: '24%', offset: '62%', color: 'bg-dusk-teal' },
  ];

  return (
    <div
      className={`flex h-full flex-col justify-between font-mono ${
        expanded ? 'gap-2 p-4 text-xs' : 'gap-1 p-2 text-[10.5px]'
      }`}
    >
      <div className="flex items-center justify-between text-dusk-muted">
        <span className="flex items-center gap-1.5 font-semibold text-dusk-pink">
          <Activity className="h-3.5 w-3.5" />
          <span>p99 112ms</span>
        </span>
        <span className="rounded bg-[#39ff88]/15 px-1.5 py-0.5 text-[9.5px] font-bold text-[#39ff88]">
          200 OK
        </span>
      </div>

      <div className={expanded ? 'space-y-2' : 'space-y-1'}>
        {spans.map((span, idx) => (
          <div key={span.label} className="space-y-0.5">
            <div className="flex justify-between text-[10.5px] text-dusk-inkText">
              <span>{span.label}</span>
              <span className="tabular-nums text-dusk-muted">{span.ms}</span>
            </div>
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: [0.88, 1, 0.92, 1] }}
                transition={{
                  duration: 2.6,
                  delay: idx * 0.22,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                style={{ left: span.offset, width: span.width, transformOrigin: 'left' }}
                className={`absolute inset-y-0 rounded-full ${span.color}`}
              />
            </div>
          </div>
        ))}
      </div>

      {expanded && (
        <div className="flex items-center justify-between border-t border-white/10 pt-1.5 text-[10px] text-dusk-dim">
          <span>ring-buffer: 1.4% cpu</span>
          <span>live waterfall</span>
        </div>
      )}
    </div>
  );
}

function EigenPreview({ expanded }: { expanded?: boolean }) {
  const modes = [
    { label: 'λ₁', value: '4.820', pct: 88, color: 'bg-dusk-pink' },
    { label: 'λ₂', value: '2.145', pct: 54, color: 'bg-dusk-amber' },
    { label: 'λ₃', value: '0.618', pct: 28, color: 'bg-dusk-teal' },
  ];

  return (
    <div
      className={`flex h-full flex-col justify-between font-mono ${
        expanded ? 'gap-2 p-4 text-xs' : 'gap-1 p-2 text-[10.5px]'
      }`}
    >
      <div className="flex items-center justify-between text-dusk-muted">
        <span className="font-semibold text-dusk-teal">A · v = λ · v</span>
        <span className="text-[10px] text-dusk-amber">Float64Array[3×3]</span>
      </div>

      <div className="grid grid-cols-3 gap-1 rounded-md border border-white/10 bg-black/35 p-1 text-center text-[10.5px] font-medium tabular-nums text-dusk-inkText">
        {(expanded
          ? ['3.40', '1.12', '0.08', '1.12', '2.85', '0.44']
          : ['3.40', '2.85', '1.33']
        ).map((val, i) => (
          <motion.span
            key={i}
            animate={{ opacity: [0.72, 1, 0.72] }}
            transition={{ duration: 2.4, delay: i * 0.14, repeat: Infinity }}
            className="rounded bg-white/[0.05] py-0.5"
          >
            {val}
          </motion.span>
        ))}
      </div>

      <div className={expanded ? 'space-y-1.5' : 'space-y-0.5'}>
        {(expanded ? modes : modes.slice(0, 2)).map((mode, idx) => (
          <div key={mode.label} className="flex items-center gap-2 text-[10.5px]">
            <span className="w-5 text-dusk-muted">{mode.label}</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <motion.div
                animate={{ width: [`${mode.pct - 8}%`, `${mode.pct}%`, `${mode.pct - 8}%`] }}
                transition={{ duration: 2.8, delay: idx * 0.25, repeat: Infinity }}
                className={`h-full rounded-full ${mode.color}`}
              />
            </div>
            <span className="w-10 text-right tabular-nums text-dusk-inkText">{mode.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AuraAiPreview({ expanded }: { expanded?: boolean }) {
  return (
    <div
      className={`flex h-full flex-col justify-between font-mono ${
        expanded ? 'gap-2 p-4 text-xs' : 'gap-1 p-2 text-[10.5px]'
      }`}
    >
      <div className="flex items-center justify-between text-dusk-muted">
        <span className="flex items-center gap-1.5 font-semibold text-dusk-pink">
          <Sparkles className="h-3.5 w-3.5" />
          <span>context-router</span>
        </span>
        <span className="text-[10px] text-dusk-teal">64 tok/s</span>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-1.5">
        <div className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-1 text-[10.5px] text-dusk-muted">
          <span className="font-semibold text-dusk-amber">ctx:</span> 3 chunks · 1.2k tokens
        </div>
        <div className="rounded-md border border-dusk-pink/35 bg-dusk-pink/12 px-2 py-1.5 text-dusk-inkText">
          <div className="flex items-center gap-1.5 text-dusk-pink">
            <motion.span
              animate={{ scale: [1, 1.35, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              className="h-1.5 w-1.5 rounded-full bg-dusk-pink"
            />
            <span className="text-[9.5px] font-bold uppercase tracking-[0.12em]">streaming</span>
          </div>
          <p className="mt-0.5 line-clamp-1 font-sans text-[11px] leading-snug text-dusk-text">
            Trimmed redundant imports &amp; constraints.
          </p>
        </div>
      </div>

      {expanded && (
        <div className="flex justify-between border-t border-white/10 pt-1.5 text-[10px] text-dusk-dim">
          <span>1,240 / 4,096 tok</span>
          <span>index warm</span>
        </div>
      )}
    </div>
  );
}

function X86ToArmPreview({ expanded }: { expanded?: boolean }) {
  const pairs = [
    { x86: 'MOV RAX, [RBP-8]', arm: 'LDR X0, [X29, #-8]' },
    { x86: 'ADD RAX, RBX', arm: 'ADD X0, X0, X1' },
    { x86: 'CMP RAX, 0', arm: 'CMP X0, #0' },
  ];

  return (
    <div
      className={`flex h-full flex-col justify-between font-mono ${
        expanded ? 'gap-2 p-4 text-xs' : 'gap-1 p-2 text-[10.5px]'
      }`}
    >
      <div className="flex items-center justify-between text-dusk-muted">
        <span className="flex items-center gap-1.5 font-semibold text-dusk-amber">
          <Cpu className="h-3.5 w-3.5" />
          <span>x86-64 → ARM64</span>
        </span>
        <span className="text-[10px] text-dusk-teal">NZCV pass</span>
      </div>

      <div className="space-y-1">
        {pairs.map((row, idx) => (
          <motion.div
            key={row.x86}
            animate={{
              borderColor: [
                'rgba(255,255,255,0.1)',
                'rgba(255,158,187,0.45)',
                'rgba(255,255,255,0.1)',
              ],
            }}
            transition={{ duration: 3, delay: idx * 0.7, repeat: Infinity }}
            className="grid grid-cols-[1fr_auto_1fr] items-center gap-1 rounded border bg-black/35 px-2 py-0.5 text-[9.5px]"
          >
            <span className="truncate text-dusk-inkText">{row.x86}</span>
            <span className="text-dusk-pink">→</span>
            <span className="truncate text-right text-dusk-teal">{row.arm}</span>
          </motion.div>
        ))}
      </div>

      {expanded && (
        <div className="flex justify-between border-t border-white/10 pt-1.5 text-[10px] text-dusk-dim">
          <span>RAX ↦ X0 · RBP ↦ X29</span>
          <span>0 clobbers</span>
        </div>
      )}
    </div>
  );
}

export function ProjectPreview({ project, videoUrl, expanded }: ProjectPreviewProps) {
  const resolvedVideoUrl = videoUrl ?? project.videoUrl;

  if (resolvedVideoUrl) {
    return (
      <div className="relative h-full min-h-[112px] overflow-hidden rounded-md border border-white/10 bg-dusk-terminal">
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
    <div className="relative h-full min-h-[112px] overflow-hidden rounded-md border border-white/10 bg-[#0b0d15]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(circle at 82% 15%, rgba(255, 158, 187, 0.18), transparent 58%)',
        }}
      />
      <div className="relative h-full">
        {project.previewKind === 'traceops99' && <TraceOpsPreview expanded={expanded} />}
        {project.previewKind === 'eigen' && <EigenPreview expanded={expanded} />}
        {project.previewKind === 'aura-ai' && <AuraAiPreview expanded={expanded} />}
        {project.previewKind === 'x86-to-arm' && <X86ToArmPreview expanded={expanded} />}
      </div>
    </div>
  );
}
