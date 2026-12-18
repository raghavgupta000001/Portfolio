import { useState } from 'react';
import {
  ArrowDown,
  BatteryCharging,
  Check,
  Copy,
  GitBranch,
  Globe,
  Mail,
  MessageSquare,
  Phone,
  Terminal,
  Wifi,
} from 'lucide-react';
import type { PortfolioProfile } from '../../data/profile';
import { useIstClock } from '../../hooks/useIstClock';
import type { SectionId } from '../../types/portfolio';

interface ContactViewProps {
  profile: PortfolioProfile;
  embedded3d?: boolean;
  onNavigate?: (section: SectionId) => void;
  onInteract?: () => void;
}

export function ContactView({
  profile,
  embedded3d = false,
  onNavigate,
  onInteract,
}: ContactViewProps) {
  const { dateLabel, timeLabel } = useIstClock();
  const [copied, setCopied] = useState(false);
  const shortTime = timeLabel.slice(0, 5);

  const handleCopyEmail = async () => {
    onInteract?.();
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const phoneScreen = (
    <div
      className={`flex flex-col bg-black text-[#f2f2f2] ${
        embedded3d ? 'h-full w-full justify-between rounded-[22px] p-3.5' : 'gap-3 rounded-[26px] p-2'
      }`}
      style={{
        backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1.2px)',
        backgroundSize: '11px 11px',
      }}
    >
          {/* Phone Status Bar */}
          <div className="flex items-center justify-between px-1 font-dot text-[11px] tracking-[0.06em] text-[#e9e3ef]">
            <span>{shortTime}</span>
            <span className="h-2.5 w-2.5 rounded-full bg-[#1a1a20] ring-1 ring-white/10" />
            <div className="flex items-center gap-1.5 text-dusk-muted">
              <Wifi className="h-3 w-3" />
              <BatteryCharging className="h-3.5 w-3.5" />
            </div>
          </div>

          {/* Big Dot-Matrix Clock */}
          <div className="mt-1 text-center">
            <div className="font-dot text-[56px] font-extrabold leading-[0.9] tracking-[-0.02em] text-white tabular-nums">
              {shortTime}
            </div>
            <div className="mt-2 flex items-center justify-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8c8c92]">
              <span className="h-1.5 w-1.5 rounded-full bg-dusk-pink" />
              <span>
                {dateLabel} · {profile.location.split(',')[0]}
              </span>
            </div>
          </div>

          {/* Identity */}
          <div className="mt-1">
            <h1 className="font-dot text-[22px] font-bold leading-tight text-white">
              {profile.name}
            </h1>
            <p className="mt-0.5 font-sans text-[11px] text-[#8c8c92]">
              Developer in {profile.location}
            </p>
          </div>

          {/* Nothing-OS Tiles Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            {/* Full-width Email Tile */}
            <div className="col-span-2 flex flex-col justify-between rounded-[18px] bg-[#1b1b1d] p-3.5">
              <div className="flex items-center justify-between text-[#f2f2f2]">
                <Mail className="h-4 w-4 text-dusk-pink" />
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email"
                  className="flex min-h-[36px] min-w-[72px] items-center justify-center gap-1.5 rounded-full bg-[#262629] px-3 py-1 font-mono text-[10px] uppercase text-[#b9b2c4] transition hover:text-dusk-pink"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-[#39ff88]" />
                      <span>copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>copy</span>
                    </>
                  )}
                </button>
              </div>
              <a
                href={`mailto:${profile.email}`}
                onClick={() => onInteract?.()}
                className="mt-2 block rounded-lg py-1"
              >
                <div className="font-dot text-sm font-bold text-white">email</div>
                <div className="truncate font-sans text-[11px] text-[#8c8c92] hover:text-dusk-pink">
                  {profile.email}
                </div>
              </a>
            </div>

            {/* GitHub Square Tile */}
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => onInteract?.()}
              className="group flex flex-col justify-between rounded-[18px] bg-[#1b1b1d] p-3.5 transition hover:bg-[#262629]"
            >
              <div className="flex items-center justify-between">
                <GitBranch className="h-4 w-4 text-dusk-teal" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#52525b] group-hover:bg-dusk-pink" />
              </div>
              <div className="mt-4">
                <div className="font-dot text-sm font-bold text-white">github</div>
                <div className="truncate font-sans text-[10px] text-[#8c8c92]">
                  {profile.handle}
                </div>
              </div>
            </a>

            {/* LinkedIn Square Tile */}
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => onInteract?.()}
              className="group flex flex-col justify-between rounded-[18px] bg-[#1b1b1d] p-3.5 transition hover:bg-[#262629]"
            >
              <div className="flex items-center justify-between">
                <Globe className="h-4 w-4 text-dusk-amber" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#52525b] group-hover:bg-dusk-pink" />
              </div>
              <div className="mt-4">
                <div className="font-dot text-sm font-bold text-white">linkedin</div>
                <div className="break-all font-sans text-[10px] leading-tight text-[#8c8c92]">
                  {profile.handle}
                </div>
              </div>
            </a>

            {/* Bright Pink cv.pdf Highlight Tile */}
            <a
              href={profile.cvUrl}
              download="Raghav-Gupta-CV.pdf"
              onClick={() => onInteract?.()}
              className="col-span-2 flex items-center justify-between rounded-[18px] bg-dusk-pink px-4 py-3.5 text-[#17121c] transition hover:brightness-105"
            >
              <div>
                <div className="font-dot text-sm font-extrabold">cv.pdf</div>
                <div className="mt-0.5 font-sans text-[11px] opacity-85">
                  Download my resume
                </div>
              </div>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#17121c] text-dusk-pink">
                <ArrowDown className="h-4 w-4" />
              </span>
            </a>
          </div>

          {/* Bottom 4 Circular Quick Icons + Gesture Bar */}
          <div className="mt-2 flex items-center justify-around">
            <a
              href={`mailto:${profile.email}`}
              aria-label="Email Raghav"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1b1b1d] text-[#d4d4d8] transition hover:bg-[#262629] hover:text-dusk-pink"
            >
              <Phone className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={() => onNavigate?.('about')}
              aria-label="Chat with Raghav's AI"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1b1b1d] text-[#d4d4d8] transition hover:bg-[#262629] hover:text-dusk-pink"
            >
              <MessageSquare className="h-4 w-4" />
            </button>
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Open GitHub"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1b1b1d] text-[#d4d4d8] transition hover:bg-[#262629] hover:text-dusk-pink"
            >
              <Globe className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={() => onNavigate?.('projects')}
              aria-label="View Projects"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1b1b1d] text-[#d4d4d8] transition hover:bg-[#262629] hover:text-dusk-pink"
            >
              <Terminal className="h-4 w-4" />
            </button>
          </div>

          <div className="mx-auto mt-1 h-1 w-24 rounded-full bg-white/25" />
    </div>
  );

  if (embedded3d) {
    return phoneScreen;
  }

  return (
    <section className="flex w-full justify-center">
      {/* Nothing-OS Smartphone Bezel */}
      <div className="w-full max-w-[330px] rounded-[36px] border-[6px] border-[#1f2230] bg-black p-4 text-[#f2f2f2] shadow-[0_28px_80px_rgba(0,0,0,0.9)]">
        {phoneScreen}
      </div>
    </section>
  );
}
