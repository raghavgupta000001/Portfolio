import { fetchPortfolioFromD1, jsonResponse, type Env } from '../lib/portfolioData';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  if (!env.DB) {
    return jsonResponse({ error: 'D1 database binding (DB) is not configured.' }, 503);
  }

  try {
    const payload = await fetchPortfolioFromD1(env.DB);
    return jsonResponse(payload, 200);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load portfolio data.';
    return jsonResponse({ error: message }, 500);
  }
};

