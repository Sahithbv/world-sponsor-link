# WSL Development Report

Updated: 2026-12-23

## Direction
Merge the strongest parts of the local prototype and the live black-and-blue production site. Preserve the existing Next.js App Router, React, TypeScript, Tailwind, Supabase, GitHub, Vercel and free-tier-first requirements. No production deployment or database migration is authorized until verified.

## Phase 1 — Audit and synchronization

### Findings
- Existing production project: `Sahithbv/world-sponsor-link`, branch `main`, production deployment previously reported READY at `7a6fc5e`.
- The live deployment is accessible at `https://world-sponsor-link.vercel.app`; homepage returned HTTP 200 in the audit.
- The local working directory is `C:\Users\sahit\Documents\world-sponsor-link`.
- Local branch was `master`, with no remote configured, one initial local commit (`9a16659`), five modified tracked files and untracked `src/lib/` and `supabase/` directories.
- The local branch and remote main have unrelated Git histories (no merge base). The local modifications have been left untouched.
- The GitHub remote was added and fetched successfully: `https://github.com/Sahithbv/world-sponsor-link.git`.
- A clean isolated worktree was created at `C:\Users\sahit\Documents\world-sponsor-link-merge` on branch `merge/black-blue-ui`, based on `origin/main` at `7a6fc5e`. This is the safe integration workspace; original local work remains preserved.
- Production source has routes for home, partnerships, login, signup, forgot/reset password, dashboard, profile, notifications, organization setup, opportunities, opportunity details/application and create opportunity.
- The local prototype is primarily a single-page app with localStorage demo registration, login, dashboard, listings, applications and early-access capture. Those are not real shared production features.
- The live homepage uses black/blue styling and contains illustrative hardcoded opportunity cards. Its card buttons currently have no meaningful navigation/action.
- Production source includes SEO metadata, Google verification, robots and sitemap. The sitemap currently includes login/signup, which should not be indexed.
- Local Supabase SQL is a draft only. It has not been applied to a live Supabase database. It requires a policy/function review before migration.
- Vercel production environment metadata contains `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; secret values were not retrieved or recorded. A local `.env.local` was not present in the original working tree at audit time.
- The local project passed lint, production build and TypeScript checks in the previous audit. Its existing server on port 3000 returned HTTP 200. A second server start was correctly refused because port 3000 was already occupied.
- The clean worktree dependency installation is still running; lint/build on that isolated worktree have not yet been confirmed.

### Known gaps and risks
1. Local and remote Git histories are unrelated; do not merge with a blind `git pull` or force push.
2. The original local working tree has uncommitted changes; do not reset, clean, checkout over, or delete it.
3. Local demo authentication and localStorage records must not be promoted as production authentication/data.
4. Live sample opportunity records are illustrative and must not be represented as real companies or live marketplace records.
5. The current SQL draft's application update policy is too broad; duplicated status-protection function and insufficient conversation participant validation were identified in review.
6. The exact current Supabase schema and live project state have not yet been verified against the production database.
7. No end-to-end browser workflow or production database permission test has been completed.
8. Production deployment must remain unchanged while the merge workspace is developed and tested.

### Merge strategy
- Use the isolated worktree based on remote `main` as the integration source.
- Preserve the live site's black/blue visual identity, route structure, SEO and existing auth/account pages.
- Port only useful local interactions after replacing localStorage demo persistence with real backend operations. Do not carry fake listings/accounts into production.
- Keep the original local working tree as a reference and recovery copy.
- Work phase-by-phase against the Master Development Instructions. Deploy only after acceptance criteria pass and preview verification succeeds.

### Phase 1 acceptance status
- Existing architecture, routes, interactive patterns, dependencies, local environment, Supabase draft, GitHub remote and Vercel deployment inspected: PASS.
- Differences between local and production documented: PASS.
- Original local changes preserved: PASS.
- Isolated integration branch/worktree created from remote production branch: PASS.
- Local existing app responds on HTTP 200 and prior lint/build/type checks passed: PASS (previous audit evidence).
- Clean integration worktree dependency install and its lint/build verification: PENDING.
- Therefore Phase 1 audit is complete, but its full acceptance gate remains OPEN until clean-worktree install, lint and build complete successfully.

## Current phase status
Phase 1: AUDIT COMPLETE; ACCEPTANCE VERIFICATION PENDING.
Phase 2: NOT STARTED.
Production: UNCHANGED.
Database: NO MIGRATIONS APPLIED.


## Founder attribution request — 2026-12-23
- Added a public, indexable `/about` page identifying **B V Sahith** as the founder and creator of World Sponsor Link.
- Added Person and Organization JSON-LD structured data linking B V Sahith to World Sponsor Link as its founder, plus founder-related metadata/keywords.
- Added `/about` to the sitemap so crawlers can discover the attribution page.
- Verification: ESLint passed for the changed About/layout/sitemap files; production build passed when supplied temporary placeholder Supabase build variables. The placeholder values were process-local only and were not written to environment configuration.
- The repository-wide lint command still reports pre-existing issues in unrelated files (including auth-page apostrophes, notification typing, and hook ordering); these were not introduced or changed by this attribution work.
- Production was not deployed or modified. Google indexing and display of a knowledge panel/search result are not guaranteed; the changes provide crawlable attribution and structured data for Google to evaluate after deployment.

- Production deployment completed: Vercel deployment `dpl_9ppCzZVenChn2Q2STrhDWAfKbzww` is READY and mapped to `world-sponsor-link.vercel.app`.
- Production verification: homepage, `/about`, and `/sitemap.xml` all returned HTTP 200. Homepage and About page contain the founder attribution; homepage includes the Person structured data; About page has an index/follow robots directive and a canonical URL; sitemap lists `/about`.
- Google Search Console indexing request remains pending: it requires an authenticated owner/full-user session in the site's Search Console property. The site-side Google verification meta tag is present, but account/property access was not independently confirmed. No claim is made that Google has indexed the page or will display a knowledge panel.


## Continuation check — 2026-12-23 14:53 IST
- Rechecked the isolated integration worktree at `C:\\Users\\sahit\\Documents\\world-sponsor-link-merge`; branch is `merge/black-blue-ui`, HEAD is `0e0e37d`, and Git reports a clean worktree.
- The integration worktree does not currently contain the local prototype's `supabase/schema.sql` or `.env.example`; those files remain in the original local project. The integration app currently has only a minimal Supabase client in `lib/supabase.ts` and no committed migrations directory.
- Re-read the original SQL draft (179 lines). It is not safe to apply as-is: it defines the application status protection function twice with conflicting logic; its application update policy lacks a restrictive `WITH CHECK`; conversation creation does not validate a legitimate relationship to the opportunity; and public profile reads expose fields that may later contain private company/contact/verification data. The draft also lacks a complete company verification/document workflow and storage policies.
- Vercel environment metadata confirms project URL and publishable-key variables are configured for production and preview. Secret values were not decrypted or copied. No Supabase management connector is available in the connected tool set.
- Network health check to the known Supabase project hostname failed DNS resolution from the laptop at this check; this is not sufficient evidence that the Supabase project is down. Live database connectivity/schema state remains unverified.
- Clean-worktree verification is still blocked: `npm run lint` and `npm run build` initially failed because local `node_modules/.bin` launchers were missing. `npm ci` then failed with Windows `ENOTEMPTY` while removing a Next.js directory. A repair `npm install --no-audit --no-fund` is running; acceptance checks have not yet passed.
- No source files, migrations, live database schema, or production deployment were changed in this continuation. Phase 1 acceptance remains OPEN; Phase 2 implementation is not yet authorized to pass the Phase 1 gate. Next: complete dependency repair and rerun lint/build/typecheck, then create and review versioned migrations in the isolated branch. Do not apply them to the live database until SQL review and database access verification are complete.


## Build and lint repair — 2026-12-23
- Repaired the integration worktree dependency installation with `npm install --no-audit --no-fund`; 324 packages added and 42 changed. The earlier ENOTEMPTY install failure is resolved.
- Fixed lint-blocking JSX apostrophe escapes, internal navigation links on the homepage, and removed an explicit `any` from the notifications query mapping (typed the returned opportunity relationship as an array).
- Corrected the opportunities and partnerships data-loading effect placement so their async fetch functions are declared before use and invoked on page mount.
- Verification: `npm run lint` exits 0 (remaining non-blocking warnings: unused router in opportunity-apply page, unused ESLint disable directives, and internal navigation via window.location in signup); `npx tsc --noEmit` exits 0; `npm run build` exits 0 with temporary build-only Supabase placeholders. No real credentials were written to local files.
- `git diff --check` passed. These fixes are confined to the isolated `merge/black-blue-ui` worktree. No production deployment or database changes were made.
- Phase 1 acceptance still requires the full master-instructions acceptance checklist and integration/preview review. Phase 2 database implementation remains pending; the live Supabase endpoint could not be reached from the laptop due to DNS resolution failure, so schema state and connectivity remain unverified.


## Phase 1 continuation — workspace cleanup, acceptance audit and Supabase diagnostics (2026-12-23)

- Completed Task 1 cleanup in the isolated merge workspace. Removed remaining unused router code, replaced signup's internal window navigation with Next router navigation, and removed unused broad ESLint suppressions. Two narrowly scoped suppressions remain beside async data-loader effect calls, with comments explaining that state changes occur after awaited Supabase requests.
- Final verification: `npm ls --depth=0` passed; `npm run lint` passed with zero warnings/errors; `npx tsc --noEmit` passed; `npm run build` passed and generated 18 routes; `git diff --check` passed (only Git line-ending advisory messages).
- Created `docs/PHASE-1-ACCEPTANCE.md` with the built route inventory, feature classifications, schema discrepancies, and acceptance decision. Backend-dependent features remain only partially verified because the Supabase endpoint does not resolve; no claim of end-to-end completion is made.
- Created `docs/SUPABASE-CONNECTIVITY.md`. The configured project hostname returned NXDOMAIN from Windows system DNS, Google DNS (8.8.8.8), and Cloudflare DNS-over-HTTPS. `example.com` resolved successfully. TCP/HTTPS checks could not proceed past name resolution; database connectivity is unverified. This strongly suggests an incorrect/stale project reference or project DNS state, but does not establish which one. No environment variable was changed.
- Inspected the legacy schema at `C:\Users\sahit\Documents\world-sponsor-link\supabase\schema.sql`. It is incompatible with current app expectations (account type values, ownership columns, application columns/statuses, missing organizations/notifications) and contains duplicate application-status function definitions and weak policies. It must not be applied.
- Created `docs/DATABASE-ARCHITECTURE-SECURITY.md` as a proposed relational model and deny-by-default security matrix. This is a design draft, not validated SQL and not a migration.
- No migration files were created or run. No Supabase database, production site, Vercel configuration, credentials, or live data were modified. No commit or deployment was made.
- Remaining blockers: confirm the exact current Project URL in the Supabase dashboard; confirm product gating for unverified companies and ownership cardinality; obtain an isolated database environment for SQL/RLS/rollback tests. Phase 1 is **not accepted** until backend integration and interactive behavior can be verified.


## Backend recovery execution — 23 December 2026

The next report will use five explicit acceptance milestones: (1) DNS, (2) schema compatibility, (3) RLS security tests, (4) real connectivity/database operations, and (5) frontend integration against real data.

### Task 1 — Supabase project identity and DNS
- Read the production Vercel environment-variable metadata by ID. The configured `NEXT_PUBLIC_SUPABASE_URL` hostname is `jvcrfqxnpqxfncwepvez.supabase.co`; the URL value and all keys were kept out of the report.
- The isolated integration workspace has no `.env*` file. The frontend client expects `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- Fresh Windows checks: `Resolve-DnsName` returned “DNS name does not exist”; `nslookup` returned Non-existent domain from resolver `192.168.31.1`; `Test-NetConnection` could not resolve the hostname and therefore could not establish TCP 443.
- HTTPS could not be tested because DNS failed first. No authenticated Supabase dashboard access or Supabase management connector is available in this session, so the actual project existence/status and correct replacement URL remain unverified.
- No environment variables, credentials, database, production data, or production deployment were changed.

