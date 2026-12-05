# The plugin window

KitPedal is the look kit's demo pedal in a real plugin window: the viewer page running in iPlug2's own web view
(WKWebView on the Mac, WebView2 on Windows), loaded from the bundle through the `kit-look` scheme. Nothing loads from
the network or from loose files on disk.

**The sound is a demo, not an effect to ship:** a gain into a soft clip, from the engine kit's demo engine
(`kit/engine`), which the plugin reaches only through `KitEngine.h`. Level sets the output, Drive the gain into the
clip, Range picks Drive's top (12 or 30 dB) and Bypass crossfades to the input. The LED follows Bypass. The build copies
the engine's sources in from `../../engine/src` (set `ENGINE_SRC` to use another).

## What the window does

- **The model stands still.** Only the controls move: drag a knob up or down (Shift for fine), click the toggle, press
  the footswitch. Turning the model is for the workshop preview while a look is being built, never the shipped window.
- **The host's automation moves the controls,** and the controls move the parameters, one undo step for each drag.
- **Opening:** the window is the backdrop color before the page draws, never white, and there's no "loading" text. The
  plugin keeps the page's last picture of itself for the session; the next time the window opens that picture shows at
  once, then fades into the live view in 0.15 s. If the page hasn't settled in 10 s, the picture fades anyway.
- **Each opening's time** (from the page starting to its first whole frame) goes to the plugin's log as
  `KitPedal: the window was up in <ms> ms`.

## Build it

You need CMake and your own copy of [iPlug2](https://github.com/iPlug2/iPlug2) with its VST3 SDK in
`Dependencies/IPlug/VST3_SDK`. Nothing is downloaded or installed for you.

```bash
IPLUG2_DIR=/path/to/iPlug2 ./build.sh
```

That builds the standalone app and the VST3 into `build/out/`. Add `--au` for the Audio Unit as well (macOS). To use a
plugin, copy it into your plug-in folder yourself.

The build puts the project together in `build/KitPedal/` first: these sources, iPlug2's own template resources for a
web-view plugin (taken from your copy's `Examples/IPlugWebUI/resources` and renamed KitPedal), and the web folder
(`stage-web.cmake`: the plugin page `web/index.html`, the viewer, `ViewConstants.h`, `look.json` with the model and
controls it names, and the two studio maps the viewer loads). A different look: `-DLOOK_DIR=<look folder>`.

## Make it yours

Rename KitPedal, its maker (`LookKit`) and its four-letter IDs in `config.h`; keep `PLUG_WIDTH` and `PLUG_HEIGHT` at
`ViewConstants.h`'s `kWindowW` and `kWindowH`. The parameters' order follows your controls file: each control's
`param` is the parameter's index.

**Windows** is written to the same code but hasn't been built yet: its first build is the Windows CI. There, the window
shows the page's own backdrop color as its first paint (the Mac also paints the view behind the page).

## Files

| File | What it is |
|---|---|
| `KitPedal.h`, `KitPedal.cpp` | the plugin: parameters passed to the engine as events, the page's messages |
| `KitPedalMac.mm` | the Mac window's backdrop color before the page draws |
| `config.h` | iPlug2's settings: names, IDs, window size |
| `web/index.html` | the plugin page: the viewer in its plugin mode |
| `stage-web.cmake` | puts the bundle's web folder together |
| `CMakeLists.txt`, `build.sh` | the build |
