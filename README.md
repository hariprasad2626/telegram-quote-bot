# telegram-quote-bot - the Delivery Heartbeat repo

This public repository has ONE job: run the **Delivery Heartbeat**
workflow (`.github/workflows/delivery-heartbeat.yml`, cron `7,37 * * * *`),
which checks the private delivery repository every 30 minutes and fires
its delivery workflow through the dispatch API whenever anyone is due
(with `source: "heartbeat"`, so the private repo's delivery report shows
who fired each run).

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
  private repo's `quotes-config.json` + `state.json` (read-only) and uses
  the engine's cursor rule: a person is due when any of their books'
  `next_send_at` (an absolute UTC datetime in state.json) has passed - so a
  missed slot stays overdue and is delivered late, never skipped. When
  anyone is due it dispatches the private repo's `daily-telegram.yml`
  with `{"send":"due","source":"heartbeat"}`.
- Actions secret `DELIVERY_DISPATCH_TOKEN` - a fine-grained GitHub token
  (Contents: read + Actions: read/write) scoped to the private repo.
- `AGENTS.md` - the repo map for AI agents.

That is the whole repository. The retired first-generation quote system
(api/, lib/, data/...) that once lived here was fully replaced by the
private repo and has been deleted - it only exists in git history now.

## Maintenance

- If the heartbeat's dispatch fails: the private repo
  `amrta-vani-daily` might have been renamed, or the token expired - check
  the heartbeat run's log; the token is refreshed in this repo's Actions
  secrets.
- The heartbeat never writes to the private repo; it only reads config +
  state and dispatches.
