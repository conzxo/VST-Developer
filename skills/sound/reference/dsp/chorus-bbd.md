# Chorus, flanger and bucket-brigade delay

A chorus and a flanger are the same circuit: the dry signal plus a copy through a delay whose length an LFO keeps
moving. A short delay makes a comb of notches that sweeps (flanger); a longer one blurs pitch and time like several
players in unison (chorus). Most classic units built that delay with a bucket-brigade device (BBD), an analog chip that
samples the signal on a clock and passes the charge down a chain of capacitors, so the clock sets both the delay and
the bandwidth. This page covers the digital circuit and how far to go in modeling the chip.

Sources checked 2026-12-05: read in full [2], [4] and the cited pages of [5]; [3] read through sections 1 to 3 and its
Juno-60 measurements, with the filter-transform math only skimmed; [1] read in sections 4.3 and 6 only. A BBD paper by
Holmes and van Walstijn was searched for and not found, and Zölzer's DAFX was not opened, so nothing here rests on them.

## When it's needed

- **Chorus or flanger, clean:** a modulated fractional delay line (delay-lines.md) and the mix circuit below. No BBD
  model; the classic digital design is meant to be clean [1].
- **Model of a BBD unit:** add the chip's filters, its clocked sampling and hold, and (for long, many-stage echoes) the
  compander and nonlinearity. For a 1024-stage chorus or flanger the distortion is small and often left out [2].
- **Vibrato:** the same delay with no dry signal [1].

## Approach

Structure: one delay line per channel; a dry path (blend), a modulated feedforward tap, and a feedback tap. Dattorro
feeds back from a fixed tap at the center of the sweep, not the moving one, because feeding back a moving tap adds
pitch change on every pass [1]. The LFO is a sine or triangle, or exponential for a flanger [5]; stereo chorus offsets
the right LFO by 90 degrees, a stereo flanger keeps both in phase so the notches survive in the room [1].

```text
v[n]  = x[n] - fb * v[n - Mc]                       Mc = fixed tap at the sweep center
y[n]  = blend * v[n] + ff * v[n - M(n)]             M(n) = M0 * (1 + A * sin(2 pi f n / fs))  [1][5]
H(z)  = (blend + ff z^-M) / (1 + fb z^-Mc)          allpass when ff = 1, blend = fb, M = Mc  [1]
notches of y = x + g x[n-M]: every fs / M Hz, first at fs / (2M)  [5]
pitch ratio of a moving tap: r(t) = 1 - dD/dt (D in seconds); sine of peak excursion Ad seconds at f Hz:
  peak deviation = 1200 * log2(1 + 2 pi f Ad) cents; triangle of peak Ad: constant 1 +/- 4 f Ad
BBD: delay D = N / (2 fclk), N stages; it samples once per clock period, Nyquist = fclk / 2  [2][3][4]
BBD output holds each sample one clock period: |H(f)| = |sin(pi f / fclk) / (pi f / fclk)|  [3]
input above fclk / 2 folds to |f - k fclk| unless the input filter removes it  [3]
```

Through-zero flanging: tape flanging lets the delay shrink to nothing and grow on the other side [5]. To do it
digitally, delay the dry path by a fixed Dtz and sweep the wet delay from 0 to 2 Dtz; the comb collapses where they
meet. Dtz is latency and must be reported (smoothing-latency.md).

BBD model choices, cheapest first:

1. **Delay plus filters:** an interpolating delay line, then a fixed IIR fit of the chip's input and output Sallen-Key
   filters, from the part values or a measured response; an 8th-order fit matched the measured circuit [2].
2. **Clocked line:** a fixed line of N/2 slots that moves one slot per clock tick, at a clock rate that varies, with
   resampling to and from the host rate. Holters and Parker use the circuit's own input and output filters, turned
   into impulse-invariant partial fractions, as the resamplers, so no extra interpolation filter colors the sound [3].
   This gives the real chip's aliasing, hold rolloff and pitch behavior when the clock moves.
3. **Echo extras:** a 2:1 compander (compressor before, expander after, level from a full-wave rectifier into a one
   pole with tau = 10 kOhm times the rectifier capacitor) [2]; a mild cubic, f(x) = x - a x^2 - b x^3 held at its end
   values outside |x| < 1, with a = 1/8 and b = 1/18 fit to a measured chip [2]; low noise added at the line.

