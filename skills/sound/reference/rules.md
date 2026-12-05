# The engine's rules, and why

Each rule is here because breaking it is heard: a dropout, a click, a crash, or a plugin that can't be tested.

| Rule | Why | How it's checked |
|---|---|---|
| The audio thread never waits: no allocation, lock, file access or throw in `process()` | The host gives the block a deadline of a few milliseconds. An allocation or a lock can wait on another thread for longer, and the result is a dropout. | The rig runs every `process()` call under the allocation guard: one allocation fails the test. Locks, files and throws: by reading the code, and the soak. |
| Denormals flushed for every block | Numbers near zero (a reverb tail dying out) can make the CPU run 100 times slower, so a quiet passage drops out. | The denormal test feeds tiny input and checks every output is normal or zero. |
| Settings through a seqlock; meters and reports out through a one-producer queue | Both let the audio thread go on without waiting: the seqlock gives it the latest whole value, and the queue drops a message rather than block. | The seqlock and queue tests, with a writer thread running against the reader. |
| Loading off the audio thread, swapped at the next block, the old one freed on the main thread | Building a preset or loading a sample allocates and reads files. Freeing the old one on the audio thread is a deallocation there too. | The rig fails an allocation during the swap. |
| One plain C++ engine behind one header | The plugin wrapper (iPlug2, JUCE, a standalone app) can change. With only one header between them, the engine moves without rewriting, and the tests drive it with no host. | The wrapper includes only `KitEngine.h`. |
| Every by-ear value in the tuning file, with its source and what it waits on | A number in the middle of the code is a decision nobody can find again. In one file, each says why it's that number and what would settle it. | `node engine/check-tuning.mjs` fails on a value with no source and on a stray number in the engine's code. |
| Every random choice seeded | A failure that can't be replayed can't be fixed. | The rig takes a seed; the soak replays the same script every run, and its output hash is the same. |
| No glitches, clicks or jumps on bypass, stop, undo, preset or mode changes | A click is the first thing a user hears and the last thing they forgive. | A click test per switch, timed on the wave's peak, comparing the largest step against the steady signal's. |
| Modulation follows the host tempo and transport | A tremolo or delay that drifts against the song is wrong in every mix. | The rig drives host time; a test checks modulation lines up with the beat after a tempo change and a transport jump. |
| The original's way is the default, the other a setting | Users of the original expect it to behave the same. Others may want it different, and a setting serves both. | Named in the plan; the A/B in the `accuracy` skill checks the default. |
| Note-reactive features work from the audio too | Many hosts and setups don't route MIDI to an effect. An envelope or pitch follower that only reads MIDI does nothing there. | A test plays audio with no MIDI and checks the feature reacts. |
| Works as an effect on any source | A user may put it on another plugin, a recording or a hardware input, at any level and sample rate. | Tests at 44.1, 48, 96 and 192 kHz, mono and stereo, quiet and full scale. |
