# Development and testing

## Requirements

Node.js 24 (`.nvmrc`), Docker, and — only for `npm run verify:release` — local PostgreSQL binaries
(`initdb`, `pg_ctl`, `psql`).

## Run the app with hot reload

```bash
npm ci
sh scripts/setup.sh            # Windows: powershell -ExecutionPolicy Bypass -File scripts\setup.ps1
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d db
docker compose -f docker-compose.yml -f docker-compose.dev.yml run --rm --build migrate
node scripts/dev-env.mjs       # writes .env.local from .env
npm run backend:generate
```

Then, in two terminals:

```bash
npm run backend:dev            # API and WebSocket on :4000
npm run dev                    # web app on http://localhost:3000
```

Stop the `backend` and `web` containers first if they are running: they use the same ports.

`npm run dev` may re-add a block to `AGENTS.md`; that is Next.js behaviour.

## Checks

| Command | What it covers |
| --- | --- |
| `npm test` | Unit tests. |
| `npm run lint` | ESLint. |
| `npm run verify:release` | Everything below the browser: unit, security, authentication and database tests on a disposable PostgreSQL, campaign, progression, balance, PvP, translations, audio, types, lint, both builds and HTTP security. |

`verify:release` looks for PostgreSQL in `C:/Program Files/PostgreSQL/18/bin` on Windows and on `PATH`
elsewhere; set `KEYFORGE_TEST_PG_BIN` to override. It never touches an existing database.

## End-to-end tests

They drive a running installation with a real browser and create synthetic accounts in it.

```bash
docker compose up --build -d --wait
npx playwright install chromium     # or set E2E_BROWSER_CHANNEL=chrome to use an installed Chrome
npm run test:e2e
docker compose down && docker compose up -d --wait
npm run test:e2e:persistence        # data must survive the restart
```

## Layout

| Path | Contents |
| --- | --- |
| `src/app` | Next.js pages and the API proxy route. |
| `src/components`, `src/hooks`, `src/lib` | UI and game logic, with `*.test.ts(x)` next to the code. |
| `src/data` | Characters, texts, worlds, skins and crates. |
| `src/locales` | English and Brazilian Portuguese. Both files must have the same keys. |
| `backend` | Fastify API, WebSocket server and Prisma schema. |
| `docker` | Web image, migration job and demo seed. |
| `e2e` | Playwright tests. |
| `scripts` | Setup, verification and asset generation. |
