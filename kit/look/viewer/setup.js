// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The light a look names: look.json's "light", a file in studio/setups/ (studio/README.md). No light is pedal-top,
// today's studio: its maps are studio/'s and its key is ViewConstants.h's. Any other setup's maps are made on demand
// into studio/out/<name>/ by make_studio.py --setup <name>. Pure: the files are read through fetchJSON.

export function missingMaps(name) {
  return `This look's light, ${name}, isn't made yet. Run: python3 -I kit/look/studio/make_studio.py --setup ${name}`;
}

export async function loadSetup(look, C, { studioURL, fetchJSON }) {
  const name = look.light ?? 'pedal-top';
  if (name === 'pedal-top') {
    return {
      name,
      fill: new URL('studio_fill.hdr', studioURL),
      reflect: new URL('studio_reflect.hdr', studioURL),
      key: { dir: C.kKeyLightDir, sizeDeg: C.kKeySizeDeg, intensity: C.kKeyIntensity, distanceM: C.kKeyDistanceM },
      backdrop: C.kBackdropSRGB,
    };
  }
  const names = await fetchJSON(new URL('setups/index.json', studioURL));
  if (!names.includes(name)) throw new Error(`No setup "${name}". The setups are ${names.join(', ')}.`);
  const s = await fetchJSON(new URL(`setups/${name}.json`, studioURL));
  const key = s.lights.find((l) => l.kind === 'key');
  return {
    name,
    fill: new URL(`out/${name}/studio_fill.hdr`, studioURL),
    reflect: new URL(`out/${name}/studio_reflect.hdr`, studioURL),
    key: { dir: key.dir, sizeDeg: key.size_deg, intensity: key.intensity, distanceM: key.distance_m },
    backdrop: s.backdrop,
  };
}
