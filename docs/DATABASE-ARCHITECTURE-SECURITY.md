# World Sponsor Link — Database Architecture & Security Design (Draft)

Status: design draft only; not applied to any database.
Date: 23 December 2026.

## 1. Design principles
- Supabase Auth is the identity source; all user-owned records reference `auth.users(id)` through `profiles(id)`.
- Account types are `brand` and `organization`, matching the current app. Do not reuse the incompatible legacy `individual/company` enum.
- Separate public profile data from private contact/verification data.
- A brand company is a first-class record; a sponsorship-seeking organization is a separate first-class record.
- Every public opportunity belongs to an organization. An application is submitted by a verified brand company and an authenticated member acting for that company.
- Use deny-by-default RLS. Frontend checks are convenience only; database policies/functions are authoritative.
- No service-role key may be sent to a browser.
- Verification documents live in a private Storage bucket; only metadata and object path are stored in Postgres.
- Admin authority comes from a protected database role table, never user-editable profile metadata.

## 2. Proposed entities and relationships
1. `profiles`: one row per Auth user; account type, display name, country, public bio/avatar, timestamps.
2. `profile_private`: one-to-one private email/contact fields and optional private details; owner and authorized admin only.
3. `companies`: brand/sponsor organization, owner profile, legal/display name, country, website, verification state, timestamps.
4. `organizations`: sponsorship seekers such as events, teams, NGOs, colleges and communities; owner profile, name, description, location, website, verification state.
5. `verification_submissions`: subject user/company/organization, submitter, review state, reviewer, decision reason, timestamps. Keep document paths private.
6. `opportunities`: organization owner, title, category, description, location/country, event date, application deadline, min/max amount, ISO currency, status, published timestamps.
7. `applications`: opportunity, applying company, submitting user, proposal, proposed amount/currency, status, timestamps; unique opportunity/company pair.
8. `conversations`: optional opportunity/application context, creator, timestamps; participant membership is stored separately.
9. `conversation_participants`: conversation/user pair, joined/last-read timestamps; unique pair.
10. `messages`: conversation, sender, body, created timestamp; sender must be a participant.
11. `notifications`: recipient, type, related entity, read timestamp, created timestamp.
12. `saved_opportunities`: user/opportunity pair, created timestamp; unique pair.
13. `user_reports`: reporter, reported user or content reference, category, details, review state, timestamps.
14. `user_blocks`: blocker/blocked profile pair, created timestamp; no self-block and unique pair.
15. `admin_roles`: user, role, granted_by, granted_at; only an existing trusted admin/service process may grant roles.
16. `admin_audit_logs`: actor, action, target type/id, safe metadata, timestamp; append-only for ordinary users.

## 3. Key constraints and indexes
- UUID primary keys (Auth user IDs remain Auth UUIDs); `created_at` and `updated_at` are `timestamptz` UTC.
- Foreign keys use `ON DELETE CASCADE` only for user-owned dependent data where deletion is intended; preserve audit records with restricted/nullified actor references where legally appropriate.
- `companies.owner_user_id` and `organizations.owner_user_id` are unique if the product allows one entity per account; otherwise use membership tables before allowing multiple owners.
- `applications` unique on (`opportunity_id, company_id`); checks for non-negative amounts and valid min/max ordering.
- `conversation_participants` unique on (`conversation_id, user_id`); prevent duplicate membership.
- `user_blocks` unique on (`blocker_user_id, blocked_user_id`) and check blocker != blocked.
- Index all foreign keys used in policy predicates; add compound indexes for published opportunity search/order, company/organization ownership, application opportunity/status/date, conversation membership, messages by conversation/date, notifications by recipient/read/date, and saved opportunities by user/date.
- Use check constraints or enums for finite status/account-type values. Do not permit arbitrary status strings.

## 4. Proposed lifecycle values
- Verification: `not_started`, `pending`, `verified`, `rejected`, `resubmission_required`.
- Opportunity: `draft`, `pending_review`, `published`, `paused`, `closed`, `rejected`.
- Application: `submitted`, `reviewing`, `shortlisted`, `declined`, `negotiating`, `accepted`, `withdrawn`.
- Conversation: `active`, `archived` (if needed).
- Report: `open`, `under_review`, `actioned`, `dismissed`.

