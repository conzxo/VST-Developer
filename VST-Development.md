# VST Development: handbook

**Read this first.** A Claude Code plugin suite that helps people build audio plugins (VST3, AU, standalone) that look,
sound and work like top commercial ones, from the idea to a store. Built from the owner's own plugin projects, with
every name of theirs kept out of anything public.

## Status

**37.7 / 100** (2026-12-05). Plan 1 built, reviewed and committed. Plan 2 (look) building inline: tasks 1-12 of 13
done (Task 9: the demo pedal builds as a real plugin window, app and VST3; Task 10: the keyboard instrument, a 49-key
Blender model as plates that plays at http://127.0.0.1:8765/instrument/; Task 11: the reference hunt's contact sheets and the style profile; Task 12: the `look` skill), Task
13 next. Plan 2b is done: the owner's 11 photoreal instruments written up as style docs in
`skills/look/reference/ui/` (Markdown only, no images), which the `look` skill now reads. 258 tests pass, 1 gated. Seven test mockups (an EQ, a mono synth, a granular
sampler, Juniper, and Meridian, the look skill's first test: a navy ensemble synth with arrow and latching buttons; and Alder, the second instrument, from the first reference hunt, in silver and in black) are built in 3D as real hardware (wedge body, keyboard well and cheeks, glossy full-depth keys, screens behind
glass, gripped knobs) for the workshop: `node bin/serve-look.mjs . --port 8767`, then
http://127.0.0.1:8767/kit/look/viewer/?look=/tests/fixtures/look-mockups/kiln-synth/look.json. The live preview runs with `node bin/serve-look.mjs kit/look` at
http://127.0.0.1:8765/viewer/. The gate's first real run: 4/12;
8 cases to rerun after the weekly usage reset (2026-12-07). The GitHub copy is in `Skills/GitHub/VST Development`, ready to upload. Table:
[docs/00-project/STATUS-AT-A-GLANCE.md](docs/00-project/STATUS-AT-A-GLANCE.md).

## Next steps, in order

1. Finish Plan 1 ([docs/02-plans/2026-12-04-plan-1-front-door.md](docs/02-plans/2026-12-04-plan-1-front-door.md)),
   running inline overnight; where it stands: [docs/02-plans/NIGHT-2026-12-04.md](docs/02-plans/NIGHT-2026-12-04.md).
   Left: rerun 8 gate cases after 2026-12-07 (command in the plan ledger), and the review's 10 remaining minor
   findings.
2. Finish Plan 2, the look ([docs/02-plans/2026-12-04-plan-2-look.md](docs/02-plans/2026-12-04-plan-2-look.md)).
   The four mockups are built and the owner approved Kiln and Juniper. Task 9 (the plugin window) is built and
   opens in about 3 s; its controls all work by hand. Task 10 (the keyboard instrument) is in
   `kit/look/instrument/`. Tasks 11 (contact sheets, style profile) and 12 (the `look` skill) are built, and Plan 2b
   (the UI style docs, [docs/02-plans/2026-12-04-plan-2b-ui-style-docs.md](docs/02-plans/2026-12-04-plan-2b-ui-style-docs.md)) is done.
   Meridian (the look skill's first test) is built and revised to the owner's notes. The second instrument's
   reference hunt's round 1 ([docs/90-reference/references/round-1.html](docs/90-reference/references/round-1.html))
   is answered (the MFB Dominion 1 and the Korg Minilogue), and Alder is built from it in both finishes:
   `?look=/tests/fixtures/look-mockups/alder-silver/look.json` and `alder-black`. Next, the owner's pick of the two
   and notes. Then Task 13,
   and the still plugin windows from the models (Blender). The ledger is
   `.superpowers/sdd/2026-12-04-plan-2-look/progress.md`.
3. Write and build Plans 3–9 in the roadmap's order ([docs/02-plans/ROADMAP.md](docs/02-plans/ROADMAP.md)).

## Decisions waiting on the owner

- Alder: silver or black, and any notes (the next step).
- Where the rack sampler's panel-measuring story is written: it isn't in the rack's UI design doc, so the `look`
  skill's rack example is written from what's on record (not blocking).
- The three test mockups in the workshop: the owner's feedback before their still windows are rendered.
- Whether to take one mockup (Kiln) to a full render, at the "insane depth and quality detail" a full render now
  requires, or keep the mockups quick and move on to Task 9.
- Plan 2's demo pedal: the owner to look at the new knobs, toggle and footswitch in the preview (not blocking).
- Plan 2's seven calls (its "Calls made in this plan"), e.g. iPlug2's own web view for the window, half-size keyboard
  plates (none blocking).
- The calls in the design's §20 and §21, for the owner to check (none blocking).

## Build and run

`npm test` (Node 18+, no dependencies); try it with
`claude --plugin-dir "<this folder>"`. Nothing is installed by any script. The plugin window:
`IPLUG2_DIR=<your iPlug2> kit/look/plugin-window/build.sh` builds `build/out/KitPedal.app` and `.vst3`; the real
build test runs with `KIT_BUILD=1 IPLUG2_DIR=<your iPlug2> npm test`.

## Known problems

- 11 minor review findings deferred (plan ledger, `.superpowers/sdd/.../progress.md`), e.g. a `$` in a plugin name.
- The demo's flat chrome tops read about 0.55 luminance against about 0.65 in photos. This is left for reference
  matching.
- The mockups' pages still draw flat controls; their still windows are to be rendered from the 3D models.
- Kiln's gloss black keys picked up a green tint from the studio's reflections; recolored, not rechecked.
- Tidewater and Lattice not yet looked at in 3D since the hardware rebuild; Juniper's wheels not dragged by hand.
- Alder not yet looked at close up (knobs, scope, buttons) or its wheels dragged. Silver's panel is satin metal under
  a clear coat after the owner's light notes; not accepted ("it was
  just okay", "it just looked like shiny plastic not silver/metal at all"); then the owner's photo of the
  hardware: now bare light metal matched to it from the angle (0.66), with a dark slot over the keys; not yet seen.
- Meridian's lit LEDs read slightly salmon under the viewer's tone mapping; Kiln's and Lattice's new bat toggles not
  looked at close up.
- The plugin window: knobs, toggle, footswitch and LED all work by hand (2026-12-04); the still's fade on reopen not seen
  inside a host; Windows not built. Its LED lights on Bypass (backwards from hardware; deferred).
- Not yet run on Node 18 or 20.
- The owner's own Filament view doesn't compile, so Filament parity (Plan 8) is the least certain part.

## New feature ideas

- None yet beyond the design.

## Headlines

- 2026-12-05 (night, 3): Alder, the second instrument, built from the first reference hunt: one 37-key mono synth in
  the two finishes the owner liked, light brushed aluminum and black with walnut ends, each with chunky black knobs, a
  scope, and the owner's Octave and Hold buttons. 258 tests pass, 1 gated.
- 2026-12-05 (night, 1): the first real reference hunt. From a user-style brief (a light brushed-aluminum mono synth
  with walnut cheeks), the hunt brought back 11 pictures in 3 directions; 2 were wrong on looking, so the sheet shows
  9. The owner's style profile now exists, with their rulings quoted.
- 2026-12-04 (late night, 10): Meridian, a navy 37-key ensemble synth made with the `look` skill. On the owner's
  notes every mockup's switches are now real bat toggles, Meridian's Octave is two arrow buttons with one LED that
  lights when it's moved, Hold is a latching button with its LED, and Ensemble matches the other knobs. Looks start
  as a 3D render, always. 247 tests pass, 1 gated.
- 2026-12-04 (late night, 9): the UI style docs. The owner's 11 photoreal instruments are now 13 Markdown pages in
  `skills/look/reference/ui/` (an index, the shared method, and one deep doc per style: measured colors, light,
  layout, every asset and how to build it), with no images, product names or wordmarks. The `look` skill reads them
  as the quality bar. 236 tests pass, 1 gated; name scan clean.
- 2026-12-04 (late night, 8): the `look` skill. The suite now has a skill for a plugin's look: it starts from the
  user's taste, studies their reference or hunts for one, puts the kit in, checks before showing, and keeps every
  lesson, with nine reference pages (the method, the seven fixes and their numbers, the kit, the keyboard study, the
  eight study steps and three worked examples, the hunt, the style profile, the checks).

- 2026-12-04 (late night, 7): the reference hunt's tools. When a user describes a look with no picture, each
  round of found references becomes one page of pictures to pick from, and what they like is kept in one style file
  that every later project starts from.

- 2026-12-04 (late night, 6): the keyboard instrument. The look kit's second demo, a 49-key keyboard built in
  Blender and rendered as plates, plays in the browser: keys, knobs, buttons and its screen.

- 2026-12-04 (late night, 5): the plugin window. The demo pedal now builds as a real plugin (app and VST3) whose
  window is the viewer page, loaded from inside the plugin, up in about 3 s with no errors.

- 2026-12-04 (late night, 3): Juniper, a fresh 25-key poly synth.
  - Green enamel, ivory knobs, a filter screen, and pitch and mod wheels.
  - Designed from scratch to the hardware rules, and opened in the workshop.
  - The viewer can now roll wheels; a pitch wheel springs back.

- 2026-12-04 (late night, 2): learned the keyboard bed from the owner's white keyboard study:
  - long keys (5.7 pitches), 20 mm under a sloped hood, dipping 10 mm;
  - tall tapered knobs, with the pointer down the side.
  The instrument mockups' keyboards are now 240 px deep. New rule: full renders go to insane depth and detail;
  mockups stay quick.

- 2026-12-04 (late night): the mockups rebuilt as real hardware on the owner's correction ("the ui is a flat slab"):
  - a wedge chassis, and on the instruments a keyboard body with cheeks, a key well, felt and a front rail;
  - full-depth glossy keys with gaps, cut round tapered black keys, dipping 5 degrees;
  - every screen and menu set in behind a bezel and glass, its trace lit;
  - fluted knob grips with printed scales.
  A test measures all of it.

- 2026-12-04 (night): Plan 2 Task 8 built (alignment and AI-tell checks). Three test mockups that look nothing like the
  owner's, built in Blender from their measured layouts and opened in the workshop. New rules: Blender renders 3D UIs
  by default; the workshop preview stays open while a 3D UI is built; a shipped plugin window never turns its model
  (only the workshop does) unless the user designed their own way.
- 2026-12-04 (evening): Plan 2 tasks 4-7 built: the viewer with three.js bundled, the preview server, the demo pedal
  and five model and image checks. The owner said the knobs "look terrible" and the switch was too tall, so the demo
  now has machined knurled knobs, a mini toggle and a full-size footswitch.
- 2026-12-04 (afternoon): Plan 2 (look) written: 13 tasks, about 20 h; waiting on the owner's review and method.
- 2026-12-04 (overnight): Plan 1 tasks 5-8 built (status, report, `studio`, `fix`); GitHub copy made.
- 2026-12-04 (overnight): Plan 1 tasks 1-4 built: plugin shell, private name scan, skill check, project setup.
- 2026-12-04: the reference hunt and the user's style profile (§7.6) added to the design.
- 2026-12-04: the white keyboard instrument (§7.4) and the reference-study method (§7.5) added to the design.
- 2026-12-04: design written, reviewed by a builder check, owner answered two questions (web view now, MIT), approved.
  Plan 1 and the roadmap written. Project docs and logs started.

## Where things are

Design: [docs/01-design/2026-12-04-vst-development-design.md](docs/01-design/2026-12-04-vst-development-design.md) ·
plans: `docs/02-plans/` · logs: `docs/07-logs/` · owner's words: `docs/90-reference/OWNER-PREFERENCES.md`.
