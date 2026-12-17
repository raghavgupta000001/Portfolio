import { requireAdmin } from '../../lib/auth';
import { jsonResponse, type Env, type ExperienceRow } from '../../lib/portfolioData';

interface ExperienceInput {
  id?: unknown;
  role?: unknown;
  organization?: unknown;
  category?: unknown;
  startDate?: unknown;
  endDate?: unknown;
  highlights?: unknown;
  sortOrder?: unknown;
}

function validateExperiencePayload(body: ExperienceInput) {
  const role = typeof body.role === 'string' ? body.role.trim() : '';
  const organization =
    typeof body.organization === 'string' ? body.organization.trim() : '';
  const category = body.category === 'responsibility' ? 'responsibility' : body.category === 'work' ? 'work' : null;
  const startDate = typeof body.startDate === 'string' ? body.startDate.trim() : '';
  const endDate = typeof body.endDate === 'string' ? body.endDate.trim() : '';
  const highlights = Array.isArray(body.highlights)
    ? body.highlights
        .filter((h): h is string => typeof h === 'string')
        .map((h) => h.trim())
        .filter(Boolean)
    : [];
  const sortOrder =
    typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)
      ? Math.trunc(body.sortOrder)
      : 0;

  if (!role || !organization || !category || !startDate || !endDate) {
    return null;
  }

  return {
    role,
    organization,
    category,
    startDate,
    endDate,
    highlightsJson: JSON.stringify(highlights),
    sortOrder,
  };
}

function mapExperienceRow(row: ExperienceRow) {
  let highlights: string[] = [];
  try {
    const parsed: unknown = JSON.parse(row.highlights_json);
    if (Array.isArray(parsed)) {
      highlights = parsed.filter((h): h is string => typeof h === 'string');
    }
  } catch {
    highlights = [];
  }

  return {
    id: row.id,
    role: row.role,
    organization: row.organization,
    category: row.category,
    startDate: row.start_date,
    endDate: row.end_date,
    highlights,
    sortOrder: row.sort_order,
  };
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  if (!env.DB) return jsonResponse({ error: 'D1 database binding missing.' }, 503);

  const result = await env.DB.prepare(
    `SELECT id, role, organization, category, start_date, end_date, highlights_json, sort_order
     FROM experience
     ORDER BY sort_order ASC, id ASC`
  ).all();

  const experience = (result.results as unknown as ExperienceRow[]).map(mapExperienceRow);
  return jsonResponse({ experience }, 200);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  if (!env.DB) return jsonResponse({ error: 'D1 database binding missing.' }, 503);

  let body: ExperienceInput;
  try {
    body = (await request.json()) as ExperienceInput;
  } catch {
    return jsonResponse({ error: 'Invalid JSON body.' }, 400);
  }

  const parsed = validateExperiencePayload(body);
  if (!parsed) {
    return jsonResponse(
      { error: 'role, organization, category (work|responsibility), startDate, and endDate are required.' },
      400
    );
  }

  const row = await env.DB.prepare(
    `INSERT INTO experience (role, organization, category, start_date, end_date, highlights_json, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     RETURNING id, role, organization, category, start_date, end_date, highlights_json, sort_order`
  )
    .bind(
      parsed.role,
      parsed.organization,
      parsed.category,
      parsed.startDate,
      parsed.endDate,
      parsed.highlightsJson,
      parsed.sortOrder
    )
    .first();

  return jsonResponse({ entry: mapExperienceRow(row as unknown as ExperienceRow) }, 201);
};

export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  if (!env.DB) return jsonResponse({ error: 'D1 database binding missing.' }, 503);

  let body: ExperienceInput;
  try {
    body = (await request.json()) as ExperienceInput;
  } catch {
    return jsonResponse({ error: 'Invalid JSON body.' }, 400);
  }

  const id = Number(body.id);
  if (!Number.isFinite(id) || id <= 0) {
    return jsonResponse({ error: 'Valid entry id is required.' }, 400);
  }

  const parsed = validateExperiencePayload(body);
  if (!parsed) {
    return jsonResponse(
      { error: 'role, organization, category (work|responsibility), startDate, and endDate are required.' },
      400
    );
  }

  const row = await env.DB.prepare(
    `UPDATE experience
     SET role = ?, organization = ?, category = ?, start_date = ?, end_date = ?, highlights_json = ?, sort_order = ?
     WHERE id = ?
     RETURNING id, role, organization, category, start_date, end_date, highlights_json, sort_order`
  )
    .bind(
      parsed.role,
      parsed.organization,
      parsed.category,
      parsed.startDate,
      parsed.endDate,
      parsed.highlightsJson,
      parsed.sortOrder,
      Math.trunc(id)
    )
    .first();

  if (!row) {
    return jsonResponse({ error: 'Experience entry not found.' }, 404);
  }

  return jsonResponse({ entry: mapExperienceRow(row as unknown as ExperienceRow) }, 200);
};

export const onRequestDelete: PagesFunction<Env> = async ({ request, env }) => {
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
    return jsonResponse({ error: 'Valid entry id is required.' }, 400);
  }

  const result = await env.DB.prepare('DELETE FROM experience WHERE id = ?')
    .bind(Math.trunc(id))
    .run();

  if ((result.meta?.changes ?? 0) === 0) {
    return jsonResponse({ error: 'Experience entry not found.' }, 404);
  }

  return jsonResponse({ deleted: true, id: Math.trunc(id) }, 200);
};

