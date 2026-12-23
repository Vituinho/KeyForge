# Running KeyForge for other people

The default installation is for one computer. To let others reach it you need a domain and HTTPS. This
guide does not depend on any particular host, and nothing here is required to play locally.

1. Put a reverse proxy with TLS (for example Caddy or nginx) in front of the web app and the WebSocket.
2. In `.env` set:

   ```ini
   FRONTEND_ORIGIN=https://keyforge.example.com
   PUBLIC_WS_URL=wss://keyforge.example.com/ws
   ```

3. Route `/ws` to port 4000 and everything else to port 3000. Both stay bound to `127.0.0.1` if the proxy
   runs on the same machine. The proxy must forward WebSocket upgrades and keep the `Origin` header.
4. `docker compose up --build -d`.

Example Caddyfile:

```caddyfile
keyforge.example.com {
  handle /ws {
    reverse_proxy 127.0.0.1:4000
  }
  handle {
    reverse_proxy 127.0.0.1:3000
  }
}
```

## Before opening it to the public

- Schedule database backups and test a restore.
- All visitors currently share one rate-limit bucket behind the bundled web proxy, which only trusts the
  client address on Vercel. For a public site, adjust `src/app/api/backend/[...path]/route.ts` to take the
  address from your own trusted proxy.
- There is no password recovery and no e-mail verification; add them before relying on real accounts.
- Run a single `backend` instance.
- Keep dependencies updated (`npm audit`) and rebuild the images.
