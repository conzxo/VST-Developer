// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// A close-up of part of the current view at 2x or 4x, to set beside the same crop of a reference photo: a flaw too small
// to see at 1x (a seam, a ring, a fuzzy edge) shows here. Each shot is `samples` frames a fraction of a pixel apart,
// averaged. In the preview's console:
//   const c = await import('/viewer/closeup.js');
//   await c.shoot('knob-2x', [180, 200, 330, 330], 2)   // a box in CSS pixels of the page -> look/shots/knob-2x.png
import { halton, breathe, readFrame, save } from './shots.js';

export async function shoot(name, box, scale = 2, samples = 16) {
  const k = window.kit, { renderer, camera } = k, gl = renderer.getContext(), dpr = window.devicePixelRatio;
  const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, n = W * H * 4;
  const w = Math.round((box[2] - box[0]) * dpr * scale), h = Math.round((box[3] - box[1]) * dpr * scale);
  if (w <= 0 || h <= 0) throw new Error('The box is [left, top, right, bottom], right of left and below top.');
  if (w > W || h > H) throw new Error(`At ${scale}x the box is ${w} x ${h} px, bigger than the frame (${W} x ${H}). Pick a smaller box.`);
  const fullW = W * scale, fullH = H * scale;
  const cx = ((box[0] + box[2]) / 2) * dpr * scale, cy = ((box[1] + box[3]) / 2) * dpr * scale;
  const keep = k.settle.enabled;
  k.settle.enabled = false;
  const px = new Uint8Array(n), sum = new Uint32Array(n);
  try {
    for (let i = 0; i < samples; i++) {
      camera.setViewOffset(fullW, fullH, cx - W / 2 + halton(i, 2) - 0.5, cy - H / 2 + halton(i, 3) - 0.5, W, H);
      k.render();
      renderer.setRenderTarget(null);
      readFrame(gl, px);
      for (let j = 0; j < n; j++) sum[j] += px[j];
      await breathe();
    }
  } finally {
    camera.clearViewOffset();
    k.settle.enabled = keep;
    k.settle.restart();
  }
  const img = new ImageData(w, h), d = img.data, x0 = Math.round((W - w) / 2), y0 = Math.round((H - h) / 2);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const j = 4 * ((H - 1 - (y0 + y)) * W + x0 + x), o = 4 * (y * w + x);   // the frame's rows run bottom up
      for (let c = 0; c < 3; c++) d[o + c] = Math.round(sum[j + c] / samples);
      d[o + 3] = 255;
    }
  }
  return { name, w, h, ...(await save(name, img)) };
}
