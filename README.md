<h1 align="center">VST Developer: Audio Plugins That Look and Sound Like Hardware</h1>

<p align="center">
  <img src="assets/logo.svg" alt="VST Developer logo: a small synth with three knobs, a screen and a keyboard, on a blue app icon" width="160">
</p>

<p align="center">
  <b>A Claude Code plugin suite for building audio plugins (VST3 and AU) that look, sound and work like the best commercial ones.</b>
</p>

<p align="center">
  Design first, a real 3D look, measured accuracy, installers, and a store if you want one.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/dependencies-none-0B5560" alt="Dependencies: none">
  <img src="https://img.shields.io/badge/status-early-16A093" alt="Status: early">
</p>

<p align="center">
  <a href="#quick-start"><b>Quick start</b></a> ·
  <a href="#whats-new">What's new</a> ·
  <a href="#whats-in-it">What's in it</a> ·
  <a href="#how-vst-developer-works">How it works</a> ·
  <a href="#commands">Commands</a> ·
  <a href="#tests">Tests</a> ·
  <a href="#faq">FAQ</a>
</p>

---

Ask Claude for a plugin and you usually get flat knobs on a gray box, code with no plan, and a "done" nobody measured.
VST Developer gives Claude the way a plugin company works: a design before any code, a look built in 3D and lit like
a product photo, every task planned test-first, and a progress report that says what was actually checked.

<p align="center">
  <img src="assets/renders/juniper.png" alt="Juniper, a poly synth: a deep green panel with cream knurled knobs, a filter screen, pitch and mod wheels and a full-depth keyboard" width="78%">
</p>
<p align="center">
  <img src="assets/renders/alder-silver.png" alt="Alder, a mono synth in silver: a metal panel, chunky black knobs, an oscilloscope screen and a black keyboard hood" width="49%">
  <img src="assets/renders/alder-black.png" alt="Alder in black: the same mono synth with an amber oscilloscope, arrow and hold buttons, between wooden end cheeks" width="49%">
</p>
<p align="center"><sub>Three test instruments the <code>look</code> skill built in 3D and lit in its studio, captured from the live preview.</sub></p>
<p align="center">
  <img src="assets/renders/retrograde.png" alt="Retrograde, a pale blue pedal: six knurled silver knobs, three toggle switches, two footswitches and a center toggle" width="25%">
  <img src="assets/renders/tone.png" alt="TONE, a white pedal: six knurled black knobs, a clock ring of sample rates, three toggles and two footswitches" width="25%">
  <img src="assets/renders/artifacts.png" alt="Artifacts, a wide white wedge pedal: nine black knobs, a 3-way switch under six of them, two footswitches and thin black cheeks" width="47%">
</p>
<p align="center"><sub>Retrograde, TONE and Artifacts: the author's own pedals, made in 3D the way the <code>look</code> skill teaches (Artifacts gave it the wedge pedal style), shown from the live preview's angled view.</sub></p>

**Status: early.** The front door, the look, the sound engine and the accuracy checks are here. The clone, ship and
store skills come in later releases.

## What's new

The changes that alter how you work the most, newest first.

- **DSP researched before it's written.** Before the `sound` skill writes a filter, oscillator, saturator or any block
  modeled on real gear, it asks you once, then sends one research agent per block, all at once, to read papers,
  manuals and schematics. Each brings back a file with the values, their sources and the tests that prove them; the
  skill checks the sources before any number enters the engine. A DSP reference of nine pages, each from primary
  sources with rig tests to pass, covers oversampling, oscillators, filters, saturation, delay lines, chorus and
  bucket-brigade delay, reverb, dynamics, and smoothing and latency.
- **An engine that can't glitch, and a match proved in numbers.** The new `sound` skill starts every plugin's engine
  from the engine kit: plain C++ whose test rig fails on any memory allocation in the audio thread, with a ten-minute
  seeded soak, a CPU budget, click tests on every switch, and one tuning file where every by-ear value says where it
  came from. The new `accuracy` skill proves the plugin matches the original with an A/B harness (level, spectrum,
  envelope, pitch and clicks, compared in numbers), then fits filters and knob curves, scans every preset for clicks,
  null-tests every cleanup and runs `auval` and the VST3 validator. Its reports keep what was checked apart from what
  was heard.
