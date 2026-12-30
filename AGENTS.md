# SmartReply - Agent Instructions

<!--
Keep this file under ~150 lines. It is always loaded for this repo.
Only repo-specific facts belong here: universal rules live in ~/.config/opencode/AGENTS.md.
Deep reference goes in docs/ and is linked below with one line per file.
-->

## What this is

SmartReply is an open-source Instagram comment-to-DM automation tool: users connect Instagram accounts, build keyword campaigns, and a worker turns matching comments and follow-gates into direct messages. The repo is public.

## Stack

- Next.js 16 (App Router, Turbopack) + React 19, TypeScript 5, Tailwind CSS 4, Recharts 3, Zod 4
- Prisma 7 with `@prisma/adapter-pg` on PostgreSQL; BullMQ 5 on Redis via `ioredis`
- Auth.js / NextAuth 5 (email magic links via Resend); official Meta Graph API (Instagram Login, `v25.0`)
- Vitest 4 for tests; worker runs with `tsx` (`worker/dm-worker.ts`)
- Web on Firebase App Hosting (`apphosting.yaml`, runtime nodejs22, `minInstances: 1`); worker on Cloud Run (`Dockerfile.worker`, `cloudbuild.worker.yaml`); npm + `package-lock.json`; Node 20 in CI

## Commands

| Task | Command |
|---|---|
| Local setup | `npm install`, `docker-compose up -d`, `cp .env.example .env` (fill values), `npm run db:generate`, `npm run db:migrate` |
| Dev | `npm run dev` (web + API) |
| Worker | `npm run worker` (second terminal; it sends the DMs) |
| Build | `npm run build` (`prisma generate && next build`) |
| Lint | `npm run lint` |
| Typecheck | `npm run typecheck` |
| Test | `npm test` (`vitest run`) |
| DB | `npm run db:generate`, `npm run db:migrate` |
| **Verify (required before done)** | `npm run typecheck && npm run lint && npm test && npm run build` (CI mirrors this after `npm ci` and `npm run db:generate`, with dummy env values) |
| Consent audit | `node scripts/consent-audit.mjs` when touching scripts, analytics or the banner |

## Folder map

- `app/` - App Router pages and API routes (dashboard, auth callbacks, Meta webhook, cron endpoints, legal and SEO pages).
- `components/` - UI, including `cookie-consent.tsx`, `consent-analytics.tsx`, campaign and dashboard components.
- `lib/` - domain logic: `auth.ts`, `env.ts`, `db/`, `meta/`, `queue/`, `polling/`, `reports/`, `templates/`, `tracking/`, `consent.ts`, `workspace*.ts`.
- `worker/dm-worker.ts` - long-running DM sender, polling reconciler, follow-gate checks, heartbeat.
- `prisma/` - `schema.prisma` and committed migrations.
- `__tests__/` - Vitest suites; `scripts/consent-audit.mjs`; `docs/`; `public/`.
- Deploy/config: `apphosting.yaml`, `Dockerfile.worker`, `cloudbuild.worker.yaml`, `docker-compose.yml`, `vercel.json` (alternative Vercel layout), `proxy.ts`.

## Invariants (never break)

- **Secrets never enter the repo.** `.env*` is gitignored (except `.env.example`); never commit `DATABASE_URL`, `REDIS_URL`, `NEXTAUTH_SECRET`, `CRON_SECRET`, `ENCRYPTION_KEY`, `RESEND_API_KEY`, `INSTAGRAM_APP_SECRET`, `FACEBOOK_APP_SECRET` or `WEBHOOK_VERIFY_TOKEN`, and rotate any secret that may have been logged.
- **Web app and worker share `DATABASE_URL`, `REDIS_URL` and `ENCRYPTION_KEY`.** The web app stores the encrypted Instagram access token; the worker decrypts it. Different keys mean every send fails to decrypt; losing or changing `ENCRYPTION_KEY` forces every connected account to reconnect.
- **The worker is always-on and needs CPU.** It sends DMs, runs the polling reconciler and follow-gate checks; it runs on Cloud Run with `--min-instances 1 --cpu-boost`, never a serverless web host.
- **Redis must speak native TCP.** BullMQ and the per-account rate limiter cannot use an HTTP-only Redis.
- **App Hosting secrets must be referenced in `apphosting.yaml`** (Secret Manager) or the backend will not inject them. Non-secret values live there too.
- **Meta webhook and OAuth integrity:** keep webhook signature verification, OAuth state verification, encrypted token storage, workspace isolation and tracked-link redirect checks intact (see `SECURITY.md` sensitive areas). Cron endpoints require `CRON_SECRET`.
- **Consent:** no optional analytics (including `@vercel/analytics`) loads before Accept; use `lib/consent.ts` (`hasConsent()`/`onConsentChange()`), `components/cookie-consent.tsx` and update `CONSENT.md`.
- **Next.js 16 differs from older versions.** Read the relevant guide in `node_modules/next/dist/docs/` before writing Next code; heed deprecation notices.

## Never do

- Do not paste real secrets into issue/PR bodies, templates, tests or docs; campaign templates in `lib/templates/` must not include real tokens, private data or scraped content.
- Do not move the worker back to a serverless host or lower it to zero CPU while expecting sends to work.
- Do not remove or weaken webhook signature checks, OAuth state checks, workspace scoping or encryption-at-rest to make a test pass.
- Do not open public issues for vulnerabilities; see `SECURITY.md` for private reporting.
- Do not commit `.env` or live webhook payloads containing user data.

## Deep reference

- `docs/setup.md` - read before changing hosting, environment variables, cron jobs or the Meta app/OAuth/webhook setup.
- `docs/stack.md` - runtime architecture: web app, worker, Postgres, Redis and the reference deployment.
- `CONTRIBUTING.md` - pre-PR checks, campaign template contributions and where to start.
- `META_APP_REVIEW.md` - Meta permissions, justifications, screencast script and compliance positioning.
- `SECURITY.md` - sensitive areas, secret list and private disclosure process.
- `CONSENT.md` - first-party consent keys, helper usage and audit contract.
- `node_modules/next/dist/docs/` - installed Next.js 16 docs; read before writing Next.js code.

## Verification notes

- Always run the verify command above and quote real output before claiming a change works. `npm run build` needs `DATABASE_URL` and the other env vars (dummy values work, as in `.github/workflows/ci.yml`).
- If a check cannot run in this environment, say exactly which check and why.
