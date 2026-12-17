import {
  buildSessionCookie,
  createSessionToken,
  requireAdmin,
  verifyPasswordConstantTime,
} from '../../lib/auth';
import { jsonResponse, type Env } from '../../lib/portfolioData';

interface LoginBody {
  password?: unknown;
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  return jsonResponse({ authenticated: true }, 200);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.ADMIN_PASSWORD) {
    return jsonResponse({ error: 'ADMIN_PASSWORD is not configured.' }, 503);
  }

  let body: LoginBody;
  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return jsonResponse({ error: 'Invalid JSON body.' }, 400);
  }

  if (typeof body.password !== 'string' || body.password.length === 0) {
    return jsonResponse({ error: 'Password is required.' }, 400);
  }

  const ok = await verifyPasswordConstantTime(body.password, env.ADMIN_PASSWORD);
  if (!ok) {
    return jsonResponse({ error: 'Invalid admin password.' }, 401);
  }

  const token = await createSessionToken(env.ADMIN_PASSWORD);
  return new Response(JSON.stringify({ authenticated: true }), {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'set-cookie': buildSessionCookie(token, request.url),
    },
  });
};

export const onRequestDelete: PagesFunction<Env> = async ({ request }) => {
  return new Response(JSON.stringify({ authenticated: false }), {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'set-cookie': buildSessionCookie('', request.url, 0),
    },
  });
};

