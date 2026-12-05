# {{PLUGIN}}: session rules

**Start every session by reading [`{{PLUGIN}}.md`](./{{PLUGIN}}.md)**, then the page for the area you're working in.

## After every prompt that changes anything, before the turn ends

1. `docs/07-logs/CHANGELOG.md`: a new entry at the top: the date, the request in the user's own words, every file
   changed, added or removed, why (and the alternative rejected), the overall %, and two labelled lines the progress
   report reads: `**Verified:**` what was checked and how, `**Not verified:**` what wasn't.
2. `docs/07-logs/SESSION-LOG-<today>.md`: each prompt in order, what was found, tried and failed, each decision and
   why, commands run, test results, corrections the user made.
3. `docs/00-project/STATUS-AT-A-GLANCE.md`: re-score the parts that moved, recompute the total, update the date.
4. `{{PLUGIN}}.md`: status, next steps, decisions waiting, known problems, headlines.
5. Every other `.md` the change makes stale, and `docs/90-reference/PREFERENCES.md` when the user states a
   preference or a correction.

The final message names which `.md` files were updated.

## Hard rules

- Tests first: watch a test fail before writing the code that passes it.
- Nothing installs by itself: show the command, the user runs it.
- Commit or push only when the user asks. Any repo made for this project is private.
- Design before code: nothing gets built until the design is approved.

## Bugs

Search `docs/07-logs/FIX-LOG.md` first: the fix may already be known. Then use the `fix` skill. When the user finds
the fix themselves, write it down in their words with the credit.
