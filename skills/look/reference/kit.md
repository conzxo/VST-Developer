# The look kit

Everything a plugin needs to look like real hardware, in `kit/look/` of the suite. It goes into the user's project
under `look/`, and never overwrites a file that's there:

```bash
node "${CLAUDE_PLUGIN_ROOT}/bin/add-look-kit.mjs" "<project>" [--demo pedal|wedge|keyboard]
```

| Folder or file | What it is | Needs |
|---|---|---|
| `ViewConstants.h` | Every number the look depends on: camera, light, floor, control feel. Blender, the preview, the checks and the plugin all read it. | nothing |
| `constants.py` | Reads `ViewConstants.h` for the Python scripts. | Python 3.9+ |
| `studio/` | The studio light: three light files, the script that makes them, and the one that fits the light to the user's reference photo. | Python with numpy (scipy to fit) |
| `viewer/` | The live preview page: views Top, Angled, Side and Back, the backdrop picker, the handle and lock, close-ups, product photos, the per-material measurer. three.js is bundled, so it works offline. | a browser |
| `checks/` | The scripts that measure the look (reference/checks.md). | Python with numpy and Pillow; Node |
| `demo/` | A neutral pedal enclosure built by a Blender script, to see light, metal and shadows at once. | Blender 4.5 to rebuild |
| `instrument/` | A 49-key keyboard instrument rendered as plates, with a page you can play. | Blender 4.5 to re-render |
| `wedge/` | A big sloping pedal with thin matte black cheeks flush with the face, nine knobs, six 3-way switches, two footswitches: the wedge pedal style (`reference/ui/wedge-pedal.md`) as a model. | Blender 4.5 to rebuild |
| `plugin-window/` | A demo plugin (standalone, VST3, AU) whose window is the preview page in the system web view. | the user's own iPlug2, CMake, Xcode |

## The commands

| To | Run |
|---|---|
| Put the kit in | `node "${CLAUDE_PLUGIN_ROOT}/bin/add-look-kit.mjs" "<project>"` |
| Serve the live preview | `node "${CLAUDE_PLUGIN_ROOT}/bin/serve-look.mjs" "<project>/look"`, then `http://127.0.0.1:8765/viewer/` |
| Play the keyboard demo | the same server, then `http://127.0.0.1:8765/instrument/` |
| Open the wedge pedal | the same server, then `http://127.0.0.1:8765/viewer/?look=/wedge/look.json` |
| Rebuild the wedge pedal | `blender -b --factory-startup -noaudio -P look/wedge/make_wedge.py -- look/wedge/out` (`--color` sets the paint) |
| Rebuild the demo pedal | `blender -b --factory-startup -noaudio -P look/demo/make_enclosure.py -- look/demo/out` (`--color` sets the paint) |
| Render the keyboard's plates | `look/instrument/render.sh --half plates` (about 4 min a pass), or without `--half` for full size (25 to 30 min a pass) |
| Make the studio light | `python3 -I make_studio.py` in `look/studio/`; to fit it to a reference photo, `measure_light.py`, then `fit_studio.py`, then `make_studio.py` again (its README has the steps) |
| Run the checks | reference/checks.md |
| Build the plugin window | `IPLUG2_DIR=<your iPlug2> look/plugin-window/build.sh` (`--au` adds the AU) |

## What the user installs, if it's missing

Nothing in the kit installs or downloads anything. When a tool is missing, give the user the line to run themselves:

```bash
python3 -m pip install numpy pillow scipy
```

- **Blender:** from blender.org (4.5 or later); set `BLENDER` if it isn't in `/Applications`.
- **iPlug2:** the user's own copy (`git clone https://github.com/iPlug2/iPlug2`), then its own dependency script.
- **CMake and Xcode:** `xcode-select --install` and `brew install cmake`, or the installers from their sites.

Every kit file is MIT licensed (the header at the top of each); third-party parts are in `THIRD-PARTY.md`.
