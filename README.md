# ⚔️ KeyForge — Typing, Training & Battles

[![CI](https://github.com/Vituinho/KeyForge/actions/workflows/ci.yml/badge.svg)](https://github.com/Vituinho/KeyForge/actions/workflows/ci.yml)

KeyForge turns touch typing into a game. Type to attack in an anime-inspired campaign, drill your weak
keys, learn the keyboard in the Academy and duel other players in real time.

Everything runs on your own computer: web app, API/WebSocket server and PostgreSQL. No account with any
hosting provider, no paid service and no e-mail server is needed.

**Português:** instale o Docker, clone o repositório, rode o script de configuração e
`docker compose up --build`. Depois abra <http://localhost:3000>. O jogo está disponível em português.

## Quick start

You need [Docker Desktop](https://docs.docker.com/get-docker/) (Windows, macOS) or Docker Engine with the
Compose plugin (Linux), and Git. Node.js is **not** required to play.

```bash
git clone https://github.com/Vituinho/KeyForge.git
cd KeyForge
```

Create your local configuration (once):

```powershell
# Windows PowerShell
powershell -ExecutionPolicy Bypass -File scripts\setup.ps1
```

```bash
# Linux and macOS
sh scripts/setup.sh
```

Start everything:

```bash
docker compose up --build
```

The first build downloads dependencies and can take several minutes. When the services are ready, open
<http://localhost:3000>. Use `localhost`, not `127.0.0.1`: the server only accepts that exact address.

## Playing

| Mode | Account needed | Where progress is kept |
| --- | --- | --- |
| Campaign battles (56 opponents in 7 worlds) | No | Browser, or your account |
| Training: weak keys, free practice, speed test | No | Browser, or your account |
| Academy: key-by-key mastery and lessons | No | Browser (lesson XP also on your account) |
| Keyboard Locker: 35 cosmetic skins and crates | No | Browser, or your account |
| PvP: quick match and private rooms | Yes | Server |

Create an account at <http://localhost:3000/register>. Any e-mail-shaped address works locally; nothing
is sent.

**Try PvP on one computer.** Open a normal window and a private/incognito window and sign in with two
different accounts. In one, open *PvP → Create Room*; in the other, enter the room code and *Join Room*.
Both press *Ready Up*. You can create two demo accounts with:

```bash
docker compose --profile demo run --rm seed
```

They are `demo.naruto@example.com` and `demo.sasuke@example.com`; the password is `DEMO_PASSWORD` in your
`.env` file.

If nobody else is waiting, *Quick Match* gives you a practice opponent after five seconds.

## Everyday commands

| Task | Command |
| --- | --- |
| Start in the background | `docker compose up -d` |
| Stop (data is kept) | `docker compose down` |
| Restart | `docker compose restart` |
| Logs | `docker compose logs -f` |
| Update to a newer version | `git pull` then `docker compose up --build -d` |
| **Delete all data** | `docker compose down -v` |

Accounts and progress live in the Docker volume `keyforge_pgdata`. Keep your `.env`: the database was
created with the passwords in it.

Backups, port conflicts and other problems: [docs/INSTALLATION.md](docs/INSTALLATION.md).

## Documentation

- [Installation and troubleshooting](docs/INSTALLATION.md)
- [Configuration](docs/CONFIGURATION.md)
- [Development and testing](docs/DEVELOPMENT.md)
- [Architecture](docs/ARCHITECTURE.md)
- [API and WebSocket protocol](docs/API.md)
- [Database and migrations](docs/DATABASE.md)
- [Running it for other people (HTTPS)](docs/PRODUCTION.md)
- [Contributing](CONTRIBUTING.md)

## Known limits

- **No password recovery or e-mail confirmation.** KeyForge sends no e-mail. A forgotten password can
  only be reset by whoever runs the database.
- **One computer out of the box.** Playing from other devices requires HTTPS; see
  [docs/PRODUCTION.md](docs/PRODUCTION.md).
- **One API instance.** Online presence and match broadcasts are held in memory.
- **Spotify links** on the Soundtracks page open an external site and are optional. Battle music is
  bundled and original.

## License and credits

The code is released under the [MIT License](LICENSE). The bundled battle music is original and has its
own [redistribution notice](public/audio/bgm/original/LICENSE.txt).

KeyForge is a fan-made, non-official project. Anime series and character names mentioned in the game are
trademarks or property of their respective owners, who do not endorse or sponsor it. The MIT license
grants no rights over those names.
