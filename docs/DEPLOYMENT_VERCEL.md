# Vercel deployment (Production + Preview)

## Git integration (recommended)

| Setting | Value |
|---------|--------|
| Production branch | `main` |
| Preview | All other branches (including `develop`) |

Do not deploy Preview to Production. Configure **separate** Postgres + Blob stores (or env targets) for **Preview** vs **Production** in the Vercel dashboard.

## Preview notes

- **`AUTH_URL`**: Optional for Preview if unset — runtime metadata uses `VERCEL_URL` (`https://<deployment-host>`). Set `AUTH_URL` per environment when you use a stable preview hostname.
- **Migrations**: Run `npm run db:migrate:deploy` once against the **Preview** database (uses `DIRECT_DATABASE_URL` via `prisma.config.ts`), then `npm run db:provision-admin` and `npm run db:seed:portfolio` as needed.
- **SQLite / `dev.db`**: Not used on Vercel; local backup only.

---

# Vercel production deployment

## Database (PostgreSQL)

1. In Vercel, add **Prisma Postgres** (or Neon/Supabase Postgres) from the Marketplace.
2. Set environment variables:
   - **`DATABASE_URL`** — pooled/runtime connection string (use for the Next.js app).
   - **`DIRECT_DATABASE_URL`** — direct connection (use for migrations when the provider supplies a separate URL).
3. Apply schema **once per environment** (not on every build):

```bash
npx prisma migrate deploy
```

Run this from your machine or a one-off CI job with `DIRECT_DATABASE_URL` / `DATABASE_URL` pointing at the target database. Do **not** add `migrate deploy` to the default Vercel build command unless you accept concurrent migration risk on multi-region deploys.

## First admin (fresh database)

After migrations, provision the sole admin (idempotent — skips if email already exists):

```bash
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='your-secure-password-min-12' npm run db:provision-admin
```

Never commit real passwords. Use Vercel env vars only in the dashboard.

## Required Vercel environment variables

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Postgres runtime (pooled when available) |
| `DIRECT_DATABASE_URL` | Postgres direct (migrations) |
| `AUTH_SECRET` | NextAuth session signing (`openssl rand -base64 32`) |
| `AUTH_URL` | Canonical site URL, e.g. `https://your-domain.vercel.app` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | One-time local/CLI provisioning only (optional on Vercel if you run seed via CLI) |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob — required for CMS media uploads in production |
| `CONTACT_INBOX_EMAIL` | Contact form recipient |
| `SMTP_*` | Outbound mail for contact notifications |

Optional: `PRISMA_PG_POOL_MAX` (default `1` in production).

## Build settings

- **Build command:** `prisma generate && next build` (default in `package.json`).
- **Install command:** `npm install` (runs `postinstall` → `prisma generate`).
- **Node.js:** 20.x recommended.

## Media (Vercel Blob)

Create a Blob store in the Vercel project; assign `BLOB_READ_WRITE_TOKEN`. Without it, uploads fail in production (local dev falls back to `public/uploads/`).

## Public CMS updates without redeploy

Admin API routes call `revalidatePath("/")` after portfolio mutations. The home page uses `connection()` for dynamic data. Refresh the public site after saving in Admin.

## SQLite backup

Local `dev.db` is unchanged and not used in production.