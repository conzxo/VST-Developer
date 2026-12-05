// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The preview page, checked from inside it: the model and every material look.json names are there, the page opens on
// the studio's backdrop, the object fits the frame in all four views, the averaging settles and then stops drawing, and
// each control answers and is sent on. It stops the page's own loop and drives frame() itself. In the preview's console
// (or a browser tool):
//   await (await import('/checks/page/check_viewer.js')).default()   // -> {pass, fails, notes}
export default async function check() {
  const fails = [], notes = [], t = (ok, what) => { if (!ok) fails.push(what); };
  for (let i = 0; i < 160 && !(window.kit && window.kit.object && window.kit.scene.environment && window.kit.settle.n > 0); i++) {
    await new Promise((r) => setTimeout(r, 250));
  }
  const k = window.kit;
  if (!k || !k.object) return { pass: false, fails: ['the page never got its model (window.kit.object)'], notes };
  if (!k.scene.environment) return { pass: false, fails: ['the studio light never loaded (studio/*.hdr)'], notes };
  const { THREE, renderer, scene, camera } = k, gl = renderer.getContext();
  renderer.setAnimationLoop(null);
  try {
    // every material look.json measures is in the model
    const names = new Set();
    k.object.traverse((o) => { if (o.isMesh) names.add(o.material.name); });
    for (const m of k.look.materials) t(names.has(m), `look.json names ${m}, which no part of the model uses`);

    // the page opens on the studio's backdrop, and its CSS matches the canvas from the first frame
    k.setBackdrop('backdrop');
    const want = (k.light?.backdrop ?? k.constants.kBackdropSRGB).map((c) => Math.round(c * 255));
    const got = {}; scene.background.getRGB(got, THREE.SRGBColorSpace);
    const bg = [got.r, got.g, got.b].map((c) => Math.round(c * 255));
    t(bg.every((c, i) => Math.abs(c - want[i]) <= 1), `the backdrop is ${bg}, not the light's backdrop ${want}`);
    const css = getComputedStyle(document.body).backgroundColor.match(/\d+/g).slice(0, 3).map(Number);
    t(css.every((c, i) => Math.abs(c - want[i]) <= 1), `the page's own background is ${css}, not ${want}: it flashes`);

    // in each view the object fills a fair share of the frame and touches no edge
    const flat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    for (const name of Object.keys(k.views)) {
      k.view(name); k.orbit.update(); k.follow();
      const kept = [], hidden = [], keepBg = scene.background;
      k.object.traverse((o) => { if (o.isMesh) { kept.push([o, o.material]); o.material = flat; } });
      scene.traverse((o) => { if (o.isMesh && o.material !== flat) { hidden.push([o, o.visible]); o.visible = false; } });
      scene.background = new THREE.Color(0x000000);
      renderer.setRenderTarget(null); renderer.render(scene, camera);
      const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      for (const [o, m] of kept) o.material = m;
      for (const [o, v] of hidden) o.visible = v;
      scene.background = keepBg;
      let on = 0, edge = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (px[4 * (y * w + x)] < 128) continue;
        on++;
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1) edge++;
      }
      const share = on / (w * h);
      notes.push(`${name}: the object covers ${(100 * share).toFixed(1)} % of the frame`);
      t(share > 0.05 && share < 0.9, `${name}: the object covers ${(100 * share).toFixed(1)} % of the frame`);
      t(edge === 0, `${name}: the object touches the frame's edge (${edge} px)`);
    }

    // the averaging settles, then the page stops drawing
    k.view('angled'); k.settle.restart();
    let frames = 0;
    for (; k.settle.n < k.SETTLE && frames < 400; frames++) k.frame();
    t(k.settle.n === k.SETTLE, `the averaging never settled (${k.settle.n} of ${k.SETTLE} after ${frames} frames)`);
    const n = k.settle.n;
    k.frame(); k.frame();
    t(k.settle.n === n, 'the page keeps drawing after it settled');

    // every control answers, and its change goes to the plugin (window.kitSent without one)
    t(k.controls.length > 0 || !k.look.controls, 'look.json names a controls file, but no control was bound');
    for (const c of k.controls) {
      if (!Number.isInteger(c.param)) continue;
      const before = (window.kitSent ?? []).length, value = c.value;
      k.setValue(c, c.kind === 'knob' ? (value < 0.5 ? 0.9 : 0.1) : (value >= 0.5 ? 0 : 1));
      const sent = (window.kitSent ?? []).slice(before);
      if (typeof window.IPlugSendMsg !== 'function') {
        t(sent.some((m) => m.type === 'param' && m.param === c.param), `${c.id}: its change wasn't sent`);
      }
      k.setValue(c, value);
    }
    notes.push(`${k.controls.length} controls bound: ${k.controls.map((c) => c.id).join(', ')}`);
  } finally {
    k.view('angled'); k.settle.restart();
    renderer.setAnimationLoop(k.frame);
  }
  return { pass: fails.length === 0, fails, notes };
}
