# Contributing

1. Open an issue first for anything larger than a fix.
2. Fork, then create a branch from `main`.
3. Set up the project as in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).
4. Add or update tests with your change. Run `npm run lint` and `npm test`; for changes to the backend,
   database or game rules also run `npm run verify:release`, and for user flows `npm run test:e2e`.
5. Put new interface text in both `src/locales/en.ts` and `src/locales/pt-BR.ts`.
6. Open a pull request describing what changed and how you checked it.

## Rules

- Never commit secrets, `.env` files, database dumps or personal data. Use synthetic test data.
- Rewards, currency and match results are decided by the server. Do not move them to the client.
- Only contribute code and assets you have the right to publish under the project's license. Do not add
  official anime art, music or other third-party material.

Do not describe a security problem in a public issue. Use GitHub's *Security → Report a vulnerability* if it
is offered; otherwise open an issue that only asks for a private contact channel.
