// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// Three quick plugin-window mockups (one effect, two instruments) that look nothing like the owner's hardware, built to the owner's rules, as a
// test that the rules and their checks work on looks other than the demo pedal. Each page's layout.json is measured
// from the page in a browser (window.layout() in mock.js); this test checks it is current and in line, and that the
// pages carry none of the AI tells a script can see.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkAlignment } from '../kit/look/checks/align.mjs';
import { scanTells } from '../kit/look/checks/ai-tells.mjs';
import { NEEDS_NUMPY, pyCode } from './helpers/python.mjs';

const DIR = fileURLToPath(new URL('./fixtures/look-mockups/', import.meta.url));
// Meridian is the look skill's first test after the UI style docs: designed fresh and held to navy-rack-crt.md.
// Alder is one mono synth in two finishes, after the two references the owner liked in the first hunt.
const MOCKUPS = ['tidewater-eq', 'kiln-synth', 'lattice-sampler', 'juniper-synth', 'meridian-synth', 'alder-silver', 'alder-black']; // one effect, six instruments
const read = (...p) => readFileSync(join(DIR, ...p), 'utf8');

test('there are three mockups, each a page and its measured layout', () => {
  for (const m of MOCKUPS) {
    assert.ok(existsSync(join(DIR, m, 'index.html')), `${m}/index.html`);
    assert.ok(existsSync(join(DIR, m, 'layout.json')), `${m}/layout.json`);
  }
});

