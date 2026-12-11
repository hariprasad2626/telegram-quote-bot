# telegram-quote-bot - the Delivery Heartbeat repo

This public repository has ONE job: run the **Delivery Heartbeat**
workflow (`.github/workflows/delivery-heartbeat.yml`, cron `7,37 * * * *`),
which checks the private delivery repository every 30 minutes and fires
its delivery workflow through the dispatch API whenever anyone is due.

Why a public repo? GitHub's cron scheduler reliably drops and delays
scheduled runs on **private** repositories (observed: entire days with
zero scheduled runs while the crons sat correctly in the file). Public
repos get dependable scheduling and free unlimited Actions minutes.
`workflow_dispatch` is never dropped - so the heartbeat dispatches the
private repo's delivery run, which then delivers everyone who is due.

Everything about the actual system - content, engine, recipients,
dashboard, WhatsApp/Telegram senders - lives in the private repo
**`hariprasad2626/amrta-vani-daily`**. Read its `AGENTS.md` for the full
repo map and operating manual.

## What lives here

- `.github/workflows/delivery-heartbeat.yml` - the heartbeat. Reads the
  private repo's `quotes-config.json` + `state.json` (read-only), computes
  who is due (their own time passed today, not sent today, start date not
  in the future), and dispatches the private repo's
  `daily-telegram.yml` when anyone is.
- Actions secret `DELIVERY_DISPATCH_TOKEN` - a fine-grained GitHub token
  (Contents: read + Actions: read/write) scoped to the private repo.
- `AGENTS.md` - the repo map for AI agents.

Everything else in this repository (api/, lib/, data/, public/,
scripts/, templates/, documents/, WORKFLOW.md, package.json) is the
RETIRED first-generation system, kept for git history only - it is not
deployed, not referenced, and safe to ignore.

## Maintenance

- If the heartbeat's dispatch fails: the private repo's
  `amrta-vani-daily` might have been renamed, or the token expired - check
  the heartbeat run's log; the token is refreshed in this repo's Actions
  secrets.
- The heartbeat never writes to the private repo; it only reads config +
  state and dispatches.
