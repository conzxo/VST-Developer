# The validators

Hosts reject a plugin that fails their checks, often without saying why. Run both validators on every build before it
goes to anyone.

```bash
node accuracy/validate.mjs --config path/to/config.h
node accuracy/validate.mjs --config path/to/config.h --vst3 build/MyPlugin.vst3 --validator path/to/validator
```

- **auval** (Mac): Apple's Audio Unit validator. The kind and the codes come from iPlug2's `config.h`. It checks the
  copy macOS has registered, which is the installed one, so install the new build first.
- **The VST3 validator:** Steinberg's, built from the VST3 SDK that iPlug2 uses (build the SDK's `validator` target).
  Run it on the built `.vst3` and on the installed one.

Every tool is checked before any runs: a missing one is named, with where it comes from, and the run exits 2 with
nothing done. It installs, copies and downloads nothing. Exit 0 means every validator that ran passed.
