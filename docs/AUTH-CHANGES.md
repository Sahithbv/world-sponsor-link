# Authentication updates — 24 December 2026

## Password policy in the application
- Signup and password reset require at least 8 characters.
- Password must contain at least one lowercase ASCII letter, one uppercase ASCII letter, one digit, and one non-alphanumeric, non-whitespace special character.
- The login form does not apply signup-only validation to the password field. Supabase may nevertheless return `weak_password` for an existing account after a stronger project-wide policy is enabled; the login page now detects that response and directs the user to reset their password.
- Supabase Auth server-side enforcement is still pending configuration in the Supabase project. The project password requirements must be set to minimum length 8 and the strongest required-character option (lowercase, uppercase, digits, and symbols). In the Management API this is represented by `password_min_length` and `password_required_characters`. This must be verified from the live project settings before describing the policy as enforced server-side.

## Optional phone number
- Signup includes an optional telephone input.
- When provided, the value is sent as `phone_number` in Supabase Auth user metadata.
- It is not required for email/password sign-in and is not used as an authentication factor.
- A dedicated profile column/storage policy should only be added after the live database schema is inspected.

## Validation
- ESLint and TypeScript checks passed after the auth UI changes.
- Next.js production build passed with temporary process-only placeholder public Supabase settings; no secrets were written to disk.
- Supabase Auth server-side policy and real signup/profile persistence still require a connected Supabase project integration and authenticated end-to-end test.
- No production deployment, database migration, or credential update was performed.

- Supabase's official password-security documentation confirms that hosted projects can enforce minimum length and required character classes in Auth settings. The corresponding Management API fields are `password_min_length` and `password_required_characters`; the strongest character set includes lowercase, uppercase, digits, and symbols. Live project configuration is pending the Supabase connection. References: https://supabase.com/docs/guides/auth/password-security and https://supabase.com/docs/reference/api/v1-update-auth-service-config.
- Password validation is centralized in `lib/password-policy.ts` and shared by signup and password reset. The optional phone field accepts 7–15 digits with an optional leading `+` and common separators; malformed values are rejected before signup.