for (const m of MOCKUPS) {
  test(`${m}: the layout was measured from the page as it is now`, () => {
    const html = read(m, 'index.html');
    const inPage = [...html.matchAll(/<[^>]*\bdata-kind="[^"]+"[^>]*>/g)].map((t) => t[0].match(/\bid="([^"]+)"/)?.[1]);
    assert.ok(inPage.length >= 8, `${m} has ${inPage.length} measured parts`);
    assert.ok(inPage.every(Boolean), `${m}: every measured part has an id`);
    const layout = JSON.parse(read(m, 'layout.json'));
    assert.deepEqual(layout.elements.map((e) => e.id).sort(), inPage.sort());
  });

  test(`${m}: nothing is out of line by more than 1 px`, () => {
    const layout = JSON.parse(read(m, 'layout.json'));
    assert.ok(layout.rows.length >= 2 && layout.columns.length >= 3, `${m} names its rows and columns`);
    assert.deepEqual(checkAlignment(layout, { thresholdPx: 1 }), []);
  });
}

test('the mockups carry none of the AI tells a script can see', () => {
  const files = [];
  const walk = (d) => {
    for (const f of readdirSync(d, { withFileTypes: true })) {
      if (f.isDirectory()) walk(join(d, f.name));
      else if (/\.(html|js|py|json)$/.test(f.name)) files.push({ path: join(d, f.name), text: readFileSync(join(d, f.name), 'utf8') });
    }
  };
  walk(DIR);
  assert.ok(files.length >= 7, `${files.length} files`);
  assert.deepEqual(scanTells(files), []);
});

test('the mockups load nothing from outside their folder and no 3D', () => {
  for (const m of MOCKUPS) {
    const html = read(m, 'index.html');
    assert.doesNotMatch(html, /https?:|file:|three|\.glb/, m);
  }
});

for (const m of MOCKUPS) {
  test(`${m}: the 3D model for the workshop has every knob, fader and switch the page has`, () => {
    const look = JSON.parse(read(m, 'look.json'));
    assert.ok(existsSync(join(DIR, m, look.model)), `${m}: ${look.model}; run build_mockups.py in Blender`);
    const controls = JSON.parse(read(m, look.controls)).controls.map((c) => c.id);
    const layout = JSON.parse(read(m, 'layout.json'));
    const moving = layout.elements.filter((e) => ['knob', 'fader', 'switch'].includes(e.kind)).map((e) => e.id);
    assert.deepEqual(moving.filter((id) => !controls.includes(id)), []);
    const octaves = Number(read(m, 'index.html').match(/data-octaves="(\d)"/)?.[1] ?? 0);
    if (octaves) assert.equal(controls.filter((c) => c.startsWith('key_')).length, 12 * octaves + 1);
    const wheels = layout.elements.filter((e) => e.kind === 'wheel').map((e) => e.id);
    assert.deepEqual(wheels.filter((id) => !controls.includes(id)), [], `${m}: every wheel is a control`);
  });
}

// The owner, 2026-12-04, on the first 3D builds: "the ui is a flat slab.... the keyboards body has no depth unlike a real
// keyboard..... the filter graph does not appear as a screen ... piano keys aren't glossy and have little to no depth.....
// no shadows per key no real press down quality", then "knob dials have no grippy edges like most hardware". So each
// model is measured as hardware: a deep chassis, screens behind glass, knobs with a rounded grip, and on the instruments
// a keyboard body with angled cheeks and full-depth, glossy, gapped keys that dip like real ones. glTF is Y-up, meters;
// the window's top edge (the back of the unit) is -Z.
const KNOBS = { 'tidewater-eq': true, 'kiln-synth': true, 'lattice-sampler': false, 'juniper-synth': true, 'meridian-synth': true, 'alder-silver': true, 'alder-black': true };
const KEYS = { 'tidewater-eq': false, 'kiln-synth': true, 'lattice-sampler': true, 'juniper-synth': true, 'meridian-synth': true, 'alder-silver': true, 'alder-black': true };
const CHECKS = fileURLToPath(new URL('../kit/look/checks/', import.meta.url));

for (const m of MOCKUPS) {
  test(`${m}: the model is built like hardware, not a flat slab`, { skip: NEEDS_NUMPY }, () => {
    const layout = JSON.parse(read(m, 'layout.json'));
    const displays = layout.elements.filter((e) => e.kind === 'display' || e.kind === 'menu').map((e) => e.id);
    const knobs = layout.elements.filter((e) => e.kind === 'knob').map((e) => e.id);
    const controls = JSON.parse(read(m, 'out/controls.json')).controls;
    const r = pyCode(`
import sys; sys.path.insert(0, ${JSON.stringify(CHECKS)})
import numpy as np
from _glb import read_glb, node_points, material_points, world_matrices
doc, binary = read_glb(${JSON.stringify(join(DIR, m, 'out/model.glb'))})
mats = {x["name"]: x for x in doc["materials"]}
mm = lambda v: v * 1000
body = material_points(doc, binary, "mat_panel")
depth = mm(body[:, 1].max() - body[:, 1].min())
assert depth >= ${KEYS[m] ? 40 : 30}, ("chassis depth mm", depth)
for d in ${JSON.stringify(displays)}:
    g = node_points(doc, binary, d + "_glass")
    assert g is not None, (d, "has no glass")
    gm = [x for x in doc["meshes"][[n for n in doc["nodes"] if n.get("name") == d + "_glass"][0]["mesh"]]["primitives"]][0]
    assert "KHR_materials_transmission" in doc["materials"][gm["material"]].get("extensions", {}), (d, "glass is not clear")
    b = node_points(doc, binary, d + "_bezel")
    assert b is not None and mm(b[:, 1].max()) > 0.5, (d, "no raised bezel")
    assert mm(g[:, 1].max()) < 0, (d, "glass sits proud of the panel; a screen is set in")
assert max(mats["mat_trace"].get("emissiveFactor", [0, 0, 0])) > 0, "the screen's trace is not lit"
for k in ${JSON.stringify(knobs)}:
    p = node_points(doc, binary, k + "_grip")
    assert p is not None, (k, "has no grip")
    c = p[:, [0, 2]].mean(axis=0)
    y = p[:, 1]
    band = p[y < y.min() + 0.25 * np.ptp(y)]   # the grip is a ring of fluted sides; its lower loop is the full profile
    a = np.arctan2(band[:, 2] - c[1], band[:, 0] - c[0])
    rad = np.hypot(band[:, 0] - c[0], band[:, 2] - c[1])
    bins = np.full(360, np.nan)
    for i, v in zip(((a + np.pi) / (2 * np.pi) * 360).astype(int) % 360, rad):
        bins[i] = v if np.isnan(bins[i]) else max(bins[i], v)
    bins = np.where(np.isnan(bins), np.nanmean(bins), bins)
    hi = bins > np.mean(bins)
    ridges = int(np.sum(hi & ~np.roll(hi, 1)))
    groove = mm(np.ptp(bins))
    assert ridges >= 18, (k, "ridges", ridges)
    assert 0.3 <= groove <= 1.5, (k, "groove depth mm", groove)
    tall = mm(np.ptp(y)) / mm(2 * rad.max())
    assert tall >= 0.6, (k, "a squat knob: grip height / width", round(tall, 2))
    top_band = p[y > y.max() - 0.25 * np.ptp(y)]
    top_r = np.hypot(top_band[:, 0] - c[0], top_band[:, 2] - c[1]).max()
    assert top_r < rad.max() - 0.0003, (k, "the grip is not tapered")
if ${KEYS[m] ? 'True' : 'False'}:
    for side in ("cheek_l", "cheek_r"):
        c = node_points(doc, binary, side)
        assert c is not None, side
        back = c[c[:, 2] < c[:, 2].min() + 0.01]
        front = c[c[:, 2] > c[:, 2].max() - 0.01]
        assert mm(back[:, 1].max() - front[:, 1].max()) >= 10, (side, "is not a wedge")
    w0, w1 = node_points(doc, binary, "key_w0_mesh"), node_points(doc, binary, "key_w1_mesh")
    b0 = node_points(doc, binary, "key_b0_mesh")
    assert mm(np.ptp(w0[:, 1])) >= 15, ("white key thickness", mm(np.ptp(w0[:, 1])))
    # The white keyboard study: keys about 20 mm below the panel under a sloped hood, and long. A real white key shows
    # about five times its width; stubby keys are what make an instrument read as a toy.
    assert mm(w0[:, 1].max()) <= -18, ("white keys sit too high under the panel, mm", mm(w0[:, 1].max()))
    pitch = np.mean(w1[:, 0]) - np.mean(w0[:, 0])
    assert np.ptp(w0[:, 2]) >= 5 * pitch, ("stubby keys: length / pitch", round(np.ptp(w0[:, 2]) / pitch, 2))
    piv = world_matrices(doc)["key_w0"][1][:3, 3]
    dip = mm((w0[:, 2].max() - piv[2]) * np.sin(np.radians(${JSON.stringify(controls.find((c) => c.id === 'key_w0')?.pressDeg ?? 0)})))
    assert 8 <= dip <= 12, ("a white key's front dips mm", round(dip, 1))
    hood = node_points(doc, binary, "hood")
    assert hood is not None, "no hood over the key backs"
    assert hood[:, 2].max() > w0[:, 2].min() + 0.002, "the hood does not reach over the key backs"
    assert mm(b0[:, 1].max() - w0[:, 1].max()) >= 9, ("black key rise", mm(b0[:, 1].max() - w0[:, 1].max()))
    top = b0[b0[:, 1] > b0[:, 1].max() - 0.0005]
    bot = b0[b0[:, 1] < b0[:, 1].min() + 0.0005]
    assert mm(np.ptp(bot[:, 0]) - np.ptp(top[:, 0])) >= 1, "black keys are not tapered"
    fz = w0[:, 2].max()
    front0 = w0[w0[:, 2] > fz - 0.01]
    front1 = w1[w1[:, 2] > fz - 0.01]
    assert mm(front1[:, 0].min() - front0[:, 0].max()) >= 0.8, "no gap between white keys"
    backw = w1[w1[:, 2] < w1[:, 2].min() + 0.01]
    assert mm(np.ptp(front1[:, 0]) - np.ptp(backw[:, 0])) >= 3, "white keys are not cut around the black keys"
    for k in ("mat_white", "mat_black"):
        pbr = mats[k].get("pbrMetallicRoughness", {})
        assert pbr.get("roughnessFactor", 1) <= 0.2, (k, "is not glossy")
        assert "KHR_materials_clearcoat" in mats[k].get("extensions", {}), (k, "has no clear coat")
`);
    assert.equal(r.status, 0, r.stderr);
    for (const c of controls.filter((c) => c.kind === 'key')) assert.ok(c.pressDeg > 0, `${c.id} does not dip`);
  });
}

// The navy style's one accent: a single knob with an orange cap among the cream ones (navy-rack-crt.md).
// The owner, 2026-12-04, of the orange-capped Ensemble knob: "I also don't like the style of the ensemble knob", then
// "Same as the others".
test('meridian-synth: every knob wears the same cream cap, with no accent', { skip: NEEDS_NUMPY }, () => {
  const r = pyCode(`
import sys; sys.path.insert(0, ${JSON.stringify(CHECKS)})
from _glb import read_glb
doc, _ = read_glb(${JSON.stringify(join(DIR, 'meridian-synth', 'out/model.glb'))})
names = [doc["materials"][p["material"]]["name"] for n in doc["nodes"] if n.get("name", "").endswith("_cap")
         for p in doc["meshes"][n["mesh"]]["primitives"]]
assert names and set(names) == {"mat_cap"}, set(names)
`);
  assert.equal(r.status, 0, r.stderr);
});

// The owner, 2026-12-04: "this style of switch is horrible a flat rectangle that tilts side to side? really?" A switch
// is a real part: a slim bat lever on a threaded bushing and nut, thrown toward or away from the player.
const SWITCHED = ['kiln-synth', 'lattice-sampler', 'juniper-synth'];
for (const m of SWITCHED) {
  test(`${m}: every switch is a bat toggle on a bushing, thrown toward the player, and none is a flat rocker`, { skip: NEEDS_NUMPY }, () => {
    const toggles = JSON.parse(read(m, 'out/controls.json')).controls.filter((c) => c.kind === 'toggle').map((c) => c.node);
    assert.ok(toggles.length > 0, `${m}: no toggles`);
    const r = pyCode(`
import sys, math; sys.path.insert(0, ${JSON.stringify(CHECKS)})
from _glb import read_glb
doc, _ = read_glb(${JSON.stringify(join(DIR, m, 'out/model.glb'))})
names = [n.get("name", "") for n in doc["nodes"]]
assert not [n for n in names if "rocker" in n], [n for n in names if "rocker" in n]
for t in ${JSON.stringify(toggles)}:
    for part in ("_bat", "_bushing", "_nut"):
        assert t + part in names, t + part + " missing"
    q = doc["nodes"][names.index(t)].get("rotation", [0, 0, 0, 1])
    # the viewer leans a toggle about its node's Z; turned a quarter about up, that axis runs across the panel
    assert abs(abs(q[1]) - math.sqrt(0.5)) < 1e-3, (t, q)
`);
    assert.equal(r.status, 0, r.stderr);
  });
}

// The owner, 2026-12-04: "Hold should be a button with an led either above it or below it", and "octave should be 2
// hardware arrow looking buttons one for down and one for up with the label octave below it and an led indicator off
// when normal octave and lit when the octave is changed".
for (const m of ['meridian-synth', 'alder-silver', 'alder-black']) test(`${m}: Hold is a latching button and Octave two arrow buttons, each with an LED above`, { skip: NEEDS_NUMPY }, () => {
  const controls = JSON.parse(read(m, 'out/controls.json')).controls;
  const by = (id) => controls.find((c) => c.id === id);
  assert.ok(!controls.some((c) => c.kind === 'toggle'), 'no switches left');
  assert.equal(by('b_hold')?.kind, 'footswitch', 'Hold presses and latches');
  assert.equal(by('oct')?.kind, 'stepper');
  assert.equal(by('oct').positions, 5);
  assert.equal(by('oct').value, 0.5, 'the normal octave');
  assert.deepEqual([by('b_oct_dn')?.kind, by('b_oct_dn')?.steps, by('b_oct_dn')?.by], ['button', 'oct', -1]);
  assert.deepEqual([by('b_oct_up')?.kind, by('b_oct_up')?.steps, by('b_oct_up')?.by], ['button', 'oct', 1]);
  const ledFor = (id) => controls.find((c) => c.kind === 'led' && c.follows === id);
  assert.ok(ledFor('b_hold') && !ledFor('b_hold').lit, 'the Hold LED lights while Hold is on');
  assert.equal(ledFor('oct')?.lit, 'off-center', 'the Octave LED lights once the octave is moved');
  const els = JSON.parse(read(m, 'layout.json')).elements;
  const at = (id) => els.find((e) => e.id === id);
  assert.ok(at(ledFor('b_hold').id).y + at(ledFor('b_hold').id).h <= at('b_hold').y, 'the Hold LED sits above it');
  assert.ok(at(ledFor('oct').id).y + at(ledFor('oct').id).h <= at('b_oct_dn').y, 'the Octave LED sits above the pair');
  assert.ok(at('b_oct_dn').x + at('b_oct_dn').w <= at('b_oct_up').x, 'down is left of up');
  assert.ok(at('n_oct').y >= at('b_oct_dn').y + at('b_oct_dn').h, 'the label is below the pair');
  const r = pyCode(`
import sys; sys.path.insert(0, ${JSON.stringify(CHECKS)})
from _glb import read_glb
doc, _ = read_glb(${JSON.stringify(join(DIR, m, 'out/model.glb'))})
nodes = {n.get("name"): n for n in doc["nodes"]}
def mats(name):
    n = nodes[name]
    kids = [doc["nodes"][c] for c in n.get("children", [])] + [n]
    return [doc["materials"][p["material"]]["name"] for k in kids if "mesh" in k for p in doc["meshes"][k["mesh"]]["primitives"]]
for led in (${JSON.stringify(ledFor('b_hold')?.node)}, ${JSON.stringify(ledFor('oct')?.node)}):
    assert "mat_led" in mats(led), (led, mats(led))
for b in ("b_oct_dn", "b_oct_up"):
    assert b + "_arrow" in nodes, b + " has no arrow"
# The arrow's tip is the single corner at one end: down's points toward the player (+z here: page y runs to the player)
from _glb import node_points
for b, toward in (("b_oct_dn", 1), ("b_oct_up", -1)):
    zs = [round(float(p[2]) * toward, 5) for p in node_points(doc, _, b + "_arrow")]
    tip = max(zs)
    assert sum(1 for z in zs if abs(z - tip) < 1e-4) < sum(1 for z in zs if abs(z - min(zs)) < 1e-4), (b, "points the wrong way")
`);
  assert.equal(r.status, 0, r.stderr);
});

// The owner, 2026-12-05, after round 1 of the hunt: "I really like the MFB and Korg Minilogue designs", then "can you
// build me the 2 styles for our vst?". One instrument, two finishes: light brushed aluminum with dark metal ends, and
// black between walnut end panels; chunky black knobs with white pointer lines in both.
test('the wheel labels read against the dark wheel plate', () => {
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const lum = (h) => { const [r, g, b] = hex(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  for (const m of MOCKUPS) {
    const html = read(m, 'index.html');
    const plate = html.match(/\.wheels \{[^}]*background: (#[0-9a-f]{6})/)?.[1];
    if (!plate) continue;
    const own = html.match(/\.wheels \.name \{[^}]*?color: (#[0-9a-f]{6})/)?.[1];
    const ink = own ?? html.match(/\.window \{[^}]*?[^-]color: (#[0-9a-f]{6})/)[1];
    assert.ok(ratio(ink, plate) >= 4.5, `${m}: wheel labels ${ink} on ${plate}`);
  }
});

test('silver alder: the wheel labels in the model are light ink', { skip: NEEDS_NUMPY }, () => {
  const r = pyCode(`
import sys; sys.path.insert(0, ${JSON.stringify(CHECKS)})
from _glb import read_glb
doc, _ = read_glb(${JSON.stringify(DIR)} + "alder-silver/out/model.glb")
mats = {x["name"]: x.get("pbrMetallicRoughness", {}).get("baseColorFactor") for x in doc["materials"]}
c = mats.get("mat_plate_ink")
assert c and 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] > 0.5, ("light ink on the wheel plate", c)
`);
  assert.equal(r.status, 0, r.stderr);
});

test('silver alder: bare metal, no plastic gloss, and a dark slot over the keys', { skip: NEEDS_NUMPY }, () => {
  const r = pyCode(`
import sys; sys.path.insert(0, ${JSON.stringify(CHECKS)})
from _glb import read_glb
doc, _ = read_glb(${JSON.stringify(DIR)} + "alder-silver/out/model.glb")
mats = doc["materials"]
lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
panel = next(m for m in mats if m["name"] == "mat_panel")
assert "KHR_materials_clearcoat" not in panel.get("extensions", {}), "a clear coat reads as plastic"
node = next(n for n in doc["nodes"] if n.get("name") == "hood")
hood = mats[doc["meshes"][node["mesh"]]["primitives"][0]["material"]]
assert hood["name"] != "mat_panel", "the hood is not the panel's metal"
assert lum(hood["pbrMetallicRoughness"]["baseColorFactor"]) < 0.1, ("a dark slot over the keys", hood)
`);
  assert.equal(r.status, 0, r.stderr);
});

test('alder: one instrument in two finishes', { skip: NEEDS_NUMPY }, () => {
  const ids = (m) => JSON.parse(read(m, 'out/controls.json')).controls.map((c) => c.id).sort();
  assert.deepEqual(ids('alder-silver'), ids('alder-black'), 'the same controls');
  const boxes = (m) => JSON.parse(read(m, 'layout.json')).elements.map((e) => [e.id, e.x, e.y, e.w, e.h].join());
  assert.deepEqual(boxes('alder-silver'), boxes('alder-black'), 'the same layout');
  const r = pyCode(`
import sys; sys.path.insert(0, ${JSON.stringify(CHECKS)})
from _glb import read_glb
def mats(m):
    doc, _ = read_glb(${JSON.stringify(DIR)} + m + "/out/model.glb")
    return {x["name"]: x.get("pbrMetallicRoughness", {}) for x in doc["materials"]}
lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
silver, black = mats("alder-silver"), mats("alder-black")
assert silver["mat_panel"].get("metallicFactor", 1) >= 0.9, "silver panel is metal"
assert lum(silver["mat_panel"]["baseColorFactor"]) > 0.45, ("silver panel is light", silver["mat_panel"])
assert lum(black["mat_panel"]["baseColorFactor"]) < 0.02, ("black panel is black", black["mat_panel"])
wood = black["mat_cheek"]
r_, g_, b_ = wood["baseColorFactor"][:3]
assert wood.get("metallicFactor", 1) == 0 and r_ > g_ > b_ and r_ < 0.3, ("walnut end panels", wood)
assert silver["mat_cheek"].get("metallicFactor", 1) >= 0.9, "silver's ends are metal"
for m in (silver, black):
    assert lum(m["mat_cap"]["baseColorFactor"]) < 0.02, "black knob caps"
    assert lum(m["mat_line"]["baseColorFactor"]) > 0.7, "white pointer lines"
`);
  assert.equal(r.status, 0, r.stderr);
});

// Plan 2c, Task 5: Alder in the lighting setups made for its finishes, held to what the owner asked of the silver:
// never blown white from the top, never dull from the front, a falloff between views.
test('silver alder is lit by clean-product, and its targets keep it off the glare', () => {
  const look = JSON.parse(read('alder-silver', 'look.json'));
  assert.equal(look.light, 'clean-product');
  const t = look.targets.mat_panel;
  assert.ok(t.top <= 0.85, `top ${t.top}`);
  assert.ok(t.angled >= 0.5, `angled ${t.angled}`);
  // The side view's panel pixels are mostly the front face, which faces up there: the falloff is read in one view.
  assert.ok(look.spread.mat_panel.top >= 0.04, `a falloff across the top view: ${look.spread.mat_panel.top}`);
});

// The owner turned down warm-studio's bronze cast on black Alder (2026-12-05) and liked it under clean-product.
test('black alder is lit by clean-product, neutral, with its panel measured in every view', () => {
  const look = JSON.parse(read('alder-black', 'look.json'));
  assert.equal(look.light, 'clean-product');
  assert.deepEqual(look.materials, ['mat_panel']);
  for (const v of ['top', 'angled', 'side', 'back']) {
    const x = look.targets.mat_panel[v];
    assert.ok(x > 0 && x < 0.1, `${v} ${x}: black reads black, never gray`);
  }
});

// Plan 2c Task 8: the builder takes named finishes (kit/look/finishes.json) as well as the old tuples.
const panelOf = (m) => `
import sys; sys.path.insert(0, ${JSON.stringify(CHECKS)})
from _glb import read_glb
doc, _ = read_glb(${JSON.stringify(DIR)} + "${m}/out/model.glb")
ids = [i for i, x in enumerate(doc["materials"]) if x["name"] == "mat_panel"]
assert len(ids) == 1, ids
panel = doc["materials"][ids[0]]
prims = [p for mesh in doc["meshes"] for p in mesh["primitives"] if p.get("material") == ids[0]]
`;

// The owner, 2026-12-05: "I don't think the actual minilogue has a brushed look.... I think its more grained";
// the maker's design page says a coarse blasted finish, and its photo's panel reads 0.59 from the top.
test('silver alder\'s panel is blasted aluminum, grained with no direction', { skip: NEEDS_NUMPY }, () => {
  const r = pyCode(panelOf('alder-silver') + `
ext = panel.get("extensions", {})
assert "KHR_materials_anisotropy" not in ext, ("no brushing", ext)
assert abs(panel["pbrMetallicRoughness"]["roughnessFactor"] - 0.42) <= 0.01, panel["pbrMetallicRoughness"]
assert "normalTexture" in panel, "a normal map"
assert panel.get("pbrMetallicRoughness", {}).get("metallicFactor", 1) == 1, "metal"
assert "KHR_materials_clearcoat" not in ext, "no coat"
`);
  assert.equal(r.status, 0, r.stderr);
});

test('mapped panels carry UVs and tangents', { skip: NEEDS_NUMPY }, () => {
  const r = pyCode(panelOf('alder-silver') + `
assert prims, "the panel is used"
for p in prims:
    assert "TANGENT" in p["attributes"] and "TEXCOORD_0" in p["attributes"], p["attributes"].keys()
`);
  assert.equal(r.status, 0, r.stderr);
});

test('old tuple specs still build the same', { skip: NEEDS_NUMPY }, () => {
  const r = pyCode(panelOf('alder-black') + `
pbr = panel["pbrMetallicRoughness"]
assert abs(pbr["roughnessFactor"] - 0.48) < 1e-3 and abs(pbr.get("metallicFactor", 1) - 0.5) < 1e-3, pbr
`);
  assert.equal(r.status, 0, r.stderr);
});
