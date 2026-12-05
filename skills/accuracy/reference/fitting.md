# Fitting a filter or a curve

When the A/B points at a filter or a knob law, measure the original's and fit it, instead of tuning by ear.

## A filter

Record white noise through the original (the filter alone, if it can be isolated), then:

```bash
python3 -I accuracy/fit.py response noise.wav through.wav --sections 2 --json filter.json
```

It measures the gain per ERB band (the two files lined up first) and fits a cascade of biquads, each kept stable. It
prints `fit: rms <r> dB, worst <m> dB at <f> Hz`. More sections fit more shapes; start with 2 and add one while the
worst band stays over 1 dB. `filter.json` holds the coefficients, the measured bands and the error.

## A knob law or any curve

Measure points (the knob's position against what it does: a cutoff, a gain, a time) and fit a model:

```bash
python3 -I accuracy/fit.py curve points.json --model power   # a * x^b + c
python3 -I accuracy/fit.py curve points.json --model exp     # a * e^(b x) + c
python3 -I accuracy/fit.py curve points.json --model poly3   # a cubic
```

`points.json` is `[[x, y], ...]`. It prints the parameters and the error (rms, the worst, and where). Use the model
with the smallest worst error that still makes sense for the control.

## Into the engine

The fitted numbers go in the tuning file as `measured`, with the fit's error in the comment and what's still open in
"waits on". Then the A/B runs again.
