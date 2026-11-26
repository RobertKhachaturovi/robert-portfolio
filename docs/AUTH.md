# Admin authentication

This portfolio API uses [Auth.js](https://authjs.dev/) (NextAuth v5) with a **credentials** provider. There is **no public registration**; admins are provisioned via the database seed.

## Environment variables

Copy `.env.example` to `.env` and set:

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | PostgreSQL runtime connection string (pooled on Vercel) |
| `DIRECT_DATABASE_URL` | PostgreSQL direct URL for `prisma migrate deploy` |
| `AUTH_SECRET` | Session signing secret (`openssl rand -base64 32`) |
| `AUTH_URL` | Canonical app URL (required in production) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Used only by `npm run db:seed` to create the admin if missing (password is never updated for an existing user) |

Never commit `.env` or real passwords.

## Provision the admin account

```bash
npm run db:migrate
npm run db:seed
```

The seed hashes the password with **bcrypt** (12 rounds) and creates a single `User` with role `ADMIN` when no user exists for `ADMIN_EMAIL`. Re-running the seed does **not** change an existing admin password.

## Admin UI

Open [`/admin`](http://localhost:3000/admin) in the browser. Guests see a sign-in modal only; authenticated admins see **Hello Admin** and can log out. Session cookies are HTTP-only (no `localStorage`).

## API endpoints

| Method | Path | Access |
|--------|------|--------|
| `POST` | `/api/auth/login` | Public (rate-limited) |
| `POST` | `/api/auth/logout` | Public (clears session cookie) |
| `GET` | `/api/auth/session` | Authenticated admin |
| `*` | `/api/auth/[...nextauth]` | Auth.js handlers |

### Login

```bash
curl -s -c cookies.txt -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -H "Origin: http://localhost:3000" \
  -d '{"email":"admin@example.com","password":"your-password"}'
```

Session is stored in an **HttpOnly** cookie (`secure` in production, `SameSite=Lax`, 8-hour max age). Do not use `localStorage` for tokens.

### Logout

```bash
curl -s -b cookies.txt -c cookies.txt -X POST http://localhost:3000/api/auth/logout \
  -H "Origin: http://localhost:3000"
```

### Protected mutations

All `POST`, `PATCH`, and `DELETE` routes under `/api/tech-stack`, `/api/skill-categories`, `/api/projects`, `/api/about-me`, and `/api/contact` require an admin session and pass **origin** checks in production.

```bash
curl -s -b cookies.txt -X POST http://localhost:3000/api/projects \
  -H "Content-Type: application/json" \
  -H "Origin: http://localhost:3000" \
  -d '{ ... valid createProject body ... }'
```

Unauthenticated requests receive **401**; authenticated non-admin **403**; validation errors **400**; throttled login **429**.

### Public reads and visibility

`GET` list/detail endpoints stay public. Items with `isVisible: false` are omitted from public lists and return **404** on get-by-id unless the caller has an admin session.

## Security measures

- Passwords: bcrypt hashes only in the database
- Login brute-force: in-memory limit (5 failures → 15-minute block per email)
- CSRF / abuse: `Origin` validation on mutating requests and login/logout
- Input: Zod schemas on all bodies and query params

## Tests

```bash
npm test
```

Covers rate limiting, origin checks, password hashing, and authorization guard behavior.

```bash
npm run verify:admin-db
BASE_URL=http://localhost:3000 ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run verify:admin-http
```
