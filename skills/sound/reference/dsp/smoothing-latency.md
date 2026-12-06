# Parameter smoothing and latency reporting

When a control jumps (a knob turn, an automation point, a preset), the sound must not jump with it. A gain or cutoff
that changes once per block makes a staircase: each step is a click, and a run of steps is zipper noise, a buzz at
the block rate that changes with the host's block size. Smoothing moves the value to its target over a few
milliseconds, one sample at a time. Latency is the other side of timing: a plugin that delays its audio (lookahead,
linear-phase filters, oversampling) must tell the host exactly how much, so the host can line it up with the rest.

Sources checked 2026-12-05: the Steinberg, Apple, JUCE and iPlug2 pages and the two CCRMA pages in full (the
AudioUnitSDK header only at its latency, tail and property-change lines); the DAFx paper as abstract only.

## When it's needed

- **Smooth:** any continuous control that scales or shapes audio: gain, mix, pan, drive, cutoff, resonance, delay
  time, width. Smooth inside the engine, per sample, whatever the source (UI, automation, MIDI CC).
- **Don't smooth:** switches and choices (a range switch, a mode). An in-between value is nonsense; crossfade the two
  outputs instead, the way the engine's click-free bypass does.
- **Report latency** for lookahead (dynamics.md), linear-phase filters, FFT blocks and oversampling (oversampling.md);
  **report tail** for anything that rings on after the input stops (reverb.md, delay-lines.md, resonant filters).

## Approach

```text
one-pole:        y[n] = y[n-1] + (1 - a) * (target - y[n-1]),  a = exp(-1 / (tau * fs))
linear ramp:     y[n] = y[n-1] + step,  step = (target - y0) / N,  N = round(T * fs), stop exactly at target
multiplicative:  y[n] = y[n-1] * r,  r = (target / y0)^(1 / N)   (never reaches or crosses zero)
gain domain:     smooth d[n] in dB, then g[n] = 10^(d[n] / 20)
cutoff domain:   smooth p[n] = log2(fc), then fc[n] = 2^p[n]
AU latency:      seconds = latencySamples / sampleRate
```

The one-pole is the lowpass y(n) = b0 x(n) - a1 y(n-1) with its pole at a = -a1 and b0 = 1 - a for unity gain [12].
It is fast at first, slow at the end, never arrives, and takes a stream of new targets gracefully. After tau it has
covered 63 % of the gap; it falls 60 dB in ln(1000) tau, about 6.9 tau [13]. Snap to the target when the gap is tiny.
A linear ramp lands on a known sample: good for crossfades, bypass and a host's linear automation segments [2]. A
multiplicative ramp is a linear ramp in the log domain: equal steps in dB or in pitch [10].

**Domains.** Smooth in the unit the ear hears in. A linear-amplitude one-pole from 0 dB toward -60 dB loses most of
its dB at the very end; in dB it moves evenly. A ramp in Hz from 100 Hz to 10 kHz spends most of its time in the top
octaves; in log2(fc) each octave gets equal time. Silence has no dB value: clamp at `kGainFloorDb`, snap to exactly 0
when the ramp lands. Smooth the plain value, not the host's normalized 0 to 1 value, unless that map is already log [1].

**Filters.** Smooth the parameters (cutoff, Q, gain), then compute coefficients from them per sample or per fixed
sub-block. Don't interpolate raw biquad coefficients: the in-between sets can give odd shapes or go unstable while
moving. A structure that stays stable under modulation, such as the state variable filter, is safer [14] (filters.md).

**Events within a block.** VST3 gives a queue of points per parameter, sorted by sample offset; each point ends a
straight line from the previous one, a jump is two points one sample apart, and the point at offset 0 may be omitted
[1][2]. The engine gets plain-value Events sorted by frame: run samples up to the event's frame, set the smoother's
target, go on. The smoother moves every sample, never per block, so nothing depends on where blocks start.

**Reset and presets.** On prepare (new rate, new block size, transport reset) recompute coefficients and snap every
smoother to its target: no fade-in from zero, no sweep from a default. On a preset load while audio runs, glide over
`kPresetGlideMs` so it doesn't click; when not processing, snap.

