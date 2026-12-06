# The DSP reference

One page per technique the engine keeps needing. Each page says when to use the technique, how it works, its traps,
how to prove it in the rig with a number to pass, and the primary sources behind every claim. Each page's "Sources
checked" line says which sources were read in full and which only as an abstract. A block whose technique has a page
here still gets researched when it models a real unit (research.md says when).

| Page | Covers |
|---|---|
| [Oversampling and aliasing](oversampling.md) | when a nonlinearity needs it, the up and down filters, antiderivative anti-aliasing, latency |
| [Band-limited oscillators](oscillators.md) | PolyBLEP, minBLEP and mip-mapped wavetables; PWM, triangle, hard sync, DC |
| [Filters](filters.md) | zero-delay feedback, the state-variable filter, ladders (linear and tanh), biquads and why they break when modulated, prewarping |
| [Saturation and waveshaping](saturation.md) | curves and their harmonics, asymmetry and DC, gain staging, where the drive sits against the filters, circuit memory |
| [Delay lines](delay-lines.md) | ring buffers, fractional delay and interpolators, modulated delay, feedback, tempo sync, ping-pong |
| [Chorus, flanger and bucket-brigade delay](chorus-bbd.md) | the modulated-delay family, through-zero flanging, BBD clocking, filters, companding and noise |
| [Reverb](reverb.md) | Schroeder structures, feedback delay networks, frequency-dependent decay, diffusion, early reflections, freeze |
| [Dynamics](dynamics.md) | detectors, gain computer and knee, attack and release, linking, sidechain, lookahead limiting, true peak, gates |
| [Parameter smoothing and latency](smoothing-latency.md) | zipper noise, smoothers and their domains, sample-accurate events, reporting latency and tail per format |

## Adding a page

A research file from a project (research.md) that covers a general technique well is the draft. The page keeps the
shape of the ones here: when it's needed, approach, values with sources, how to prove it, gotchas, sources.
