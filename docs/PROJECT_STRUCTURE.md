# Project structure

Next.js App Router app with a scroll-driven 3D portfolio on `/` and a JWT admin area on `/admin`.

## Layout

```
src/
  app/              Routes, API handlers, global styles
  components/
    admin/          Admin login UI and dashboard (used by app/admin)
    portfolio/      Landing: sections, scene, UI, shell, styles, hooks
  lib/              Domain logic (server, schemas) shared by API routes
  auth.ts           NextAuth entry (handlers, auth, signIn, signOut)
  types/            App-wide TypeScript augmentations
generated/prisma/   Prisma client (generated; do not edit)
prisma/             Schema, migrations, seeds
scripts/            QA (viewport-qa, qa-interactions), fix-broken-skill-icons, seeds
```

## Import aliases

- `@/` → `src/` (e.g. `@/lib/portfolio/load`)
- `@generated/` → `generated/` (Prisma client and enums)

## Conventions

- **API routes** (`app/api/**/route.ts`) stay thin; validation and DB access live in `lib/<domain>/`.
- **Portfolio** data is loaded on the server (`loadPortfolioPageData`) and passed to client shell components; the Three.js scene loads via `loadPortfolioScene()` (lazy chunk).
- **Admin** route file only composes components from `components/admin/`.