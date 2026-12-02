# Supabase setup

The app uses Supabase Auth for email/password accounts and server-validated cookie sessions. Workspace data uses the existing PostgreSQL backend.

1. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `DATABASE_URL` in `.env.local` (and in your deployment environment). Use Supabase Connect's PostgreSQL pooler URL with the database password. Never put the database URL in a `NEXT_PUBLIC_` variable.
2. Run `npm run db:migrate` to initialize workspace tables and enable row level security. The backend database role must own the tables or bypass RLS; browser clients have no direct table access.
3. In Supabase Authentication → URL Configuration, set the production Site URL. Add `http://localhost:3000/auth/callback` and your production `/auth/callback` URL to Redirect URLs. For LAN testing also add the exact LAN callback URL.
4. Leave email confirmation enabled. Confirmation links return to `/auth/callback`; open them in the browser used for signup. A confirmed user can also return to `/join` and sign in with email/password.
5. Test with an email address you own: select a role, create an account, confirm the email, sign in, and finish the workspace profile. Check logout and signing back in.

Google sign-in remains available when the existing Auth.js Google credentials and database settings are configured.

The official Supabase PostgreSQL CA is bundled in `certs/supabase-ca.crt`. For verified TLS, append `?sslmode=verify-full&sslrootcert=certs/supabase-ca.crt` to the PostgreSQL URL. Keep the certificate available relative to the application working directory when deploying.

Do not use a Supabase secret or service-role key in browser code. This integration only needs the publishable key and a server-only PostgreSQL connection string.

## Password recovery

The sign-in page links to `/forgot-password`. Supabase sends a PKCE reset link back to `/auth/recovery`, which exchanges the code and opens `/reset-password`. Links must be opened in the requesting browser. Invalid or expired links return to the request page. The update checks the authenticated user, validates matching passwords of at least 8 characters, and signs out after success.

Allow the exact `/auth/recovery` URLs for production and local development in Supabase URL Configuration. Set Site URL to `https://www.gonzabrands.com`. Production requests from Vercel aliases use the canonical website to keep the verifier cookie and recovery callback on the same host.

Custom SMTP must be configured for reset emails to general users; Supabase's default email service restricts delivery to project team addresses. Configure SMTP host, port, username, password, and sender in Authentication → Emails → SMTP Settings. Keep all SMTP secrets out of Git.
