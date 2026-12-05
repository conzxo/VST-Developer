// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// How the controls feel, apart from any drawing, so they can be tested and shared with the plugin's own numbers
// (ViewConstants.h: kKnobPerPt, kFineFactor, kToggleHitHalfWidthMm).

// A knob turns up with a drag up (dyPts > 0), perPt a point; with shift (fine) a fineFactor of that. Stops at 0 and 1.
export function knobDrag(value, dyPts, { perPt, fineFactor, fine = false }) {
  return Math.min(1, Math.max(0, value + dyPts * perPt * (fine ? fineFactor : 1)));
}

// A toggle steps one position a click, wherever the click lands on it, and wraps back from the last.
export function toggleNext(state, count) {
  return (state + 1) % count;
}

// A fader slides along its slot: at 0.5 it rests where the model was built; 0 and 1 are half its travel (meters) each way.
export function faderOffset(value, travel) {
  return (value - 0.5) * travel;
}

// A key tips down about its pivot (its origin, behind the panel) pressDeg while it's held, and rests level.
export function keyTip(pressed, pressDeg = 1) {
  return pressed ? (pressDeg * Math.PI) / 180 : 0;
}

// A pitch or mod wheel rolls about its axle (its origin): at 0.5 it rests as the model was built, and 0 and 1 are half
// its rangeDeg either way.
export function wheelTurn(value, rangeDeg) {
  return (value - 0.5) * (rangeDeg * Math.PI) / 180;
}

// The control under a point. shown: each control as the screen shows it, {id, kind, x, y, r} in pixels (its center and
// the radius of its bounding sphere there). A toggle's bat is thin, so a click up to toggleHalfWidthPx beside it still
// counts. Where two overlap, the nearest center wins.
export function hitTest(shown, { x, y }, { toggleHalfWidthPx }) {
  let best = null, bestD = Infinity;
  for (const c of shown) {
    const d = Math.hypot(x - c.x, y - c.y);
    const reach = c.kind === 'toggle' ? Math.max(c.r, toggleHalfWidthPx) : c.r;
    if (d <= reach && d < bestD) { best = c.id; bestD = d; }
  }
  return best;
}

// A step button (an octave's up or down) moves the parameter it steps one of its positions, from the nearest one, and
// stops at the ends rather than wrapping.
export function stepValue(value, positions, by) {
  const n = positions - 1, state = Math.round(value * n);
  return Math.min(n, Math.max(0, state + by)) / n;
}

// An LED lights while the control it follows is on (0.5 and up); one lit "off-center" lights while that control is away
// from its middle position, as an octave lamp lit once the octave is moved.
export function ledLit(value, lit) {
  return lit === 'off-center' ? Math.abs(value - 0.5) > 1e-6 : value >= 0.5;
}
