# ---- API image ----
FROM node:20-alpine
RUN corepack enable
WORKDIR /app

COPY . .
RUN pnpm install --frozen-lockfile=false \
  && pnpm --filter @bit/db run generate \
  && pnpm --filter @bit/db build \
  && pnpm --filter @bit/api build

EXPOSE 4000
CMD ["node", "apps/api/dist/main.js"]
