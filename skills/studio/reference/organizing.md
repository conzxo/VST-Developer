# Staying organized

The layout comes from `setup-project.mjs`; these rules keep it true.

- **The update rule** (in the project's `CLAUDE.md`): after every prompt that changes anything, the changelog, the
  session log, the status table, the handbook, and every other page the change made stale. The final message names
  the `.md` files updated.
- **Memory notes, one fact each,** with why (the date and the user's words) and how to apply; a correction updates the
  note rather than adding a second one.
- **Preferences are dated and quoted.** A later instruction replaces an earlier one, and the file says so.
- **A "Resume here" at all times.** When the user stops mid-task, or a usage limit hits, work stops and the plan gets a
  "Resume here": what's done, what's half done and what its tests show (saying when a test is red on purpose), the
  exact next step, and where everything is. A new session reads it and goes on without asking again.
- **A true progress list:** small steps in plain words, moved as the work moves; a short note before anything slow.
- **Leaving for the night or the day** ("I'm going to sleep", "going to work") hands off to the Overnight skill.
- **Releases:** every change ends shippable; a fix after a release bumps the version; a Mac change goes to Windows
  right after; old builds kept in `dist/old/`.
- **Repos made for the user are private,** checked before the first push; commits only when asked.
- **Time estimates in hours and minutes.** Claims about competitors are checked on the web the day they're written,
  with the link.
- **Several sessions on one project:** one writer per set of files, a lock file for builds.
- **The user's global `~/.claude/CLAUDE.md` is theirs:** offer the update rule for it once, with the exact text, and
  write it only on a yes.
