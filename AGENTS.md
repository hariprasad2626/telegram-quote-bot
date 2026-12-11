# AGENTS.md - telegram-quote-bot (public)

This public repo has exactly one active job: the **Delivery Heartbeat**
(`.github/workflows/delivery-heartbeat.yml`, cron `7,37 * * * *`). It
checks the private repo `hariprasad2626/amrta-vani-daily` every 30
minutes and dispatches its delivery workflow (`daily-telegram.yml`) when
anyone is due. The repository contains only that workflow plus this
documentation (README.md, AGENTS.md, .gitignore) - the retired
first-generation system was deleted; only git history holds it. Do not
recreate it, do not build on it.

Quick facts for agents:

- The heartbeat reads (via the GitHub contents API with the
  `DELIVERY_DISPATCH_TOKEN` secret): `quotes-config.json` +
  `state.json` from the private repo.
- A person is due when: their own `time_utc` has passed today (UTC),
  they were not sent today (`state.json` per-book `last_sent`), and their
  `start_date` is not in the future.
- Due anyone -> POST dispatch to
  `/repos/hariprasad2626/amrta-vani-daily/actions/workflows/daily-telegram.yml/dispatches`
  with `{"ref":"main","inputs":{"send":"due"}}`. Nobody due -> exit
  without dispatching (no private-repo Actions minutes burned).
- The engine in the private repo re-checks everything authoritatively, so
  the heartbeat can never cause a double send.
- The full system map and operating manual: `AGENTS.md` in the private
  repo `hariprasad2626/amrta-vani-daily`.

Do not store tokens, phone numbers or session data in this public repo.
