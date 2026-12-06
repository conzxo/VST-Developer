# Algorithmic reverb: feedback delay networks, diffusion, early reflections

An algorithmic reverb turns one click into thousands of echoes from delay lines fed back into each other: a pre-delay,
sparse early reflections, then a dense tail whose decay can differ in lows and highs. The hard parts are density (no
flutter), color (no metallic ringing) and a decay that matches the setting at every sample rate.

Sources checked 2026-12-05: full text of [1], [2] and [5], and the reverb and FDN pages of [3]; only the abstract of
[4]. Jot and Chaigne's 1991 AES paper could not be opened (the library blocked the request), so Jot's methods are
taken here as [3] presents them.

## When it's needed

- **Needed:** any room, hall or plate sound; ambience behind a dry synth; a freeze or infinite pad.
- **Not this page:** single echoes (delay-lines.md); convolution with a measured room, another reverb family [4].
- **Which structure:** Schroeder (parallel combs, series allpasses) is cheap but colors unless tuned with care [1][3];
  a feedback delay network (FDN) is the usual quality choice [3]; a figure-eight plate tank is a third [2].

## Approach

Signal path: input lowpass, pre-delay, input diffusion (4 short allpasses in series), early reflections (a tapped
delay line), late tank, output taps per channel, wet and dry mix [2][3].

**Schroeder parts and their limits.** An allpass section passes every frequency at equal gain, so a series of them
raises echo density without coloring steady tones; g near 0.7 is typical [1][3]. Each section multiplies density by
about 3; five in series reach about 810 echoes per second against the 1,000 needed for no flutter [1]. Long allpasses
still sound like combs: only impulse responses under about 10 ms sound colorless [3]. A comb's loop gain above about
0.85 colors the sound [1]. Freeverb's "allpass" is not a true allpass unless g = 0.618 (it ships with 0.5) [3].

**FDN.** N delay lines; their outputs mix through an N by N lossless (unitary) matrix A and feed back in [3]:

```text
x_i[n]       = line i's output; s_i = sum_j A[i][j] * H_i(x_j) + b_i * in[n] is written to line i
out_L[n]     = sum_i cL_i * x_i[n]     out_R[n] = sum_i cR_i * x_i[n]   (different signs or orders per channel)
gain per line for decay time T60 (s) at rate fs, line length M_i samples:
               g_i = 10^(-3 * M_i / (T60 * fs))
first-order absorption H_i(z) = g_i / (1 - p_i z^-1), with R0 = 10^(-3 M_i / (T60_dc fs)),
               Rpi = 10^(-3 M_i / (T60_nyquist fs)): p_i = (R0 - Rpi) / (R0 + Rpi), g_i = 2 R0 Rpi / (R0 + Rpi)
Householder:   A = I - (2/N) * u * u^T, u = [1 ... 1];  y = x - (2/N) * sum(x)      (2N - 1 adds)
Hadamard:      H_2 = (1/sqrt 2) [[1, 1], [1, -1]], larger sizes by recursion          (N log2 N adds)
mode density:  M_1 + ... + M_N >= 0.15 * T60 * fs
```

The decay equation and the one-pole design are from [3]; the one-pole sets the decay time at DC and at Nyquist, and
first order per line is enough [3]. Energy in a band shrinks with its decay time; Jot's one-zero tonal correction
filter after the tank evens that out [3]. Matrix: the N = 4 Householder has all entries plus or minus 1/2; for large
N its diagonal dominates and the network drifts toward parallel combs, so build 16 from 4 by embedding, or use a
Hadamard [3]. Bigger N gives density sooner at more cost.

**Delay lengths.** Mutually prime, so echoes don't pile up on common multiples [1][3]. The average can follow the
room's mean free path, 4V/S, as a lower bound [3]. For live resizing, prime powers p_i^m_i stay coprime as they move
[3]. Design in ms; in prepare, M_i = round(ms * fs / 1000), nudged to the nearest coprime set (derived). Published
tunings belong to a rate: Dattorro's is 29,761 Hz, so scale by fs / 29761 [2].

