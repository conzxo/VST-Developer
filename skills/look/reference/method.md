# The method

The default for every plugin with a look. It came from three projects: a 3D pedal looper, a rack sampler clone and a
keyboard instrument study.

## Hardware realism

- Controls are real 3D parts, built in Blender or shown in the live 3D view: soft-touch knobs with no sharp ridges,
  sharp panel edges that are never smudgy, real depth at every edge, no smeared glare.
- A 3D look is built as a real unit: a body with a thickness, parts that stand up, hang over or sit in a recess. Never
  a slab with pictures of knobs on it.
- Flat knobs, faders and keys don't pass as real. The first thing shown is always a 3D render unless the user says otherwise;
  a flat 2D design is for when the user asks for one, and it follows the same rules and checks.

## Measured against references

- Every part is measured from reference photos, and checked after by a script written to fail first. A difference left
  unfixed is written down.
- One sharp reference photo is the one to beat. Name it.
- Metal is judged in all four views (top, angled, side, back), never one.

## Shown as it's built

- The live preview runs from day one. Every visible change gets a before / after sheet beside the reference, whole and
  at 2x and 4x close-ups.
- A turned-down look gets two or three directions side by side, not one more try at the same idea.
- Mockups are judged as the real thing (print weight matched). Say plainly what a preview is.

## Two stages of renderer

1. **Now: the web view.** The look is tuned in the three.js preview, which is fast and live, and the same page ships in
   the plugin's window (the system web view: WKWebView on a Mac, WebView2 on Windows).
2. **Later: Filament,** matched to the preview, as an upgrade once it matches on the demo object. Nothing waits on it.

One constants file (`ViewConstants.h`) feeds Blender, the preview and the checks, so the three can't drift. Parity
checks prove they match: the silhouette and the luminance per material.

## How the window behaves

- It opens almost at once, with no "loading" text: a still of the last picture, then the live view fading in over it.
- The window is never white while it loads: it's painted the backdrop color first.
- The model doesn't spin or flip on its own. A turn only from a handle, with a lock that steps through fixed views.
- Knobs turn by dragging (shift for fine), toggles step on each click wherever they're clicked, step buttons move
  their stepper one position, footswitches and buttons press and hold.
