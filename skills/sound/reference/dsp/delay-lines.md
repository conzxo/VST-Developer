# Delay lines: fractional delay, interpolation and modulation

A delay line keeps the last few seconds of audio in a ring and reads it back later: echo, chorus, flanger, combs and
reverb all start here. The hard parts are reading between two samples (a fractional delay), moving the read point
without clicks or dull highs, and keeping a feedback loop with a filter and a saturator in it safe.

Sources checked 2026-12-05: read in full the cited pages of [2] and [5], sections 4 and 5 (pp. 764-773) of [3], the
comparison and Hermite sections of [4], and the reference page [6]. [1] only as its abstract.

## When it's needed

- **Integer delay only:** a fixed echo whose time is a whole number of samples and never moves. No interpolation.
- **Fractional delay:** any time set in ms or from tempo (it rarely lands on a whole sample), any delay that moves
  (a knob, an LFO, a tempo change), and tuned feedback loops (comb filters, string models) where a half-sample error is
  a pitch error.
- **Modulated delay:** chorus, flanger, vibrato, doppler, tape wow (chorus-bbd.md). The read point moves every
  sample, so the interpolator's noise and high-frequency loss become audible.

## Approach

**Buffer.** One ring per channel, allocated in prepare() and never resized. Size it for the longest delay at the
highest sample rate plus the interpolator's extra taps, rounded up to a power of two, so the wrap is a bit mask.
Write the input first, then read; delay 0 is the sample just written.

```text
size  = next power of two >= maxDelaySeconds * maxRate + taps + 1      mask = size - 1
write: buf[w & mask] = x[n]; w = w + 1         sample k back: s(k) = buf[(w - 1 - k) & mask]
delay D = i + f, i an integer, 0 <= f < 1 (keep w and k as unsigned or 64-bit so the mask wraps cleanly)

linear (2 taps):       y = (1 - f) s(i) + f s(i+1)
allpass (1st order):   y[n] = eta (s(i) - y[n-1]) + s(i+1),   eta = (1 - f) / (1 + f)          [2][3]
                       keep f in [0.1, 1.1) by borrowing one sample: eta then stays in [-0.05, 0.82]   [2]
Hermite (4 taps):      a = s(i-1), b = s(i), c = s(i+1), d = s(i+2)       (needs i >= 1)       [4]
                       c1 = (c - a)/2   c2 = a - 2.5 b + 2 c - 0.5 d   c3 = (d - a)/2 + 1.5 (b - c)
                       y = ((c3 f + c2) f + c1) f + b
Lagrange order N:      y = sum_k h(k) s(i0 + k), h(k) = prod over m != k of (d - m)/(k - m), d = D - i0 near N/2 [2]
windowed sinc:         y = sum over k = -K+1..K of s(i + k) h(k - f), h = sinc times a Kaiser window,
                       read from a table of L entries per zero crossing, linear between entries      [5]

moving read point:     pitch ratio = 1 - dD/dn  (D in samples, n the sample index)                  [3]
feedback:              v[n] = x[n] + g * Sat(Filter(y[n])),  y = v delayed by D
tempo sync:            D = (60 / BPM) * q * fs,  q in quarter notes (1/4 = 1, dotted 1/8 = 0.75, 1/8 T = 1/3) [6]
```

**Which interpolator.** Linear is a one-zero lowpass; at f = 0.5 its gain is cos(pi f_sig / fs), zero at Nyquist
[2][3]. When f moves, that loss moves with it and the highs flutter [3]. Allpass has flat gain, costs the same, and
suits slow, small moves inside a nearly lossless loop [2]; it is recursive, so a jump in f rings, and it is not for
random access [2][3]. Four-point Hermite or Lagrange keeps far more of the top end for about 9 multiplies [4].
Windowed sinc is the reference for quality and costs 2K multiplies per sample [5]. Oversampled audio needs less:
linear gets much better at 4x (see oversampling.md) [4].

**Changing the delay time.** Two honest choices. Glide: smooth D per sample, and the pitch bends by 1 - dD/dn,
the tape sound [3]. Crossfade: start a second read point at the new time and fade between the two; no pitch bend,
twice the reads during the fade [2]. Never step D at a block edge; smooth it per sample (smoothing-latency.md).