**Latency per format.** Change it only with a heavy mode (quality, lookahead) or the rate, never per knob turn:
hosts need it fixed, so pad a variable latency up to a fixed one [6].

- VST3: `IAudioProcessor::getLatencySamples()`, in samples (Steinberg's example: 512 of lookahead reports 512). On a
  change, `IComponentHandler::restartComponent(kLatencyChanged)` from the UI thread; the host deactivates and
  reactivates the plugin and reads the new value after `setActive(true)`, which may interrupt playback [3][4].
- AU v2: `kAudioUnitProperty_Latency`, read-only Float64 in seconds, global scope [5]. In the AudioUnitSDK override
  `AUBase::GetLatency()` and call `PropertyChanged(kAudioUnitProperty_Latency, kAudioUnitScope_Global, 0)` on a
  change [8]. AU v3: `AUAudioUnit.latency`, seconds, bridged to the same property [6].
- JUCE: `setLatencySamples()` as early as possible in initialisation, and again if it changes [9]. iPlug2:
  `SetLatency(samples)` after initialisation, for example from `OnReset()`; some hosts may ignore it [11].

**Tail.** VST3 `getTailSamples()`: `kNoTail`, seconds times sample rate, or `kInfiniteTail` [3]. AU
`kAudioUnitProperty_TailTime`, seconds, a conservative estimate [7], via `GetTailTime()` with `SupportsTail()` true
[8]. JUCE `getTailLengthSeconds()` [9]; iPlug2 `SetTailSize(samples)`, `kTailNone` or `kTailInfinite` [11].

## Values

| Name | Value | Unit | Source | How sure |
|---|---|---|---|---|
| One-pole coefficient | exp(-1 / (tau * fs)) | none | [12][13] | derived |
| One-pole progress after 1 tau | 63.2 | % of the gap | [13] | stated (a fall by 1/e) |
| One-pole time to fall 60 dB | ln(1000) tau = 6.91 tau | s | [13] | stated |
| Linear ramp step | (target - start) / N | per sample | [10] | derived |
| Multiplicative ramp ratio | (target / start)^(1 / N) | per sample | [10] | derived |
| VST3 automation jump | 2 points, 1 sample apart | samples | [2] | stated |
| AU latency and tail | samples / sampleRate | s | [5][7] | stated |
| VST3 tail | seconds x sampleRate | samples | [3] | stated |

Smoothing times and glide (`kGainSmoothMs`, `kCutoffSmoothMs`, `kPresetGlideMs`, `kGainFloorDb`) are choices: they
go in the tuning file as `by ear` until a listen or an A/B settles them.

## How to prove it

- **No zipper:** DC input of 1.0, level event from 0 dB to -60 dB at frame 1037 (mid-block). Pass: no step between
  neighbor samples above `kMaxGainStepDb` (start at 0.25 dB per sample), at 44.1, 48, 96 and 192 kHz.
- **Settles in time:** the same jump. Pass: within 0.1 dB of -60 dB by `kSettleMs` after the event (start at 50 ms),
  and still at least 1 dB away 1 ms after it (it really glides).
- **Right domain:** a unit test on the cutoff smoother, 100 Hz to 10 kHz. Pass: at half the ramp time the value is
  within `kMidRampCents` of 1 kHz (start at 50 cents).
- **Event on its frame:** a 1-sample ramp, level jump at frame 1000. Pass: the first changed sample is frame 1000,
  0 samples off, for block sizes 1, 64, 512 and the pattern {1, 7, 33, 64, 17}.
- **Block-size independent:** one script of level, drive and range changes on odd frames, several per block, at block
  sizes 1, 64, 512 and the pattern {1, 7, 33, 64, 17}. Pass: identical `outputHash()`, bit-exact.
- **Clean start and preset glide:** prepare with level at -20 dB, DC input: the first sample is -20 dB within
  0.01 dB. Load a preset 20 dB louder while running: no step above `kMaxGainStepDb` per sample.
- **Latency is exact:** an impulse in every mode, bypass included. Pass: the peak lands on the reported latency,
  0 samples off, at 44.1, 48, 96 and 192 kHz.
- **Tail is honest:** after a burst, output falls under `kTailFloorDb` (start at -90 dB) by the reported tail time.
- **No allocation, finite output:** an event on every frame for every control, at every block size.

## Gotchas

- **A per-block increment breaks block-size independence.** `(target - current) / nFrames` makes the ramp follow
  the host's buffer. Take ramp lengths from the sample rate and a time; count sub-blocks in absolute frames.
- **Coefficients updated once per block bring the zipper back.** A smoothed cutoff is wasted if the filter only sees
  it at block starts; update per sample or on a fixed sub-block counted from the stream, not the block.
- **A one-pole tail goes denormal.** The gap shrinks toward tiny numbers that run slowly on some CPUs; snap to the
  target under a small tolerance.
- **Latency must not change with bypass.** Keep reporting the same number and delay the dry path to match, or the
  track jumps in time when bypass is pressed [6].
- **Never report latency from the audio thread.** Compute it in prepare or on the mode change; the VST3 notice goes
  through the UI thread and costs a host reactivation [3][4].
- **AU latency is seconds, not samples.** Divide by the current rate, and recompute it when the rate changes [5].

## Sources

- [1] Steinberg, "Parameters and Automation", VST 3 Developer Portal. Tier 1.
  https://steinbergmedia.github.io/vst3_dev_portal/pages/Technical+Documentation/Parameters+Automation/Index.html
- [2] Steinberg, "IParamValueQueue Class Reference", VST 3 SDK 3.8 interface docs. Tier 1.
  https://steinbergmedia.github.io/vst3_doc/vstinterfaces/classSteinberg_1_1Vst_1_1IParamValueQueue.html
- [3] Steinberg, "IAudioProcessor Class Reference", VST 3 SDK 3.8 interface docs. Tier 1.
  https://steinbergmedia.github.io/vst3_doc/vstinterfaces/classSteinberg_1_1Vst_1_1IAudioProcessor.html
- [4] Steinberg, "Steinberg::Vst Namespace Reference" (RestartFlags, kLatencyChanged), VST 3 SDK 3.8. Tier 1.
  https://steinbergmedia.github.io/vst3_doc/vstinterfaces/namespaceSteinberg_1_1Vst.html
- [5] Apple, "kAudioUnitProperty_Latency", Audio Toolbox documentation. Tier 1.
  https://developer.apple.com/documentation/audiotoolbox/kaudiounitproperty_latency
- [6] Apple, "latency" (AUAudioUnit), Audio Toolbox documentation. Tier 1.
  https://developer.apple.com/documentation/audiotoolbox/auaudiounit/latency
- [7] Apple, "kAudioUnitProperty_TailTime", Audio Toolbox documentation. Tier 1.
  https://developer.apple.com/documentation/audiotoolbox/kaudiounitproperty_tailtime
- [8] Apple, "AUBase.h", AudioUnitSDK, GitHub. Tier 1.
  https://github.com/apple/AudioUnitSDK/blob/main/include/AudioUnitSDK/AUBase.h
- [9] JUCE, "AudioProcessor Class Reference", JUCE API docs. Tier 1.
  https://docs.juce.com/master/classjuce_1_1AudioProcessor.html
- [10] JUCE, "SmoothedValue Class Template Reference", JUCE API docs. Tier 1.
  https://docs.juce.com/master/classjuce_1_1SmoothedValue.html
- [11] iPlug2, "IPlugProcessor Class Reference", iPlug2 docs. Tier 1.
  https://iplug2.github.io/docs/class_i_plug_processor.html
- [12] J. O. Smith III, "One-Pole", Introduction to Digital Filters with Audio Applications, CCRMA, 2007. Tier 2.
  https://ccrma.stanford.edu/~jos/fp/One_Pole.html
- [13] J. O. Smith III, "Audio Decay Time (T60)", Mathematics of the DFT, 2nd ed., CCRMA, 2007. Tier 2.
  https://ccrma.stanford.edu/~jos/mdft/Audio_Decay_Time_T60.html
- [14] A. Wishnick, "Time-Varying Filters for Musical Applications", DAFx-14, Erlangen, 2014. Tier 2.
  https://dafx.de/paper-archive/details/yfd4LbdXr2Cywsqxfby8ug
