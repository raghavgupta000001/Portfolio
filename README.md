# Raghav Gupta — Developer Portfolio (`raghavgupta.tech`)

Interactive 3D developer desk & Flat OS-style portfolio built with **React, Vite, TypeScript, Tailwind CSS, Framer Motion, Three.js (`@react-three/fiber`, `@react-three/drei`)**, and **Cloudflare Pages Functions + D1 + KV**.

## Local Development

```bash
npm install
npm run dev
```

To run locally with Cloudflare Pages Functions, D1, and KV bindings:

```bash
npm run build
npx wrangler pages dev dist
```

## Cloudflare Setup & Deployment

### 1. Create D1 Database & Apply Schema

```bash
npx wrangler d1 create portfolio-db
```

Copy the returned `database_id` into `wrangler.toml` (`database_id` and `preview_database_id`), then initialize the tables and seed data:

```bash
# Local D1 (for wrangler pages dev)
npx wrangler d1 execute portfolio-db --local --file=./schema.sql
npx wrangler d1 execute portfolio-db --local --file=./seed.sql

# Remote D1 (production)
npx wrangler d1 execute portfolio-db --remote --file=./schema.sql
npx wrangler d1 execute portfolio-db --remote --file=./seed.sql
```

### 2. Create KV Namespace (Visitor Counter)

```bash
npx wrangler kv namespace create PORTFOLIO_KV
```

Copy the returned `id` into `wrangler.toml` (`id` and `preview_id` under `[[kv_namespaces]]`).

### 3. Cloudflare Pages Dashboard Bindings & Secrets

In **Cloudflare Dashboard → Workers & Pages → `<your-project>` → Settings**:

- **Build configuration:**
  - Build command: `npm run build`
  - Build output directory: `dist`
- **Functions → Bindings (Production & Preview):**
  - `DB` → D1 database (`portfolio-db`)
  - `PORTFOLIO_KV` → KV namespace (`PORTFOLIO_KV`)
- **Environment variables (Secrets, Production & Preview):**
  - `GEMINI_API_KEY` → Your Google Gemini API key (powers `/api/chat`)
  - `ADMIN_PASSWORD` → Password for `/admin` dashboard login & signed `HttpOnly` cookie sessions

For local `wrangler pages dev`, put secrets in `.dev.vars` (gitignored):

```env
GEMINI_API_KEY=your_gemini_api_key
ADMIN_PASSWORD=your_admin_password
```

## Verification

```bash
npm run typecheck
npm run build
```

