import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  FileText,
  GitBranch,
  Globe,
  Mail,
} from 'lucide-react';
import { PROFILE } from '../../data/profile';
import { useIstClock } from '../../hooks/useIstClock';

interface ContactViewProps {
  onInteract?: () => void;
}

export function ContactView({ onInteract }: ContactViewProps) {
  const { dateLabel, timeLabel } = useIstClock();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    onInteract?.();
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback if clipboard permissions are blocked
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <section className="os-window-active w-full max-w-4xl overflow-hidden rounded-os shadow-os">
      {/* OS Window Titlebar */}
      <div className="flex h-9 items-center justify-between border-b border-black/40 bg-dusk-titlebar px-3.5">
        <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.06em] text-dusk-inkText">
          <Mail className="h-3.5 w-3.5 text-dusk-pink" />
          <span>desk://contact.sys</span>
        </div>

        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#3b3b50]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#3b3b50]" />
          <span className="h-2.5 w-2.5 rounded-full bg-dusk-pink/80" />
        </div>
      </div>

      {/* Dot-matrix / Phone-inspired Dusk Contact Surface */}
      <div
        className="bg-[#0b0d14] p-4 sm:p-7"
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1.2px)',
          backgroundSize: '14px 14px',
        }}
      >
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-dusk-pink">
              // 04 contact
            </p>
            <h1 className="mt-1 font-sans text-2xl font-bold tracking-[-0.03em] text-dusk-text sm:text-3xl">
              Let&apos;s build something sharp
            </h1>
          </div>
          <span className="font-mono text-xs text-dusk-dim">{PROFILE.domain}</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {/* Live Local Time Tile */}
          <div className="rounded-xl border border-white/10 bg-[#1b1b24]/95 p-4 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-dusk-dim">
              <span>local time</span>
              <Clock className="h-3.5 w-3.5 text-dusk-amber" />
            </div>
            <div className="mt-3 font-mono text-2xl font-bold tabular-nums text-dusk-text">
              {timeLabel} <span className="text-xs text-dusk-pink">IST</span>
            </div>
            <p className="mt-1 font-mono text-[11px] text-dusk-muted">
              {dateLabel} · {PROFILE.location}
            </p>
          </div>

          {/* Email Tile */}
          <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#1b1b24]/95 p-4 sm:col-span-2">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-dusk-dim">
              <span>direct email</span>
              <Mail className="h-3.5 w-3.5 text-dusk-pink" />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <a
                href={`mailto:${PROFILE.email}`}
                onClick={() => onInteract?.()}
                className="font-mono text-sm font-bold text-dusk-text transition hover:text-dusk-pink sm:text-base"
              >
                {PROFILE.email}
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-dusk-terminal px-3 py-1.5 font-mono text-[11px] text-dusk-inkText transition hover:border-dusk-pink/60 hover:text-dusk-pink"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#39ff88]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* GitHub */}
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => onInteract?.()}
            className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#1b1b24]/95 p-4 transition hover:border-dusk-pink/50"
          >
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-dusk-dim">
              <span>github</span>
              <GitBranch className="h-3.5 w-3.5 text-dusk-teal" />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-dusk-inkText group-hover:text-dusk-pink">
                @{PROFILE.handle}
              </span>
              <ArrowUpRight className="h-4 w-4 text-dusk-dim transition group-hover:text-dusk-pink" />
            </div>
          </a>

          {/* LinkedIn */}
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => onInteract?.()}
            className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#1b1b24]/95 p-4 transition hover:border-dusk-pink/50"
          >
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-dusk-dim">
              <span>linkedin</span>
              <Globe className="h-3.5 w-3.5 text-dusk-amber" />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-dusk-inkText group-hover:text-dusk-pink">
                /in/{PROFILE.handle}
              </span>
              <ArrowUpRight className="h-4 w-4 text-dusk-dim transition group-hover:text-dusk-pink" />
            </div>
          </a>

          {/* CV Highlight Card */}
          <a
            href={PROFILE.cvUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => onInteract?.()}
            className="crt-pill group flex flex-col justify-between rounded-xl p-4 text-dusk-pinkInk shadow-pill transition hover:brightness-105 sm:col-span-2 lg:col-span-1"
          >
            <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[0.14em]">
              <span>curriculum vitae</span>
              <FileText className="h-4 w-4" />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.08em]">
                Open /resume.pdf
              </span>
              <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