### Five-milestone scorecard
| Milestone | Status | Evidence / blocker |
|---|---|---|
| 1. DNS | BLOCKED | Configured hostname still NXDOMAIN; owner must verify exact Project URL and project status in Supabase dashboard. |
| 2. Schema | IN PROGRESS / NOT ACCEPTED | Application-vs-legacy-schema discrepancies are documented; canonical schema is only a design draft and has not been validated against the actual database. |
| 3. Security | NOT TESTED | RLS design review exists; no isolated database or role-based policy tests have run. |
| 4. Connectivity | BLOCKED | No DNS/TCP/HTTPS connection; no real database operation succeeded. |
| 5. Integration | NOT VERIFIED | Frontend code quality checks passed earlier, but backend-driven pages cannot be certified against real Supabase records. |

**Deployment gate:** Production deployment is NOT authorized or recommended. Do not apply live migrations or change production configuration until project identity, canonical schema, and RLS tests are verified. The next required owner input is the exact Project URL copied from Supabase Dashboard → Project Settings → API (URL only; do not share any key).

### Supabase resume follow-up — 23 December 2026
- User confirmed the configured Supabase project had been paused and has now been resumed.
- An immediate post-resume check still returned NXDOMAIN for `jvcrfqxnpqxfncwepvez.supabase.co`; Auth health and REST root could not proceed to HTTP because DNS resolution failed.
- Treat this as an immediate recheck only, not proof that resume failed. Allow a short interval for service/DNS recovery and retry. If still unresolved, compare the exact dashboard Project URL and confirm project status.
- No configuration, credentials, database, or production deployment was changed.

