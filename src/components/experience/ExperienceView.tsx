import { Award, Briefcase, Download } from 'lucide-react';
import type { ExperienceEntry } from '../../data/experience';

interface ExperienceViewProps {
  workExperience: ExperienceEntry[];
  responsibilityExperience: ExperienceEntry[];
  cvUrl: string;
  onInteract?: () => void;
}

function TimelineColumn({
  title,
  accentClass,
  icon,
  entries,
}: {
  title: string;
  accentClass: string;
  icon: React.ReactNode;
  entries: ExperienceEntry[];
}) {
  return (
    <div className="rounded-md border border-white/10 bg-dusk-terminal/80 p-4 sm:p-5">
      <div className="flex items-center gap-2 border-b border-white/10 pb-3 font-mono text-xs uppercase tracking-[0.14em] text-dusk-text">
        {icon}
        <span>{title}</span>
      </div>

      <ol className="relative mt-4 space-y-5 border-l border-white/15 pl-4">
        {entries.map((item) => (
          <li key={item.id} className="relative">
            <span
              aria-hidden="true"
              className={`absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border border-dusk-terminal ${accentClass}`}
            />

            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-sans text-base font-semibold text-dusk-text">
                {item.role}
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-dusk-amber">
                {item.period}
              </span>
            </div>

            <div className="mt-0.5 font-mono text-[11px] text-dusk-muted">
              {item.org} · <span className="text-dusk-dim">{item.location}</span>
            </div>

            {item.summary && (
              <p className="mt-2 text-sm leading-relaxed text-dusk-muted">{item.summary}</p>
            )}

            <ul className="mt-2.5 space-y-1 text-xs leading-relaxed text-[#cfc8da]">
              {item.highlights.map((bullet) => (
                <li key={bullet} className="flex gap-2">
                  <span className="text-dusk-pink">›</span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            {item.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded bg-dusk-surface px-2 py-0.5 font-mono text-[10px] text-dusk-teal"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function ExperienceView({
  workExperience,
  responsibilityExperience,
  cvUrl,
  onInteract,
}: ExperienceViewProps) {
  return (
    <section className="os-window-active w-full max-w-5xl overflow-hidden rounded-os shadow-os">
      {/* OS Window Titlebar */}
      <div className="flex h-9 items-center justify-between border-b border-black/40 bg-dusk-titlebar px-3.5">
        <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.06em] text-dusk-inkText">
          <Briefcase className="h-3.5 w-3.5 text-dusk-pink" />
          <span>desk://experience.log</span>
        </div>

        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#3b3b50]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#3b3b50]" />
          <span className="h-2.5 w-2.5 rounded-full bg-dusk-pink/80" />
        </div>
      </div>

      {/* Body */}
      <div className="bg-dusk-surface/90 p-4 sm:p-6">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-dusk-pink">
              // 02 experience
            </p>
            <h1 className="mt-1 font-sans text-2xl font-bold tracking-[-0.03em] text-dusk-text">
              Timeline &amp; Responsibilities
            </h1>
          </div>

          <a
            href={cvUrl}
            download="Raghav-Gupta-CV.pdf"
            onClick={() => onInteract?.()}
            className="crt-pill inline-flex w-fit items-center gap-2 rounded-hud px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-dusk-pinkInk shadow-pill transition hover:brightness-105"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download CV</span>
          </a>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <TimelineColumn
            title="Work Experience"
            accentClass="bg-dusk-pink"
            icon={<Briefcase className="h-3.5 w-3.5 text-dusk-pink" />}
            entries={workExperience}
          />
          <TimelineColumn
            title="Positions of Responsibility"
            accentClass="bg-dusk-teal"
            icon={<Award className="h-3.5 w-3.5 text-dusk-teal" />}
            entries={responsibilityExperience}
          />
        </div>
      </div>
    </section>
  );
}

