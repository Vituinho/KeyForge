# Database and migrations

PostgreSQL 18 in Docker. Schema: `backend/prisma/schema.prisma`; migrations:
`backend/prisma/migrations`.

| Table | Contents |
| --- | --- |
| `User`, `Account`, `Session`, `Verification`, `RateLimit` | Authentication. Passwords are stored only as hashes. |
| `Player` | Profile, inventory and preferences (JSON). |
| `Challenge`, `Receipt` | Server-issued activities and the rewards already granted. |
| `Match`, `MatchEvent`, `Queue` | PvP state, validated words and matchmaking. |
| `WsTicket` | Hashes of one-use WebSocket tickets. |
| `LegacyRecord` | Snapshots from an operator-run import of an older installation. |

## Roles

- `keyforge_owner` owns the schema and runs migrations.
- `keyforge_app` is created by `docker/init-database.mjs`. It has `SELECT/INSERT/UPDATE/DELETE` only, and
  no access to the migration ledger.

The `migrate` service runs on every `docker compose up`; it applies pending migrations and refreshes the
grants and the role password.

## Changing the schema

1. Edit `schema.prisma`.
2. With the development database running, create a migration:
   `DATABASE_MIGRATION_URL=postgresql://keyforge_owner:<POSTGRES_PASSWORD>@127.0.0.1:5433/keyforge npx prisma migrate dev --name describe_the_change`
3. Review the SQL, commit the folder, and run `npm run verify:release`.

Never edit a migration that has been released.

## Inspect

```bash
docker compose exec db psql -U keyforge_owner -d keyforge
```

## Legacy import

`scripts/import-legacy.ts` (`npm run db:import`) is only for moving a reviewed export from an older
installation. New installations do not need it.
