# Band-limited oscillators: PolyBLEP, minBLEP and mip-mapped wavetables

A saw, square or pulse computed straight from a phase counter jumps between two samples. That jump holds harmonics
far above half the sample rate, and they fold back as aliasing: tones that don't belong to the note, which slide the
wrong way when the pitch bends and sound like a whistle or a ring under high notes. A band-limited oscillator rounds
the jumps (and the corners) off just enough that almost nothing folds.

Sources checked 2026-12-05: full texts of [1], [2], [4], [5], [6], [7]; for [3] only its bibliographic record and
keywords (its role is stated in [4]). Test start values come from a 44.1 kHz simulation run for this page (derived).

## When it's needed

- **Needed:** any oscillator with a jump in its value (saw, square, pulse, a hard-synced anything) or in its slope
  (triangle, a synced triangle), at audio rate. A saw's harmonics fall only 6 dB per octave [1][4], so plain
  oversampling needs very high factors to help [4]; see oversampling.md for when that route is still right.
- **Not needed:** a sine; LFOs far below the audio band; a table holding only harmonics that stay under fs / 2.
- **How much, and which:**
  - **PolyBLEP:** the cheap default for classic shapes, PWM and sync: two samples of correction per jump. It
    leaves some aliasing near the top of the band, where the ear masks it [4].
  - **minBLEP:** a stored minimum-phase step, as long as the budget allows (16 zero crossings in [2]); no
    lookahead, about one table read per residual sample at every jump [2]. Suits hard sync and fast resets.
  - **Mip-mapped wavetables:** any shape, drawn or morphed; one band-limited table per pitch range [7], read with
    interpolation [6]. The table itself never aliases; a phase reset (sync) on a table still needs a BLEP.

## Approach

```text
phase      p[n+1] = frac(p[n] + dt)          dt = f0 / fs, in double
naive      saw = 2p - 1            square/pulse = +1 while p < P, else -1     (P = width, 0.5 = square)
edge time  d = how far past the jump sample n lies, 0 <= d < 1 samples; for a wrap d = p[n] / dt   [4]
PolyBLEP   two-point (integrated linear interpolation [3][4]); for a jump of height h:
           y[n-1] += h * d^2 / 2
           y[n]   -= h * (1 - d)^2 / 2
           saw: h = -2 at each wrap.  pulse: h = +2 at p = 0, h = -2 at p = P, with d = (p - P) / dt
           pulse mean = 2P - 1: subtract it if PWM must not move DC
triangle   (a) naive triangle + polyBLAMP at both corners, scaled by the slope change [5] (8 dt for +-1)
           (b) leaky integral of the band-limited square [1][2]: t[n] = c t[n-1] + 4 dt sq[n]
hard sync  master wraps at d: slave restarts at phase d * dt_slave; the step h = (slave value after) - (before)
           gets the same BLEP; a slave's own wraps keep theirs. Triangle slaves also need a BLAMP [2][5].
minBLEP    windowed sinc (Nz zero crossings, oversampled W, Blackman) -> minimum phase (cepstrum) -> running sum,
           ending at 1 [2]; at each jump add h * (minBLEP - step), read at offset d, into a short ring buffer
mip-map    level i = clamp(floor(log2(f0 / fBase)), 0, last); table i holds harmonics k <= fs / (2 fBase 2^(i+1))
           y = (1 - w) T_i(p) + w T_(i+1)(p),  w = log2(f0 / fBase) - i     (both alias-free at f0)
           each T read with linear or cubic interpolation at index p * L
```

- **Latency:** two-point PolyBLEP touches the sample before the jump. Either delay the output one sample, or predict
  the jump from the phase (`p > 1 - dt`), which only works while the frequency holds still for a sample. minBLEP
  needs no lookahead [2]; a linear-phase windowed sinc needs half its length [2].
- **Higher orders:** wider polynomial corrections push the alias-free range up [4], but dull the top octave, which
  [4] fixes with a short equalizing FIR. Four-point polyBLAMP is the recommended corner fix [5].
- **Integrated square for the triangle:** a pure integrator drifts on rounding error, so it must leak. First order
  tuned to lose 0.5 dB at 20 Hz has about 60 dB of DC gain, which makes a 1e-6 offset a -60 dB one; Brandt's fix
  is a second-order leaky integrator with zero DC gain [2]. Path (a) has no state to drift and is the default here.
