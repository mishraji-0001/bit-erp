# ---- Web image ----
FROM node:20-alpine
RUN corepack enable
WORKDIR /app

COPY . .
RUN pnpm install --frozen-lockfile=false \
  && pnpm --filter @bit/web build

EXPOSE 3000
CMD ["pnpm", "--filter", "@bit/web", "start"]