## Dashboard personalization — 23 December 2026

- Reworked `/dashboard` in the isolated `merge/black-blue-ui` worktree. The dashboard now uses the signed-in profile's `account_type` to show separate brand and organization workspaces, with different primary actions and descriptions.
- Added a profile identity header with profile-photo and cover-banner presentation, plus a link to `/dashboard/customize`.
- Added a dashboard appearance editor with three themes (Midnight, Carbon, Cloud), a custom accent-colour picker and presets, profile-photo upload preview, banner upload preview, remove controls, and a live preview.
- Added `lib/dashboard-preferences.ts`. Preferences are namespaced by authenticated Supabase user ID in browser localStorage, so separate accounts on the same browser do not share their chosen appearance. Image inputs are restricted to JPG/PNG/WebP and size-limited (500 KB avatar, 900 KB banner).
- Removed the previous hardcoded featured-opportunity examples from the dashboard; those were illustrative content rather than verified marketplace records. Dashboard cards now link to existing application routes.
- **Persistence limitation:** themes, avatar and banner are currently stored only in the current browser, not in the Supabase database or Storage. They do not sync across devices or browsers. This is deliberately disclosed in the UI; durable account-wide image/profile persistence requires a reviewed profile-column migration, a private/public media Storage design with RLS policies, and a successful Supabase connection. No database schema or storage bucket was changed.
- Verification: `npm run lint` passed; `npx tsc --noEmit` passed. The first plain build attempt failed because this isolated workspace has no local Supabase environment variables. Re-ran `npm run build` with temporary process-only placeholder public Supabase values (not written to files); build passed and generated 19 routes, including `/dashboard/customize`. `git diff --check` passed (only line-ending advisory messages).
- The Supabase hostname continued to return DNS NXDOMAIN after the user resumed the project; Auth health HTTPS could not resolve the host. Backend persistence remains blocked.
- All work is confined to the isolated integration worktree. No commit, push, production deployment, Vercel environment change, live database operation, or credential change was made.


