# VST Development: session rules

**Start every session by reading [`VST-Development.md`](VST-Development.md)**, then the design and the current plan.
The handbook's "Next steps" says where to resume. Don't re-research what `docs/` already records.

## Mandatory: log every change after every prompt

From `~/.claude/CLAUDE.md`. Before the turn ends, after any prompt that changes anything:

1. `docs/07-logs/CHANGELOG.md`: a new entry on top: date, the owner's request in their words, every file changed,
   added or removed, why (and the alternative rejected), verified vs not, the overall %.
2. `docs/07-logs/SESSION-LOG-<today>.md`: each prompt, what was found, tried and failed, decisions and why, commands,
   test results, the owner's corrections.
3. `docs/00-project/STATUS-AT-A-GLANCE.md`: re-score, recompute the total, date it.
4. `VST-Development.md`: status, next steps, decisions waiting, known problems, headlines.
5. Every other stale `.md`, and `docs/90-reference/OWNER-PREFERENCES.md` when the owner states a preference.

The final message names which `.md` files were updated. This project's work is logged only here.

## Hard rules

- **No names in public files:** X-Rack, Retrograde, Blipper, Blooper, Synth2Software, S2S, Chase Bliss, E-MU,
  Emulator X, Z-Plane, Proteus, Essentia, Essortra, prodkeyon, the owner's real name or email, `/Users/` paths. `conz` / `conzxo` is allowed.
  `bin/scan-names.mjs` must exit 0 before anything is called done.
- **Nothing of the owner's private code** (licensing, keys, server, store) ships; the look kit and engine skeleton
  ship de-branded.
- Tests first. Nothing installs or downloads by itself. Commit only when the owner asks; any repo is private.
- US English, no em dashes in user-facing text, time estimates in hours and minutes.
- Synth2Software's UI is never a reference.
