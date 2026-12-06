# Filters: zero-delay feedback, the SVF, ladders, and biquads under modulation

A textbook filter works while its knob sits still. Swept by an envelope or LFO, a direct-form biquad thumps, rings or
blows up: each step's coefficients are stable, the moving filter is not. A resonant model with a unit delay added to
its loop goes out of tune near the top, and its resonance moves with the cutoff. An unprewarped cutoff lands flat, by
semitones up high. Zero-delay feedback (the topology-preserving transform, TPT) keeps the analog structure, uses
trapezoidal integrators and solves the loop every sample: the cutoff is exact and modulation behaves like the analog.

Sources checked 2026-12-05: read in full: Zavalishin's book (chapters 3 to 6 and 7.12) [1], Stilson and Smith [2],
Huovilainen [3], Wishnick [7], the cookbook [8], Smith's two pages [9][10], the patent's OCR text [5], and Simper's
note [6], whose code is in a font that didn't extract (its nodal equations did). Abstract only: D'Angelo [4].

## When it's needed

- **Swept or modulated 2-pole filter** (synth filter, envelope filter, auto-wah, multimode): the TPT state-variable
  filter (SVF). Lowpass, bandpass, highpass, notch, peak and allpass from one core; stable while cutoff and damping
  move at any rate, as long as damping stays above zero [7].
- **24 dB/oct resonant lowpass that can self-oscillate:** the TPT ladder. Linear for clean tone; with tanh and a solved
  loop for drive; that version needs oversampling (oversampling.md) and its loop must run at the high rate.
- **Fixed or slow EQ, crossovers, DC blockers:** a cookbook biquad is fine [8], with smoothed parameters
  (smoothing-latency.md). Static, it is the same transfer function as the TPT version [1]. If the user can sweep it
  fast, build the bell and shelves from the SVF outputs instead [6].
- **Never:** a unit delay inserted into a delay-free loop to make it computable [2][10].

## Approach

Every integrator becomes a trapezoidal one, prewarped so the cutoff lands where asked [1][9]. Each part of a loop
then answers in the form y = G x + S, where G depends only on cutoff and S only on stored state, so the loop is one
equation in one unknown, solved before any state is touched [1].

```text
Prewarped gain (fs is the rate the filter runs at, times L when oversampled):
  g = tan(pi * fc / fs)                         fc clamped to kMaxCutoffRatio * fs
One-pole lowpass, state s:          v = (x - s) * g / (1 + g);  y = v + s;  s = y + v
SVF, damping R = 1 / (2Q) (Simper writes k = 2R = 1/Q), states s1, s2 [1][6]:
  hp = (x - (2R + g) * s1 - s2) / (1 + 2R*g + g*g)
  v1 = g * hp;  bp = v1 + s1;  s1 = bp + v1
  v2 = g * bp;  lp = v2 + s2;  s2 = lp + v2
  notch = x - 2R*bp;  peak = lp - hp;  allpass = x - 4R*bp
Ladder, four one-poles, feedback k from 0 to 4 [1]:
  each stage: y_n = G1 * in_n + S_n,  G1 = g / (1 + g),  S_n = s_n / (1 + g)
  G = G1^4;  S = G1^3*S1 + G1^2*S2 + G1*S3 + S4
  u = (x - k*S) / (1 + k*G);  run u through the four stages, updating s1..s4;  y = stage 4 out
Nonlinear ladder, tanh at the loop input [1]:
  solve f(u) = u + k*(G*tanh(u) + S) - x = 0     one root when k >= 0
  Newton: u -= f(u) / (1 + k*G*(1 - tanh(u)^2)), starting from last sample's u
  the root lies within kG of (x - k*S): bisect there if Newton hasn't met kNewtonTol in kMaxNewtonIters
```

- **Per-stage tanh models** (one per ladder stage, as the transistor pairs do) are closer to the circuit [3].
  Huovilainen's uses Euler stages, a unit delay plus a half-sample average in the feedback, and 2x oversampling [3].
  D'Angelo and Välimäki's bilinear-transform model matches SPICE harmonics and holds self-oscillation, for 12 more
  basic operations per sample and the same number of nonlinear functions [4].
- **Coefficient updates:** when cutoff is modulated, compute g every sample, or every `kCoeffBlock` samples with the
  cutoff smoothed in log frequency (pitch), not in Hz. The SVF and ladder take a new g at any sample; a direct form
  does not [1][7]. The cost is the tan, not the filter: the SVF itself is 4 multiplies and 6 adds a sample [1].
