---
name: look
description: "Use when an audio plugin needs its look: a UI, a 3D or hardware look, knobs and panels, a reference to match, a look the user describes without a picture, a product photo, or a UI that looks wrong or AI-made."
allowed_tools:
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash
  - Agent
---

# Look

The plugin's look, made the way real hardware is photographed: built in 3D, lit like a studio, measured against a
reference, and checked before anyone sees it. The method and why: reference/method.md.

## 1. Start from the user's taste

Read the style profile (`~/.claude/vst-development/style-profile.md`, reference/style-profile.md) if there is one.
Their stated taste overrides the starting rules, never the design gate or the clean-room rules. If there's no
profile, ask once before making it: it lives outside the project. Make it only after a yes
(`node "${CLAUDE_PLUGIN_ROOT}/bin/style-profile.mjs" create --yes`).

## 2. A reference, or the hunt

- **The user gave a reference** (a photo, a product page, a video, a piece of hardware): study it before building,
  in the eight steps of reference/study-a-reference.md, gathering pictures in the order of
  reference/image-sources.md (the maker's official images first). Worked examples: reference/study-examples.md.
- **The user described a look but has no picture:** run the hunt (reference/reference-hunt.md) as a subagent in the
  background, so the session keeps going. It comes back with a contact sheet of 8 to 12 pictures
  (`bin/contact-sheet.mjs`); ask which are right, which are close and what's off, which are wrong; go again until
  the user is satisfied or says stop. Update the profile from each round's answers.
- **The user says it looks wrong or not right,** and it's modeled on something real (a product, a finish, hardware
  they own): before changing a number, ask in one line, "May I look up photos of <the thing> to measure against?"
  Only on a yes, gather its views and a close-up of the finish, measure them, and fit the finish and light to the
  numbers (reference/reference-hunt.md, "When the user says it looks wrong"). Without a yes, ask what's off instead.
- **A reference counts only for what the user points at** (its size, its layout, one part); if they don't say, ask
  what it's for. The rest stays theirs. This and six more rules from real rounds: reference/look-rules.md.
- **The user wants a style made from references** (everything about a product or photos, kept for every plugin they
  make): reference/styles-from-references.md. Styles stay private; one ships only on the user's word.
- **A keyboard synth or instrument:** reference/instrument.md, and the kit's keyboard demo.
- **A big pedal with many controls:** the wedge pedal style (reference/ui/wedge-pedal.md) and `--demo wedge`, a
  sloping pedal with thin black cheeks and the kit's own knobs, switches and footswitches to start from.
- **Photoreal hardware quality:** reference/ui/README.md indexes twelve finished instrument styles, each
  described in depth (materials and measured colors, light, layout, every asset);
  `node "${CLAUDE_PLUGIN_ROOT}/bin/styles.mjs" list` adds the user's own styles. Pick the closest, build to its numbers
  with the user's own design, and hold the result to it at 100 percent zoom.

## 3. Always a 3D render first

The first thing the user sees is a 3D render of the look, unless they say otherwise: most users won't like a flat 2D
render first. A layout page drawn to measure positions is a tool, never the first thing shown. A flat 2D design only
when the user asks for one, under the same rules and checks.

## 4. The kit in, the live preview up from day one

Put the kit in the project (it never overwrites):

```bash
node "${CLAUDE_PLUGIN_ROOT}/bin/add-look-kit.mjs" "<project>" [--demo pedal|wedge|keyboard]
node "${CLAUDE_PLUGIN_ROOT}/bin/serve-look.mjs" "<project>/look"
```

The second serves the live preview: keep it open in front of the user while the look is built. What each folder is, what it needs, and the commands: reference/kit.md.

Before tuning light or metal, read reference/fix-history.md: the seven fixes that made the pedal look real, their
causes and the numbers that work. Change a number in `ViewConstants.h`, nowhere else.

## 5. Check before showing anything

Run the checks (reference/checks.md):
- `align.mjs` on the layout, at more than one scale;
- `ai-tells.mjs` on the UI code and strings, and the eye-only list on a screenshot;
- the look checks that apply: luminance per material in four views, silhouette, heights, rings, face color, and
  `metal.py` on the model (polished metal on a big flat part reads as black glass).

Then a before / after sheet beside the reference, at the same angle and size, whole and at 2x and 4x close-ups,
and each kind of part close up (`checks/closeup.py`).

## 6. Report, then keep what was learned

Report "checks passed" and "looked at" apart: name what each check measured, and what you looked at with your own
eyes. Never call a look fixed on checks alone.

Log each round: the user's feedback in their words, the cause, the fix, and what was rejected, in the project's fix
log (`docs/07-logs/FIX-LOG.md`) and its preferences. What they liked or turned down goes in the style profile, quoted
and dated (`bin/style-profile.mjs add`). The user can't say what's off: one change at a time, each try one
click away. A try they liked but not for this design: Kept for later (reference/look-rules.md).

## Gotchas

- **Metal judged in one view.** One fix looked right from the angle and black from the top. Measure metal and gloss in
  all four views before showing it.
- **A light metal panel, all metal.** Under the studio's overhead key it goes white from the top and dark gray from the
  front, and a smooth one glares on the strip over the keys; a rough one loses its shine, and satin metal under a
  clear coat reads as shiny plastic (owner, 2026-12-05). What worked: bare light metal (no coat) matched to the photo
  from the angled view, and a dark slot, not a sloped silver lip, over the keys.
- **A drawn texture, a thick frame, one black.** Painted grain reads as a cartoon beside real materials; thick or
  raised cheeks read as furniture; one black on every part reads cheap (reference/look-rules.md).
- **Light added until it "looks bright".** Fit the light to the reference's shadows: their direction, softness and
  offset. Brightness alone makes clipart.
- **Depth from tilting a flat layout.** A flat panel turned in 3D still reads flat. Depth comes from the build: tall
  knobs, keys under a hood, raised logos, bevels.
- **Copying the reference.** Match its finish, never its layout, name, logo or art. The design is the user's own.
- **Showing a flat 2D picture first.** Users judge the look by the first thing they see. Show the 3D render first
  unless they asked for flat.
- **A UI that is drawn, not rendered.** Knobs as flat circles, no baked shadows, one even light: next to the styles
  in reference/ui/ it reads as a drawing. Check each "what gives a copy away" list before showing it.
- **A switch that is a flat tile.** A flat rectangle that tips side to side reads as a toy. Build the real part: a
  chrome bat lever on a bushing and nut, thrown toward the player, or a square button that sinks. Latching modes (hold)
  are a button with an LED by it; an octave is a down and an up arrow button under one label, with one LED lit while
  it's moved.
- **Downloading without asking.** Pictures are shown from their sources. Nothing is saved to disk without the user's OK.
- **Stopping the hunt early.** The hunt goes round after round until the user is satisfied or says stop.
- **Making the profile without a yes.** It lives outside the project; ask once, then make it.
- **A preview that isn't the real thing, unsaid.** Say plainly what a preview is: a quick mockup, a plate render, the
  live view.
