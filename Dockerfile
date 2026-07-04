# Stage 1: Install dependencies
FROM oven/bun:1 AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Stage 2: Build
FROM oven/bun:1 AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN bun run build

# Stage 3: Production
FROM node:20-slim AS production
WORKDIR /app

COPY --from=build /app/.output ./.output
# DB migrations are read at boot by server/plugins/migrate.ts (relative to cwd)
COPY --from=build /app/server/db/migrations ./server/db/migrations

ENV HOST=0.0.0.0
ENV PORT=3000
ENV NODE_ENV=production

# SQLite data (auto-created on boot); mount a volume to persist it.
# Provide NUXT_SESSION_PASSWORD (min 32 chars) at runtime.
VOLUME ["/app/data"]
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD node -e "fetch('http://localhost:3000/api/health').then(r => r.ok ? process.exit(0) : process.exit(1)).catch(() => process.exit(1))"

CMD ["node", ".output/server/index.mjs"]
