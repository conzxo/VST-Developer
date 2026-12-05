# The progress report

`bin/report.mjs` builds `docs/00-project/REPORT.html` from the status table, the handbook and the changelog: the total,
a bar per part, progress over time, what's done and how it was checked, what could be better, new feature ideas, and
what's next. The page reloads itself every 20 seconds, so a page left open picks up each rebuild.

- **Rebuild it as the last step of every task.** A broken status table (weights not adding to 100, points that don't
  match, a percent with no evidence) stops it; fix the table, don't skip the report.
- **Open it once per session:** in Claude's browser pane if its tools are loaded, else with `--open` (the default
  browser). Not again after that; it refreshes itself.
- **During an away run** (the user is asleep or out), rebuild without opening; open it when they're back.
- **History** lives in `docs/00-project/report-history.json`, one total per day.
