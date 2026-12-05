# VST Development

A Claude Code plugin suite for building audio plugins (VST3 and AU) that look, sound and work like the best
commercial ones: design first, a real 3D look, measured accuracy, installers, and a store if you want one.

**Status: early.** The front door and the look are here. The sound, accuracy, clone, ship and store skills come in
later releases.

## What's in it now

- **`studio`**, the front door for any audio plugin project. It turns down gimmick plugins, sets up an organized
  project, writes a short design before any code, plans every task test-first, and keeps a progress report.
- **`fix`**, a bug-fixing method for plugin projects: search the project's fix log first, reproduce on the path that
  ships, measure before guessing, test the user's own fix before Claude's theory, and log what was tried.
- **`look`**, the plugin's look, made the way real hardware is photographed: it starts from the user's taste, studies
  their reference (or hunts for references when they only describe the look), builds in 3D, and checks alignment,
  AI-looking patterns, light and metal before showing anything.
- **The look kit** (`kit/look/`): the studio light, a live 3D preview that works offline, a plugin window that shows
  it (iPlug2), the checks, a demo pedal and a playable keyboard instrument. `node bin/add-look-kit.mjs <project>` puts
  it in a project; `node bin/serve-look.mjs <project>/look` serves the preview. MIT licensed.
- **Project setup**: `node bin/setup-project.mjs <folder> --name "<Plugin>"` makes a handbook, session rules, a
  status table out of 100, design and plan templates, a changelog, session logs, a fix log and a preferences file.
  It never overwrites a file.
- **Progress report**: `node bin/report.mjs <folder> [--open]` builds one self-contained page with a bar per part,
  progress over time, what's done and how it was checked, what could be better, and what's next.

## Install

In Claude Code:

```
/plugin marketplace add conzxo/VST-Development
/plugin install vst-development@vst-development
```

Or try it for one session from a copy of this folder:

```bash
claude --plugin-dir "/path/to/VST-Development"
```

Nothing installs or downloads by itself. Node 18 or newer; no dependencies.

## Tests

```bash
npm test
```

## License

MIT, by conz.
