# The null test

A cleanup (a refactor, a speedup, a moved file) that shouldn't change the sound must leave every sample the same.

```bash
python3 -I accuracy/null.py before.wav after.wav
```

It prints `bit-identical` (exit 0), or how far under the first file the difference sits, in dB (exit 1). Render both
with the same seed, settings, notes and sample rate.

Inside the engine's own tests, the rig's `outputHash()` does the same without files: record the hash before the
cleanup and assert it after.

A result that differs is not always a bug: a change in rounding can be -140 dB. Decide whether that's allowed before
the cleanup, not after.
