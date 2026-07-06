# River Oak Capital Partners — Website

Built following the sequence: skeleton → database → form → API route →
email → security → deploy → remaining pages.

## What's built (v1 — the working skeleton)

- **Homepage** (`/`) — hero, what-we-do, who-we-work-with
- **Application form** (`/apply`) — the one interactive component on the site
- **Thank you page** (`/thank-you`)
- **Admin dashboard** (`/admin`) — password-gated, view submissions + security log
- **API routes** — `/api/apply`, `/api/admin/login`, `/api/admin/applications`

## Security already implemented

- Server-side validation on every field (Zod) — never trusts the frontend alone
- Honeypot field — silently discards bot submissions without tipping them off
- Rate limiting — max 10 requests / 15 min, max 3 real submissions / hour per IP
- Admin login try-limit — locks out after 5 failed attempts for 15 minutes
- Session tokens — signed, HTTP-only, 30-minute expiry, constant-time comparison
- SQL injection protection — all queries are parameterized, never string-concatenated
- Passwords/secrets — never in code, only in environment variables
- Access log — every submission, rejection, and login attempt is recorded

## Running it locally

```bash
npm install
cp .env.local.example .env.local   # then fill in real values
npm run dev
```

Visit `http://localhost:3000`. Submit a test application at `/apply`, then
log into `/admin` with the password you set in `.env.local`.

## Environment variables

| Variable | Required | Notes |
|---|---|---|
| `ADMIN_PASSWORD` | Yes | Plain value for now — single-admin setup |
| `SESSION_SECRET` | Yes | Any long random string — used to sign session tokens |
| `RESEND_API_KEY` | No | Without it, emails log to the console instead of sending |
| `NOTIFY_EMAIL` | No | Where new-application alerts go |

## Before this goes live — production checklist

1. **Database**: This project uses Node's built-in SQLite for local
   development (zero external dependencies, so it runs anywhere). Before
   deploying, swap `lib/db.ts` for a PostgreSQL connection (Supabase or
   Neon) — the table shapes already match the architecture doc, so this is
   a connection-layer swap, not a rewrite.
2. **Rate limiting**: The current limiter (`lib/rateLimit.ts`) is in-memory,
   which only works correctly on a single persistent server. On Vercel's
   serverless functions (each request can hit a different instance), swap
   it for `@upstash/ratelimit` + `@upstash/redis` — same function shape,
   shared state across every instance.
3. **Email**: Add a real `RESEND_API_KEY` and verify your sending domain.
4. **Bot protection**: Add Cloudflare Turnstile in front of the form for a
   second layer beyond the honeypot.
5. **Hosting**: Push this repo to GitHub, import it into Vercel, add the
   environment variables in the Vercel dashboard, deploy.
6. **Billing caps**: Set spending alerts/hard caps in Vercel, Supabase, and
   Resend dashboards before the domain goes live — this is the actual
   protection against a traffic spike turning into a large bill.
7. **Remaining pages**: About, Who We Work With, Results — all static
   content, safe to add anytime after the core system above is live and
   tested.

## Project structure

```
app/
  page.tsx              → homepage
  apply/page.tsx         → application form page
  thank-you/page.tsx     → confirmation page
  admin/page.tsx         → admin dashboard (client component)
  api/apply/route.ts               → main form submission endpoint
  api/admin/login/route.ts         → admin login + session issuance
  api/admin/applications/route.ts  → protected data endpoint
components/
  ApplicationForm.tsx     → the form itself, with honeypot + client validation
lib/
  db.ts           → database layer (SQLite locally, swap for Postgres in prod)
  validation.ts   → Zod schemas — server-side source of truth
  rateLimit.ts    → in-memory rate limiter (swap for Upstash in prod)
  email.ts        → Resend wrapper with console-log fallback
  session.ts      → session token verification for protected routes
```