**Feedback.** Without a saturator the loop gain must stay below 1 [2], at every frequency once a filter is in the
loop. A lowpass or highpass there darkens or thins each repeat. A saturator in the loop bounds it, so feedback can
go to 1 or past it for self-oscillation. Its harmonics inside a loop want oversampling (oversampling.md), and an
asymmetric curve makes DC that builds up, so add a DC blocker in the loop. Stereo: one ring per channel;
ping-pong feeds each line's output into the other line's feedback, with the input on one side or summed to mono.

**Cost per read.** Linear 2 reads, 1 multiply; allpass the same plus 1 state; Hermite 4 reads, about 9 multiplies [4];
sinc 2K reads and multiplies plus table lookups.

## Values

| Name | Value | Unit | Source | How sure |
|---|---|---|---|---|
| Linear interpolation gain at f = 0.5, 10 kHz, fs 48 kHz | -2.0 | dB | [2][3] | derived: cos(pi f_sig / fs) |
| Linear interpolation gain at f = 0.5, 16 kHz, fs 48 kHz | -6.0 | dB | [2][3] | derived |
| 4-point Hermite gain at f = 0.5, 10 kHz / 16 kHz, fs 48 kHz | -0.53 / -3.25 | dB | [4] | derived from its coefficients |
| Linear interpolation image rejection when upsampling (first sidelobe) | 26 | dB | [2] | stated |
| Allpass interpolation delay range advised | 0.1 to 1.1 | samples | [2] | stated |
| Allpass useful for pitch moves within | +/- 1 | semitone | [3] | stated |
| THD+N, 401 Hz sine at 44.1 kHz, pitch ratio 0.94 to 1.06, linear | about -70 | dB | [3] | estimated from Fig. 35 |
| Same, allpass without coefficient warping | about -44 | dB | [3] | stated |
| Modified SNR at 4x oversampled input: linear / 4-point Hermite / 4-point Lagrange | 33.8 / 44.2 / 52.8 | dB | [4] | stated (author's own measure) |
| Sinc table entries per zero crossing for nc-bit coefficients | 2^(nc/2) | entries | [5] | stated |
| Quarter note at 120 BPM, 48 kHz | 24000 | samples | [6] | derived |
| Pitch shift while the delay grows 0.1 s per second | -182.4 | cents | [3] | derived: 1200 log2(0.9) |
| Ring size for 2 s at 192 kHz | 524288 (2^19) | samples | the size rule above | derived |
| Feedback gain bound without a saturator | below 1 | ratio | [2] | stated |

The block's own choices (`kMaxDelaySeconds`, `kMaxFeedback`, `kXfadeMs`, `kGlideMs`, `kInterpLossDb`,
`kModNoiseDb`, `kTailSeconds`) go in the tuning file as `by ear` until a listen or an A/B settles them.

## How to prove it

- **Fractional delay is exact at low frequencies:** delays of 10.5 and 10.25 samples, an impulse in. Pass: the phase
  delay at 1 kHz (fs 48 kHz) is within 0.005 samples of the setting, for every interpolator.
- **High-frequency loss matches the math:** a 16 kHz sine at 48 kHz through a fixed 10.5-sample delay. Pass: linear
  reads -6.0 dB and Hermite -3.25 dB, each within 0.1 dB; allpass reads 0.0 dB within 0.1 dB. The chosen
  interpolator also loses less than `kInterpLossDb` at 10 kHz at the lowest supported rate (start at 1 dB).
- **Modulation noise:** a full-scale 1 kHz sine, delay swept by a 0.5 Hz sine LFO between 5 and 9 ms. The ideal
  output is known exactly (the input sine at t - D(t)). Pass: the residual is below `kModNoiseDb` relative to the
  signal (start at -60 dB).
- **Glide bends pitch by the right amount:** glide mode, delay ramped 100 ms to 200 ms over 1 s with a 1 kHz sine in.
  Pass: across the middle 0.5 s of the ramp the measured pitch is -182.4 cents within 2 cents (900 Hz).