- **Styles from your references.** Give the `look` skill photos of a product, or let it look some up after asking you,
  and it writes one style file: layout as patterns, faceplate, panels, knobs and knob heads, switches, buttons,
  sliders, keybed, screens and menus, LEDs, depth, textures, materials and sizes, each fact marked as from the maker,
  measured, or read from a photo. Styles stay private in your library and every later plugin can build to them;
  `bin/styles.mjs promote` ships a cleaned copy (no names, logos or links) only when you say so.
- **"It doesn't look right" gets measured.** When you say a look is off and it's modeled on something real, the skill
  asks whether it may look up photos of that thing, then fits the finish and light to the numbers instead of guessing.
- **Official product images first.** When the `look` skill studies a real product it gathers the maker's own images
  and manual first, and goes to other photos only for the angles still missing.
- **Studio light that suits the material.** Five neutral lighting setups (pedal-top, clean-product, glossy-plastic,
  soft-studio, dark-stage), each a brightness and shape, never a color, chosen per look so metal never reads white or
  black at an angle.
- **Named finishes.** Sixteen real finishes (bead-blasted and brushed aluminum, chrome, brass, soft-touch rubber,
  piano gloss, oiled wood and more) with measured metal colors and seamless grain maps, each listing the parts it
  suits.

## Quick start

```bash
npx github:conzxo/VST-Developer
```

That runs one Claude Code command for you, and shows it first. To run it yourself instead:

```bash
claude plugin install vst-developer --marketplace conzxo/VST-Developer --scope user
```

Or, inside Claude Code:

```
/plugin marketplace add conzxo/VST-Developer
/plugin install vst-developer@vst-developer
```

To remove it: `npx github:conzxo/VST-Developer --uninstall`. Start a new session after installing.

Or try it for one session from a copy of this folder:

```bash
claude --plugin-dir "/path/to/VST-Developer"
```

Then describe the plugin you want: "a tape delay with a warm vintage look", "an EQ that matches my hardware unit". The
`studio` skill takes it from there. Nothing installs or downloads by itself. Node 18 or newer; no dependencies.

## What's in it

- **`studio`**, the front door for any audio plugin project. It turns down gimmick plugins, sets up an organized
  project, writes a short design before any code, plans every task test-first, and keeps a progress report.
- **`look`**, the plugin's look, made the way real hardware is photographed: it starts from your taste, studies your
  reference (or hunts for references when you only describe the look), builds in 3D, and checks alignment,
  AI-looking patterns, light and metal before showing you anything. It also turns references into private styles
  you can reuse in every plugin.
- **`sound`**, the plugin's engine: each DSP block researched first from papers and manuals (with your yes), started
  from the engine kit, built test-first, and kept safe for the audio thread (no allocation, lock or file access while
  it plays), with no clicks on any switch and every chosen value in one tuning file with its source.
- **`accuracy`**, proof the plugin matches what it models: an A/B against the original, fitted filters and knob
  curves, a click scan of every preset, null tests for cleanups, a feature census, and the validators on every build.
  Listening in a DAW comes last, and is reported apart from the checks.
- **`fix`**, a bug-fixing method for plugin projects: search the project's fix log first, reproduce on the path that
  ships, measure before guessing, test your own fix before Claude's theory, and log what was tried.
- **The look kit** (`kit/look/`): the studio light and its five setups, sixteen named finishes, a live 3D preview that works offline, a plugin window that shows
  it (iPlug2), the checks, a demo pedal and a playable keyboard instrument.
- **The engine kit** (`kit/engine/`): the engine skeleton, the test rig that fails on any allocation, the soak and CPU
  tests, and the tuning check. The demo pedal plays through it.
- **The accuracy kit** (`kit/accuracy/`): the A/B harness, fitting, the fault scan, the null test, the census and the
  validators.

## How VST Developer works

- **Design before code.** Every plugin starts with a short written design you approve: what it does, who it's for,
  what would make it a failure. Then a plan where every task has its test first.
