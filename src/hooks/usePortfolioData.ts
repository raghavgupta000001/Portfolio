import { useEffect, useState } from 'react';
import {
  RESPONSIBILITY_EXPERIENCE,
  WORK_EXPERIENCE,
  type ExperienceEntry,
} from '../data/experience';
import { PROFILE, type PortfolioProfile } from '../data/profile';
import { PROJECTS, type ProjectItem, type ProjectPreviewKind } from '../data/projects';

interface ApiProject {
  id: number;
  slug: string;
  title: string;
  tagline: string;
  whyBuilt: string;
  whatItDoes: string;
  howBuilt: string;
  decisions: string;
  dependencies: string[];
  githubUrl: string;
  demoVideoUrl: string | null;
}

interface ApiExperience {
  id: number;
  role: string;
  organization: string;
  category: 'work' | 'responsibility';
  startDate: string;
  endDate: string;
  highlights: string[];
}

interface ApiPortfolioResponse {
  projects?: ApiProject[];
  experience?: ApiExperience[];
  profile?: Record<string, string>;
}

export interface PortfolioDataState {
  projects: ProjectItem[];
  workExperience: ExperienceEntry[];
  responsibilityExperience: ExperienceEntry[];
  profile: PortfolioProfile;
  source: 'api' | 'fallback';
}

const VALID_PREVIEW_KINDS = new Set<ProjectPreviewKind>([
  'traceops99',
  'eigen',
  'aura-ai',
  'x86-to-arm',
]);

function resolvePreviewKind(slug: string): ProjectPreviewKind {
  if (VALID_PREVIEW_KINDS.has(slug as ProjectPreviewKind)) {
    return slug as ProjectPreviewKind;
  }
  return 'traceops99';
}

function mapProjects(apiProjects: ApiProject[]): ProjectItem[] {
  const seedBySlug = new Map(PROJECTS.map((p) => [p.slug, p]));

  return apiProjects.map((row) => {
    const seed = seedBySlug.get(row.slug);
    return {
      id: row.slug || String(row.id),
      slug: row.slug,
      name: row.title,
      category: seed?.category ?? 'Project',
      year: seed?.year ?? 'Live',
      summary: row.tagline,
      previewKind: resolvePreviewKind(row.slug),
      videoUrl: row.demoVideoUrl ?? undefined,
      githubUrl: row.githubUrl,
      whyBuilt: row.whyBuilt,
      whatItDoes: row.whatItDoes,
      howBuilt: row.howBuilt,
      decisionsWorthNoting: row.decisions,
      dependencies: row.dependencies,
    };
  });
}

function mapExperience(
  rows: ApiExperience[],
  category: 'work' | 'responsibility'
): ExperienceEntry[] {
  return rows
    .filter((row) => row.category === category)
    .map((row) => ({
      id: `exp-${row.id}`,
      role: row.role,
      org: row.organization,
      period:
        row.startDate === row.endDate
          ? row.startDate
          : `${row.startDate} — ${row.endDate}`,
      location: PROFILE.location,
      summary: '',
      highlights: row.highlights,
      tags: [],
    }));
}

function mapProfile(raw: Record<string, string>): PortfolioProfile {
  let coreStack = PROFILE.coreStack;
  if (raw.core_stack_json) {
    try {
      const parsed: unknown = JSON.parse(raw.core_stack_json);
      if (Array.isArray(parsed)) {
        const clean = parsed.filter((x): x is string => typeof x === 'string');
        if (clean.length > 0) coreStack = clean;
      }
    } catch {
      // Keep fallback stack if malformed
    }
  }

  const bioLines = raw.bio
    ? raw.bio
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
    : PROFILE.bio;

  return {
    name: raw.name || PROFILE.name,
    handle: raw.handle || PROFILE.handle,
    domain: raw.domain || PROFILE.domain,
    location: raw.location || PROFILE.location,
    timezone: PROFILE.timezone,
    email: raw.email || PROFILE.email,
    githubUrl: raw.github_url || PROFILE.githubUrl,
    linkedinUrl: raw.linkedin_url || PROFILE.linkedinUrl,
    cvUrl: raw.resume_url || PROFILE.cvUrl,
    headline: raw.headline || PROFILE.headline,
    bio: bioLines.length > 0 ? bioLines : PROFILE.bio,
    coreStack,
  };
}

export function usePortfolioData(): PortfolioDataState {
  const [state, setState] = useState<PortfolioDataState>({
    projects: PROJECTS,
    workExperience: WORK_EXPERIENCE,
    responsibilityExperience: RESPONSIBILITY_EXPERIENCE,
    profile: PROFILE,
    source: 'fallback',
  });

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch('/api/portfolio', {
          signal: controller.signal,
          headers: { accept: 'application/json' },
        });
        if (!response.ok) return;

        const data = (await response.json()) as ApiPortfolioResponse;
        const projects =
          data.projects && data.projects.length > 0 ? mapProjects(data.projects) : PROJECTS;
        const apiExp = data.experience ?? [];
        const work =
          apiExp.filter((e) => e.category === 'work').length > 0
            ? mapExperience(apiExp, 'work')
            : WORK_EXPERIENCE;
        const responsibility =
          apiExp.filter((e) => e.category === 'responsibility').length > 0
            ? mapExperience(apiExp, 'responsibility')
            : RESPONSIBILITY_EXPERIENCE;
        const profile =
          data.profile && Object.keys(data.profile).length > 0
            ? mapProfile(data.profile)
            : PROFILE;

        setState({
          projects,
          workExperience: work,
          responsibilityExperience: responsibility,
          profile,
          source: 'api',
        });
      } catch {
        // Offline / local Vite dev fallback — keep static seed data silently
      }
    }

    void load();
    return () => controller.abort();
  }, []);

  return state;
}