- **Wavetables:** one table per octave, the next with half the harmonics, a sine at the top [7]. Interpolating
  between samples beats truncating by a wide margin [6]; for resampling, odd-order Lagrange (linear, cubic) is the
  useful family [6]. Build every table in prepare(), all with the same phase, so switching levels makes no click.
- **Cost:** PolyBLEP, a few multiplies per jump; minBLEP, about Nz reads per jump, so sync cost grows with the
  slave pitch [2]; a wavetable, two reads and a blend per level, twice while crossfading.

## Values

| Name | Value | Unit | Source | How sure |
|---|---|---|---|---|
| Saw / pulse harmonic slope | -6 | dB per octave | [1][4] | stated |
| Naive saw at 4186 Hz, fs 44.1 kHz: harmonic 11 folds to 1946 Hz, below the note | -20.8 | dB re fundamental | 20 log10(1/11) | derived |
| PolyBLEP span per jump (two-point) | 2 | samples | [4] | stated |
| Two-point PolyBLEP saw perceptually alias-free (noise-to-mask under 10 dB) up to | 2.1 | kHz f0, fs 44.1 kHz | [4] | stated |
| Fourth-order Lagrange PolyBLEP alias-free up to | 4.2 | kHz f0, fs 44.1 kHz | [4] | stated |
| Integrated third-order B-spline PolyBLEP alias-free up to | 7.8 | kHz f0, fs 44.1 kHz | [4] | stated |
| minBLEP table example: oversampling, zero crossings, window | 64, 16, Blackman | x, count, - | [2] | stated |
| minBLEP lookahead | 0 | samples | [2] | stated |
| First-order leaky integrator, -0.5 dB at 20 Hz: DC gain | 60 | dB | [2] | stated |
| Second-order leaky integrator pole c, -0.5 dB at 20 Hz | 0.9992 | at fs 44.1 kHz | [2] | stated |
| Four-point polyBLAMP alias reduction | up to 50 | dB | [5] | stated |
| Triangle from integrated +-1 square: gain for +-1 out | 4 f0 / fs | per sample | integral of the square | derived |
| Pulse mean, bipolar, width P | 2P - 1 | full scale | the pulse's area | derived |
| Lowest table, fBase 20 Hz at fs 48 kHz: harmonics / length | 600 / 2048 | count / samples | k <= fs / (2 x 40 Hz), L > 2k | derived |
| Phase rounding in float32 at fs 48 kHz: 20 Hz / 0.1 Hz | 0.1 / 25 | cents | half an ulp near 1.0 over dt | estimated |
| Two-point PolyBLEP saw, worst alias below 5 kHz, f0 262 Hz to 8.4 kHz, fs 44.1 kHz | -64 to -80 | dB re fundamental | simulation | derived |
| Same, naive saw | -14 to -44 | dB re fundamental | simulation | derived |
| Octave tables, L 4096, linear interpolation, worst alias anywhere | below -105 | dB re fundamental | simulation | derived |

The block's targets (`kAliasFloorDb`, `kAliasBandHz`, `kAliasGainDb`, `kTableAliasDb`, `kSyncAliasFloorDb`,
`kDcFloorDb`, `kPitchCents`, `kMinPulseSamples`, `kDcBlockHz`) are choices: `by ear` in the tuning file.

## How to prove it

Run the rig at 44.1 kHz, hold MIDI notes 60, 84, 96, 108 and 120 (262 Hz to 8.4 kHz) for 2 s each, and take a
65536-point FFT of the kept output with a window whose sidelobes sit below -150 dB (Chebyshev, as in [6]). Every
bin more than a few bins away from a harmonic of the note is alias.

- **Alias floor (PolyBLEP, minBLEP):** saw and square. Pass: the loudest alias below `kAliasBandHz` (start at
  5 kHz) at least `kAliasFloorDb` under the fundamental (start at 60 dB) at every note.
- **Gain over naive:** the same notes with the correction off. Pass: the alias floor below 5 kHz improves by at
  least `kAliasGainDb` (start at 30 dB) at note 96.
- **Wavetable floor and switching:** a saw table at the same notes. Pass: the loudest alias anywhere in the band
  `kTableAliasDb` under the fundamental (start at 90 dB). Neighboring levels read at the same phase differ only in
  the harmonics the upper one drops: in their difference, harmonics 1 to K of the upper level sit under -120 dB.
- **Hard sync:** master at note 60, slave at 3.73 and 11.5 times the master. Pass: aliases below 5 kHz at least
  `kSyncAliasFloorDb` (start at 55 dB) under the strongest harmonic; the simulation reached 68 dB.
