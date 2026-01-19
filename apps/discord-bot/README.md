# Discord Bot ("Marionette")

This is the "Marionette" bot for Warp Mall automation testing.

## Setup

1.  Copy `.env.example` to `.env` (if applicable) or ensure `DISCORD_TOKEN` and `DISCORD_APP_ID` are set.
2.  Install dependencies: `pnpm install`

## Development

Run the bot in watch mode:

```bash
pnpm dev
```

## Deployment

Deploy slash commands (run this whenever you add/change commands):

```bash
pnpm deploy-commands
```

Build and run:

```bash
pnpm build
pnpm start
```

## Docker

The bot is included in the root `docker-compose.yml`.

```bash
docker-compose up -d discord-bot
```
