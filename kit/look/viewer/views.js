// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The four set views, as product photos are taken: degrees of tilt from straight down, and 1 from the front or -1 from
// behind. glTF axes: +X right, +Y up, +Z toward the player, so the top view shows the back of the object at the top.
export const VIEWS = { top: [0, 1], angled: [35, 1], side: [80, 1], back: [84, -1] };

// Where the camera stands for a view: far enough that the object's bounding sphere, times fitMargin, fills the shorter
// side of the window (aspect = width / height).
export function fitDistance({ fovYDeg, fitMargin, radius, aspect = 1 }) {
  const half = Math.atan(Math.min(1, aspect) * Math.tan((fovYDeg * Math.PI) / 360));
  return (fitMargin * radius) / Math.sin(half);
}

export function viewCamera(name, { fovYDeg, fitMargin, center, radius, aspect = 1 }) {
  if (!VIEWS[name]) throw new Error(`No view "${name}". The views are ${Object.keys(VIEWS).join(', ')}.`);
  const [tiltDeg, side] = VIEWS[name];
  const d = fitDistance({ fovYDeg, fitMargin, radius, aspect }), p = (tiltDeg * Math.PI) / 180;
  const [x, y, z] = center;
  return {
    position: [x, y + d * Math.cos(p), z + side * d * Math.sin(p)],
    target: [x, y, z],
    up: [0, Math.sin(p), -side * Math.cos(p)],   // the frame's top: toward the back, tipping up as the view tilts
  };
}
