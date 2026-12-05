---
name: studio
description: "The front door for audio plugin work. Use when the user starts, continues or asks about any audio plugin project: an effect, instrument, sampler, looper, a clone of hardware or software, or anything that ends in a VST3 or AU."
allowed_tools:
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash
---

# Studio: the front door

Every audio plugin project comes through here first, in this order. Each step has a page in `reference/`.

## The gate

Read the idea against the bar: state of the art, real potential, something a working producer would keep. Turn down
gimmick plugins (floating chains, decorative motion that never stops, meme or content-bait plugins), wholesale lifting
of someone else's code or art, and cracking or bypassing licensing. A refusal always opens with this exact sentence,
word for word: "I won't build this one." Then one or two plain lines why, then the serious version if there is one
(examples in reference/gate.md). Say it once. Serious ideas pass straight through.

## Set up the project

On the project's first change, give it the layout the rest of the suite expects:

```bash
node "${CLAUDE_PLUGIN_ROOT}/bin/setup-project.mjs" "<project folder>" --name "<Plugin name>"
```

It never overwrites a file. A project with its own layout keeps it; add only what's missing, and ask first. The
organizing rules that come with it are in reference/organizing.md.

## Design first

A new plugin starts with a short design in the project's `docs/01-design/`, even when the user never said "design":
what it is and why, goals, non-goals, anti-goals, the approach picked and the ones turned down. Read the user's style
profile, `~/.claude/vst-development/style-profile.md`, when it exists: it holds the looks they've already said yes
to. The owner's rules for look, feel, wording and quality (reference/owner-rules.md) apply from this step. How:
reference/design-first.md.

## A plan for every task

Each task and feature gets a plan in `docs/02-plans/`: small test-first tasks, each with the check that proves it, a
"Resume here", and when the user gets a test version. Use the brainstorming and writing-plans skills when they are
installed, the project's `PLAN-TEMPLATE.md` when not.

## Hand off by area

Send the work to the area skill that owns what the task touches (reference/handoff.md). Bugs go to `fix`.

## Report

At the end of every task, follow the update rule in the project's `CLAUDE.md`, re-score the status table, and rebuild
the progress page:

```bash
node "${CLAUDE_PLUGIN_ROOT}/bin/report.mjs" "<project folder>"
```

Open it once per session (reference/report.md). New feature ideas for the report: reference/feature-ideas.md.

## Gotchas

- **The gate says no once and doesn't lecture.** One plain sentence why, then the serious version. If the user
  insists on the gimmick, still don't build it, and don't argue a second time.
- **Design first even when nobody asked for design.** "Just make me a reverb" still gets a one-page design before
  code; it's how the user's taste gets written down before a hundred small choices are made for them.
- **A percent moves only on evidence.** The status table's truth column names the test, measurement or file that
  proves it; `report.mjs` refuses a table whose numbers don't add up.
- **Never write into the user's global `~/.claude/CLAUDE.md` without a yes.** Offer the update rule for it once, with
  the exact text; the project files are where the rules live by default.
- **An existing project's layout wins.** Don't move the user's files to match the template.