Cost: one line and one interpolator per voice; option 2 adds per-tick filter work, 3 poles in and 5 out in the common
circuit [2].

## Values

| Name | Value | Unit | Source | How sure |
|---|---|---|---|---|
| Flanger delay: onset / nominal / range end | 0 / 1 / 10 | ms | [1] Table 7 | stated |
| Chorus delay: onset / nominal / range end | 1 / 5 / 30 | ms | [1] Table 7 | stated |
| Doubling delay: onset / nominal / range end | 10 / 20 / 100 | ms | [1] Table 7 | stated |
| Strong flange zone | first 1 | ms | [1] | stated |
| Flanger knobs: blend / ff / fb | 0.7071 / 0.7071 / -0.7071 | gain | [1] Table 6 | stated |
| Standard chorus knobs: blend / ff / fb | 1.0 / 0.7071 / 0.0 | gain | [1] Table 6 | stated |
| White chorus: blend / ff / fb | 0.7071 / 1.0 / 0.7071 | gain | [1] Table 6 | stated |
| White chorus center / excursion / rate at 44.1 kHz | 400 / 350 / 0.15 | samples / samples / Hz | [1] | stated |
| Stereo chorus LFO offset; stereo flanger | 90; 0 | degrees | [1] | stated |
| Flanger LFO shapes | triangle, sine, exponential | | [5] | stated |
| MN3007 stages / clock / delay | 1024 / 10 to 100 / 5.12 to 51.2 | - / kHz / ms | [4] | stated |
| MN3007 THD at 40 kHz clock, 0.78 Vrms | 0.5 typ, 2.5 max | % | [4] | stated |
| MN3007 S/N; insertion loss | 80 typ; 0 (-4 to +4) | dB | [4] | stated |
| MN3007 bandwidth at 40 kHz clock | 12 min (-3 dB) | kHz | [4] | stated |
| BBD system S/N near full input | about 60 | dB | [2] | stated |
| BBD distortion estimate | 1.01^(N/1024) - 1, about 1 per 1024 stages | % | [2] | stated |
| BBD filter cutoff | 1/3 to 1/2 of fclk | Hz | [2] | stated |
| Insertion gain at the BBD's Nyquist | -4 to -6 | dB | [2] | stated |
| Hold rolloff at fclk / 2; at fclk / 4 | -3.92; -0.91 | dB | [3] hold, computed | derived |
| 1024-stage flanger at 10 ms | 51.2 | kHz clock | [2] | stated |
| Juno-60 chorus BBD: stages / lowest clock / gain | 256 / about 26 / about 2.3 | - / kHz / dB | [3] | stated |
| Juno-60 longest delay | 4.92 | ms | 256 / (2 x 26 kHz) | derived |
| Compander ratio; rectifier capacitor; tau | 2; 0.22 to 1; 2.2 to 10 | - ; uF ; ms | [2], tau computed | derived |

The block's own targets (`kDelayTolSamples`, `kDepthTolCents`, `kRateTolPct`, `kNotchDepthDb`, `kTzNullDb`,
`kStereoCorrPct`, `kBbdRolloffTolDb`, `kAliasRejectDb`, `kHarmTolDb`) and any LFO range are choices: they go in the
tuning file as `by ear` until a listen or an A/B settles them.

## How to prove it

- **Delay is exact:** depth at zero, an impulse in at each delay setting. Pass: the output's centroid within
  `kDelayTolSamples` of D times fs (start at 0.05 samples), at 44.1, 48 and 96 kHz.
- **Depth in cents:** wet only, a 1 kHz sine, sine LFO at 1 Hz, peak excursion 2 ms. Pass: measured pitch swings
  +21.6 and -21.9 cents, each within `kDepthTolCents` (start at 0.5 cents).
- **Rate:** LFO at 1 Hz for 20 s. Pass: the period of the pitch curve within `kRateTolPct` of 1 s (start at 0.1 %).
  Synced at 120 BPM to quarter notes, the rig's host time playing: LFO phase zero within 1 sample of each beat.
- **Comb:** static 1 ms delay, flanger knobs, white noise in. Pass: the first notch at 500 Hz within 1 %, at least
  `kNotchDepthDb` deep (start at 30 dB).
- **Through zero:** wet polarity inverted, sweep crossing Dtz. Pass: at the crossing the output nulls below
  `kTzNullDb` (start at -60 dB), and the reported latency equals Dtz, 0 samples off.
