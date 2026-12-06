# Saturation and waveshaping

A waveshaper maps each input sample through a fixed curve: gentle near zero, flattening toward a ceiling. A sine
comes out rounder or squarer, with new harmonics on top. The curve's shape picks which harmonics: a curve that is
the same upside down (odd symmetry) makes only odd harmonics, a lopsided one adds even harmonics and a DC offset.
The sound also depends on what sits around the curve: the gain into it, the filters before and after it, and
whether the circuit it imitates has memory. Aliasing from the new harmonics has its own page: oversampling.md.

Sources checked 2026-12-05: [1], [2] and [3] read in full; [4] and [5] read as the cited web pages in full. The
waveshaping synthesis paper by Le Brun (JAES 1979) was seen only as citations and is not used.

## When it's needed

- **Needed:** drive, overdrive, distortion, tape or tube color, a safety clipper on an output, saturation inside a
  filter or feedback loop (filters.md, delay-lines.md).
- **Not the right tool:** loudness control with no added harmonics; that is a compressor or limiter with a level
  detector (dynamics.md). A waveshaper reacts to each sample, not to an envelope.
- **Static curve or circuit model:** a static curve with filters around it is cheap and often close enough by ear
  [2][3]. Model the circuit's memory (capacitors, grid current, bias that moves with level) only when a specific
  circuit's dynamics are the sound [1].

## Approach

```text
Curves (x = input after drive gain g; all odd-symmetric unless noted):
  hard clip       f(x) = min(max(x, -1), 1)                                        [4]
  cubic soft clip f(x) = x - x^3/3 for |x| <= 1, else +-2/3                           [4]
                  (the same shape scaled by 1.5, y = 1.5x - 0.5x^3, is in a 1996 patent quoted in [1])
  tanh            f(x) = tanh(x)
  tanh-like       f(x) = x / (1 + |x|^n)^(1/n), n = 2.5 is close to tanh               [3]
  diode clipper   RC lowpass with two diodes across C:                                 [2][3]
                  dVo/dt = (Vi - Vo)/(R C) - (2 Is / C) sinh(Vo / Vt)
                  static curve (set dVo/dt = 0): Vi = Vo + 2 R Is sinh(Vo / Vt); sweep Vo, tabulate Vi -> Vo
Even harmonics (break the symmetry):                                                   [4]
  bias            y = f(x + c) - f(c)        c small; minus f(c) so silence gives exactly 0
  square law      y = a x^3 + b x^2 + x + d  b sets the 2nd harmonic; d = -b cancels the mean for unit variance
Harmonics of a sine x = A sin(wt) (derived by expanding the powers):
  x^2 -> A^2/2 at DC and A^2/2 at 2w        x^3 -> 3A^3/4 at w and A^3/4 at 3w
  a degree-N polynomial below its clip point makes harmonics up to N and none above
DC blocker after the curve:                                                            [5]
  y[n] = x[n] - x[n-1] + R y[n-1],  R = exp(-2 pi fc / fs)
```

**Gain staging.** Drive is a gain g in front of the curve, in dB on the control. Output level then rises with g
until the curve's ceiling, then barely moves, so the knob doubles as a volume knob unless compensated. Divide by g
only works for quiet input: at high drive the output sits near the ceiling and 1/g makes it far too quiet. Measure
instead: for each drive step, the gain that brings a reference sine back to its input RMS, stored as a table and
interpolated. Keep the internal level fixed (say 0 dBFS in = 1.0 into the curve before g) so the curve's knee sits
where the drive range expects it. Smooth g and the compensation together (smoothing-latency.md).

**DC.** Any asymmetry makes a DC term that moves with signal level (the x^2 row above: as large as the 2nd
harmonic). Subtracting f(c) only fixes the silent case; a DC blocker after the curve removes the rest. Pick fc
low, a few Hz: the pedal analysis in [3] keeps content below 20 Hz before the clipper because subsonic content
mixing with audio is audible, and its input buffers high-pass at 3 Hz.