- **Crossfade mode does not bend pitch or click:** the same change in crossfade mode. Pass: the pitch outside the
  fade stays 1 kHz within 1 cent, the fade lasts `kXfadeMs` (start at 50 ms) within 1 sample, and no sample-to-sample
  step exceeds 0.14 (a full-scale 1 kHz sine's own largest step is 0.131).
- **Tempo sync lands on the beat:** host at 120 BPM, 48 kHz, playing; an impulse at frame 0. Pass: a quarter echo
  peaks at 24000, a dotted eighth at 18000 and an eighth triplet at 8000 samples, each within 1 sample; at 44.1 kHz
  and 133 BPM a quarter lands within 1 sample of 19894.7. Tempo changed to 90 BPM on an exact frame: after the glide
  or fade the echo spacing is 32000 samples within 1 sample.
- **Ping-pong alternates exactly:** impulse on the left only, feedback 0.5, filters and saturation off. Pass: echoes
  on the right at D, left at 2D, right at 3D, exact to the sample, each 6.02 dB below the last within 0.05 dB.
- **Feedback at its maximum stays bounded:** feedback at `kMaxFeedback`, drive at maximum, 10 s of full-scale noise
  then silence, 10 minutes in all with `keep = false`. Pass: output finite throughout and `peak` below +24 dBFS.
- **The tail dies:** feedback just under 1, saturator off, input stopped. Pass: down 60 dB within `kTailSeconds`.
- **The ring is big enough and never grows:** delay set to the maximum at 192 kHz, then swept min to max every block
  with `blockPattern` mixing 1, 7, 64 and the largest block. Pass: an impulse returns at the maximum delay within
  1 sample, and the rig sees no allocation.

## Gotchas

- **Allpass interpolation rings when the delay jumps.** Its state was built for the old coefficient, so a sudden
  change in f excites its own response; under modulation that transient is its main distortion [3]. Use it for slow,
  small moves in tuned loops; use Hermite or sinc for chorus and for crossfaded read points.
- **Linear interpolation dulls and flutters, and a feedback loop multiplies it.** At f = 0.5 the top octave is
  lowpassed, and each repeat goes through it again: ten repeats lose about 20 dB at 10 kHz (fs 48 kHz). Round a
  static delay in a feedback loop to a whole sample, or use a better interpolator.
- **Smoothing the delay time per block makes a click per block.** Ramp D every sample; an LFO also runs per sample.
- **A missing or changing host tempo.** The host may not send tempo, or may change it mid-block; keep the last good
  value, start at 120 BPM, and treat a tempo change like a delay-time change (glide or crossfade).
- **Subnormal numbers in a decaying tail.** A feedback tail fades into tiny numbers that can slow some CPUs badly;
  set flush-to-zero for the audio thread or add a tiny offset in the loop.
- **Reading past the newest sample.** Hermite and sinc need taps on both sides of the read point; clamp the minimum
  delay so the newest tap is never in the future, and the maximum so the oldest tap is still in the ring.

## Sources

- [1] T. I. Laakso, V. Välimäki, M. Karjalainen, U. K. Laine, "Splitting the Unit Delay [FIR/All Pass Filters
  Design]", IEEE Signal Processing Magazine 13(1), pp. 30-60, 1996, DOI 10.1109/79.482137. Tier 2.
  https://doi.org/10.1109/79.482137
- [2] J. O. Smith III, "Physical Audio Signal Processing", W3K Publishing, 2010, ISBN 978-0-9745607-2-4, online ed.,
  sections Delay-Line Interpolation, First-Order Allpass Interpolation, Large Delay Changes, Feedback Comb Filters.
  Tier 2.
  https://ccrma.stanford.edu/~jos/pasp/Delay_Line_Interpolation.html
- [3] J. Dattorro, "Effect Design, Part 2: Delay-Line Modulation and Chorus", Journal of the Audio Engineering
  Society 45(10), pp. 764-788, 1997, no DOI. Tier 2.
  https://ccrma.stanford.edu/~dattorro/EffectDesignPart2.pdf
- [4] O. Niemitalo, "Polynomial Interpolators for High-Quality Resampling of Oversampled Audio", revised technical
  note, 2001. Tier 3.
  http://yehar.com/blog/wp-content/uploads/2009/08/deip.pdf
- [5] J. O. Smith III, "Digital Audio Resampling Home Page", CCRMA, Stanford University, 2020. Tier 2.
  https://ccrma.stanford.edu/~jos/resample/
- [6] Steinberg Media Technologies, "VST 3 Interfaces: ProcessContext Struct Reference" (tempo, projectTimeMusic),
  VST 3.8 SDK documentation. Tier 1.
  https://steinbergmedia.github.io/vst3_doc/vstinterfaces/structSteinberg_1_1Vst_1_1ProcessContext.html
