# Phase 1 Acceptance Audit — 23 December 2026

## Scope and environment
- Active integration workspace: `C:\Users\sahit\Documents\world-sponsor-link-merge`.
- Existing source project preserved separately at `C:\Users\sahit\Documents\world-sponsor-link`.
- Integration branch: `merge/black-blue-ui`.
- Package manager: npm; lockfile: `package-lock.json`.
- Framework: Next.js 16.3.5, React 19.2.8, TypeScript 5.9.3, Supabase JS 2.116.0.
- No `.env*` file exists in the integration workspace. Build validation used process-only placeholder public Supabase values; no credentials were written.
- No API route handlers or `use server` actions were found under `app` or `lib`.

## Task 1 — Workspace cleanup
- Removed the unused router import/variable from the application form.
- Replaced the signup page's `window.location.href` internal navigation with Next.js `router.push`.
- Removed broad/unused ESLint directives. The two remote-data effects retain narrowly scoped, documented suppressions for the React hook rule because the async Supabase loaders update state after their awaited requests resolve.
- `npm ls --depth=0`: passed; all declared dependencies resolved.
- `npm run lint`: passed, zero errors and zero warnings.
- `npx tsc --noEmit`: passed.
- `npm run build`: passed; 18 route outputs generated.
- `git diff --check`: passed. Git emitted only LF-to-CRLF advisory messages for existing changed text files.
- Working tree remains modified and uncommitted. No deployment was made.

## Task 2 — Route and feature inventory
The Next.js build enumerated these routes:
- `/`: landing page, navigation, calls to action and founder attribution. Internal links resolve to implemented routes. Backend marketplace data not yet connected to this page.
- `/about`: founder/about page; static content.
- `/signup`: Supabase Auth signup form. Profile creation/trigger behavior is not verified; no database connection is available.
- `/login`: Supabase password sign-in.
- `/forgot-password`: Supabase password reset email request.
- `/reset-password`: session check and Supabase password update.
- `/dashboard`: profile fetch, logout and navigation to marketplace/account pages.
- `/profile`: profile fetch and full-name update.
- `/organization/setup`: creates an organization record.
- `/create-opportunity`: creates an opportunity under the current user's organization.
- `/opportunities`: fetches active opportunities; client-side search and category filtering.
- `/opportunities/[id]`: dynamic opportunity detail route.
- `/opportunities/[id]/apply`: reads an active opportunity and submits an application as a brand user.
- `/partnerships`: reads applicant/organization applications and updates application status.
- `/notifications`: reads notifications and related opportunity data.
- `/robots.txt`, `/sitemap.xml`: generated metadata routes.
- `/about` is included in the public sitemap. Authentication pages are still present as routes; no decision to remove them from indexing was implemented in this audit.

## Feature classification (static code inspection; not end-to-end verified)
| Feature | Classification | Evidence / limitation |
|---|---|---|
| Public navigation and internal links | Implemented in frontend | Route targets are present in the build manifest; browser click-through not exhaustively automated. |
| Landing and founder page | Fully working as static content | Build output confirms routes; no backend dependency. |
| Signup/login/password reset | Partially working | Supabase Auth calls exist; endpoint currently cannot resolve from the laptop. |
| User profile | Partially working | Reads/updates `profiles`; runtime and RLS not testable. |
| Organization setup | Partially working | Inserts `organizations`; runtime and RLS not testable. |
| Opportunity creation | Partially working | Inserts `opportunities`; assumes organization schema and permissions. |
| Opportunity discovery/filtering | Partially working | Supabase fetch plus client-side filters; fetch cannot currently be verified. |
| Opportunity detail | Partially working | Dynamic route builds; runtime data path not end-to-end tested. |
| Application submission | Partially working | Auth/profile/application queries and insert exist; database schema compatibility and RLS unverified. |
| Partnership review | Partially working | Queries applications and updates status; authorization must be enforced in database, not trusted to UI. |
| Notifications | Partially working | Queries notifications; table and policies not verified. |
| Messaging/conversations | Not implemented in current integration UI | No conversation or message UI/data flow found in current route inventory. |
| Company verification workflow | Not implemented | No submission/reviewer UI or verified database model found. |
| Admin roles/review/audit | Not implemented | No admin route or secure admin authorization implementation found. |
| Saved opportunities, reports, blocks | Not implemented | No UI/data flow found. |
| Local-storage demo data | Not present in integration app routes inspected | The preserved original source project still contains a browser-only demo using `wsl-demo-user`, `wsl-demo-listings`, `wsl-demo-applications`, and `wsl-demo-waitlist`; it is not the active merged route tree. |