- **Feedback stays bounded:** feedback at its maximum, an impulse, 30 s. Pass: output finite and its last second at
  least 20 dB below its first.
- **Stereo:** wet only, white noise, 10 s. Pass: L and R correlate above 99 % with the LFOs in phase and below
  `kStereoCorrPct` in quadrature (start at 70 %).
- **BBD rolloff:** clocked model, filters bypassed, N = 1024, D = 10 ms (fclk 51.2 kHz), host 48 kHz. Pass: a 12.8 kHz
  sine (fclk / 4) loses 0.91 dB, within `kBbdRolloffTolDb` (start at 0.2 dB).
- **BBD aliasing:** N = 256 at 26 kHz clock, host 96 kHz, filters bypassed, a 20 kHz sine. Pass: a tone at 6 kHz
  within 1 Hz. Filters on: that tone at least `kAliasRejectDb` lower (start at 20 dB).
- **BBD distortion:** the cubic alone, a 1 kHz sine at 0.9 peak. Pass: 2nd harmonic -24.7 dB and 3rd -38.7 dB from the
  fundamental, each within `kHarmTolDb` (start at 0.2 dB).
- **Blocks don't matter:** the same run at block 64 and with `blockPattern` {1, 7, 64, 33}. Pass: the two outputs
  equal to the bit (0 samples differ), no allocation, output finite.

## Gotchas

- **Linear interpolation dulls the wet path.** It is a moving lowpass, so a chorus loses treble and a flanger's high
  notches go shallow; Dattorro calls allpass interpolation critical for both [1]. See delay-lines.md for the choices.
- **Feedback from the moving tap stacks pitch change.** Every pass adds more Doppler and it soon sounds wrong; feed
  back from a fixed tap, and limit the feedback below 1 [1].
- **A stereo flanger with offset LFOs loses its notches.** The two combs disagree and mix in the air; keep flanger
  LFOs in phase and save the 90 degree offset for chorus [1].
- **A BBD's delay follows the clock period, not the clock frequency.** An LFO on the frequency bends the sweep; the
  Juno-60 drives the period with a triangle, so its pitch jumps between two steady values [3].
- **The BBD clock is often above the host's Nyquist.** A chorus clock of 50 to 100 kHz can't be run naively at 48
  kHz; resample to the clock rate [3], and test at every host rate.
- **The published BBD cubic doesn't join its clipped ends.** As printed, the DC term makes the inside and edge values
  differ by a; drop that term, hold the end values, and take DC out with a highpass [2].
- **The delay time knob is a pitch control.** Moving it makes Doppler; smooth it per sample (smoothing-latency.md), and
  run the LFO per sample, not per block.
- **Clock noise needs no model in most cases.** The chip sums two outputs to cancel the clock [4], and the real tone
  sits at fclk, above hearing for a chorus; a synthesized one above the host's Nyquist would alias.

## Sources

- [1] J. Dattorro, "Effect Design, Part 2: Delay-Line Modulation and Chorus", Journal of the Audio Engineering Society
  45(10), pp. 764-788, 1997. Tier 2.
  https://ccrma.stanford.edu/~dattorro/EffectDesignPart2.pdf
- [2] C. Raffel, J. O. Smith, "Practical Modeling of Bucket-Brigade Device Circuits", Proc. 13th Int. Conference on
  Digital Audio Effects (DAFx-10), Graz, 2010. Tier 2.
  https://dafx.de/paper-archive/details/JhVfAOFXD1lAtctkMTUODg
- [3] M. Holters, J. D. Parker, "A Combined Model for a Bucket Brigade Device and its Input and Output Filters", Proc.
  21st Int. Conference on Digital Audio Effects (DAFx-18), Aveiro, pp. 11-18, 2018. Tier 2.
  https://dafx.de/paper-archive/details/KbFTgvcTMmHQ2bHZvOUekw
- [4] Panasonic, "MN3007 1024-Stage Low Noise BBD", MN3000 Series datasheet, pp. 34-37. Tier 1.
  https://web.archive.org/web/20060701094237/http://synthdiy.com/files/2003/mn3007.pdf
- [5] J. O. Smith III, "Physical Audio Signal Processing", W3K Publishing, 2010, ISBN 978-0-9745607-2-4: Flanging,
  Flanger Speed and Excursion, Chorus Effect. Tier 2.
  https://ccrma.stanford.edu/~jos/pasp/Flanging.html
