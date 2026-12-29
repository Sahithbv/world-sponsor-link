# Supabase Connectivity Diagnostic — 23 December 2026

## Tested target
Hostname: `jvcrfqxnpqxfncwepvez.supabase.co`
Only the public project hostname was tested. No key or credential was displayed.

## Results
| Check | Result |
|---|---|
| Windows Resolve-DnsName (system resolver) | NXDOMAIN / DNS name does not exist |
| Resolve-DnsName via Google DNS 8.8.8.8 | NXDOMAIN |
| Cloudflare DNS-over-HTTPS | DNS status 3 (NXDOMAIN); authoritative SOA returned |
| Control lookup example.com | Successful A and AAAA resolution |
| Test-NetConnection port 443 | Could not resolve host; TCP test could not start |
| HTTPS /auth/v1/health | Failed before TLS/HTTP due to hostname resolution |
| Database connectivity | Not testable; no connection established |
| Local .env file in integration workspace | None found |
| Credentials | Not printed, changed or overwritten |

## Interpretation
The control domain resolves, and the queried Supabase project hostname returns NXDOMAIN from both the local resolver and an independent public resolver. This is not consistent with a general local DNS failure. It points to an incorrect/stale project reference or a Supabase project/domain configuration state. DNS alone cannot identify which cause is responsible.

## Required next action
Open the Supabase dashboard for the project intended for WSL and copy the exact **Project URL** from Project Settings → API. Confirm that the project still exists and is not deleted. Compare the hostname only with the target above. Do not change any Vercel environment variables until the correct URL is confirmed. After correction, repeat DNS, HTTPS Auth health and authenticated database checks. A successful Auth health endpoint does not by itself prove database schema or RLS correctness.


## Recheck — 23 December 2026 (current continuation)
- Read the production `NEXT_PUBLIC_SUPABASE_URL` environment-variable record from Vercel by its variable ID, without displaying or storing its value in the report. Its hostname is still `jvcrfqxnpqxfncwepvez.supabase.co`.
- The integration workspace contains no `.env*` file. Source code reads `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the process environment.
- Repeated `Resolve-DnsName` on the configured hostname: DNS name does not exist.
- Repeated `nslookup`: configured hostname returns Non-existent domain from the laptop's configured resolver (`192.168.31.1`).
- `Test-NetConnection` port 443: hostname resolution failed; no TCP connection.
- HTTPS test could not proceed because the hostname did not resolve. The local PowerShell 5.1 runtime also lacks `Invoke-WebRequest -SkipHttpErrorCheck`; no HTTP response was obtained.
- Result: Milestone 1 (DNS) remains BLOCKED. The production URL configuration is confirmed to point to the same unresolved hostname, but the correct Supabase project identity and project status cannot be established from DNS or Vercel metadata alone. No environment variable was changed.

## Post-resume check — 23 December 2026
- User confirmed the Supabase project had been paused and has now resumed it.
- Immediate recheck of the previously configured hostname still returned NXDOMAIN from the laptop resolver.
- HTTPS `/auth/v1/health` and `/rest/v1/` both failed before HTTP because the hostname could not be resolved.
- This immediate result does not prove the resume failed: DNS publication/propagation may not yet have completed, or the configured project reference may still be wrong. Recheck after a short wait; if NXDOMAIN persists, compare the exact Project URL in Supabase Dashboard → Project Settings → API.
- No Vercel variables, credentials, database schema, or production deployment were changed.

## Recovery recheck — 24 December 2026
- `Resolve-DnsName` now resolves the configured project hostname to public A records (`172.64.149.246` and `104.18.38.10`).
- HTTPS requests to `/auth/v1/health`, `/rest/v1/`, and `/auth/v1/settings` now reach the service and return HTTP 401 when no API key is supplied. This is consistent with an endpoint that is reachable but requires authentication; it is not a successful authenticated database test.
- User independently confirmed successful signup and login journeys on the production site.
- Status update: hostname/DNS recovery is now PASS; HTTP reachability is PASS; authenticated REST access, schema compatibility, RLS tests, and real database CRUD remain NOT VERIFIED. Do not apply migrations or claim full backend acceptance based on unauthenticated 401 responses.