**Modulation.** Without it, the tank sounds like a "picket fence"; slowly moving a couple of tap points (about 1 Hz,
about 8 samples peak at 29.8 kHz) breaks up the strong modes, with linear or better allpass interpolation [2]. See
delay-lines.md for interpolation and chorus-bbd.md for LFOs. Run the LFO per sample, not per block.

**Early reflections, pre-delay.** The first 100 ms or so: sparse taps on one delay line, maybe lowpassed; feed the tank
from an early tap so it builds density sooner [3]. About 30 ms of pre-delay suits a large hall, mid-orchestra [1].

**Stereo.** Take each channel from different taps or output signs on one tank [2][3]; Freeverb offsets every right
delay by 23 samples [3]. Several differently reverberated signals give the diffuse, spatial sound [1].
**Freeze:** gate the input, set every g_i to 1, bypass absorption; the unitary loop keeps its energy and the tank
holds the sound indefinitely, while modulation keeps it from sounding like a loop [2].
**Denormals:** a decaying loop drifts into denormals, 30 or more times slower per operation; treat the feedback path,
not just the output, with flush-to-zero flags or a tiny offset [5]. Cost per sample: N reads and writes, N one-poles,
one matrix; memory is the sum of lengths at the highest rate.

## Values

| Name | Value | Unit | Source | How sure |
|---|---|---|---|---|
| Echo density for no flutter | 1,000 | echoes per second | [1] | stated |
| Five series allpasses, 100 ms / 3^i | about 810 | echoes per second | [1] | stated |
| Schroeder allpass gain | 0.7 | ratio | [1][3] | stated |
| Comb loop gain before coloration | at most 0.85 | ratio | [1] | stated |
| Allpass response that sounds colorless | under 10 | ms | [3] | stated |
| Loop gain for T60 | 10^(-3 M / (T60 fs)) | ratio | [3] | stated |
| Total delay (mode density) | at least 0.15 x T60 x fs | samples | [3] | stated |
| Householder N = 4 entries | plus or minus 0.5 | ratio | [3] | stated |
| Freeverb stereo spread | 23 | samples at 44.1 kHz | [3] | stated |
| Dattorro design rate | 29,761 | Hz | [2] | stated |
| Dattorro input diffusion 1, 2; decay diffusion 1 | 0.75, 0.625; 0.70 | ratio | [2] | stated |
| Tank modulation rate, depth | about 1; about 8 (0.27 ms) | Hz; samples | [2] | stated; ms derived |
| Early reflection window | about 100 | ms | [3] | stated |
| Pre-delay, large hall | about 30 | ms | [1] | stated |
| Denormal multiply cost, one older CPU | about 170 (30x) | cycles | [5] | stated |
| Double denormal threshold | -6154 | dB re 1.0 | IEEE 754 limit 2.2e-308 | derived |

Diffusion gains, modulation depth, size range and the test thresholds below are choices: they go in the tuning file
as `by ear` (`kDiffusionGain`, `kModDepthMs`, `kSizeRangeMs`, ...) until a listen settles them.

## How to prove it

- **Decay matches the setting:** impulse in, T60 set to 2 s at low and 0.8 s at high, at 44.1, 48 and 96 kHz.
  Band-filter the output an octave wide at 500 Hz and 4 kHz, sum its energy backward from the end, fit a line from
  -5 to -35 dB. Pass: the fitted T60 within `kRt60TolPct` of the target the absorption filters give at that frequency
  (start at 10 %).
- **Dense soon:** in a 20 ms window sliding over the impulse response, the share of samples beyond one standard
  deviation (Gaussian noise gives 31.7 %). Pass: at least `kEchoDensityPct` of 31.7 % (start at 90 %) within
  `kEchoDensityMs` after the pre-delay (start at 150 ms).
- **No metallic ringing:** FFT of the tail from 0.5 to 1.5 s. Pass: no bin more than `kRingPeakDb` above the median
  of its third-octave band (start at 15 dB), with modulation on.
