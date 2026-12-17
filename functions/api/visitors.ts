import { jsonResponse, type Env } from '../lib/portfolioData';

const VISITOR_COUNT_KEY = 'visitor_count';
let localDevFallbackCount = 0;

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  if (!env.PORTFOLIO_KV) {
    localDevFallbackCount += 1;
    return jsonResponse({ count: localDevFallbackCount, source: 'local-fallback' }, 200);
  }

  try {
    const currentRaw = await env.PORTFOLIO_KV.get(VISITOR_COUNT_KEY);
    const current = currentRaw ? Number.parseInt(currentRaw, 10) : 0;
    const next = (Number.isFinite(current) && current >= 0 ? current : 0) + 1;
    await env.PORTFOLIO_KV.put(VISITOR_COUNT_KEY, String(next));
    return jsonResponse({ count: next, source: 'kv' }, 200);
  } catch {
    localDevFallbackCount += 1;
    return jsonResponse({ count: localDevFallbackCount, source: 'local-fallback' }, 200);
  }
};