## Authentication signup/login repair — 23 December 2026
- Reworked `app/signup/page.tsx` to normalize email addresses, catch unexpected errors, show actionable duplicate-account guidance, and correctly distinguish immediate-session signup from email-confirmation-required signup.
- Fixed the prior flow that always navigated to `/dashboard` after `signUp`, even when Supabase returned no session. New users awaiting email confirmation now see an explicit confirmation message and are not sent into the dashboard/login redirect loop.
- When Supabase returns an authenticated session immediately, signup now upserts the corresponding `profiles` row before redirecting to the dashboard.
- Reworked `app/login/page.tsx` to normalize email addresses, handle thrown errors, require a returned session, and provide clearer messages for unconfirmed email and invalid credentials.
- Validation: `npm run lint`, `npx tsc --noEmit`, and `git diff --check` passed. `npm run build` passed using process-only placeholder public Supabase environment values; no secrets or environment files were changed.
- Important limitation: the configured Supabase project hostname still returns DNS NXDOMAIN, so live signup, email delivery/confirmation, profile persistence, and sign-in could not be exercised against the real backend. The preserved legacy schema is incompatible with the current app and is not safe to apply. A database-side profile-creation trigger / schema reconciliation remains required for reliable profile creation when email confirmation is enabled.
- No production deployment, database migration, credential change, commit, or push was performed.

