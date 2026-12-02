# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.3.0] - 2026-12-02

### 🚀 Added
- **Recovery Webhook Notifications:** Automatically dispatches green "Back Online / Recovered" notifications to Discord, Slack, and generic webhooks (`event: "ping_recovered"`) whenever a previously failing project succeeds again during daily cron runs or manual test pulses.
- **Custom Badge Label Builder:** Added an optional custom label input (`?label=...`, up to 32 chars) with real-time SVG preview and copyable Markdown inside `EditProjectModal`.
- **Legal Pages for OAuth Verification:** Added static `/privacy` (Google API Services User Data Policy compliant) and `/terms` pages linked from the homepage footer and `/login`.
- **Static 512×512 PNG Logo:** Added `public/logo.png` for GitHub/Google OAuth branding and updated Discord webhook `avatar_url` to use the PNG asset.
- **Webhook Unit Tests:** Added deterministic unit test coverage (`src/lib/webhook.test.ts`) for failure, recovery, and test webhook delivery and SSRF blocking (bringing the suite to 30 tests across 10 suites).

### 🐛 Fixed
- **Dashboard Date Hydration Mismatch (React #418):** Added `suppressHydrationWarning` on localized `last_ping_at` timestamps in `ProjectCard` to prevent SSR UTC vs. client local timezone hydration errors.
- **Login Form Accessibility:** Associated the `/login` email `<label>` with its `<input>` via `htmlFor`, `id`, `name`, and `autoComplete`.

### 📚 Documentation
- Added live GitHub Actions CI and Release badges plus updated `v0.3.0` feature highlights in `README.md` and `README.tr.md`.

---

## [0.2.1] - 2026-12-02

### 🔒 Security
- **Badge XSS & Strict CSP:** Escaped XML/SVG entities in dynamic status badges, added strict label sanitization (`sanitizeBadgeLabel`), and enforced `default-src 'none'` + `X-Content-Type-Options: nosniff` headers on `/api/projects/[id]/badge`.
- **Comprehensive SSRF Protection:** Validated both `supabase_url` and `webhook_url` with `assertPublicHttpsUrl` on project creation/update and prior to outbound pings/webhooks, blocking HTTP redirects (`redirect: 'error'`), credentialed URLs, local hostnames, private/reserved IPv4, IPv6 (`fe80::/10`, `fc00::/7`, `ff00::/8`, NAT64), and WHATWG hex-encoded IPv4-mapped IPv6 addresses.
- **Fail-Closed Cron & OAuth Redirect Guard:** Required `CRON_SECRET` with constant-time `timingSafeEqual` verification, and restricted OAuth `next` callback redirects to safe relative paths while deriving origin from `NEXT_PUBLIC_SITE_URL`.
- **Client-Safe URL Handling:** Added `src/lib/url.ts` (`getSafeExternalUrl`, `getDisplayHostname`) to prevent malformed or non-HTTP(S) URLs from crashing cards/modals or injecting unsafe link schemes.
- **Next.js Security Upgrade:** Upgraded `next` and `eslint-config-next` to `16.4.6` and resolved production `npm audit` advisories (`0 vulnerabilities`).

### ⚡ Performance & Reliability
- **Concurrent Cron Pinging & Time Budgets:** Bounded cron concurrency (`MAX_CONCURRENCY = 5`) with per-project (`20s`) and overall (`50s`) budgets, awaited webhook alert delivery in serverless handlers, and aborted redundant parallel table probes in `pingSupabaseProject` as soon as one succeeds while clearing all timers in `finally` blocks.
- **Dashboard Log Scaling & Retention:** Capped nested `ping_logs` queries on `/dashboard` to the 50 most recent rows per project, added 90-day automated log pruning to daily cron runs, and added composite `(project_id, created_at desc)` and `(created_at)` indexes in `supabase_schema.sql`.
- **Badge Freshness & Proxy Bypass:** Reduced badge CDN cache TTL from `60s` to `15s` and excluded `/api/projects/[id]/badge` from `src/proxy.ts` to skip unnecessary session checks on public badge requests.

### 🧪 Testing & CI
- **Deterministic Unit Test Suite:** Added `npm test` (`node --import tsx --test`) with 23 tests across 7 suites covering `security.ts`, `url.ts`, `concurrency.ts`, and `pinger.ts`.
- **Hardened GitHub Actions CI & Dependabot:** Upgraded CI to Node.js 22 enforcing `npm run lint`, `npx next typegen && npx tsc --noEmit`, `npm test`, and `npm run build`, and added `.github/dependabot.yml` for automated weekly dependency updates.

### 🐛 Fixed & Chore
- **Dashboard State Sync & React 19 Lint Fixes:** Lifted `ProjectCard` state updates to `DashboardClient` (`onProjectUpdated` / `onProjectDeleted`) so "Pulse All", single pings, edits, toggles, and deletes stay synchronized, eliminated `setState`-in-`useEffect` ESLint errors, and checked server action errors before updating UI state.
- **UI & Dependency Cleanup:** Unified Escape/backdrop dismissal and dialog ARIA attributes across modals, localized remaining card status/webhook badges, standardized server action errors to English, and removed unused `pg`/`@types/pg` dependencies and starter SVGs.

---

## [0.2.0] - 2026-10-07

### 🚀 Added
- **In-Place Project Editing:** Edit project names, Supabase project URLs, Anon Public Keys, target tables, and webhook configurations anytime without deleting.
- **Detailed Pulse Logs & Health History:** Modal displaying complete pulse telemetry, overall success rate (%), average latency (ms), HTTP status codes, and error traces.
- **Shields.io-Compatible Dynamic Status Badges:** Public live SVG badge endpoint (`/api/projects/[id]/badge`) ready for GitHub `README.md` embedding with one-click markdown copy.
- **Automated Failure Alert Webhooks:** Instant Discord rich embeds, Slack alerts, and generic JSON webhooks dispatched automatically whenever a heartbeat pulse fails, with an in-modal test button.
- **Batch "Pulse All Projects" Tool:** One-click pulse trigger on the dashboard to test all active projects in sequence with live progress indication.
- **Real-Time Search & Status Filters:** Instant search bar filtering by project name, table, or URL, plus quick filter tabs (*All*, *Active*, *Paused*, *Failing*) with badge counts.
- **GitHub Actions CI/CD:** Automated `.github/workflows/ci.yml` pipeline validating build and TypeScript type-checking on PRs and merges.
- **Next.js 16 Proxy Migration:** Migrated deprecated `src/middleware.ts` to the recommended Next.js 16 `src/proxy.ts` convention.

### 🎨 Changed
- **Dashboard & Card Redesign:** Widened grid to a spacious 2-column layout (`grid-cols-1 lg:grid-cols-2`), eliminating button clutter and preventing project title / URL truncation.
- **Dedicated Card Action Footer:** Reorganized action buttons into a clean footer grouping secondary tools on the left and primary `Ping Now` CTA on the right.
- **Multi-Language Support (i18n):** Added Turkish and English localization strings for all new modal, filter, search, and batch actions.

---

## [0.1.1] - 2026-10-06

### 🚀 Added
- **Dedicated Heartbeat RPC Strategy:** Gold-standard, zero-privilege `public.supapulse_heartbeat()` SQL function for 100% pause prevention without table exposure.
- **AI Agent Integration Guides:** Comprehensive `AGENT_GUIDE.md` and `AGENT_GUIDE.tr.md` featuring 1-click prompts for Cursor, Windsurf, and Claude Code.
- **Custom Target Table Configuration:** Support for custom schema tables (`todos`, `profiles`, `products`) with automatic fallback to common table probing.

---

## [0.1.0] - 2026-09-30

### 🚀 Added
- Initial release of Supapulse.
- Daily automated cron worker via Vercel Cron.
- Multi-layered ping strategies (PostgREST table read, Kong API Gateway OPTIONS, GraphQL probe, GoTrue Auth probe).
- OAuth and Magic Link authentication with Supabase SSR and Row Level Security (RLS).
- Interactive dashboard with manual test pulses, latency tracking, and uptime history bars.
