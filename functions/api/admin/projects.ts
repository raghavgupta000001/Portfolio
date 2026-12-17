import { requireAdmin } from '../../lib/auth';
import { jsonResponse, type Env, type ProjectRow } from '../../lib/portfolioData';

interface ProjectInput {
  id?: unknown;
  slug?: unknown;
  title?: unknown;
  tagline?: unknown;
  whyBuilt?: unknown;
  whatItDoes?: unknown;
  howBuilt?: unknown;
  decisions?: unknown;
  dependencies?: unknown;
  githubUrl?: unknown;
  demoVideoUrl?: unknown;
  sortOrder?: unknown;
  isPublished?: unknown;
}

function normalizeDependencies(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean);
}

function validateProjectPayload(body: ProjectInput) {
  const slug = typeof body.slug === 'string' ? body.slug.trim() : '';
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const tagline = typeof body.tagline === 'string' ? body.tagline.trim() : '';
  const whyBuilt = typeof body.whyBuilt === 'string' ? body.whyBuilt.trim() : '';
  const whatItDoes = typeof body.whatItDoes === 'string' ? body.whatItDoes.trim() : '';
  const howBuilt = typeof body.howBuilt === 'string' ? body.howBuilt.trim() : '';
  const decisions = typeof body.decisions === 'string' ? body.decisions.trim() : '';
  const githubUrl = typeof body.githubUrl === 'string' ? body.githubUrl.trim() : '';
  const demoVideoUrl =
    typeof body.demoVideoUrl === 'string' && body.demoVideoUrl.trim()
      ? body.demoVideoUrl.trim()
      : null;
  const sortOrder =
    typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)
      ? Math.trunc(body.sortOrder)
      : 0;
  const isPublished =
    body.isPublished === false ||
    body.isPublished === 0 ||
    body.isPublished === 'false' ||
    body.isPublished === '0'
      ? 0
      : 1;
  const dependencies = normalizeDependencies(body.dependencies);

  if (!slug || !title || !tagline || !githubUrl) {
    return null;
  }

  return {
    slug,
    title,
    tagline,
    whyBuilt,
    whatItDoes,
    howBuilt,
    decisions,
    dependenciesJson: JSON.stringify(dependencies),
    githubUrl,
    demoVideoUrl,
    sortOrder,
    isPublished,
  };
}

function mapProjectRow(row: ProjectRow) {
  let dependencies: string[] = [];
  try {
    const parsed: unknown = JSON.parse(row.dependencies_json);
    if (Array.isArray(parsed)) {
      dependencies = parsed.filter((d): d is string => typeof d === 'string');
    }
  } catch {
    dependencies = [];
  }

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    tagline: row.tagline,
    whyBuilt: row.why_built,
    whatItDoes: row.what_it_does,
    howBuilt: row.how_built,
    decisions: row.decisions,
    dependencies,
    githubUrl: row.github_url,
    demoVideoUrl: row.demo_video_url,
    sortOrder: row.sort_order,
    isPublished: row.is_published === 1,
  };
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const denied = await requireAdmin(request, env);
    if (denied) return denied;
    if (!env.DB) return jsonResponse({ error: 'D1 database binding missing.' }, 503);

    const result = await env.DB.prepare(
      `SELECT id, slug, title, tagline, why_built, what_it_does, how_built, decisions,
              dependencies_json, github_url, demo_video_url, sort_order, is_published
       FROM projects
       ORDER BY sort_order ASC, id ASC`
    ).all();

    const projects = (result.results as unknown as ProjectRow[]).map(mapProjectRow);
    return jsonResponse({ projects }, 200);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load projects.';
    return jsonResponse({ error: message }, 500);
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  if (!env.DB) return jsonResponse({ error: 'D1 database binding missing.' }, 503);

  let body: ProjectInput;
  try {
    body = (await request.json()) as ProjectInput;
  } catch {
    return jsonResponse({ error: 'Invalid JSON body.' }, 400);
  }

  const parsed = validateProjectPayload(body);
  if (!parsed) {
    return jsonResponse(
      { error: 'slug, title, tagline, and githubUrl are required.' },
      400
    );
  }

  try {
    const res = await env.DB.prepare(
      `INSERT INTO projects (
         slug, title, tagline, why_built, what_it_does, how_built, decisions,
         dependencies_json, github_url, demo_video_url, sort_order, is_published
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       RETURNING id, slug, title, tagline, why_built, what_it_does, how_built, decisions,
                 dependencies_json, github_url, demo_video_url, sort_order, is_published`
    )
      .bind(
        parsed.slug,
        parsed.title,
        parsed.tagline,
        parsed.whyBuilt,
        parsed.whatItDoes,
        parsed.howBuilt,
        parsed.decisions,
        parsed.dependenciesJson,
        parsed.githubUrl,
        parsed.demoVideoUrl,
        parsed.sortOrder,
        parsed.isPublished
      )
      .first();

    return jsonResponse({ project: mapProjectRow(res as unknown as ProjectRow) }, 201);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create project.';
    return jsonResponse({ error: message }, 400);
  }
};