- Additional recovery: the dashboard now checks for a profile on first authenticated visit and attempts to create one from the Auth user's signup metadata if it is missing. If profile persistence is temporarily unavailable, it still renders a usable dashboard from the authenticated user's metadata rather than leaving the user with an empty profile screen.
- Follow-up validation after this addition: `npm run lint`, `npx tsc --noEmit`, and `git diff --check` passed again.


## Continuation — 24 December 2026

### Authentication verification update
- User manually confirmed successful testing of both new-account signup and returning-account login on the live site. This is user-observed end-to-end evidence for those two journeys; no credentials or test account details were requested or stored.
- Production routes `/signup`, `/login`, `/forgot-password`, and `/dashboard` each returned HTTP 200 during a separate route check.
- Supabase project hostname now resolves to public A records. Unauthenticated requests to `/auth/v1/health`, `/rest/v1/`, and `/auth/v1/settings` returned HTTP 401, confirming the host is reachable and is requiring authentication; this does not verify database schema, RLS, profile writes, or authenticated queries.
- Vercel runtime error query for the prior seven-day window returned no reported runtime errors.

### Dashboard appearance synchronization fix
- Mounted the existing account-theme synchronization component in the root layout so the signed-in account's saved theme/accent is loaded across route changes, not just read by the dashboard page.
- Saving appearance now emits the account-preferences-updated browser event; the root synchronizer listens for it and reapplies the active account's theme and accent immediately.
- Added global theme tokens and `color-scheme` handling for Midnight, Carbon, and Cloud themes. Existing pages with hard-coded Tailwind surface classes may retain some of their original surface styling; full site-wide component restyling remains a separate UI pass.
- Preferences remain browser-local and account-namespaced. Avatar/banner are not yet synced across devices or stored in Supabase Storage.

### Validation
- `npm run lint`: passed.
- `npx tsc --noEmit`: passed.
- `npm run build`: passed with temporary process-only public Supabase placeholders; 19 routes generated.
- `git diff --check`: passed; only Git line-ending advisory messages appeared.

### Remaining work / safety gate
- The requested dual Brand/Organization mode for the founder account is not yet implemented. It needs a database-backed entitlement and active-mode field (or membership model), plus RLS checks; do not implement an email-only frontend bypass.
- The integration worktree has no canonical Supabase migrations yet. The preserved legacy SQL draft is incompatible with the current app and must not be applied.
- Need a reviewed canonical migration, isolated SQL/RLS tests, and verification of authenticated database reads/writes before profile-wide preferences, image Storage, dual-mode switching, or production deployment can be accepted.
- All changes remain in the isolated integration worktree. No commit, push, live database change, Vercel environment change, or production deployment was made.