- **PWM and DC:** pulse with width swept 0.1 to 0.9 by a control, then held; triangle from note 24 to 108. Pass:
  the mean of the last second under `kDcFloorDb` (start at -60 dBFS); width at its limits keeps both edges at
  least `kMinPulseSamples` apart (start at 2 samples); output finite, peak under 1.1 full scale.
- **Pitch:** a note held 10 s at 48 kHz, frequency measured from the phase of the fundamental's FFT bin at the
  start and end. Pass: within `kPitchCents` (start at 0.1 cents) at note 24 and note 108.
- **Block size and allocation:** the same 4 s of notes, sync and PWM with block 64 and with the rig's
  `blockPattern` of 1, 7, 64, 33. Pass: identical `outputHash()`, 0 samples different; no allocation at any size.

## Gotchas

- **Predicting the jump from the phase breaks hard sync and fast modulation.** The "sample before" correction
  assumes the next wrap is where the current increment says. A sync reset or a big FM step arrives unannounced;
  apply corrections to a one-sample-delayed output so both samples can be touched after the event is known.
- **Two jumps inside one sample interval.** A pulse width near 0 or 1, or a sync reset right next to the slave's
  own wrap, puts two edges within two samples. Each needs its own correction, summed; clamp the width so the edges
  stay `kMinPulseSamples` apart, or the pulse collapses into a ragged spike.
- **PWM moves DC.** The pulse's mean is 2P - 1, so sweeping the width pumps the next filter and any saturation.
  Subtract the mean, or put a gentle DC blocker (`kDcBlockHz`) after a synced or pulse oscillator.
- **The integrated-square triangle drifts and droops.** Its level scales with 1/f0, every width or pitch change
  leaves a DC step that decays at the leak rate [1], and the leak bends the slopes at low notes. Use the BLAMP path,
  or rescale by 4 dt and test the lowest note.
- **A float phase accumulator detunes slow oscillators.** Near 1.0 a float32 step rounds by up to half an ulp, a
  growing share of a small increment: about 0.1 cent at 20 Hz, tens of cents at LFO rates. Keep the phase in double.
- **Switching mip-map levels clicks or thins the tone.** Dropping half the harmonics at an octave line
  is audible on low tables [7]; tables built with different phases or normalization jump the waveform. Crossfade by
  fractional octave and build all levels from one phase reference.
- **B-spline and higher-order corrections dull the top.** They trade alias for treble loss [4]; add the equalizer
  from [4] or accept it, and let a listen decide.

## Sources

- [1] T. Stilson, J. O. Smith, "Alias-Free Digital Synthesis of Classic Analog Waveforms", Proc. International
  Computer Music Conference (ICMC), 1996. Tier 2.
  https://ccrma.stanford.edu/~stilti/papers/blit.pdf
- [2] E. Brandt, "Hard Sync Without Aliasing", Proc. International Computer Music Conference (ICMC), 2001. Tier 2.
  https://www.cs.cmu.edu/~eli/papers/icmc01-hardsync.pdf
- [3] V. Välimäki, A. Huovilainen, "Antialiasing Oscillators in Subtractive Synthesis", IEEE Signal Processing
  Magazine 24(2), pp. 116-125, 2007, DOI 10.1109/MSP.2007.323276. Tier 2. (First proposed the PolyBLEP, per [4].)
  https://doi.org/10.1109/MSP.2007.323276
- [4] V. Välimäki, J. Pekonen, J. Nam, "Perceptually informed synthesis of bandlimited classical waveforms using
  integrated polynomial interpolation", Journal of the Acoustical Society of America 131(1), pp. 974-986, 2012,
  DOI 10.1121/1.3651227. Tier 2.
  https://mac.kaist.ac.kr/pubs/ValimakiPeknenNam-jasa2012.pdf
- [5] F. Esqueda, V. Välimäki, S. Bilbao, "Rounding Corners with BLAMP", DAFx-16, Brno, 2016. Tier 2.
  https://dafx.de/paper-archive/details/xRM0GiuF-JmeN0_aaP9VNg
- [6] A. Franck, V. Välimäki, "Higher-Order Integrated Wavetable Synthesis", DAFx-12, York, 2012. Tier 2.
  https://www.dafx.de/paper-archive/2012/papers/dafx12_submission_69.pdf
- [7] N. Redmon, "A wavetable oscillator, Parts 1 and 2", EarLevel Engineering, 2012. Tier 3.
  https://www.earlevel.com/main/2012/05/08/a-wavetable-oscillator%E2%80%94part-2/
