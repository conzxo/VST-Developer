# The look checks

Each check answers one question about a render, a model or a page, in numbers. Every check prints one line per item:
`pass` or `fail`, the item's name, its value and its target. `note` lines say what wasn't checked and why. A check exits
with 0 when everything passes, 1 when anything fails, and 2 when its arguments are wrong, with a plain message saying which.

The Python checks need Python 3 with numpy and Pillow. Run them with `python3 -I`.

| Check | Question | Run |
| --- | --- | --- |
| `iou.py` | Do two pictures show the same outline? | `python3 -I iou.py a.png b.png [--min 0.97] [--mask-luma 0.1]` |
| `luminance.py` | Is each material as bright as the reference, in each view? | `python3 -I luminance.py measured.json targets.json [--tol 0.04]` |
| `heights.py` | Does each part stand as tall above the panel as on the real one? | `python3 -I heights.py model.glb measured.json [--tol-mm 0.2]` |
| `rings.py` | Is there a dark ring around a switch? | `python3 -I rings.py render.png rings.json [--min-ratio 0.85]` |
| `face_color.py` | Is the color right? | `python3 -I face_color.py render.png reference.png regions.json [--max-de 2.0]` |
| `mirror_line.py` | Does a light setup keep lamps off what a flat panel mirrors, with a gradient there? | `python3 -I mirror_line.py ../studio/out/<setup>/studio_reflect.hdr [--ceiling 3] [--ratio 1.5]` |
| `metal.py` | Does polished metal sit on a big flat part, where it reads as black glass? | `python3 -I metal.py model.glb [--min-rough 0.45] [--max-flat-mm2 400]` |
| `closeup.py` | What does each kind of part look like close up? (Blender, headless; pictures to look at, no pass or fail) | `blender -b --factory-startup -noaudio -P closeup.py -- model.glb <out folder> [--parts knob_1] [--size 800] [--samples 32]` |
| `align.mjs` | Is everything in line? | `node align.mjs layout.json [--threshold 1] [--scale 1,2]` |
| `ai-tells.mjs` | Does it look made by AI? | `node ai-tells.mjs <folder or files> [--extra tells.json]` |
| `page/check_viewer.js` | Does the live preview show the model right and send every control? | in the viewer's page: `(await import('../checks/page/check_viewer.js')).default()` |

## What each one reads

- **iou.py**: the silhouette is alpha above one half. A photo on a plain backdrop has no alpha. For one, give
  `--mask-luma T`, and the object is the pixels whose luminance is more than T away from the backdrop's. The two images
  are the same size.
- **luminance.py**: `measured.json` is what `lookViews()` returns in the viewer (`viewer/look_views.js`). `targets.json`
  gives each material's median, one number for every view or one per view:
  `{"mat_knob_top": 0.70, "mat_chrome": {"angled": 0.66, "top": 0.58}}`. Values are sRGB-coded luminance, 0 to 1.
- **mirror_line.py**: a setup's `studio_reflect.hdr`. A flat panel in a view tilted t degrees mirrors (0, cos 2t, -sin 2t):
  straight up in the top view, 70 degrees toward the frame's top in the angled view. The check reads that arc, 10 degrees
  either side, and fails a lamp on it (brighter than 3 times the upper half's mean) or a flat wash (p90 under 1.5 times
  p10). Today's pedal studio fails the first by design: its key sits on the line, which is why a light metal panel goes
  white from the top under it.
- **metal.py**: each material with metallic 0.5 or more, its roughness, and its largest flat patch: the biggest
  connected area of its triangles lying in one plane, in mm². Many small parts in one plane (nine knob caps) are judged
  one by one, not added up.
- **closeup.py**: frames each part from the front left and above its own face, the part's bounding sphere filling the
  frame, lit by `ViewConstants.h` (the fill for diffuse light, the room for what metal mirrors, the key) and toned with
  Khronos PBR Neutral, as the viewer. By default one part of each kind: `knob_1`, `toggle_1`, `footswitch_1`, ...
- **heights.py**: `{"panel": "mat_enclosure", "tops": {"knob_1": 16.0, "mat_knob_top": 15.8}}`. Each name is a part or a
  material in the model, and its height is in millimeters above the panel's top. The panel defaults to `mat_enclosure`.
- **rings.py**: `[{"name": "toggle_1", "x": 512, "y": 300, "r": 40, "w": 12}]`, in the render's pixels. The ring from r to
  r + w, over the ring from r + w to r + 2w.
- **face_color.py**: `[{"name": "face", "box": [x, y, w, h], "ref": [x, y, w, h]}]`. `ref` is where the same surface sits
  in the reference, if it isn't in the same place. Colors are averaged in linear light, and the distance is CIEDE2000.
  A distance of 2 is about the smallest difference a careful eye sees side by side.

- **align.mjs**: `{"elements": [{"id", "kind", "x", "y", "w", "h", "label"?}], "rows"?: [[id]], "columns"?: [[id]]}`,
  in pixels at scale 1. It checks that controls of a kind are one size (labels by height only), that a label is centered
  on its control, that one distance holds between labels and controls across a kind, and that rows and columns share
  centers. Each element is compared with the value most of its group agrees on, so only the one that's off is reported.
- **ai-tells.mjs**: the tells a script can see in UI code and strings. The ones only eyes can catch are in
  `ai-tells-checklist.md`: look for them in a screenshot and report them as looked at, not passed. Looks the user turns
  down later go in `docs/90-reference/ai-tells.json`, as `[{"label", "pattern"}]`.

`_glb.py` and `_img.py` hold what the checks share: reading a .glb, and images, luminance, silhouettes and color.
