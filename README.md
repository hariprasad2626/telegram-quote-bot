# Telegram Quote Bot

A Vercel-hosted daily quote delivery system that sends motivational quotes to Telegram.

## Deployment

This project is automatically deployed to Vercel when pushed to GitHub.

## Features

- Daily scheduled quote delivery at 03:30 UTC
- Manual quote sending via web UI
- Document management through GitHub
- State persistence in GitHub

## Local Development

```bash
npm install
npm run dev
```

## API Endpoints

- `GET /api/cron` - Daily scheduled delivery (protected by CRON_SECRET)
- `POST /api/send-quote` - Manual quote trigger (protected by API_KEY)
- `GET /api/status` - View config and state (protected by API_KEY)
- `POST /api/sync` - GitHub synchronization (protected by API_KEY)

## Environment Variables

Set these in Vercel dashboard:

- `TELEGRAM_BOT_TOKEN` - Bot token from @BotFather
- `TELEGRAM_CHAT_ID` - Target chat ID
- `GITHUB_TOKEN` - GitHub Personal Access Token (repo scope)
- `GITHUB_REPO` - Repository in format `owner/repo`
- `API_KEY` - Random 32-char string for UI auth
- `CRON_SECRET` - Random 32-char string for cron auth
