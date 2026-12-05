// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// What closeup.js and photos.js share: a jittered average of frames, read back in strips, and saving the result as a
// PNG under the look folder's shots/ (the preview server's POST /shots).
const STRIP = 256;   // rows a read: a big frame read in one go came back as zeros in headless Chrome
export const halton = (i, base) => { let f = 1, r = 0; for (i += 1; i > 0; i = Math.floor(i / base)) { f /= base; r += f * (i % base); } return r; };
// lets the page answer between frames; a message isn't held back in a hidden tab the way a timer is
export const breathe = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });

export function readFrame(gl, into) {
  const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
  for (let y = 0; y < H; y += STRIP) {
    const rows = Math.min(STRIP, H - y);
    gl.readPixels(0, y, W, rows, gl.RGBA, gl.UNSIGNED_BYTE, into.subarray(4 * W * y, 4 * W * (y + rows)));
  }
  const err = gl.getError();
  if (err) throw new Error(`reading the frame failed (GL error ${err})`);
}

export async function save(name, img) {
  const canvas = new OffscreenCanvas(img.width, img.height);
  canvas.getContext('2d').putImageData(img, 0, 0);
  const png = await canvas.convertToBlob({ type: 'image/png' });
  const res = await fetch(new URL(`/shots?name=${encodeURIComponent(name + '.png')}`, location.href), { method: 'POST', body: png });
  return { bytes: png.size, saved: res.status === 201 ? `shots/${name}.png` : `not saved (${res.status})` };
}
