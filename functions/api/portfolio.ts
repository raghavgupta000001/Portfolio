import { fetchPortfolioFromD1, jsonResponse, type Env } from '../lib/portfolioData';

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    if (!env.DB) {
      return jsonResponse(
        { error: 'D1 database binding (DB) is not configured.' },
        503,
        NO_CACHE_HEADERS
      );
    }

    const payload = await fetchPortfolioFromD1(env.DB);
    return jsonResponse(payload, 200, NO_CACHE_HEADERS);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load portfolio data.';
    return jsonResponse({ error: message }, 500, NO_CACHE_HEADERS);
  }
};
