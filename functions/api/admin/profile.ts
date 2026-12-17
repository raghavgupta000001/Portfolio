import { requireAdmin } from '../../lib/auth';
import { jsonResponse, type Env, type ProfileRow } from '../../lib/portfolioData';

interface ProfileUpdateBody {
  profile?: unknown;
}

const ALLOWED_PROFILE_KEYS = new Set([
  'name',
  'handle',
  'domain',
  'location',
  'headline',
  'bio',
  'email',
  'github_url',
  'linkedin_url',
  'resume_url',
  'core_stack_json',
  'ai_context',
]);

async function readProfileMap(db: D1Database): Promise<Record<string, string>> {
  const result = await db.prepare('SELECT key, value FROM profile').all();
  const profile: Record<string, string> = {};
  for (const row of result.results as unknown as ProfileRow[]) {
    profile[row.key] = row.value;
  }
  return profile;
}

async function upsertProfile(request: Request, env: Env): Promise<Response> {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  if (!env.DB) return jsonResponse({ error: 'D1 database binding missing.' }, 503);

  let body: ProfileUpdateBody;
  try {
    body = (await request.json()) as ProfileUpdateBody;
  } catch {
    return jsonResponse({ error: 'Invalid JSON body.' }, 400);
  }

  const rawMap =
    body.profile && typeof body.profile === 'object' && !Array.isArray(body.profile)
      ? (body.profile as Record<string, unknown>)
      : null;

  if (!rawMap) {
    return jsonResponse({ error: 'profile object is required.' }, 400);
  }

  const statements: D1PreparedStatement[] = [];
  for (const [key, value] of Object.entries(rawMap)) {
    if (!ALLOWED_PROFILE_KEYS.has(key) || typeof value !== 'string') continue;
    statements.push(
      env.DB.prepare(
        'INSERT INTO profile (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
      ).bind(key, value)
    );
  }

  if (statements.length === 0) {
    return jsonResponse({ error: 'No valid profile fields provided.' }, 400);
  }

  await env.DB.batch(statements);
  const profile = await readProfileMap(env.DB);
  return jsonResponse({ profile }, 200);
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  if (!env.DB) return jsonResponse({ error: 'D1 database binding missing.' }, 503);

  const profile = await readProfileMap(env.DB);
  return jsonResponse({ profile }, 200);
};

export const onRequestPut: PagesFunction<Env> = async ({ request, env }) =>
  upsertProfile(request, env);

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) =>
  upsertProfile(request, env);

export const onRequestDelete: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  if (!env.DB) return jsonResponse({ error: 'D1 database binding missing.' }, 503);

  const url = new URL(request.url);
  const key = url.searchParams.get('key')?.trim() ?? '';
  if (!key || !ALLOWED_PROFILE_KEYS.has(key)) {
    return jsonResponse({ error: 'Valid profile key is required.' }, 400);
  }

  await env.DB.prepare('DELETE FROM profile WHERE key = ?').bind(key).run();
  const profile = await readProfileMap(env.DB);
  return jsonResponse({ profile }, 200);
};

