FROM node:24-bookworm-slim AS deps

WORKDIR /app

RUN corepack enable

RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN pnpm install --frozen-lockfile --prod

FROM node:24-bookworm-slim AS runner

RUN mkdir -p /app && chown node:node /app
WORKDIR /app
ENV NODE_ENV=production

COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --from=deps --chown=node:node /app/package.json ./package.json
COPY --from=deps --chown=node:node /app/pnpm-lock.yaml ./pnpm-lock.yaml
COPY --from=deps --chown=node:node /app/pnpm-workspace.yaml ./pnpm-workspace.yaml

COPY --chown=node:node bin ./bin
COPY --chown=node:node src ./src

EXPOSE 3000

USER node

CMD ["node", "bin/www"]