## 5. Security matrix (intended policy)
| Table | Anonymous | Authenticated owner/participant | Other authenticated user | Admin |
|---|---|---|---|---|
| profiles | Public-safe columns only | Read/update own allowed columns | Public-safe columns only | Read for review; no unrestricted private data |
| profile_private | Deny | Read/update own | Deny | Narrow review access where required |
| companies | Public-safe verified listing fields | Owner manages allowed fields | Public-safe fields only | Review/manage verification |
| organizations | Public-safe listing fields | Owner manages own record | Public-safe fields only | Moderation/review |
| verification_submissions | Deny | Create/read own; cannot set review fields | Deny | Read/review/update state |
| opportunities | Published only | Owning organization manages own drafts/listings | Published only | Moderation |
| applications | Deny | Applicant company member and target organization owner read; applicant submits/withdraws; org decides | Deny | Moderation with audit |
| conversations | Deny | Participants only | Deny | No routine access; audited exceptional access |
| conversation_participants | Deny | Own membership; cannot self-join arbitrary conversations | Deny | Audited moderation |
| messages | Deny | Participants read; sender inserts as self; no sender spoofing | Deny | Exceptional audited access only |
| notifications | Deny | Recipient reads/marks own as read | Deny | Limited support tooling |
| saved_opportunities | Deny | Owner CRUD own rows | Deny | No routine access |
| user_reports | Deny | Reporter creates/reads own submission | Deny | Review/manage |
| user_blocks | Deny | Blocker CRUD own block rows | Deny | Limited support access |
| admin_roles | Deny | Deny | Deny | Read; grant/revoke via trusted server process only |
| admin_audit_logs | Deny | Deny | Deny | Read; inserts through trusted audited functions |

## 6. Critical policy/function requirements
- Revoke broad table privileges first; grant only required operations, then add RLS policies.
- Do not expose `profile_private` through public profile joins or views.
- Use column-level grants or narrowly scoped RPCs for fields that owners must not change (account type, verification state, owner IDs, admin flags).
- Use SECURITY DEFINER functions only with a fixed safe `search_path`, explicit authorization checks, and minimal grants.
- Company verification status is reviewer-controlled. A company owner may submit/resubmit evidence but cannot approve itself.
- Company eligibility for applying/contacting must be enforced server-side. Current business rule says company verification is mandatory; exact product gating (browse vs apply vs message) should be made explicit in the product acceptance rules before implementation.
- Opportunity visibility and status transitions must be controlled by organization ownership and moderation rules.
- Application status transitions must be actor-specific: applicant may withdraw; organization owner may review/accept/decline; neither side may rewrite the other party's fields.
- Conversation creation must validate a legitimate relationship (application/opportunity or permitted direct contact); participants cannot add arbitrary users.
- Message sender_id must equal `auth.uid()`; conversation membership must be checked on every read/insert.
- Storage bucket `verification-documents` is private. Object keys include stable user/company identifiers. Enforce owner upload and owner/reviewer download policies; restrict MIME types and size at upload policy/application layer. Never expose signed URLs publicly or persist them.
- Admin roles are not written from signup metadata or profile updates. Grant only through a trusted operator workflow; audit every grant/revoke and moderation action.
- Use append-only audit logs and avoid storing full verification document contents or secrets in JSON metadata.

## 7. Legacy schema incompatibilities to resolve
The preserved `world-sponsor-link/supabase/schema.sql` is a historical draft, not a deployable migration. It uses `individual/company`, `owner_id`, `applicant_id`, `published`, and lacks companies, organizations, verification submissions, notifications, saved opportunities, reports, blocks, admin roles, participants, and audit logs. It also defines `protect_application_status()` twice and has permissive profile-read and conversation/application policies. Do not apply it.

## 8. Migration readiness
This document is a proposed design, not validated SQL. Migration generation is deferred until:
1. The correct Supabase Project URL is confirmed (the configured hostname currently returns public DNS NXDOMAIN).
2. Product gating for unverified companies is confirmed.
3. Ownership cardinality is confirmed (one company/organization per user or multi-member organizations).
4. A disposable isolated Supabase/Postgres environment is available for SQL parsing, RLS role tests, and rollback rehearsal.
No migration has been executed or applied.
