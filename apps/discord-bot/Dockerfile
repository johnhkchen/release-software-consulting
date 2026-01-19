FROM node:20-alpine AS base

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

COPY package.json pnpm-lock.yaml ./
# We need the workspace config to install deps correctly if using workspace features, 
# but since this is a self-contained app in the container context, we might just copy local package.json
# However, if it depends on other packages in the repo, we'd need the whole monorepo context.
# For now, S07-003 says "start with Node/TypeScript", implying a standalone service is fine.
# But since it's in a monorepo, usually we build from root.
# Let's keep it simple: standalone build for this specific app for now.

COPY apps/discord-bot/package.json ./apps/discord-bot/
COPY pnpm-lock.yaml ./
COPY pnpm-workspace.yaml ./

WORKDIR /app/apps/discord-bot
RUN pnpm install --frozen-lockfile

COPY apps/discord-bot .
RUN pnpm run build

CMD ["pnpm", "start"]
