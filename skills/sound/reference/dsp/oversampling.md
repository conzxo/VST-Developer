# Oversampling and aliasing

A nonlinearity (a clipper, a waveshaper, a saturating filter stage) makes harmonics. Any above half the sample rate
fold back as aliasing: tones that aren't musically related to the input, heard as grit or a whistle that moves the
wrong way when the pitch moves. Oversampling runs the nonlinear part at a higher rate so most of those harmonics are
filtered away before they can fold.

Sources checked 2026-12-05: the bibliographic details and abstracts. Their full texts are the next read for anyone
taking a number from them.

## When it's needed

- **Needed:** any memoryless nonlinearity on audio (clip, tanh, a tube or diode curve), and any loop where a
  nonlinearity sits inside feedback (a ladder or SVF with saturation, a feedback delay with drive).
- **Not needed:** linear processing (EQ, linear filters, gain, mixing, linear delays). These make no new harmonics.
- **How much:** a polynomial of degree N widens the band N times; a hard clip has no limit. The harder the curve and
  the higher the input frequency, the more it needs. Two or four times with good filters, or two times with
  antiderivative anti-aliasing, is the usual working range [2][3]; hard clipping studies go to eight [1].

## Approach

1. **Up:** raise the rate by L (insert L-1 zeros between samples), then lowpass at the original Nyquist to remove
   the images [4]. Do it in 2x stages for 4x and 8x.
2. **Process:** run only the nonlinear section at L times the rate. Every filter inside it gets its coefficients for
   that rate (cutoffs computed at fs times L).
3. **Down:** lowpass at the original Nyquist again, then keep every Lth sample.

Filter choices:

- **Half-band FIR, linear phase,** per 2x stage: about half its taps are zero, so it's cheap, and it's flat in phase.
  It adds latency: (taps - 1) / 2 samples at its own rate, for each filter, up and down.
- **Polyphase IIR (allpass) or elliptic:** little or no latency, but the phase bends near the top of the band.
  Good for a low-latency live mode; a linear-phase mode for mixing and render.
- One study of oversampled hard clipping found linear interpolation with a high shelf good enough for the way up,
  and a cascaded integrator-comb filter the best of those tested for the way down [1].

**Antiderivative anti-aliasing (ADAA),** for a memoryless curve f with antiderivative F1, first order:

```text
y[n] = (F1(x[n]) - F1(x[n-1])) / (x[n] - x[n-1])
y[n] = f((x[n] + x[n-1]) / 2)          when |x[n] - x[n-1]| is below a small tolerance
```

It cuts aliasing a lot at little cost, works best with 2x oversampling, adds half a sample of delay and a gentle
treble loss [2][3]. Higher orders cut more and cost more [3]. Inside a feedback loop that half sample changes the
loop, so test the loop's tuning after adding it.

## Values

| Name | Value | Unit | Source | How sure |
|---|---|---|---|---|
| Oversampling factor, soft curves | 2 to 4 | x | [1][3] | derived: the usual range, chosen per block |
| Oversampling factor, hard clipping studies | 8 | x | [1] | stated |
| Half-band FIR latency per filter | (taps - 1) / 2 | samples at its rate | a linear-phase FIR's delay | derived |
| ADAA first-order delay | 0.5 | samples | [2][3] | stated |

The block's own targets (`kAliasFloorDb`, `kAliasGainDb`, `kOversampleNullDb`) are choices: they go in the tuning
file as `by ear` until a listen or an A/B settles them.

## How to prove it

- **Alias floor:** a full-scale sine at 1, 5 and 10 kHz through the block at 44.1 kHz and its highest drive. Take a
  windowed FFT of the output; every bin that isn't a harmonic of the input is alias. Pass: the loudest alias at
  least the tuning file's `kAliasFloorDb` below the fundamental (start at 80 dB at 1 kHz).
- **Gain over none:** the same test with oversampling off. Pass: the alias floor improves by at least `kAliasGainDb`
  at 5 kHz (start at 20 dB).
- **Latency is exact:** an impulse through the block with drive at zero. Pass: the output's peak lands exactly on
  the reported latency, 0 samples off, at every sample rate and factor.
- **Transparent when linear:** with the curve set to a straight line, up and down only. Pass: after the latency,
  the output nulls against the input below `kOversampleNullDb` up to 18 kHz at 44.1 kHz in linear-phase mode (start
  at -90 dB).
- **No allocation, finite output:** the rig's own checks at every block size, including maxBlock times L.

## Gotchas

- **The latency must be reported, and it changes with the factor.** Tell the host on prepare or when the quality
  setting changes, never from the audio thread. A wrong number smears the mix against other tracks.
- **A filter inside the oversampled section keeps its old cutoff.** It runs at fs times L; compute its coefficients
  for that rate, or every cutoff sits L times too low.
- **Oversampling only the curve inside a feedback loop doesn't work.** The loop's own filter must run at the high
  rate too, so the whole loop goes inside.
- **ADAA divides by nearly zero on slow or still input.** Use the midpoint fallback under a tolerance, and test with
  silence, DC and a very low sine.
- **Buffers for L times the block.** Size them in prepare() for maxBlock times L; a host that sends a bigger block
  than promised still must not allocate.
- **At 96 and 192 kHz the factor can drop.** The input is already wide; matching the effective rate saves CPU, and
  the tests run at every rate.

## Sources

- [1] J. Kahles, F. Esqueda Flores, V. Välimäki, "Oversampling for Nonlinear Waveshaping: Choosing the Right
  Filters", Journal of the Audio Engineering Society 67(6), pp. 440-449, 2019, DOI 10.17743/jaes.2019.0012. Tier 2.
  https://aaltodoc.aalto.fi/items/3d3a2f3d-022a-4b48-98a5-a172c79dfb7a
- [2] J. D. Parker, V. Zavalishin, E. Le Bivic, "Reducing the Aliasing of Nonlinear Waveshaping Using Continuous-Time
  Convolution", DAFx-16, Brno, 2016. Tier 2. https://dafx.de/paper-archive/details/vem_XXF5qBbfiWOH2RVVAA
- [3] S. Bilbao, F. Esqueda, J. D. Parker, V. Välimäki, "Antiderivative Antialiasing for Memoryless Nonlinearities",
  IEEE Signal Processing Letters 24(7), pp. 1049-1053, 2017, DOI 10.1109/LSP.2017.2675541. Tier 2.
  https://aaltodoc.aalto.fi/items/470aab15-1702-4ccf-a148-24e6173079fb
- [4] J. O. Smith III, "Digital Audio Resampling Home Page", CCRMA, Stanford University. Tier 2.
  https://ccrma.stanford.edu/~jos/resample/
