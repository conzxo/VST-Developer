# The user's style profile

The user's look, feel and vibe, kept across every project they make, so a new project starts from their taste instead
of from zero.

## Where it lives, and the one yes

One file, `~/.claude/vst-development/style-profile.md`. It lives outside the project, so ask once before making it,
the first time there's something to keep. Only after a yes:

```bash
node "${CLAUDE_PLUGIN_ROOT}/bin/style-profile.mjs" create --yes
```

Without `--yes` it refuses: "Ask the user first: the profile lives outside the project." Each project's preferences
file links to it.

## Its sections

- **Look:** materials, colors, light, depth, lettering.
- **Feel:** how controls move and respond, motion.
- **Vibe:** the user's own words for it.
- **Liked references:** the picture link, its source, what they liked, the date.
- **Rejected references:** what they disliked and why, the date.
- **Kept for later:** a try the user liked but didn't use on that design, with the numbers to rebuild it, kept as a
  template. Suggested again only when it would genuinely look very good on the UI being designed, in one line with
  why; never pushed, never applied unasked (look-rules.md, rule 2).
- **Replaced:** earlier choices a later one replaced, each with the date it was replaced.

## When it's read and written

- **Read at the start of every design,** before any reference or hunt.
- **Written after every round of the hunt and every look decision,** from what the user liked and turned down, quoted
  and dated:

```bash
node "${CLAUDE_PLUGIN_ROOT}/bin/style-profile.mjs" add --section look --topic metal --text "satin steel, not brushed" --quote "<their words>" [--source <url>]
node "${CLAUDE_PLUGIN_ROOT}/bin/style-profile.mjs" show
```

- A later choice on the same topic replaces the earlier one, which moves to Replaced with the date, so the file says
  what changed and when.

## What it can and can't override

The user's stated taste overrides the starting rules (the method's defaults, the kit's starting numbers) where they
conflict. It never overrides the design gate (no gimmick builds) or the clean-room rules for a clone.