- **Bass loss:** the ladder's DC gain falls to 1 / (1 + k), 14 dB down at k = 4 [2]. Scaling the input by (1 + k), or
  shaping the feedback, restores it [1]; decide up front and say so in the tuning file.

## Values

| Name | Value | Unit | Source | How sure |
|---|---|---|---|---|
| Prewarped integrator gain | tan(pi fc / fs) | - | [1][9] | stated |
| SVF cost per sample | 4 mul, 6 add | ops | [1] | stated |
| SVF stable while modulated | g > 0 and R > 0 | - | [7] | stated (a proof) |
| Unprewarped detune at 16 kHz, fs 44.1 kHz | about 1 | octave | [1] | stated (read from a plot) |
| Ladder stage phase at cutoff | -45 | degrees | [2][5] | stated |
| Four-stage gain at cutoff | 1/4 (-12) | ratio (dB) | [1][2] | stated |
| Ladder feedback for self-oscillation | 4 | - | [1][2] | stated |
| Ladder DC gain with feedback k | 1 / (1 + k) | ratio | [2] | stated |
| Huovilainen tuning error, 2x and half-sample fix, below fs/4 | under 10 | % | [3] | stated |
| Linear TPT ladder pitch at k = 4 | fc | Hz | [1] | derived: poles land on the unit circle at fc |

The block's own targets (`kMaxCutoffRatio`, `kCoeffBlock`, `kNewtonTol`, `kMaxNewtonIters`, `kResponseTolDb`,
`kSweepOvershootDb`, `kDcStepTol`, `kSelfOscCents`, `kSelfOscDriftDb`) are choices: they go in the tuning file as
`by ear` until a listen or an A/B settles them.

## How to prove it

- **Cutoff is exact:** impulse into the SVF lowpass at Q 0.707 and 5, fc 1, 5, 10 and 15 kHz, at 44.1, 48 and
  96 kHz. FFT the kept output. Pass: gain at fc equals the analog prototype's (-3.01 dB at Q 0.707, 20 log10 Q at
  Q 5) within `kResponseTolDb` (start at 0.05 dB), and every bin equals the prototype's H(j tan(pi f / fs) /
  tan(pi fc / fs)) within the same tolerance. Turn prewarping off once to see the test fail.
- **Sweep survives:** cutoff swept 20 Hz to 20 kHz and back, exponentially, in 10 ms, at the highest resonance the
  UI allows, with white noise and a full-scale saw, at block sizes 1, 64 and 512 and a `blockPattern`. Pass: `finite`
  stays true and `peak` is no more than `kSweepOvershootDb` (start at 6 dB) above the largest static peak.
- **DC step, no thump [7]:** feed 1.0 until settled, then jump the cutoff between 100 Hz and 10 kHz every 64 samples
  at Q 0.707. Pass: the lowpass output stays within `kDcStepTol` of 1.0 (start at 0.0001 %). A direct-form biquad
  fails this with a large transient and ripple [7]; keep it as a contrast case.
- **Block size doesn't matter:** cutoff automation as rig events at fixed frames, per-sample coefficients. Pass:
  `outputHash()` is identical at block sizes 1, 32, 64 and 512.
- **Self-oscillation pitch:** linear ladder at k = 4, one-sample kick, no input, fc 220, 440, 1000 and 4000 Hz,
  2x oversampled at 48 kHz. Measure pitch from zero crossings over 1 s after 0.5 s. Pass: within 1 cent of fc
  (linear), within `kSelfOscCents` for the nonlinear ladder at max feedback (start at 10 cents); run that one 10 s:
  its level at 10 s within `kSelfOscDriftDb` of its level at 1 s (start at 0.5 dB).
- **Solver converges:** full-scale saw at max drive and feedback, cutoff swept. Pass: the residual is below
  `kNewtonTol` (start at 1e-9) within `kMaxNewtonIters` (start at 8) on at least 99.9 % of samples; the rest end in
  bisection; no sample is NaN.
- **Above Nyquist:** set the cutoff to 30 kHz at 44.1 kHz. Pass: output finite and equal, sample for sample, to the
  output at `kMaxCutoffRatio` times fs. Plus the rig's own allocation and finite checks at every block size.

## Gotchas

