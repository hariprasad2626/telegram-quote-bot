# Daily Quote Delivery Workflow

## Overview

This document describes the workflow for managing and delivering daily quotes via Telegram using Vercel and GitHub.

## Architecture

```
┌─────────────────┐     git push      ┌─────────────────┐     HTTPS      ┌─────────────────┐
│  Obsidian Vault │ ────────────────▶ │   GitHub Repo   │ ─────────────▶ │     Vercel      │
│  (local edits)  │   (source of)     │ (telegram-quote-│   (auto-      │  (serverless)   │
│                 │   truth)          │   bot)          │   deploy)     │                 │
└─────────────────┘                   └─────────────────┘                └────────┬────────┘
                                                                                   │
                                                                                   ▼
                                                                        ┌─────────────────┐
                                                                        │  Telegram Bot   │
                                                                        │  API            │
                                                                        └─────────────────┘
```

## Daily Workflow

### 1. Edit Content
- Edit documents in Obsidian vault (`documents/`)
- Edit configuration in `data/quotes-config.json`
- All changes saved locally in Obsidian

### 2. Commit & Push to GitHub
```bash
git add .
git commit -m "Update quote content"
git push origin main
```

### 3. Vercel Auto-Deploys
- Vercel detects changes within 1-2 minutes
- Check deployment status at your-vercel-app.vercel.app

### 4. Quotes Delivered
- Daily cron runs at 03:30 UTC (09:00 IST)
- Each enabled document sends one quote
- State automatically updated in GitHub

## Management UI

Access the management UI at: `https://your-app.vercel.app/manage`

### Features:
- Check current state and delivery schedule
- Manually send quotes now
- Enable/disable documents
- View delivery history

### Authentication:
- Enter your API_KEY (configured in Vercel)
- API key is stored in localStorage for convenience

## Emergency Actions

### Manual Cron Trigger
```bash
curl -H "Cron-Secret: cron_xxx" \
  https://your-app.vercel.app/api/cron
```

### Check Status
```bash
curl -H "Authorization: Bearer YOUR_API_KEY" \
  https://your-app.vercel.app/api/status
```

### Sync State
```bash
curl -X POST -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  https://your-app.vercel.app/api/sync
```

## File Structure

```
telegram-quote-bot/
├── api/                    # Vercel API endpoints
│   ├── cron.js            # Daily scheduled delivery
│   ├── send-quote.js      # Manual send trigger
│   ├── status.js          # State/config viewer
│   └── sync.js            # GitHub sync operations
├── lib/                    # Core libraries
│   ├── parser.js          # Document parsing (md/odt)
│   ├── telegram.js        # Telegram API wrapper
│   ├── config.js          # GitHub config/state manager
│   └── documents.js       # Document handling
├── data/                   # GitHub-persisted data
│   ├── quotes-config.json # Document configuration
│   └── state.json         # Delivery state
├── documents/              # Quote documents (commit to GitHub)
│   ├── Amrta Vani.md
│   └── Sample Book.md
├── public/                 # Static assets
│   └── manage.html          # Management UI
└── vercel.json             # Vercel configuration
```

## Troubleshooting

### No Quotes Delivered
1. Check Vercel logs for errors
2. Verify TELEGRAM_BOT_TOKEN is correct
3. Verify TELEGRAM_CHAT_ID is correct
4. Check `data/state.json` in GitHub

### Cannot Access Management UI
1. Ensure you're using the correct API_KEY
2. Check browser console for CORS errors
3. Verify Vercel deployment is active

### State Not Persisting
1. Verify GITHUB_TOKEN has `repo` scope
2. Check `data/state.json` in GitHub repo
3. Ensure Vercel has write access

## Environment Variables

Set these in Vercel Dashboard → Settings → Environment Variables:

| Variable | Description | Required |
|----------|-------------|----------|
| TELEGRAM_BOT_TOKEN | From @BotFather | ✅ |
| TELEGRAM_CHAT_ID | Target chat ID | ✅ |
| GITHUB_TOKEN | PAT with repo scope | ✅ |
| GITHUB_REPO | owner/repo format | ✅ |
| API_KEY | 32-char random string | ✅ |
| CRON_SECRET | 32-char random string | ✅ |

## Generating Secrets

```bash
# Generate API_KEY
openssl rand -hex 16

# Generate CRON_SECRET
openssl rand -hex 16
```

## Schedule

- **Cron**: Runs at 03:30 UTC daily
- **IST Time**: 09:00 AM IST
- **Region**: bom1 (Mumbai) - lowest latency for India

---

*Workflow documented: 2026-12-09*