## Important schema discrepancy
The preserved original draft at `world-sponsor-link/supabase/schema.sql` is not compatible with the current integration app:
- Draft profile account types are `individual/company`; current app expects `brand/organization`.
- Draft opportunity ownership is `owner_id`; current app writes `organization_id`.
- Draft application uses `applicant_id`; current app uses `brand_id`.
- Draft status values include `published`; current app filters `active`.
- Current app references `organizations` and `notifications`, which are absent from the draft schema.
- Draft schema contains duplicate definitions of `protect_application_status()`.
- Draft policies permit broad profile reads and have insufficiently constrained conversation creation and application updates.
- The integration workspace currently has no Supabase migrations directory/files.
These differences must be reconciled in a reviewed migration design before runtime features can be accepted.

## Task 3 — Supabase connectivity
- Expected project hostname tested: `jvcrfqxnpqxfncwepvez.supabase.co` (hostname only; no credentials exposed).
- Windows `Resolve-DnsName`: NXDOMAIN / DNS name does not exist.
- Alternate resolver Google DNS (8.8.8.8): same NXDOMAIN.
- Cloudflare DNS-over-HTTPS: DNS status 3 (NXDOMAIN), with authoritative `supabase.co` SOA response.
- Control lookup `example.com`: resolves successfully on the laptop.
- `Test-NetConnection` port 443: could not proceed because hostname did not resolve.
- HTTPS Auth health endpoint: failed before TLS/HTTP because remote hostname could not be resolved.
- Database connectivity: not testable; no PostgreSQL connection was established.
- No local `.env*` file was found in the integration workspace. Vercel environment values were not printed or modified.
- Interpretation: this is not evidence of a general laptop DNS outage. The queried Supabase hostname is not present in public DNS at the time of testing. Most likely causes are a stale/incorrect project reference or a Supabase project/domain state issue; this cannot be conclusively distinguished without checking the exact Project URL in the Supabase dashboard. Do not change environment configuration until the owner confirms the correct project URL.
- Blocker: confirm the Supabase dashboard's current Project URL and project status. Once confirmed, update only the intended Vercel/local public URL variable through a reviewed change; never expose keys.

## Tasks 4–8 — Status
- Database architecture/security design: pending detailed design and business-rule confirmation.
- Migration creation and validation: not started. The existing schema draft is known to be incompatible and unsafe to apply.
- Security tests: blocked until a working isolated Supabase project or local PostgreSQL/Supabase stack is available.
- Authentication integration plan: existing client-side Auth calls are inventoried; full workflow and profile bootstrap still require schema alignment.
- No live database changes, production deployments, Git commits, or pushes were made during this audit.

## Acceptance decision
**Task 1 passes. Phase 1 acceptance is not complete.** Runtime functionality, database schema compatibility, RLS, and backend-dependent interactive elements remain unverified. The next safe milestone is to confirm the correct Supabase project URL, then complete the architecture/security review and isolated database tests before preparing migrations.


## Addendum — 24 December 2026
- The user manually tested both new-account signup and returning-account login on production and confirmed both work.
- The configured Supabase hostname now resolves. Unauthenticated Auth/REST endpoint requests return HTTP 401, confirming HTTPS reachability but not authenticated database access.
- The latest integration-worktree checks pass: ESLint, TypeScript, Next.js production build (19 routes, using process-only placeholder public env values), and `git diff --check`.
- These updates supersede the earlier DNS NXDOMAIN and authentication-not-tested observations above. Phase 1 backend acceptance remains OPEN because schema compatibility, RLS policy behavior, and authenticated database CRUD are still not verified.


## Addendum — security remediation, 24 December 2026
- Integration branch dependency upgrade completed: Next.js and eslint-config-next are now 16.5.3. Next.js 16.5.2 is the December 2026 security patch baseline; 16.5.3 is a later patch release. See the official Next.js security release: https://nextjs.org/blog/december-2026-security-release
- A non-forced `npm audit fix` completed. Fresh full dependency audit: **0 vulnerabilities**. Production-only dependency audit: **0 vulnerabilities**.
- Post-update checks all pass: ESLint, TypeScript, optimized Next.js production build (19 routes), and `git diff --check`.
- No production deploy, commit, push, credential update, or database mutation was performed. The live site is not yet running this dependency update.


## Addendum — authentication and route checks, 24 December 2026
- Signup and password reset now share `lib/password-policy.ts`: minimum 8 characters, at least one lowercase letter, uppercase letter, digit, and ASCII punctuation/symbol character. The optional phone field validates 7–15 digits with optional international `+` and common separators, then stores the value in Supabase Auth user metadata.
- Login recognizes Supabase weak-password responses and directs affected users to reset their password.
- Shared password helper unit checks: 8/8 passed.
- ESLint, TypeScript, Next.js production build (19 routes), full npm audit (0 vulnerabilities), production-only npm audit (0 vulnerabilities), and `git diff --check` passed after the auth code changes.
- Local production-server smoke test: 18/18 route requests returned HTTP 200. This does not establish authenticated database access or RLS correctness.
- Supabase Auth server-side password configuration is still pending the Supabase connector connection. Required settings: minimum length 8 and required lowercase, uppercase, numeric, and symbol character groups. No live configuration has been changed.
- No production deployment, migration, commit, or push was made. Phase 1 backend acceptance remains open.