- **A unit delay in the loop is the old fix, and it breaks the controls.** Cutoff and resonance become coupled, the
  resonance drifts from the cutoff and needs tuning tables that depend on both [2][3]. Solve the loop instead [1].
- **Every set of biquad coefficients can be stable while the moving filter is not.** Direct form II, lattice and
  normalized ladder structures are not guaranteed stable when coefficients change [7]; the direct form's output gain
  also jumps with the cutoff [1]. Under fast modulation use the SVF; interpolating biquad coefficients gives odd
  in-between shapes too [7].
- **tan(pi fc / fs) runs to infinity at Nyquist.** Clamp the cutoff before the tan, and compute it at fs times L
  inside an oversampled section, or every cutoff sits L times too low (oversampling.md).
- **Self-oscillation sits outside the stability proof.** The proof needs R > 0 [7]; a linear SVF at R below 0 or a
  linear ladder above k = 4 grows without bound. Clamp damping to a small positive floor; let k pass 4 only when a
  saturating nonlinearity is in the loop.
- **Newton from last sample's value can wander.** At high cutoff, feedback and input frequency the guess is far off
  and the solve crosses both knees of tanh; a single step from there can do worse than linearizing at zero [1]. Cap
  the iterations, fall back to bisection inside the bracket, and test the cheap one-step solve at these extremes.
- **States decay into denormals after the sound stops.** A long tail with high resonance can slow the CPU sharply.
  Set flush-to-zero for the audio thread, or clear tiny states.

## Sources

- [1] V. Zavalishin, "The Art of VA Filter Design", rev. 2.1.2, Native Instruments, 2020. Tier 2. Archived copy.
  https://web.archive.org/web/20260201221722/https://www.native-instruments.com/fileadmin/ni_media/downloads/pdf/VAFilterDesign_2.1.2.pdf
- [2] T. Stilson, J. O. Smith, "Analyzing the Moog VCF with Considerations for Digital Implementation", Proc.
  International Computer Music Conference (ICMC), Hong Kong, 1996. Tier 2.
  https://ccrma.stanford.edu/~stilti/papers/moogvcf.pdf
- [3] A. Huovilainen, "Non-Linear Digital Implementation of the Moog Ladder Filter", Proc. 7th Int. Conf. on Digital
  Audio Effects (DAFx-04), Naples, pp. 61-64, 2004. Tier 2.
  https://dafx.de/paper-archive/2004/P_061.PDF
- [4] S. D'Angelo, V. Välimäki, "An Improved Virtual Analog Model of the Moog Ladder Filter", Proc. IEEE ICASSP 2013,
  Vancouver, pp. 729-733, 2013, DOI 10.1109/ICASSP.2013.6637744. Tier 2.
  https://doi.org/10.1109/ICASSP.2013.6637744
- [5] R. A. Moog, "Electronic High-Pass and Low-Pass Filters Employing the Base to Emitter Diode Resistance of
  Bipolar Transistors", US Patent 3,475,623, filed 1966, granted 1969. Tier 1.
  https://patents.google.com/patent/US3475623A/en
- [6] A. Simper, "State Variable Filter" (SvfLinearTrapOptimised2), Cytomic technical paper, 2013, rev. 2016. Tier 3.
  https://cytomic.com/files/dsp/SvfLinearTrapOptimised2.pdf
- [7] A. Wishnick, "Time-Varying Filters for Musical Applications", Proc. 17th Int. Conf. on Digital Audio Effects
  (DAFx-14), Erlangen, 2014. Tier 2.
  https://dafx.de/paper-archive/2014/dafx14_aaron_wishnick_time_varying_filters_for_.pdf
- [8] R. Bristow-Johnson, "Audio EQ Cookbook", W3C Working Group Note, ed. R. Toy, 8 June 2021. Tier 3.
  https://www.w3.org/TR/audio-eq-cookbook/
- [9] J. O. Smith III, "Introduction to Digital Filters with Audio Applications", CCRMA, Stanford University, 2007,
  section "Frequency Warping". Tier 2.
  https://ccrma.stanford.edu/~jos/fp/Frequency_Warping.html
- [10] J. O. Smith III, "Physical Modeling Synthesis Update", Computer Music Journal 20(2), pp. 44-56, 1996, section
  "Time Varying Filters". Tier 2.
  https://ccrma.stanford.edu/~jos/pmupd/Time_Varying_Filters.html
