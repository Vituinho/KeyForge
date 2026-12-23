# Configuration

Docker Compose reads `.env` in the repository root. The setup script creates it.

## Required (generated for you)

| Variable | Used by | Purpose |
| --- | --- | --- |
| `POSTGRES_PASSWORD` | db, migrate | Database owner. Never given to the running API. |
| `KEYFORGE_DB_PASSWORD` | migrate, backend | Role `keyforge_app`, which can read and write data but not change the schema. |
| `BETTER_AUTH_SECRET` | backend | Signs sessions; at least 32 characters. Changing it signs everyone out. |
| `BACKEND_PROXY_SECRET` | web, backend | Lets only the web server call the HTTP API. |
| `DEMO_PASSWORD` | seed | Password of the optional demo accounts. |

## Optional

| Variable | Default | Purpose |
| --- | --- | --- |
| `WEB_PORT` | 3000 | Published web port. |
| `BACKEND_PORT` | 4000 | Published API/WebSocket port. |
| `DB_PORT` | 5433 | Database port, only with `docker-compose.dev.yml`. |
| `BIND_ADDRESS` | 127.0.0.1 | Interface the ports are published on. |
| `FRONTEND_ORIGIN` | `http://localhost:${WEB_PORT}` | Exact address people type. Plain HTTP is accepted only for localhost. |
| `PUBLIC_WS_URL` | `ws://localhost:${BACKEND_PORT}/ws` | WebSocket address as seen by the browser. |

`PUBLIC_WS_URL` and `FRONTEND_ORIGIN` are also compiled into the web bundle: rebuild after changing them.

## E-mail

There is no SMTP setting. The current scope has no e-mail confirmation or password recovery.

## Secrets

`.env` and `.env.local` are ignored by Git. Never commit them, paste them in issues or reuse them between
installations. Variables starting with `NEXT_PUBLIC_` are sent to every browser and must never hold a
secret.