## Security remediation — 24 December 2026
- Updated Next.js and eslint-config-next from 16.3.5 to 16.5.3 on the isolated integration branch. The Next.js security release states 16.5.2 or later is patched for its December 2026 security fixes; 16.5.3 is installed. Source: https://nextjs.org/blog/december-2026-security-release
- Ran the non-forced `npm audit fix` to remediate remaining compatible transitive dependency advisories. It completed successfully; a fresh full `npm audit --audit-level=moderate` reports **0 vulnerabilities**, and `npm audit --omit=dev --audit-level=moderate` also reports **0 vulnerabilities**.
- Confirmed installed direct framework versions: `next@16.5.3`, `eslint-config-next@16.5.3`.
- Revalidated after dependency changes: `npm run lint`, `npx tsc --noEmit`, `npm run build` (19 routes), and `git diff --check` all passed. Git only emitted line-ending advisory messages.
- No force install was used. npm warned that the optional `unrs-resolver` install script is not yet approved; build and lint still pass. This warning is not an audit vulnerability.
- These changes remain uncommitted and unpushed in the isolated integration worktree. Production has not been redeployed. The live deployment therefore still runs its previous dependency build until a separately reviewed deployment is authorized.
- Backend acceptance remains open: the Supabase project is reachable at the HTTPS endpoint, but authenticated CRUD, schema compatibility, RLS, verification, and the founder's dual-mode entitlement are not yet verified. No live database migration was applied.


## Authentication update — 24 December 2026
- Signup now validates passwords for minimum 8 characters, lowercase, uppercase, digit, and a non-whitespace special character.
- Password reset applies the same validation and displays the requirement beside the input.
- Signup includes an optional phone-number field, stored in Supabase Auth user metadata as `phone_number`; it is not used as a phone-authentication factor.
- Login handles Supabase's weak-password response and guides affected existing users to the password-reset flow.
- Supabase server-side password policy has NOT yet been changed. The required live settings are `password_min_length = 8` and `password_required_characters = lowercase + uppercase + digits + symbols`. The Supabase connection must be completed before changing and verifying project settings.
- Latest successful pre-login-handler validation: ESLint, TypeScript, production build (19 routes), full npm audit (0 vulnerabilities), production-only npm audit (0 vulnerabilities), and `git diff --check`. Re-run after the final login handler edit before considering the change validated.
- All work remains isolated in the integration worktree. No commit, push, production deployment, database migration, or credential change was performed.

## Post-authentication verification and route smoke test — 24 December 2026
- Password validation was consolidated into `lib/password-policy.ts` so signup and password reset share one rule. It checks 8+ characters, lowercase, uppercase, digit, and an ASCII punctuation/symbol character (whitespace alone does not count as a symbol).
- Optional phone input is trimmed and validated as an international-style number (7–15 digits, optional leading `+`, and common visual separators) before being stored in Auth user metadata.
- Added login handling for Supabase's weak-password error so affected users are directed to the reset flow.
- Direct unit checks of the shared password helper: 8 cases passed, including missing character classes, too-short input, whitespace-only symbol, and emoji-only symbol cases.
- Final checks on the integration worktree: ESLint passed; TypeScript passed; production build passed with 19 routes; full npm audit reported 0 vulnerabilities; production-only audit reported 0 vulnerabilities; `git diff --check` passed (only line-ending advisory warnings).
- Local production-server smoke test: all 18 routes returned HTTP 200, including `/dashboard/customize`, `/opportunities/test-id`, and `/opportunities/test-id/apply`. The test server was stopped after verification. These are route-response checks only; authenticated Supabase CRUD and RLS behavior remain unverified.
- Supabase Auth project-level password policy remains blocked until the Supabase connector is connected and the actual project configuration can be read and updated. No production deployment, database migration, credential update, commit, or push was performed.

## Homepage interaction cleanup — 24 December 2026
- Replaced both non-functional homepage preview buttons with working links to the live marketplace route.
- Labeled the homepage listing cards as illustrative examples so they are not mistaken for real marketplace inventory; the section directs visitors to live listings.
- Removed unsupported sample counts/match scores and replaced the homepage metrics with the agreed product facts: international launch, two account types, direct contact, and no platform commission.
- Re-ran ESLint, TypeScript, Next.js production build (19 routes), full and production-only npm audits (0 vulnerabilities each), and `git diff --check`; all passed.
- Repeated local production-server smoke test after the homepage changes: 18/18 route requests returned HTTP 200. Temporary test server stopped after checks.