export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  if (!env.DB) return jsonResponse({ error: 'D1 database binding missing.' }, 503);

  let body: ProjectInput;
  try {
    body = (await request.json()) as ProjectInput;
  } catch {
    return jsonResponse({ error: 'Invalid JSON body.' }, 400);
  }

  const id = typeof body.id === 'number' ? Math.trunc(body.id) : Number(body.id);
  if (!Number.isFinite(id) || id <= 0) {
    return jsonResponse({ error: 'Valid project id is required.' }, 400);
  }

  const parsed = validateProjectPayload(body);
  if (!parsed) {
    return jsonResponse(
      { error: 'slug, title, tagline, and githubUrl are required.' },
      400
    );
  }

  try {
    const res = await env.DB.prepare(
      `UPDATE projects
       SET slug = ?, title = ?, tagline = ?, why_built = ?, what_it_does = ?,
           how_built = ?, decisions = ?, dependencies_json = ?, github_url = ?,
           demo_video_url = ?, sort_order = ?, is_published = ?
       WHERE id = ?
       RETURNING id, slug, title, tagline, why_built, what_it_does, how_built, decisions,
                 dependencies_json, github_url, demo_video_url, sort_order, is_published`
    )
      .bind(
        parsed.slug,
        parsed.title,
        parsed.tagline,
        parsed.whyBuilt,
        parsed.whatItDoes,
        parsed.howBuilt,
        parsed.decisions,
        parsed.dependenciesJson,
        parsed.githubUrl,
        parsed.demoVideoUrl,
        parsed.sortOrder,
        parsed.isPublished,
        id
      )
      .first();

    if (!res) {
      return jsonResponse({ error: 'Project not found.' }, 404);
    }

    return jsonResponse({ project: mapProjectRow(res as unknown as ProjectRow) }, 200);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update project.';
    return jsonResponse({ error: message }, 400);
  }
};

export const onRequestDelete: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const denied = await requireAdmin(request, env);
    if (denied) return denied;
    if (!env.DB) return jsonResponse({ error: 'D1 database binding missing.' }, 503);

    const url = new URL(request.url);
    let idParam = url.searchParams.get('id');
    if (!idParam) {
      try {
        const body = (await request.json()) as { id?: unknown };
        if (body.id !== undefined) idParam = String(body.id);
      } catch {
        // Ignore empty body
      }
    }

    const id = Number(idParam);
    if (!Number.isFinite(id) || id <= 0) {
      return jsonResponse({ error: 'Valid project id is required.' }, 400);
    }

    const result = await env.DB.prepare('DELETE FROM projects WHERE id = ?')
      .bind(Math.trunc(id))
      .run();

    if ((result.meta?.changes ?? 0) === 0) {
      return jsonResponse({ error: 'Project not found.' }, 404);
    }

    return jsonResponse({ deleted: true, id: Math.trunc(id) }, 200);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete project.';
    return jsonResponse({ error: message }, 500);
  }
};