**Placement.** Filters before the curve decide what gets distorted; filters after decide what you hear.
- A highpass before the curve keeps bass from swamping the drive. The overdrive pedal in [3] adds the clipped
  part of a signal high-passed by R1 = 4.7 kOhm, Cz = 0.047 uF (a corner near 720 Hz, derived) to the dry input.
- A lowpass before the curve stands in for the diode clipper's own RC: with 2.2 kOhm and 0.01 uF (corner near
  7.2 kHz, derived) it lowered aliasing and kept the output close to the ODE solution [2].
- Tone stacks go after the clipper: the distortion pedal's tone stage in [3] fades between a 1.16 kHz highpass and
  a 320 Hz lowpass. Pre-emphasis then matching de-emphasis around the curve shifts where distortion lands while
  leaving the response flat at low level.
- Gain stages in a chain are not one curve: each has its own DC offset that moves with signal history, so a chain
  of dynamic tube stages cannot be merged into one table [1].

**Memory.** Real circuits are not static: the diode clipper is a lowpass whose pole moves with voltage [2]. In tube
stages, grid current charges the coupling capacitor and shifts bias with the input envelope, and the cathode
bypass capacitor reacts slowly to level changes, so distortion depends on what came before; strong transients can
even drive the tube to cut off (blocking distortion) [1]. Cheap ways in: a bias c driven by an envelope follower,
then a highpass for the interstage coupling [1]. Full ODE solving with implicit methods costs iterations per
sample and is compared to the static curve in [2].

**Cost.** Hard clip and polynomials: a few operations. tanh from the math library is slow per sample; use a rational
fit or a table with linear interpolation (the pedal work in [3] tabulates with denser points near zero). Every curve
here needs the oversampling in oversampling.md at real drive settings.

## Values

| Name | Value | Unit | Source | How sure |
|---|---|---|---|---|
| Cubic soft clip ceiling | 2/3 | full scale | [4] | stated |
| tanh-like exponent n | 2.5 | none | [3] | stated |
| Cubic, sine A = 1: 3rd harmonic re fundamental | -19.08 | dB | (1/12) / (3/4) | derived |
| Cubic, sine A = 0.5: 3rd re fundamental | -33.06 | dB | expansion above | derived |
| tanh, sine A = 1: 3rd re fundamental | -23.50 | dB | numeric DFT of the curve | derived |
| tanh(x + 0.2) - tanh(0.2), A = 1: 2nd re fundamental | -23.1 | dB | numeric DFT | derived |
| Same biased tanh: DC at output | 0.064 | full scale | numeric DFT | derived |
| DC blocker R for fc = 5 Hz at 48 kHz | 0.99935 | none | exp(-2 pi fc / fs) [5] | derived |
| DC blocker R = 0.995 at 44.1 kHz, corner | about 35 | Hz | (1 - R) fs / (2 pi) | derived |
| Overdrive pre-clip highpass corner | about 720 | Hz | R1, Cz in [3] | derived |
| Diode clipper RC corner | about 7.2 | kHz | 2.2 kOhm, 0.01 uF in [2] | derived |
| Distortion pedal tone stage corners | 1.16 and 0.32 | kHz | [3] | stated |
| Pedal input buffer highpass | 3 | Hz | [3] | stated |

The block's own targets (`kHarmonicMatchDb`, `kEvenFloorDb`, `kDcFloorDb`, `kLevelMatchDb`, `kFlatLowLevelDb`,
`kDcBlockHz`, the drive range and the compensation table) are choices: they go in the tuning file as `by ear` until a
listen or an A/B settles them.

## How to prove it

- **Curve matches its math:** a 1 kHz sine at 48 kHz, oversampling on, cubic curve, peak 0.5 and 1.0 into the curve.
  Pass: the 3rd harmonic re the fundamental within `kHarmonicMatchDb` of -33.06 and -19.08 dB (start at 0.1 dB),
  and the 5th and above at least 100 dB below the fundamental.
- **Symmetric means no evens:** tanh at every drive step with bias 0. Pass: every even harmonic and DC at least
  `kEvenFloorDb` below the fundamental (start at 100 dB).
