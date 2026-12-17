export interface Env {
  DB?: D1Database;
  PORTFOLIO_KV?: KVNamespace;
  GEMINI_API_KEY?: string;
  ADMIN_PASSWORD?: string;
}

export interface ProjectRow {
  id: number;
  slug: string;
  title: string;
  tagline: string;
  why_built: string;
  what_it_does: string;
  how_built: string;
  decisions: string;
  dependencies_json: string;
  github_url: string;
  demo_video_url: string | null;
  sort_order: number;
  is_published: number;
}

export interface ExperienceRow {
  id: number;
  role: string;
  organization: string;
  category: 'work' | 'responsibility';
  start_date: string;
  end_date: string;
  highlights_json: string;
  sort_order: number;
}

export interface ProfileRow {
  key: string;
  value: string;
}

export interface PortfolioPayload {
  projects: Array<{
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
  }>;
  experience: Array<{
    id: number;
    role: string;
    organization: string;
    category: 'work' | 'responsibility';
    startDate: string;
    endDate: string;
    highlights: string[];
  }>;
  profile: Record<string, string>;
}

function safeParseStringArray(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string');
    }
    return [];
  } catch {
    return [];
  }
}

export async function fetchPortfolioFromD1(db: D1Database): Promise<PortfolioPayload> {
  const [projectsResult, experienceResult, profileResult] = await db.batch([
    db.prepare(
      `SELECT id, slug, title, tagline, why_built, what_it_does, how_built, decisions,
              dependencies_json, github_url, demo_video_url, sort_order, is_published
       FROM projects
       WHERE is_published = 1
       ORDER BY sort_order ASC, id ASC`
    ),
    db.prepare(
      `SELECT id, role, organization, category, start_date, end_date, highlights_json, sort_order
       FROM experience
       ORDER BY sort_order ASC, id ASC`
    ),
    db.prepare(`SELECT key, value FROM profile`),
  ]);

  const projects = (projectsResult.results as unknown as ProjectRow[]).map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    tagline: row.tagline,
    whyBuilt: row.why_built,
    whatItDoes: row.what_it_does,
    howBuilt: row.how_built,
    decisions: row.decisions,
    dependencies: safeParseStringArray(row.dependencies_json),
    githubUrl: row.github_url,
    demoVideoUrl: row.demo_video_url,
  }));

  const experience = (experienceResult.results as unknown as ExperienceRow[]).map((row) => ({
    id: row.id,
    role: row.role,
    organization: row.organization,
    category: row.category,
    startDate: row.start_date,
    endDate: row.end_date,
    highlights: safeParseStringArray(row.highlights_json),
  }));

  const profile: Record<string, string> = {};
  for (const row of profileResult.results as unknown as ProfileRow[]) {
    profile[row.key] = row.value;
  }

  return { projects, experience, profile };
}

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  const headers = new Headers({
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store, no-cache, must-revalidate',
    pragma: 'no-cache',
    expires: '0',
  });
  for (const [key, value] of Object.entries(extraHeaders)) {
    headers.set(key, value);
  }
  return new Response(JSON.stringify(data), {
    status,
    headers,
  });
}

