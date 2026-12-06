# Look rules learned on real designs

Seven rules from real design rounds, each from a moment where a look went wrong or took too many tries. They hold for
every look, from the first prompt.

## 1. When the user can't say what's off: one change at a time, every try one click away

Users often say "something is throwing me off" without knowing what. Don't rebuild the whole part on a guess.

- Name your best guess at the cause in one line ("I think it's the thickness, not the wood"), then change that one
  thing only. Two changes at once teach nothing: if the user likes it, nobody knows which change did it.
- Keep every try one click away while the user decides: a button in the preview or a URL setting
  (`?cheeks=oak`, `?cheeks=metal`, `?cheeks=black`), so they can flip between versions instead of remembering them.
  Never delete an earlier try mid-round; the user may come back to it.
- Order the tries from the likeliest cause to the least. A real round went: wood cheeks, thinner and higher wood, metal,
  thinner plain metal, then thin matte black flush with the face. The cause was the thickness all along; the material
  only made it worse.
- When the round ends, make the choice the default, and log what was tried and why each was turned down
  (`docs/07-logs/FIX-LOG.md`).

## 2. Kept for later: what the user liked but didn't use

Sometimes the user likes a try but not for this design ("looks really good, but maybe not for this one"). Keep it as a
template for future designs, in the style profile's Kept for later section, with what it is and the numbers to rebuild
it, in the user's words:

```bash
node "${CLAUDE_PLUGIN_ROOT}/bin/style-profile.mjs" add --section kept --topic "thin metal cheeks" --text "satin aluminum plates 2.5 mm, roughness 0.5, no brushing" --quote "<their words>"
```

Suggest it again only when you genuinely judge that it will look very good with the UI being designed: its materials,
colors and proportions fit that design. Then say so in one line, with why, and let the user decide. Never suggest it
just because it's there, never more than once a design, and never apply it unasked.

## 3. A reference counts only for what the user points at

When a user shows a reference "for" something (its size, its layout, one part), take only that. A user who showed a
bigger pedal for its size didn't want its look. If they don't say what the reference is for, ask in one line before
using it. Everything else about the design stays the user's own, and nothing of the reference's look, name or parts is
copied in.

## 4. Real materials, never drawn ones, and seams off the middle

- A texture drawn in code (painted wood grain, streaks of "brushing", fake scratches) reads as a cartoon next to
  measured materials (paint, chrome, rubber with real roughness), and the eye finds it at once. Use a plain material
  with the right color and roughness, or a scanned texture from a free CC0 source (with the user's OK to download).
- A repeating texture has a seam where its tile meets itself. Start the tile so the seam falls at an edge or a corner,
  never across the middle of a visible part.

## 5. Polished metal on a big flat part reads as black glass

Polished metal mirrors the studio. On a small part (a nut, a cap, a ring) that mirror is the sparkle. On a big flat
part (a panel, a side plate, a wide trim) it mirrors one patch of the studio, usually the dark side, and the part goes
black. Give metal on a big flat part a roughness of 0.45 or more (0.5 is a safe satin). The check:

```bash
python3 -I look/checks/metal.py look/<model>/out/<model>.glb [--min-rough 0.45] [--max-flat-mm2 400]
```

It fails any metal whose largest flat patch is over 400 mm² at a roughness under 0.45.

## 6. Frames thin and flush, and three blacks, never one

- Cheeks, side plates and trim frame the face. Thick ones, or ones standing proud of the face, turn the instrument into
  a piece of furniture; thin ones, flush with the face, read as a precise frame. Start at 2.5 mm, flush (the wedge
  pedal's, reference/ui/wedge-pedal.md), and go thicker only on the user's word.
- Matte frames against a glossy face: the contrast in sheen does the framing, no decoration needed.
- Black parts get three different blacks, never one: knobs a little lifted with a soft sheen (the ribs catch light),
  rubber deader still, plates flat. One black everywhere reads as a cheap render.

## 7. Close-ups of each part before it's done

The live preview zooms only toward the model's center, so a part's finish (its grip, cap, edge, the nut under it) can't
be judged there. Before calling a part done, render it close up, headless, in the studio's light:

```bash
blender -b --factory-startup -noaudio -P look/checks/closeup.py -- look/<model>/out/<model>.glb <out folder> [--parts knob_1,toggle_1] [--size 800] [--samples 32]
```

By default it renders one part of each kind (`knob_1`, `toggle_1`, `footswitch_1`, `led_1`, ...). Look at every one,
and show them to the user beside the whole view.
