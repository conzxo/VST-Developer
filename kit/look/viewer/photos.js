// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// Product photos from the preview, with its look and a transparent background.
// - Smooth: each photo is SAMPLES frames, the camera moved a fraction of a pixel each time, averaged: it smooths what
//   edge smoothing can't reach (a knurl's glints).
// - Transparent: each sample is drawn on black and on white. Where they differ is the share of the pixel that is
//   backdrop, so 1 minus it is the alpha, and the black one over alpha is the color. The paper is hidden meanwhile.
// A big photo takes about a minute, longer than a console call may wait, so the shots run in the background and wait()
// reports on them. In the preview's console:
//   const p = await import('/viewer/photos.js');
//   p.start([['top', 'top'], ['angled', 'angled'], ['back', 'back']]);   // [file name, view, samples = SAMPLES]
//   await p.wait()                                                        // -> look/shots/<name>.png
import { halton, breathe, readFrame, save } from './shots.js';

export const SAMPLES = 16;

export function start(shots) {
  const job = { shots: shots.map((s) => s[0]), done: [], at: '', frame: '', error: null };
  job.promise = (async () => {
    for (const [name, view, samples = SAMPLES] of shots) {
      job.at = name;
      job.done.push(await shoot(name, view, samples, job));
    }
    job.at = '';
  })().catch((e) => { job.error = String((e && e.stack) || e); });
  window.photoJob = job;
  return `started ${job.shots.join(', ')}`;
}

export async function wait(ms = 35000) {
  const job = window.photoJob;
  if (!job) return { error: 'No photos started. Call start() first.' };
  await Promise.race([job.promise, new Promise((r) => setTimeout(r, ms))]);
  return { done: job.done, at: job.at, frame: job.frame, error: job.error };
}

async function shoot(name, view, samples, job) {
  const k = window.kit, { renderer, scene, camera, THREE } = k, gl = renderer.getContext();
  if (!k.views[view]) throw new Error(`No view "${view}". The views are ${Object.keys(k.views).join(', ')}.`);
  const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, n = W * H * 4;
  const floor = scene.getObjectByName('kit_floor');
  const keep = { bg: scene.background, floor: floor.visible, settle: k.settle.enabled };
  const clearKeep = new THREE.Color(), alphaKeep = renderer.getClearAlpha();
  renderer.getClearColor(clearKeep);
  k.settle.enabled = false;
  k.view(view); k.orbit.update(); k.follow();
  floor.visible = false;
  const px = new Uint8Array(n), sum = { k: new Uint16Array(n), w: new Uint16Array(n) };
  try {
    for (let i = 0; i < samples; i++) {
      for (const [key, color] of [['k', new THREE.Color(0x000000)], ['w', new THREE.Color(0xffffff)]]) {
        camera.setViewOffset(W, H, halton(i, 2) - 0.5, halton(i, 3) - 0.5, W, H);
        // the clear color too: with the occlusion pass on and the paper hidden, the clear color showed behind the object
        scene.background = color; renderer.setClearColor(color, 1);
        k.render();
        renderer.setRenderTarget(null);
        readFrame(gl, px);
        const s = sum[key];
        for (let j = 0; j < n; j++) s[j] += px[j];
        job.frame = `${i + 1} of ${samples}`;
        await breathe();
      }
    }
  } finally {
    camera.clearViewOffset();
    scene.background = keep.bg; floor.visible = keep.floor;
    k.settle.enabled = keep.settle; k.settle.restart();
    renderer.setClearColor(clearKeep, alphaKeep);
  }
  const white = [0, 1, 2].map((c) => sum.w[c] / samples);   // white as the frame shows it, at a corner
  if (white.some((v) => v < 128)) throw new Error(`the white backdrop read back as ${white}: the frame wasn't read`);
  const img = new ImageData(W, H), d = img.data;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const j = 4 * ((H - 1 - y) * W + x), o = 4 * (y * W + x);
      let gap = 0;
      for (let c = 0; c < 3; c++) gap += (sum.w[j + c] - sum.k[j + c]) / (samples * white[c]);
      const a = Math.min(1, Math.max(0, 1 - gap / 3));
      for (let c = 0; c < 3; c++) d[o + c] = a > 0 ? Math.min(255, Math.round(sum.k[j + c] / samples / a)) : 0;
      d[o + 3] = Math.round(255 * a);
    }
  }
  const alpha = (x, y) => d[4 * (y * W + x) + 3];
  return { name, view, W, H, ...(await save(name, img)), cornerAlpha: alpha(0, 0), centerAlpha: alpha(W >> 1, H >> 1) };
}