- **Pre-delay is exact:** early reflections off. Pass: the first output sample above -120 dB lands on
  round(pre-delay x fs), 0 samples off, at every rate.
- **Lengths stay coprime:** at every rate from 44.1 to 192 kHz and every size. Pass: every pair of loop lengths has a
  greatest common divisor of 1 sample.
- **No denormal slowdown:** noise in for 1 s, then silence, T60 at its minimum, run until the tail is past -6154 dB
  (6154 / 60 x T60 seconds). Time blocks with a steady clock in `onBlock`, median of 5 runs, release build. Pass:
  CPU per block in the tail within `kTailCpuPct` of the busy case (start at 20 %).
- **Freeze holds:** noise for 2 s, freeze on, input still playing. Run 1 s at a time, clearing `out`. Pass: the
  RMS of each second stays within `kFreezeDriftDb` of the first (start at 0.5 dB) over 60 s, and nothing grows.
- **Stereo is wide:** a mono impulse into both inputs. Pass: the correlation of left and right from 100 ms to 1 s
  below `kStereoCorr` (start at 0.3).
- **Block size doesn't matter:** block 1, 64, 4096 and a cycling `blockPattern`. Pass: equal `outputHash`, 0 samples
  different; the rig finds no allocation and no non-finite sample, including across a size change.

## Gotchas

- **Coefficients belong to one sample rate.** g_i depends on M_i and fs; delays in samples halve in time when the
  rate doubles. Convert lengths from ms and recompute every gain in prepare, and re-check coprimality there.
- **Changing size live clicks or pitches.** Moving a read point jumps or bends the signal. Allocate for the largest
  size at the highest rate in prepare, then glide the tap slowly or crossfade (see smoothing-latency.md).
- **Linear interpolation drains a frozen tank.** It is a lowpass, so modulated lines lose highs every pass and the
  freeze slowly darkens and fades. Use allpass interpolation in the loop, or modulate only outside a freeze test.
- **A per-block LFO steps the delay.** Steps in a read point are clicks and make the output depend on block size;
  update modulation every sample.
- **A unitary matrix is not enough for stability.** The absorption filters must have gain at most 1 at every
  frequency, and anything nonlinear in the loop (saturation) needs its own check (see saturation.md).
- **Denormals arrive late.** The slowdown shows up seconds into a quiet tail, not during a test with signal; fix the
  feedback path [5], and test the silent tail.

## Sources

- [1] M. R. Schroeder, "Natural Sounding Artificial Reverberation", Journal of the Audio Engineering Society 10(3),
  pp. 219-223, 1962, no DOI. Tier 2.
  https://hajim.rochester.edu/ece/sites/zduan/teaching/ece472/reading/Schroeder_1962.pdf
- [2] J. Dattorro, "Effect Design, Part 1: Reverberator and Other Filters", Journal of the Audio Engineering Society
  45(9), pp. 660-684, 1997, no DOI. Tier 2.
  https://ccrma.stanford.edu/~dattorro/EffectDesignPart1.pdf
- [3] J. O. Smith III, "Physical Audio Signal Processing", W3K Publishing, 2010, ISBN 978-0-9745607-2-4, chapter 3
  (Schroeder reverberators, FDN reverberation). Tier 2.
  https://ccrma.stanford.edu/~jos/pasp/FDN_Reverberation.html
- [4] V. Välimäki, J. D. Parker, L. Savioja, J. O. Smith, J. S. Abel, "Fifty Years of Artificial Reverberation",
  IEEE Transactions on Audio, Speech, and Language Processing 20(5), pp. 1421-1448, 2012,
  DOI 10.1109/TASL.2012.2189567. Tier 2.
  https://research.aalto.fi/en/publications/fifty-years-of-artificial-reverberation
- [5] L. de Soras, "Denormal numbers in floating point signal processing applications", technical note, 2005.
  Tier 3.
  http://ldesoras.free.fr/doc/articles/denormal-en.pdf
