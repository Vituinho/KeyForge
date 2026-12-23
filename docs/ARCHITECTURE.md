# Architecture

```text
Browser ──HTTP──▶ web (Next.js, :3000) ──/api/backend/* proxy──▶ backend (Fastify, :4000) ──▶ db (PostgreSQL)
   └──────────────WebSocket /ws (one-use ticket)─────────────▶ backend
```

- **Web** — Next.js App Router with React and Tailwind. The browser never talks to the database, and
  calls the HTTP API only through the same-origin proxy (`src/app/api/backend/[...path]/route.ts`),
  which adds the proxy secret and rejects cross-origin writes.
- **Backend** — Node.js, Fastify, Better Auth, Prisma and `ws`. It owns everything that counts: accounts,
  sessions, XP, currency, unlocked items, matches and results.
- **Database** — PostgreSQL. A one-shot job applies migrations as the owner; the API connects as a role
  that cannot change the schema.

## Trust boundaries

The browser reports *what was typed*, never *what was earned*.

- A campaign battle or practice starts with a server-issued challenge. The server replays the key events
  against it, rejects implausible speed (above 260 WPM) and computes the reward.
- In PvP the server holds the word list and match state, replays each word and applies damage.
- Rewards are idempotent: repeating a request returns the same receipt.
- Guest progress is local, unverified and never imported into an account.

## Authentication

E-mail and password through Better Auth. Sessions are database rows referenced by an HttpOnly,
SameSite cookie; `Secure` is set when the site is served over HTTPS. The browser keeps only display
details (name, e-mail, id) in local storage. To open a WebSocket the client asks for a ticket that is
valid once, for 60 seconds, and is bound to the current session.

## PvP

1. A host creates a private room (`KF-XXXXXX`) or two players meet in the quick-match queue.
2. When both are ready the server starts a three-second countdown.
3. Each completed word is sent with its keystrokes; the server validates it, applies damage and
   broadcasts the new state. Clients also poll, so a dropped socket does not stall the match.
4. A match ends by knockout, by finishing the 30 words, by forfeit, or when a player is silent for 15
   seconds and the opponent claims it.

If nobody joins the quick-match queue within five seconds, the client plays a local practice match
against a simulated opponent. It is not an online match.

More detail on the security decisions: [SECURITY_HARDENING.md](SECURITY_HARDENING.md).
