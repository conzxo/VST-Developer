# The look kit

Everything a plugin needs to look like real hardware: the light, the live 3D preview, the plugin window that shows it,
the checks, and three demos. The `look` skill puts it in your project's `look/` folder with
`node <suite>/bin/add-look-kit.mjs <your project> [--demo pedal|wedge|keyboard]`. It never overwrites a file.

| Folder or file | What it is | Needs |
|---|---|---|
| `ViewConstants.h` | Every number the look depends on: camera, light, floor, control feel. Blender, the preview page, the checks and the plugin all read this one file. | nothing |
| `constants.py` | Reads `ViewConstants.h` for the Python scripts. | Python 3.9+ |
| `studio/` | The studio light: three light files and the scripts that make and fit them to your reference photo. | Python with numpy (scipy to fit) |
| `finishes.json`, `finishes.py` | The named finishes (rubber, plastic, metal, wood): the parts each may go on and the light each reads right in. | Python |
| `maps/`, `make_maps.py` | The small tiling maps the finishes and screens use (brushing, stipple, grain, wood, screen grids, an LED's glow), made here, never downloaded. | Python with numpy and Pillow |
| `viewer/` | The live preview page, with three.js bundled so it works offline. Serve it with `node <suite>/bin/serve-look.mjs look`. | a browser |
| `checks/` | Scripts that measure the look: silhouettes, heights, luminance per material in four views, rings, color, alignment, AI tells. | Python with numpy and Pillow; Node for `align.mjs` and `ai-tells.mjs` |
| `demo/` | A neutral pedal enclosure built by a Blender script, to see the light, metal and shadows at once. | Blender 4.5 to rebuild |
| `wedge/` | A big sloping pedal with thin black cheeks and the kit's own knobs, switches and footswitches: the [wedge pedal style](../../skills/look/reference/ui/wedge-pedal.md) as a model. | Blender 4.5 to rebuild |
| `instrument/` | A keyboard instrument built by a Blender script, rendered as plates, and a page you can play. | Blender 4.5 to re-render |
| `plugin-window/` | A demo plugin (standalone, VST3, AU) that shows the preview page in the plugin's window. | your own copy of iPlug2, CMake, Xcode |

Nothing here installs or downloads anything. Missing a tool? Install it yourself, for example
`python3 -m pip install numpy pillow scipy`.

Every file in the kit is MIT licensed (see the header at the top of each). Third-party parts are listed in
`THIRD-PARTY.md`.
