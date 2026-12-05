// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// Each of look.json's materials, measured in all four views at once: metal can read right from one side and black or
// white from another, so one view is never enough. Each view is drawn twice, once as shown and once with each material
// in a flat color; where a material shows, its sRGB luminance (median, p10, p90) is taken. checks/luminance.py holds the
// result against look.json's targets. In the preview's console:
//   JSON.stringify((await import('/viewer/look_views.js')).default())
export default function lookViews() {
  const k = window.kit, { THREE, renderer, scene, camera } = k, gl = renderer.getContext();
  const MATS = k.look.materials;
  const read = (shown) => {
    if (shown) k.render(); else renderer.render(scene, camera);   // as shown: through the occlusion; the IDs flat
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return px;
  };
  const flat = MATS.map((_, i) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(i / MATS.length, 1, 0.5), toneMapped: false }));
  const none = new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false });
  const ids = MATS.map((_, i) => flat[i].color.clone().convertLinearToSRGB().toArray().map((c) => Math.round(c * 255)));
  const keepSettle = k.settle.enabled;
  k.settle.enabled = false;
  const out = {};
  try {
    for (const name of Object.keys(k.views)) {
      k.view(name); k.orbit.update(); k.follow();
      const shown = read(true);
      const kept = [], hidden = [], bg = scene.background;
      k.object.traverse((o) => { if (o.isMesh) { kept.push([o, o.material]); const i = MATS.indexOf(o.material.name); o.material = i < 0 ? none : flat[i]; } });
      scene.traverse((o) => { if (o.isMesh && !kept.some(([m]) => m === o)) { hidden.push([o, o.visible]); o.visible = false; } });
      scene.background = new THREE.Color(0x000000);
      const id = read(false);
      for (const [o, m] of kept) o.material = m;
      for (const [o, v] of hidden) o.visible = v;
      scene.background = bg;
      const res = {};
      MATS.forEach((m, i) => {
        const L = [];
        for (let p = 0; p < id.length; p += 4) {
          if (Math.abs(id[p] - ids[i][0]) + Math.abs(id[p + 1] - ids[i][1]) + Math.abs(id[p + 2] - ids[i][2]) > 12) continue;
          L.push((0.2126 * shown[p] + 0.7152 * shown[p + 1] + 0.0722 * shown[p + 2]) / 255);
        }
        L.sort((x, y) => x - y);
        const q = (f) => +L[Math.min(L.length - 1, Math.floor(f * L.length))].toFixed(3);
        res[m] = L.length < 50 ? null : { median: q(0.5), p10: q(0.1), p90: q(0.9), pixels: L.length };
      });
      out[name] = res;
    }
  } finally {
    k.view('angled'); k.orbit.update(); k.follow();
    k.settle.enabled = keepSettle; k.settle.restart();
  }
  return out;
}
