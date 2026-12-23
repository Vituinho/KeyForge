# API and WebSocket protocol

Browsers call the API at `/api/backend/<path>` on the web app, which forwards to `/api/<path>` on the
backend. The backend requires the header `x-keyforge-proxy` on `/api/*`. Writes must carry
`Origin: <FRONTEND_ORIGIN>`. Requests and responses are JSON; unknown fields are rejected.

Errors are `{ "error": "..." }`: 401 not signed in, 403 forbidden, 409 conflict, 422 rejected, 429 too
many requests, 503 unavailable. Internal details are never returned.

## HTTP

| Method and path | Auth | Body / result |
| --- | --- | --- |
| `GET /health` (backend only), `GET /api/health` | — | `{ ok }`; 503 if the database is unreachable. |
| `POST /api/auth/sign-up/email` | — | `name` (3–20 of `A-Z a-z 0-9 _ -`), `email`, `password` (8–128). |
| `POST /api/auth/sign-in/email` | — | `email`, `password`. |
| `POST /api/auth/sign-out` | Session | — |
| `GET /api/auth/get-session` | — | Session or `null`. |
| `GET /api/player` | Session | Own profile. |
| `GET /api/players/:id` | Session | `id`, `username`, `level`, `rank`; only yourself or someone you played. |
| `PATCH /api/preferences` | Session | `username?`, `keyboardSettings?`. |
| `GET /api/inventory` | Session | Skins, crates, shards, saved keyboard settings. |
| `POST /api/inventory` | Session | `{action:"equip",skinId}` · `{action:"open"\|"purchase",crateId,requestId}`. |
| `POST /api/progression` | Session | `begin` (`enemyId`, `language`) · `finish` (`sessionId`, `events`) · `beginPractice` (`kind`, `layout`, `language`, `targetKeys?`) · `practice` (`sessionId`, `rounds`, `targetKey?`) · `pvp` (`matchId`). |
| `POST /api/matches` | Session | `create` (`mode`, `language`) · `join` (`roomCode`) · `ready` (`matchId`, `isReady`) · `word` (`matchId`, `eventId`, `wordIndex`, `attempts`) · `heartbeat`, `forfeit`, `disconnect`, `cancel` (`matchId`). |
| `GET /api/matches/:id` · `/result` | Participant | Match state or result. |
| `GET /api/rooms/:code` | Participant | Match state for a room code. |
| `POST /api/queue` | Session | `{action:"enter",language}` · `check` · `leave` · `practice`. |
| `POST /api/ws-ticket` | Session | `{ ticket }`. |

## WebSocket `/ws`

Connect from the allowed origin and send, within five seconds:

```json
{ "type": "authenticate", "ticket": "..." }
```

Then `{"type":"subscribe","matchId":"..."}` or `{"type":"presence","status":"in_lobby|in_queue|in_match"}`.
The server sends `authenticated`, `presence` (`users`), `match` (`match`) and `opponentPresence`
(`online`). Clients cannot push results. Limits: 16 KiB per message, 30 messages per second, five
connections per account.

## Rate limits

1200 requests per minute per address overall; sign-up 6 and sign-in 10 per minute.
