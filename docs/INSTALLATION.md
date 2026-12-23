# Installation and troubleshooting

## Requirements

- Docker Desktop (Windows 10/11, macOS) or Docker Engine 24+ with the Compose plugin (Linux).
- Git.
- About 4 GB of free disk space and 4 GB of memory available to Docker while building.

## Install

1. `git clone https://github.com/Vituinho/KeyForge.git` and `cd KeyForge`.
2. Run the setup script (`scripts\setup.ps1` or `sh scripts/setup.sh`). It writes `.env` with random
   secrets and never overwrites an existing one.
3. `docker compose up --build`.
4. Open <http://localhost:3000>.

Compose starts PostgreSQL, runs the migrations in a one-shot `migrate` service, then starts the API
(`backend`) and the web app (`web`). `docker compose ps` should show `db`, `backend` and `web` as
*healthy* and `migrate` as *exited (0)*.

## Stop, restart, update

- `Ctrl+C` or `docker compose down` stops everything and keeps the data.
- `docker compose up -d` starts it again.
- Update: `git pull`, then `docker compose up --build -d`. New migrations are applied automatically.
  Take a backup first if the data matters.

## Back up and restore

Back up:

```bash
docker compose exec -T db pg_dump -U keyforge_owner -d keyforge --format=custom > keyforge.backup
```

In Windows PowerShell 5.1, run that command from `cmd` instead, because `>` would re-encode the file.

Restore into an empty installation (this replaces the current data):

```bash
docker compose stop backend web
docker compose cp keyforge.backup db:/tmp/keyforge.backup
docker compose exec db pg_restore -U keyforge_owner -d keyforge --clean --if-exists /tmp/keyforge.backup
docker compose up -d
```

Backups contain e-mail addresses and password hashes. Keep them private; `*.backup` is ignored by Git.

## Start over

`docker compose down -v` deletes the database volume. To also get new secrets, delete `.env` and run the
setup script again.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| `Run the setup script first` | There is no `.env`. Run the setup script. |
| `port is already allocated` | Another program uses 3000 or 4000. Set `WEB_PORT` / `BACKEND_PORT` in `.env` and run `docker compose up --build`. |
| `password authentication failed` | `.env` was recreated but the old database volume remains. Restore the old `.env`, or run `docker compose down -v` (deletes data). |
| Page loads but sign-up returns "Forbidden origin" | Open `http://localhost:3000` exactly, not `127.0.0.1` or a network address. |
| PvP stays offline after changing ports | The WebSocket address is compiled into the web app. Run `docker compose up --build`. |
| "Too many attempts" | Sign-up is limited to 6 and sign-in to 10 per minute per address, shared by everyone on the computer. Wait a minute. |
| `migrate` exits with an error | `docker compose logs migrate`. |
| Scripts fail with `bad interpreter` or `\r` | Files were converted to CRLF. Clone again; `.gitattributes` keeps them LF. |
| Build is killed or very slow | Give Docker more memory and close other heavy programs. |

## Uninstall

`docker compose down -v --rmi all`, then delete the folder.
