# Archived SQLite migrations (historical)

These migrations applied only to the local SQLite database (`dev.db`). They are **not** run against PostgreSQL.

Production and development now use `prisma/migrations/` with `provider = "postgresql"`.

The SQLite file at `dev.db` (gitignored) is kept locally as a backup only.