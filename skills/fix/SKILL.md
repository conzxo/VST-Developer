---
name: fix
description: "Finds and fixes bugs in audio plugin projects. Use when anything in an audio plugin project is broken, sounds wrong, looks wrong, crashes, fails a check, or a user or customer reports a problem."
allowed_tools:
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash
---

# Fix

## Search the fix log first

Before anything else, search the project's `docs/07-logs/FIX-LOG.md` for the symptom. The same bug may already have
been diagnosed, with the attempts that failed and why. Use the systematic-debugging skill too when it's installed.

## The method

Each step has its story in reference/method.md.

1. **Reproduce on the path that ships:** the built plugin in a host, with no saved state, the way a user runs it.
2. **Measure before guessing,** and say what was measured and what wasn't.
3. **Check the sample before believing the number.**
4. **Find the cause behind the symptom.**
5. **Rule out the build and the platform** before blaming the code.
6. **Fix every case and make none worse,** compared case by case; then hunt the same bug in every similar place.
7. **Tried, measured, reverted, recorded:** a fix that doesn't measure better comes out, and the log keeps its numbers.
8. **Never "fixed" on checks alone:** look at it or listen to it the way the user will.

Host, audio-thread and platform specifics: reference/plugin-bugs.md.

## The user's own fix

When the user proposes a cause or a fix, test theirs first, before your own theory, and measure both. When they push
back, re-check rather than defend. A workaround they use is a bug report. A fix they found gets their name in the
changelog, and the lesson goes in their preferences and the fix log. More: reference/users-own-fix.md.

## Log the fix

Add an entry to `FIX-LOG.md`: the symptom in the user's words, the cause, what was tried and reverted (with numbers),
the fix, who found it, and how it was verified. Then the project's usual update rule.

## Gotchas

- **Testing the layer below the one that ships.** Unit tests and static checks can all pass while the plugin crashes
  on the user's first run. One run on the real path finds what a hundred tests below it miss.
- **A stand-in that answers "ok" to anything** (a mock host, a fake bridge) hides whole features. Know what the
  stand-in can't fail on.
- **An unstated limit reads as a guess.** Say "I measured the left channel only" rather than letting the user find
  out.
- **A biased sample.** The first 600 files alphabetically are not a sample of 2,900; check where the numbers came from.
- **"Checks passed" is not "looked at".** Report them apart, and never call a visual or audible bug fixed without
  looking or listening.
