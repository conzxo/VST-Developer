# Dynamics: detectors, attack and release, lookahead

A compressor, limiter or gate measures the level of a signal, turns that level into a gain and multiplies the audio
by it. Three parts decide how it sounds: the detector (how level is measured), the gain computer (what gain a level
asks for) and the smoothing (how fast the gain may move: attack and release). Lookahead delays the audio so the gain
can move before a peak arrives; that delay is latency, and the host must be told about it.

Sources checked 2026-12-05: read in full [1] (authors' archived copy), [2] Annex 2, [3], and the pages named in [4]
to [7]. Zölzer's DAFX and Reiss and McPherson's book were not opened; nothing here rests on them.

## When it's needed

- **Compressor:** level control, glue, punch. Feedforward, detector in the log domain, soft knee [1].
- **Limiter:** a ceiling the output must not cross: infinite ratio, lookahead, true-peak for delivery [2][3][7].
- **Gate or expander:** turns down what is below a threshold; needs hysteresis and hold so it doesn't chatter [4].
- **Ducker, de-esser:** a compressor whose detector hears another track or a filtered copy [1][4][5].
- **Not needed:** a fixed gain, or a clipper used for tone (see saturation.md).

## Approach

**Topology: feedforward.** The detector hears the input or the sidechain, so lookahead is possible and an infinite
ratio is just a slope. Feedback (detector after the gain) can't look ahead and can't limit perfectly [1].

**Gain computer and detector,** all in dB, threshold T, ratio R, knee width W centered on T, detector after the gain
computer [1]:

```text
xG = 20 log10(max(|s|, floor))                  s = sidechain sample (the input when no sidechain)
yG = xG                                         when 2(xG - T) < -W
yG = xG + (1/R - 1)(xG - T + W/2)^2 / (2W)      when 2|xG - T| <= W
yG = T + (xG - T) / R                           when 2(xG - T) > W        (R = infinity: a limiter)
r  = xG - yG                                    wanted reduction in dB, >= 0
a  = exp(-1 / (tau * fs))                       tau = time to reach 1 - 1/e = 63.2 % of a step
smooth branching:  yL = aA yL + (1 - aA) r   when r > yL (attack),   else  yL = aR yL + (1 - aR) r
smooth decoupled:  y1 = max(r, aR y1 + (1 - aR) r);   yL = aA yL + (1 - aA) y1
gain = 10^((makeup - yL) / 20);   out[n] = gain[n] * x[n - N]       (N = lookahead, 0 without)
```

- **Why the log domain after the gain computer:** release is exponential in dB, so its time doesn't depend on how
  much reduction there is, with no attack lag and no jump when the level crosses the threshold. A linear detector
  before the dB step (the classic analog shape) has both problems [1].
- **Peak or RMS:** peak follows |s|. RMS runs the one pole on s^2 and takes the root: closer to loudness, slower; a
  true sliding window costs M/2 samples of latency [1]. On s^2 with tau, the amplitude moves with 2 tau (derived).
- **Branching or decoupled:** plain forms that release toward zero stop early when the level drops to a plateau; the
  smooth forms above use the whole release. Smooth branching gives exact time constants but a kink where attack
  turns to release; decoupled releases in about tauA + tauR and had the lowest distortion in the paper's test [1].
- **Program-dependent release:** two release stages, a fast one that recovers after short peaks and a slow one that
  takes over after long reduction, as in the stacked release networks of some analog bus compressors [1][5].
- **Sidechain:** an external input or the input itself, then a filter (high-pass so bass doesn't pump, a band for
  de-essing) that shapes detection only, never the audio. Offer a switch to listen to the detector signal [4][5].
- **Stereo link:** 0 % means each channel has its own detector; 100 % means both get the same reduction [5]. One way:
  each channel's r becomes (1 - k) times its own r plus k times max(rL, rR), k from 0 to 1 (a design choice).
- **Lookahead with a hard ceiling:** a delay plus ordinary gain smoothing still overshoots on release and on peaks
  shorter than N [3]. Fail-safe chain: target gain min(1, ceiling / |s|), a running minimum over the last N + 1
  samples (the max-filter idea of [3]), a release one pole that may only rise (g = min(gmin, aR g + (1 - aR) gmin)),
  then a moving average of M <= N + 1 samples. Every averaged term is at most ceiling / |x[n - N]|, so the delayed
  sample can't pass the ceiling (derived).
- **True peak:** run the limiter's detector on a 4x upsampled sidechain at 48 kHz (2x at 96 kHz), with the
  BS.1770 48-tap, 4-phase filter or better, taking the largest phase per input sample [2]. Higher factors under-read
  less (table below). Delay the audio by the filter's delay as well, so the gain stays lined up (oversampling.md).
- **Latency:** report N plus any detector filter delay, in samples, from getLatencySamples. When it changes, the
  edit controller calls restartComponent(kLatencyChanged) and the host reads it again [6]. See smoothing-latency.md.
- **Gate:** opens when the level reaches T, closes only below T plus H (H negative, the hysteresis); hold keeps it
  open for a minimum time; attack and release then move the gain between 0 dB and the range floor [4].
- **Cost:** per channel per sample a log, an exp, a few multiplies; the running minimum, log2 N comparisons or fewer
  [3]; true-peak, 48 taps per input sample [2]. Size every buffer for the largest N and rate in prepare().

## Values

| Name | Value | Unit | Source | How sure |
|---|---|---|---|---|
| Time constant definition | 1 - 1/e = 63.2 | % of a step | [1] | stated |
| One-pole coefficient | exp(-1 / (tau fs)) | | [1] | stated |
| 10 % to 90 % rise time | tau ln 9 = 2.20 tau | s | [1] | stated |
| Decoupled detector release, measured | about tauA + tauR | s | [1] | stated |
| RMS on s^2: amplitude time constant | 2 tau | s | sqrt of exp(-t / tau) | derived |
| Sliding-window RMS latency | M / 2 | samples | [1] | stated |
| True-peak oversampling at 48 kHz / 96 kHz | 4 / 2 | x | [2] | stated |
| True-peak worst under-read, 4x (0.45 fs / 0.5 fs) | 0.554 / 0.688 | dB | [2] | stated |
| True-peak worst under-read, 8x (0.45 fs / 0.5 fs) | 0.136 / 0.169 | dB | [2] | stated |
| True-peak worst under-read, 16x (0.45 fs / 0.5 fs) | 0.034 / 0.042 | dB | [2] | stated |
| Sample-peak under-read, badly phased tone at fs / 4 | 3 | dB | [2] | stated |
| Broadcast true-peak maximum | -1 | dBTP | [7] | stated |
| Gate hysteresis, starting point | -6 | dB | [4] | stated |
| Lookahead in one shipping compressor | up to 20 | ms | [5] | stated |
| Limiter lookahead that "gives good results" | 64 | samples | [3] | estimated (author's opinion) |

Default times, ratio, knee, link and release blend are choices: tuning file, `by ear`, named `k...`, until an A/B.

## How to prove it

- **Static curve:** DC input (sidechain filter off, so out / in is the gain) held at each level from -60 to 0 dBFS
  in 1 dB steps, each step 10 attack times long. The settled gain matches the gain computer within `kStaticTolDb`
  (start at 0.05 dB), for a hard knee and for W = 12 dB.
- **Attack and release times:** the same DC stepping from -40 to -10 dBFS and back, T = -30 dB, R = 4, hard knee (15
  dB of reduction). With the branching detector the gain reaches 63.2 % of its dB change at tau fs samples within
  `kTimeTolPct` (start at 2 %), attack and release, at 44.1, 48 and 96 kHz; a decoupled release is checked against
  tauA + tauR.
- **Lookahead latency is exact:** one sample of 0.1 below threshold. Its output peak lands on the reported latency,
  0 samples off, at every rate and lookahead setting, true-peak on and off.
- **Sample ceiling:** limiter at -1 dBFS, input white-noise bursts 20 dB over and single-sample spikes shorter than
  N. No output sample above the ceiling by more than `kCeilEpsDb` (start at 0.001 dB).
- **True ceiling:** a 12 kHz sine at 48 kHz phased 45 degrees (samples read 3 dB under its peak) plus the bursts,
  output measured with a 16x oversampled meter. Pass: never above the ceiling by more than `kTruePeakOverDb` (start
  at 0.2 dB with an 8x detector).
- **Link:** a tone 10 dB over threshold in the left channel only. At 100 % the right channel's gain equals the left's
  within `kLinkTolDb` (start at 0.01 dB); at 0 % the right channel's gain is 0 dB.
- **Sidechain filter touches detection only:** input below threshold, sidechain filter at its extreme. After the
  latency the output nulls against the input below `kNullDb` (start at -120 dB).
- **No chatter:** a 1 kHz tone whose level swings 2 dB each way at 5 Hz around the gate threshold, H = -6 dB, hold 0.
  The gate changes state 0 times after it first opens over 2 s; with H = 0 dB it must change more than once (the test
  can fail).
- **Block size and the rig's checks:** the attack run at block 1, 64 and an uneven blockPattern gives equal
  outputHash (0 samples differ); no allocation and finite output, silence to full scale and back.

## Gotchas

- **Attack and release have several definitions.** 63.2 % of the step, 10 % to 90 % (2.2 times longer) or dB per
  time [1]. Pick one, show it in the UI wording and test against it.
- **Coefficients belong to one sample rate.** Recompute them in prepare() and when the rate or the oversampling factor
  changes; a detector at L times the rate needs fs times L.
- **The log of zero.** Floor the level before log10 (silence would give minus infinity) and flush release tails that
  sink toward denormals.
- **A delay alone doesn't make a limiter safe.** Without the minimum filter and an average no longer than the delay,
  peaks still get through on release and on short spikes [3].
- **A sample-peak limiter isn't a true-peak limiter.** Peaks between samples can sit 3 dB over the largest sample at
  fs / 4 [2]; delivery specs count the true peak [7].
- **Latency changes are expensive for the host.** A change may interrupt playback [6]; change it from a setting only.
- **Bypass keeps the delay.** A plug-in with latency must pass the input delayed by that latency while bypassed [6],
  or the track jumps in time against the mix.

## Sources

- [1] D. Giannoulis, M. Massberg, J. D. Reiss, "Digital Dynamic Range Compressor Design: A Tutorial and Analysis",
  Journal of the Audio Engineering Society 60(6), pp. 399-408, 2012, no DOI found. Tier 2.
  https://www.aes.org/e-lib/browse.cfm?elib=16354
- [2] ITU-R, "Recommendation BS.1770-5: Algorithms to measure audio programme loudness and true-peak audio level",
  Annex 2 and its Attachment 1, International Telecommunication Union, Geneva, 2023. Tier 1.
  https://www.itu.int/dms_pubrec/itu-r/rec/bs/R-REC-BS.1770-5-202311-I!!PDF-E.pdf
- [3] P. Hämäläinen, "Smoothing of the Control Signal Without Clipped Output in Digital Peak Limiters", Proc. 5th
  Int. Conference on Digital Audio Effects (DAFx-02), Hamburg, pp. 195-198, 2002. Tier 2.
  https://dafx.de/paper-archive/details/2dX27PlQqGX5v6cI6sqMwQ
- [4] Apple, "Noise Gate overview" and "Use Noise Gate", Logic Pro Effects user guide, version 10.2. Tier 1.
  https://help.apple.com/logicpro-effects/mac/10.2/en.lproj/lgcef1bec259.html
- [5] FabFilter, "Pro-C 3 online help": Side chain section and Time controls pages. Tier 1.
  https://www.fabfilter.com/help/pro-c/using/timecontrols
- [6] Steinberg, "VST 3 Developer Portal, FAQ: Processing" and "IAudioProcessor::getLatencySamples" reference. Tier 1.
  https://steinbergmedia.github.io/vst3_dev_portal/pages/FAQ/Processing.html
- [7] EBU, "R 128-2023: Audio loudness normalisation and permitted maximum level", Geneva, 2023. Tier 1.
  https://tech.ebu.ch/docs/r/r128.pdf
