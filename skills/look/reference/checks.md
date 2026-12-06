# The checks

Run them before showing anything. Each prints one line per item, `pass` or `fail`, with its value and target, and
`note` lines for what it didn't check. Exit 0 is all pass, 1 is a fail, 2 is wrong arguments. The scripts are in the
project's `look/checks/` once the kit is in (from `kit/look/checks/`); the Python ones need numpy and Pillow and run
with `python3 -I`.

| Check | Run | A fail means | The usual fix |
|---|---|---|---|
| `align.mjs` | `node align.mjs layout.json [--threshold 1] [--scale 1,2]` | a control, label or row is off its anchor, or one of a kind is a different size | move the one reported to the value its group agrees on; then sweep every similar element |
| `ai-tells.mjs` | `node ai-tells.mjs <folder or files> [--extra tells.json]` | a pattern that reads as made by AI | the line it names: replace the pattern (see below) |
| `luminance.py` | `python3 -I luminance.py measured.json targets.json [--tol 0.04]` | a material is brighter or darker than the reference in a view | check it in all four views first; then the light or the room, not the material's color (fix-history.md) |
| `iou.py` | `python3 -I iou.py a.png b.png [--min 0.97]` | the outlines don't match | a part's size or position, or the camera (field of view 18°) |
| `heights.py` | `python3 -I heights.py model.glb measured.json [--tol-mm 0.2]` | a part stands too tall or too low above the panel | the part's height in the model, from the measured photo |
| `rings.py` | `python3 -I rings.py render.png rings.json [--min-ratio 0.85]` | a dark ring around a switch | the occlusion pass and the switch's shading (fix-history.md, fix 6) |
| `face_color.py` | `python3 -I face_color.py render.png reference.png regions.json [--max-de 2.0]` | the color is off by more than an eye sees side by side | the paint's color, sampled from the photo in linear light |
| `metal.py` | `python3 -I metal.py model.glb [--min-rough 0.45] [--max-flat-mm2 400]` | polished metal on a big flat part: it mirrors the studio's dark side and reads as black glass | raise that material's roughness to 0.45 or more (0.5 is a safe satin), or make the metal part smaller (look-rules.md, rule 5) |
| `closeup.py` | `blender -b --factory-startup -noaudio -P closeup.py -- model.glb <out folder> [--parts knob_1] [--size 800] [--samples 32]` | not a pass or fail: one picture per kind of part, close up in the studio's light, to look at | whatever the close-up shows: the grip, the cap, the edges, the nut under the part (look-rules.md, rule 7) |
| `page/check_viewer.js` | in the viewer's page | the live preview shows the model wrong or a control doesn't send | the control's name in the model and in the controls file |

The arguments and file formats are in the checks' own README.

## Positioning

- Centers, baselines, shared edges, the distance from a label to its control, and same-kind sizes, measured against
  their anchors. `align.mjs` fails above a small threshold before anything is shown.
- One misalignment found means a sweep of every similar element, not one fix.
- The default window size is shown at more than one scale.

## AI tells

`ai-tells.mjs` finds the tells a script can see. The ones only eyes can catch are in `ai-tells-checklist.md`: look for
them in a screenshot, and report them as looked at, not passed. The full list:

- red dots marking a choice (use a highlight, or a small white triangle);
- arrow stat lines like "20.5gb -> 6.6gb", middle dots, all-caps stat lines;
- templated "vibe coded" layouts; em dashes and robot copy;
- dice icons; icon rings; buttons for the obvious;
- neon or LED outlines; panel stacks; the window tinted the accent color;
- colored boxes on list items; logo gradients; smudgy shading; "clipart" metal;
- system dropdowns; grey boxes behind pictures; small cropped screen close-ups;
- plain lists as a design; flashy color wipes;
- purple gradients, neon on dark, gray-on-gray, centered identical cards, filler slogans.

A look the user turns down later goes in the project's `docs/90-reference/ai-tells.json` as `{"label", "pattern"}`,
and the check looks for it from then on.

## Report them apart

"Checks passed" says what each check measured. "Looked at" says what you saw with your own eyes, at what size and in
which views. A look is never called fixed on checks alone.