- **Bias adds evens on cue:** bias c = 0.2, peak 1.0, blocker off. Pass: 2nd harmonic within 0.2 dB of -23.1 dB re
  the fundamental. Then blocker on: output mean over the last 0.5 s of a 2 s run below `kDcFloorDb` (start at
  -100 dBFS), and silence in gives exactly 0 out (0 samples nonzero).
- **Blocker leaves the bass:** blocker at `kDcBlockHz` (start at 5 Hz). Pass: a 20 Hz sine loses no more than 0.3 dB.
- **Level compensation:** a -18 dBFS 1 kHz sine at every drive step from 0 to the maximum. Pass: output RMS within
  `kLevelMatchDb` of input RMS (start at 0.5 dB).
- **Emphasis is linear at low level:** pre-emphasis and de-emphasis on, a -60 dBFS sine sweep. Pass: response flat
  within `kFlatLowLevelDb` from 20 Hz to 20 kHz (start at 0.2 dB).
- **Drive moves without clicks:** the rig sets drive from 0 to max at a fixed frame mid-sine. Pass: no
  sample-to-sample step more than 10 % above the steady output's largest step at max drive, at blocks 1, 64, 512.
- **No allocation, finite output:** the rig's own checks, including a full-scale square at maximum drive.

## Gotchas

- **Asymmetry makes DC that moves with level.** Subtracting f(c) fixes silence only; loud passages still shift the
  mean, and DC hitting the next nonlinear stage changes its sound. Put a blocker after every asymmetric stage.
- **Drive as plain gain is also a volume knob.** Users judge louder as better; without measured compensation every
  A/B is rigged. Dividing by the drive gain over-corrects badly once the curve is near its ceiling.
- **The curve sees intermodulation, not separate notes.** Two notes into one curve make sum and difference tones; a
  chord sounds harsher than either note alone. A highpass before the curve keeps bass from dominating it [3].
- **Filtering away the subsonics before the curve changes the sound.** Content below 20 Hz mixes into the audio band
  through the curve [3]; keep the pre-curve highpass low and put the DC blocker after.
- **A static curve has no memory.** Tube bias shift, blocking and sag do not happen with any fixed table [1]; a
  static curve sounds the same on the attack and the tail. Add an envelope-driven bias if the target needs it.
- **Cubic polynomials fold back past their peak.** x - x^3/3 turns downward above |x| = 1; clamp at the ceiling or
  louder input gets quieter and inverts.

## Sources

- [1] J. Pakarinen, D. T. Yeh, "A Review of Digital Techniques for Modeling Vacuum-Tube Guitar Amplifiers",
  Computer Music Journal 33(2), pp. 85-100, 2009, DOI 10.1162/comj.2009.33.2.85. Tier 2.
  https://doi.org/10.1162/comj.2009.33.2.85
- [2] D. T. Yeh, J. S. Abel, J. O. Smith, "Simulation of the Diode Limiter in Guitar Distortion Circuits by Numerical
  Solution of Ordinary Differential Equations", Proc. DAFx-07, Bordeaux, 2007. Tier 2.
  https://dafx.de/paper-archive/details/pjj7lul37xFyy74-VjhoYw
- [3] D. T. Yeh, J. S. Abel, J. O. Smith, "Simplified, Physically-Informed Models of Distortion and Overdrive Guitar
  Effects Pedals", Proc. DAFx-07, Bordeaux, 2007. Tier 2.
  https://dafx.de/paper-archive/details/mIq7vlQKu6pUlF467vvhgw
- [4] J. O. Smith III, "Physical Audio Signal Processing", sections Hard Clipping, Soft Clipping and Enhancing Even
  Harmonics, W3K Publishing, 2010. Tier 2.
  https://ccrma.stanford.edu/~jos/pasp/Soft_Clipping.html
- [5] J. O. Smith III, "Introduction to Digital Filters with Audio Applications", section DC Blocker, W3K
  Publishing, 2007 edition. Tier 2.
  https://ccrma.stanford.edu/~jos/filters/DC_Blocker.html
