# Build context is the repository root.
# One image serves the API/WebSocket server and the one-shot database jobs.
FROM node:24-bookworm-slim AS base
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*

FROM base AS build
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run backend:build

FROM base AS production-dependencies
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM base AS runtime
ENV NODE_ENV=production PRISMA_HIDE_UPDATE_MESSAGE=1 CHECKPOINT_DISABLE=1
COPY --from=production-dependencies /app/package.json ./
COPY --from=production-dependencies /app/node_modules ./node_modules
COPY --from=build /app/backend/dist ./backend/dist
COPY prisma.config.ts ./
COPY backend/prisma ./backend/prisma
COPY docker/init-database.mjs docker/seed-demo.mjs ./docker/
USER node
STOPSIGNAL SIGTERM
EXPOSE 4000
CMD ["node", "backend/dist/server.mjs"]