- **A look built in 3D, not drawn.** Knobs, switches, screens and panels are modeled as real parts, lit in a studio
  and shown in a live preview from the top, angled, side and back, so the plugin window looks like a photo of real
  gear.
- **Measured, not "looks good".** The checks compare brightness, color, alignment and silhouettes against your
  reference in numbers, and catch the patterns that make a UI look made by AI.
- **Sound proved, not guessed.** The engine's tests run before anyone listens, and the A/B against the original
  says in decibels and cents how close it is, and where it's off.
- **Your taste, remembered.** A style profile keeps the looks you've said yes and no to, so the next plugin starts
  from them. It's one file, made only after you say yes.
- **Your references, reused.** Styles made from references live in a private library beside the profile. The skill
  lists them with the shipped styles when it picks a look, and one ships with the plugin only on your word.
- **Organized projects.** A handbook, a status table out of 100, design and plan templates, a changelog, session
  logs, a fix log and a preferences file, and a progress page you can open.

## Commands

| Command | What it does |
|---|---|
| `node bin/setup-project.mjs <folder> --name "<Plugin>"` | Sets up a plugin project. Never overwrites a file. |
| `node bin/report.mjs <folder> [--open]` | Builds the progress page: a bar per part, progress over time, what's next. |
| `node bin/add-look-kit.mjs <project>` | Puts the look kit in a project. |
| `node bin/serve-look.mjs <project>/look` | Serves the live 3D preview, on this machine only. |
| `node bin/style-profile.mjs create --yes` | Makes your style profile (the `look` skill asks first). |
| `node bin/contact-sheet.mjs <candidates.json> <project>` | Writes one round of a reference hunt as a page. No image is saved. |
| `node bin/styles.mjs new <slug> --title "<title>"` | Starts a private style from references (asks once before making the library). |
| `node bin/styles.mjs check <slug>` | Names anything missing: a section, the names to strip, where a fact came from, positions in the layout. |
| `node bin/styles.mjs list` | Your private styles, then the shipped ones. |
| `node bin/styles.mjs promote <slug> --as <plain-slug> --title "<plain title>"` | Ships a cleaned copy; writes nothing if a name survives. |
| `node bin/add-kit.mjs <project> engine\|accuracy` | Puts the engine kit or the accuracy kit in a project. Never overwrites a file. |
| `python3 -I kit/accuracy/ab.py <cases> [--render "<command>"]` | A/B against the original: level, spectrum, envelope, pitch and clicks, per case. |
| `python3 -I kit/accuracy/fit.py response <noise.wav> <through.wav>` | Measures a filter from noise and fits biquads (`fit.py curve` fits a knob law). |
| `python3 -I kit/accuracy/scan.py <renders> --notes <notes.json>` | Scans every preset's render for clicks and spikes, worst first. |
| `python3 -I kit/accuracy/null.py <a.wav> <b.wav>` | Says whether a cleanup left every sample the same. |
| `python3 -I kit/accuracy/census.py <presets.json> --have <have.txt>` | Counts the presets each missing feature would unlock. |
| `node kit/accuracy/validate.mjs --config <config.h>` | Runs `auval`, and the VST3 validator when given one. Installs nothing. |

The accuracy tools run the same from a project's own copy after `add-kit` (`accuracy/ab.py` and so on).

## Tests

```bash
npm test
```

Some tests need Python 3 with numpy, scipy and Pillow, and some need Blender or CMake; they skip, saying why, when those
aren't there.

## FAQ

**Does it make the plugin, or just the UI?** The whole plugin, in time. This release covers the start of a project,
the look, the sound engine and the accuracy checks; cloning, installers and the store follow.

**Will it install or download anything without asking?** No. Every download is named and sized first, and you say yes.

**What does the sound need?** CMake and a C++17 compiler for the engine's tests. The accuracy tools need Python 3
with numpy and scipy, and a recording of the original to compare against, which never goes in the repo.

**What does the look need?** A browser for the preview. Blender for the still renders; Python with numpy and Pillow
for the light and the checks.

## License

MIT, by conz.
