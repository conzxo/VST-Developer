// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The live preview. One object (look.json's model) on a lit paper in the studio (ViewConstants.h; studio/'s files), framed
// as a product photo. The camera and the light stay put and the object turns under them, so every side shows in the same
// light, as a photographer turns a product on the table. Its controls work: a knob turns with a drag up or down (shift:
// fine), a toggle steps one position a click, a footswitch is pressed. In the plugin window (its own page, or
// ?plugin=1) they drive the plugin through the bridge, and the plugin moves them back. window.kit is for the checks (checks/page/) and the console.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ConvexHull } from 'three/addons/math/ConvexHull.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { loadConstants } from './constants.js';
import { VIEWS, fitDistance as fitFor } from './views.js';
import { knobDrag, toggleNext, hitTest, faderOffset, keyTip, wheelTurn, stepValue, ledLit } from './controls.js';
import { createBridge } from './bridge.js';
import { loadSetup, missingMaps } from './setup.js';

const query = new URLSearchParams(location.search);
const PLUGIN = query.has('plugin') || document.documentElement.dataset.host === 'plugin';
const LOOK_URL = query.has('look') ? new URL(query.get('look'), location.href) : new URL('../look.json', import.meta.url);
const fresh = (url) => { const u = new URL(url); u.searchParams.set('t', Date.now()); return u; };   // never a cached copy

const C = await loadConstants(new URL('../ViewConstants.h', import.meta.url));
const look = await fetch(fresh(LOOK_URL), { cache: 'no-store' }).then((r) => {
  if (!r.ok) throw new Error(`No look.json at ${LOOK_URL.pathname}. Copy the kit's, or pass ?look=<path>.`);
  return r.json();
});
const MODEL = new URL(look.model, LOOK_URL), CONTROLS = look.controls ? new URL(look.controls, LOOK_URL) : null;
const STUDIO = new URL('../studio/', import.meta.url);
// The light the look names (setup.js): its two maps, its key and its backdrop. No light is pedal-top, today's studio.
const LIGHT = await loadSetup(look, C, { studioURL: STUDIO, fetchJSON: (u) => fetch(fresh(u), { cache: 'no-store' }).then((r) => r.json()) });
const AO_SKIP = look.aoSkip ?? ['toggle_', 'footswitch_'];

const FOV = C.kFovYDeg, MARGIN = C.kFitMargin, BACKDROP = LIGHT.backdrop;
const KEY_DIR = new THREE.Vector3(...LIGHT.key.dir).normalize(), KEY_D = LIGHT.key.distanceM;
const KEY_R = KEY_D * Math.sin(THREE.MathUtils.degToRad(LIGHT.key.sizeDeg) / 2), KEY_I = LIGHT.key.intensity;
const IBL = C.kIblStrength, FLOOR = C.kFloorAlbedo;
const FADE = [0.15, 0.45];        // the paper turns into the backdrop between these radii (m), past the top view's edge
const SHADOW_REACH = 0.14;        // the key's shadow map covers this far (m) round the object's top at its distance
// Both are a pedal's; a bigger object (a whole synth) stretches them with its size, or its shadow runs off the map's edge.
const fade = { value: new THREE.Vector2(...FADE) };
const reachFor = (r) => Math.max(SHADOW_REACH, r * 1.6);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.toneMapping = THREE.NeutralToneMapping;   // Khronos PBR Neutral, as Blender and the plugin
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;       // its filter is replaced by PCSS below
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();

// The studio's diffuse light as its irradiance in spherical harmonics (9 terms), not three.js's blurred-map lookup, which
// undercounts lamps low on the horizon when the ceiling is dark (it left a painted top 18 % darker than Blender lights it).
// The map still gives every reflection.
const studioSH = { value: Array.from({ length: 9 }, () => new THREE.Vector3()) };
THREE.ShaderChunk.lights_pars_begin += '\nuniform vec3 uStudioSH[ 9 ];\n';
THREE.ShaderChunk.lights_fragment_maps = THREE.ShaderChunk.lights_fragment_maps.replace(
  'iblIrradiance += getIBLIrradiance( geometryNormal );',
  'iblIrradiance += max( shGetIrradianceAt( inverseTransformDirection( geometryNormal, viewMatrix ), uStudioSH ), 0.0 );');
const useStudioSH = (sh) => { sh.uniforms.uStudioSH = studioSH; };

// The key: a softbox, a sphere of radius KEY_R, KEY_D from the object's top back along the setup's key direction. three.js lights a
// surface from it as from a point at its center (candela = Blender's watts / 4 pi) and its size goes into the shadows
// (PCSS below). Its shine is the disc in studio_reflect.hdr, so the key itself adds none: a point's highlight on metal
// would be a pinpoint, where a softbox is what real chrome mirrors.
THREE.ShaderChunk.lights_physical_pars_fragment = (() => {
  const c = THREE.ShaderChunk.lights_physical_pars_fragment;
  const shine = '\treflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );\n';
  if (!c.includes(shine)) throw new Error('three.js changed RE_Direct_Physical: the key would shine twice');
  return c.replace(shine, '');
})();
const key = new THREE.SpotLight(0xffffff, KEY_I, 0, 1.5, 0.02, 2);   // a cone wide enough never to show
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.near = 0.4;
key.shadow.camera.far = 1.4;
key.shadow.bias = 0;                                                  // PCSS follows each receiver's plane instead
scene.add(key, key.target);

// The paper under the object, lit like it, so its shadow and the backdrop's gradient come out of the light. Far out it
// turns into the backdrop color, where the low views see the horizon.
const bgDisplay = { value: new THREE.Vector3() };
const floor = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }));
floor.name = 'kit_floor';
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
floor.material.onBeforeCompile = (sh) => {
  useStudioSH(sh);
  sh.uniforms.uBg = bgDisplay;
  sh.uniforms.uFade = fade;
  sh.vertexShader = 'varying vec3 vFloorWorld;\n' + sh.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\n  vFloorWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = 'varying vec3 vFloorWorld;\nuniform vec3 uBg;\nuniform vec2 uFade;\n' + sh.fragmentShader.replace(
    '#include <colorspace_fragment>', '#include <colorspace_fragment>\n  gl_FragColor.rgb = mix(gl_FragColor.rgb, uBg, ' +
    'smoothstep(uFade.x, uFade.y, length(vFloorWorld.xz)));');
};
scene.add(floor);

// Soft shadows from the key's size (PCSS): a blocker search over the part of the shadow map the light's disc can be hidden
// by, then a filter as wide as the penumbra the blockers' distance makes. Every comparison follows the receiver's own
// plane (its flat normal), so a surface the key lights at a slant doesn't shadow itself.
function patchShadows(k) {
  const f = (x) => x.toFixed(6), v = (a) => `vec3(${f(a.x)}, ${f(a.y)}, ${f(a.z)})`;
  const pcss = `
	#define KEY_N ${f(k.near)}
	#define KEY_F ${f(k.far)}
	#define KEY_TAN ${f(k.tan)}
	#define KEY_R ${f(k.radius)}
	#define KEY_ZMIN ${f(k.zmin)}
	vec3 pcssNormal;
	float pcssDepth( sampler2D map, vec2 uv ) {
		float d = unpackRGBAToDepth( texture2D( map, uv ) );
		return KEY_N * KEY_F / ( KEY_F - d * ( KEY_F - KEY_N ) );
	}
	vec2 pcssDisc( int i, int n, float turn ) {
		float t = float( i ) * 2.39996323 + turn;
		return sqrt( ( float( i ) + 0.5 ) / float( n ) ) * vec2( cos( t ), sin( t ) );
	}
	float pcssShadow( sampler2D map, vec4 sc ) {
		float zr = KEY_N * KEY_F / ( KEY_F - sc.z * ( KEY_F - KEY_N ) );
		vec3 n = pcssNormal;
		float na = dot( n, ( viewMatrix * vec4( ${v(k.axis)}, 0.0 ) ).xyz );
		if ( na > - 0.02 ) return 1.0;
		float span = 2.0 * zr * KEY_TAN;
		vec2 slope = - span * vec2( dot( n, ( viewMatrix * vec4( ${v(k.xs)}, 0.0 ) ).xyz ),
		                            dot( n, ( viewMatrix * vec4( ${v(k.ys)}, 0.0 ) ).xyz ) ) / na;
		float turn = 6.2831853 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
		float search = KEY_R * ( zr - KEY_ZMIN ) / ( KEY_ZMIN * span );
		if ( search <= 0.0 ) return 1.0;
		float sum = 0.0, count = 0.0;
		for ( int i = 0; i < 24; i ++ ) {
			vec2 o = pcssDisc( i, 24, turn ) * search;
			float zb = pcssDepth( map, sc.xy + o );
			if ( zb < zr + dot( slope, o ) - 0.0004 ) { sum += zb; count += 1.0; }
		}
		if ( count == 0.0 ) return 1.0;
		float zb = sum / count;
		float pen = min( KEY_R * ( zr - zb ) / ( zb * span ), search );
		float lit = 0.0;
		for ( int i = 0; i < 48; i ++ ) {
			vec2 o = pcssDisc( i, 48, turn + 1.0 ) * pen;
			lit += step( zr + dot( slope, o ) - 0.0004, pcssDepth( map, sc.xy + o ) );
		}
		return lit / 48.0;
	}
`;
  const SC = THREE.ShaderChunk;
  SC.shadowmap_pars_fragment = SC.shadowmap_pars_fragment.replace('#ifdef USE_SHADOWMAP', '#ifdef USE_SHADOWMAP' + pcss)
    .replace('#if defined( SHADOWMAP_TYPE_PCF )',
             'return mix( 1.0, pcssShadow( shadowMap, shadowCoord ), shadowIntensity );\n\t\t#if defined( SHADOWMAP_TYPE_PCF )');
  SC.lights_fragment_begin = '#ifdef USE_SHADOWMAP\n\tpcssNormal = normalize( cross( dFdx( vViewPosition ), ' +
    'dFdy( vViewPosition ) ) );\n#endif\n' + SC.lights_fragment_begin;
}

// The key's place and its shadow camera, from the object's top; the shadow code gets their numbers before anything is
// drawn, once (a shader patched twice would carry two copies).
let patched = false;
function placeKey(box) {
  const center = new THREE.Vector3(0, -box.min.y, 0);
  key.position.copy(center).addScaledVector(KEY_DIR, -KEY_D);
  key.target.position.copy(center);
  key.shadow.focus = Math.atan(reachFor(radius) / KEY_D) / key.angle;
  fade.value.set(Math.max(FADE[0], radius * 1.6), Math.max(FADE[1], radius * 4));
  key.updateMatrixWorld();
  key.target.updateMatrixWorld();
  key.shadow.updateMatrices(key);
  if (patched) return;
  const cam = key.shadow.camera, m = cam.matrixWorld.elements;
  const axis = new THREE.Vector3(-m[8], -m[9], -m[10]).normalize();
  const zmin = new THREE.Vector3().sub(key.position).dot(axis) - radius;   // the nearest a blocker can be, any turn
  patchShadows({ near: cam.near, far: cam.far, tan: Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), radius: KEY_R,
                 zmin, axis, xs: new THREE.Vector3(m[0], m[1], m[2]).normalize(),
                 ys: new THREE.Vector3(m[4], m[5], m[6]).normalize() });
  patched = true;
}

// The backdrop: the studio's unless another is picked. The paper takes the picked color where the studio's backdrop
// shows its own (its albedo scaled by the pick over the backdrop), so its shadow and gradient stay; the bar's text and
// rings turn light on a dark backdrop.
const BACKDROP_LINEAR = new THREE.Color().setRGB(...BACKDROP, THREE.SRGBColorSpace);
const BACKDROP_HEX = '#' + BACKDROP_LINEAR.getHexString(THREE.SRGBColorSpace);
const swatches = [...document.querySelectorAll('.swatch[data-bg]')];
document.querySelector('[data-bg="backdrop"]')?.style.setProperty('--sw', BACKDROP_HEX);
const luminance = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;   // c in linear light, as three.js keeps it
function setBackdrop(choice) {
  if (choice !== 'backdrop' && !/^#[0-9a-f]{6}$/i.test(choice)) choice = 'backdrop';
  const hex = choice === 'backdrop' ? BACKDROP_HEX : choice.toLowerCase();
  scene.background = new THREE.Color(hex);
  const c = scene.background, b = BACKDROP_LINEAR, shown = {};
  floor.material.color.setRGB(Math.min(1, FLOOR * c.r / b.r), Math.min(1, FLOOR * c.g / b.g), Math.min(1, FLOOR * c.b / b.b));
  c.getRGB(shown, THREE.SRGBColorSpace);
  bgDisplay.value.set(shown.r, shown.g, shown.b);
  const y = luminance(c), dark = 1.05 / (y + 0.05) > (y + 0.05) / 0.0907;   // white's contrast against it, over the ink's
  const css = document.documentElement.style;
  css.setProperty('--bg', hex);
  css.setProperty('--muted', dark ? '#d3dbe1' : '#4b5761');
  css.setProperty('--ring', dark ? '#ffffff' : '#2b3b45');
  css.setProperty('--edge', dark ? 'rgba(255, 255, 255, 0.4)' : 'rgba(43, 59, 69, 0.3)');
  for (const s of swatches) s.setAttribute('aria-pressed', String(s.dataset.bg === choice));
  try { localStorage.setItem('kit.backdrop', choice); } catch { /* a private window keeps nothing */ }
}
for (const s of swatches) s.onclick = () => setBackdrop(s.dataset.bg);
let savedBackdrop = 'backdrop';
try { savedBackdrop = localStorage.getItem('kit.backdrop') || 'backdrop'; } catch { /* a private window */ }
setBackdrop(PLUGIN ? 'backdrop' : savedBackdrop);

// The object turns, the camera doesn't: a drag moves an orbit rig that isn't drawn, and the object turns the other way
// about the rig's target, so the camera, looking straight down with the object's back at the top, sees it as the rig
// would. The key and the studio stay put; the paper stays flat under the object's lowest point (its convex hull's).
const camera = new THREE.PerspectiveCamera(FOV, 1, 0.001, 10);
const rig = new THREE.PerspectiveCamera(FOV, 1, 0.001, 10);
const orbit = new OrbitControls(rig, renderer.domElement);
orbit.enableDamping = true;
const TOP_Q = new THREE.Quaternion().setFromRotationMatrix(
  new THREE.Matrix4().lookAt(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), new THREE.Vector3(0, 0, -1)));
const turn = new THREE.Quaternion(), tmp = new THREE.Vector3();
let hull = [];
function follow() {
  turn.copy(TOP_Q).multiply(rig.quaternion.clone().invert());
  const t = orbit.target, d = rig.position.distanceTo(t);
  camera.position.set(t.x, t.y + d, t.z);
  camera.quaternion.copy(TOP_Q);
  if (!object) return;
  object.quaternion.copy(turn);
  object.position.copy(t).sub(tmp.copy(t).applyQuaternion(turn));
  let low = Infinity, reach = 0;
  for (const p of hull) { low = Math.min(low, tmp.copy(p).applyQuaternion(turn).y); reach = Math.max(reach, p.distanceTo(t)); }
  floor.position.y = object.position.y + low - 0.0001;   // 0.1 mm under the bottom, as in Blender
  // The near plane just in front of the object, so the depth buffer parts layers 0.05 mm apart (printed text over its
  // panel) at any distance; 1 mm from the camera made them fight.
  const near = Math.max(0.001, d - reach - 0.01);
  if (camera.near !== near) { camera.near = near; camera.updateProjectionMatrix(); }
}

// The studio (studio/make_studio.py): the fill gives the diffuse light through the harmonics above; studio_reflect.hdr,
// the fill with the key's disc, is what every reflection shows. Both at kIblStrength. Directions as three.js reads the
// map: u = atan2(z, x) / 2 pi + 0.5, row 0 the zenith.
const rgbe = new RGBELoader().setDataType(THREE.FloatType);
const maps = Promise.all([LIGHT.fill, LIGHT.reflect].map((u) => rgbe.loadAsync(String(u)))).catch((e) => {
  // A setup's maps are made on demand: say the command, don't leave a blank window.
  const note = document.createElement('p');
  note.id = 'kit-error';
  note.style.cssText = 'position:fixed;left:16px;right:16px;top:16px;margin:0;padding:12px;font:14px system-ui;'
    + 'background:#fff;color:#111;border-radius:6px;z-index:10';
  note.textContent = LIGHT.name === 'pedal-top' ? `The studio's light files didn't load: ${e.message}` : missingMaps(LIGHT.name);
  document.body.append(note);
  throw e;
});
function diffuse(fill) {
  const { data, width: w, height: h } = fill.image;
  const sh = new Float64Array(27), cosAz = new Float64Array(w), sinAz = new Float64Array(w);
  for (let x = 0; x < w; x++) {
    const az = ((x + 0.5) / w - 0.5) * 2 * Math.PI;
    cosAz[x] = Math.cos(az); sinAz[x] = Math.sin(az);
  }
  for (let y = 0; y < h; y++) {
    const el = Math.PI / 2 - (y + 0.5) * Math.PI / h, dA = Math.cos(el) * (Math.PI / h) * (2 * Math.PI / w);
    const cosEl = Math.cos(el), dy = Math.sin(el);
    for (let x = 0; x < w; x++) {
      const i = 4 * (y * w + x), dx = cosEl * cosAz[x], dz = cosEl * sinAz[x];
      const b = [0.282095, 0.488603 * dy, 0.488603 * dz, 0.488603 * dx, 1.092548 * dx * dy, 1.092548 * dy * dz,
                 0.315392 * (3 * dz * dz - 1), 1.092548 * dx * dz, 0.546274 * (dx * dx - dy * dy)];
      for (let c = 0; c < 3; c++) {
        const v = IBL * data[i + c] * dA;
        for (let k = 0; k < 9; k++) sh[3 * k + c] += v * b[k];
      }
    }
  }
  for (let k = 0; k < 9; k++) studioSH.value[k].set(sh[3 * k], sh[3 * k + 1], sh[3 * k + 2]);
  fill.dispose();
}
function mirror(reflect) {
  const r = reflect.image.data;
  for (let i = 0; i < r.length; i += 4) { r[i] *= IBL; r[i + 1] *= IBL; r[i + 2] *= IBL; }
  reflect.mapping = THREE.EquirectangularReflectionMapping;
  reflect.needsUpdate = true;
  scene.environment = reflect;
}

let object = null, radius = 0.08, stamp = '', marks = [];
const loader = new GLTFLoader();
async function loadModel() {
  const res = await fetch(fresh(MODEL), { cache: 'no-store' });
  if (!res.ok) throw new Error(`No model at ${MODEL.pathname}. Build it first (look.json's "model").`);
  stamp = res.headers.get('Last-Modified') || '';
  const gltf = await loader.parseAsync(await res.arrayBuffer(), '');
  if (object) scene.remove(object);
  object = gltf.scene;
  object.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    o.material.shadowSide = THREE.FrontSide;   // the shadow map keeps the side the key sees: PCSS needs the blockers' depth
    o.material.onBeforeCompile = useStudioSH;
  });
  scene.add(object);
  const box = new THREE.Box3().setFromObject(object);
  radius = 0; marks = [];
  for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
    radius = Math.max(radius, Math.hypot(x, y, z));
    marks.push(new THREE.Vector3(x, y, z));   // where these land on screen says how far the object moved
  }
  placeKey(box);
  measureHull();
  await bindControls();
  settle.restart();
}
// The corners of the object's convex hull only: the lowest and the farthest point are always corners, and follow() turns
// every point it keeps in every frame.
function measureHull() {
  const corners = new Set();
  for (const face of new ConvexHull().setFromObject(object).faces) {
    let e = face.edge;
    do { corners.add(e.head().point); e = e.next; } while (e !== face.edge);
  }
  hull = [...corners].map((p) => p.clone());
}

const fitDistance = () => fitFor({ fovYDeg: FOV, fitMargin: MARGIN, radius, aspect: camera.aspect });
function view(name) {
  const [tilt, side] = VIEWS[name];
  const d = fitDistance(), p = THREE.MathUtils.degToRad(Math.max(tilt, 0.01));   // never exactly over the pole
  rig.position.set(0, d * Math.cos(p), side * d * Math.sin(p));
  orbit.target.set(0, 0, 0);
  orbit.update();
  for (const id of Object.keys(VIEWS)) document.getElementById(id)?.setAttribute('aria-pressed', String(id === name));
}

// Contact shadows and the dark in every crevice: ambient occlusion in screen space, a few millimeters' reach (the gaps
// between nut, washer and panel, a knob's skirt, the ring each part shades on the panel).
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const ao = new GTAOPass(scene, camera, window.innerWidth, window.innerHeight);
ao.updateGtaoMaterial({ radius: 0.006, distanceExponent: 1, thickness: 1, scale: 1, samples: 16, distanceFallOff: 1 });
ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 4, rings: 2, samples: 16 });
composer.addPass(ao);
composer.addPass(new OutputPass());
// Edge smoothing at the end: the frame goes through render targets the canvas's own anti-aliasing doesn't reach. SMAA,
// not four samples a pixel in the targets, which made some integrated graphics drop the page.
composer.addPass(new SMAAPass(window.innerWidth * window.devicePixelRatio, window.innerHeight * window.devicePixelRatio));

// Details smaller than a pixel (a knurl, a grille) speckle: each pixel shows one bright or dark facet at random. While
// the object stands still, each frame is drawn a fraction of a pixel aside (a Halton pattern) and averaged with the ones
// before; after SETTLE frames the page stops drawing. A move of a tenth of a pixel, a new backdrop, model, light or
// control position starts it over.
const SETTLE = 32;
const halton = (n, base) => { let f = 1, r = 0; for (; n > 0; n = Math.floor(n / base)) { f /= base; r += f * (n % base); } return r; };
const QUAD_VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
class Settle extends Pass {
  constructor() {
    super();
    this.n = 0;
    this.sums = [0, 1].map(() => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }));
    this.mix = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { tNew: { value: null }, tOld: { value: null }, w: { value: 1 } }, vertexShader: QUAD_VS,
      fragmentShader: `uniform sampler2D tNew;
        uniform sampler2D tOld;
        uniform float w;
        varying vec2 vUv;
        void main() { gl_FragColor = mix(texture2D(tOld, vUv), texture2D(tNew, vUv), w); }` }));
    this.show = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { tSum: { value: null } }, vertexShader: QUAD_VS,
      fragmentShader: `uniform sampler2D tSum;
        varying vec2 vUv;
        void main() { gl_FragColor = texture2D(tSum, vUv); }` }));
  }
  restart() { this.n = 0; }
  offset() { return this.n === 0 ? [0, 0] : [halton(this.n, 2) - 0.5, halton(this.n, 3) - 0.5]; }
  setSize(w, h) { for (const t of this.sums) t.setSize(w, h); this.n = 0; }
  render(r, writeBuffer, readBuffer) {
    const [old, sum] = this.sums, u = this.mix.material.uniforms;
    u.tNew.value = readBuffer.texture; u.tOld.value = old.texture; u.w.value = 1 / (this.n + 1);
    r.setRenderTarget(sum); this.mix.render(r);
    this.sums.reverse(); this.n++;
    this.show.material.uniforms.tSum.value = sum.texture;
    r.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.show.render(r);
  }
}
const settle = new Settle();
composer.addPass(settle);

let anchor = { spots: [] };
const markP = new THREE.Vector3(), bufferSize = new THREE.Vector2();
function onScreen() {
  renderer.getDrawingBufferSize(bufferSize);
  if (!object) return [];
  object.updateWorldMatrix(false, false); camera.updateMatrixWorld();
  return marks.map((m) => {
    markP.copy(m).applyMatrix4(object.matrixWorld).project(camera);
    return [markP.x * bufferSize.x / 2, markP.y * bufferSize.y / 2];
  });
}
const apart = (a, b) => a.length !== b.length || a.some((p, i) => Math.hypot(p[0] - b[i][0], p[1] - b[i][1]) > 0.1);
function checkStill() {
  const now = { spots: onScreen(), bg: scene.background ? scene.background.getHex() : -1, object, env: scene.environment };
  if (apart(now.spots, anchor.spots) || ['bg', 'object', 'env'].some((k) => now[k] !== anchor[k])) {
    settle.restart();
    anchor = now;
  }
}

// The occlusion darkens what the room lights, not what metal mirrors: a mirror facing up sees the open room, whatever
// stands beside it (a toggle's nut read half as bright as a photo's with the occlusion on it). Each frame the metal parts
// render white into a mask and the occlusion skips them.
const metalMask = new THREE.WebGLRenderTarget(1, 1);
const maskOn = new THREE.MeshBasicMaterial({ color: 0xffffff }), maskOff = new THREE.MeshBasicMaterial({ color: 0x000000 });
ao.blendMaterial.uniforms.tMask = { value: metalMask.texture };
ao.blendMaterial.fragmentShader = `
  uniform float intensity;
  uniform sampler2D tDiffuse;
  uniform sampler2D tMask;
  varying vec2 vUv;
  void main() {
    vec4 texel = texture2D(tDiffuse, vUv);
    gl_FragColor = vec4(mix(vec3(1.0), texel.rgb, intensity * (1.0 - texture2D(tMask, vUv).r)), texel.a);
  }`;
ao.blendMaterial.needsUpdate = true;
const clear = new THREE.Color();
function renderMask() {
  const swapped = [], bg = scene.background, auto = renderer.shadowMap.autoUpdate, alpha = renderer.getClearAlpha();
  renderer.getClearColor(clear);
  scene.traverse((o) => { if (o.isMesh) { swapped.push([o, o.material]); o.material = o.material.metalness > 0.5 ? maskOn : maskOff; } });
  scene.background = null; renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(metalMask); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  renderer.setRenderTarget(null); renderer.setClearColor(clear, alpha); renderer.shadowMap.autoUpdate = auto; scene.background = bg;
  for (const [o, m] of swapped) o.material = m;
}
// Switches shade no ring on the panel: a photo's panel reads flat right up to a toggle's or footswitch's washer, where
// the occlusion drew a dark ring. Their own pixels are metal and skip it anyway. Knobs and LEDs keep theirs.
const hideFromAo = ao.overrideVisibility.bind(ao);
ao.overrideVisibility = () => { hideFromAo(); scene.traverse((o) => { if (AO_SKIP.some((p) => o.name.startsWith(p))) o.visible = false; }); };

function resize() {
  const w = window.innerWidth, h = window.innerHeight, dpr = window.devicePixelRatio;
  renderer.setSize(w, h);
  composer.setPixelRatio(dpr);
  composer.setSize(w, h);
  metalMask.setSize(w * dpr, h * dpr);
  camera.aspect = rig.aspect = w / h;
  camera.updateProjectionMatrix();
  rig.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

// ---- the controls ----------------------------------------------------------------------------------------------------
// look.json's controls file lists them: {id, node, kind: knob | fader | wheel | toggle | footswitch | button | stepper |
// key | led, param, positions, follows, lit, color, steps, by, travel, pressDeg, rangeDeg, spring}.
// A knob at 0.5 points the way the model was built; 0 and 1 are kKnobSweepDeg apart, clockwise seen from above. A toggle
// leans about its node's Z axis (its origin is its pivot), kToggleTiltDeg each side, left first. A footswitch sinks
// kPressMm while held and flips its parameter on the press. A fader slides its travel (meters) along its slot, up the
// screen as it rises; a wheel rolls rangeDeg about its axle (X), and a sprung one (pitch) returns to center when
// let go; a key tips down its pressDeg about its pivot while held. A button sinks kPressMm while held and steps the
// stepper it names (steps) by one of its positions (by, -1 or 1); a stepper is a parameter with no part of its own (an
// octave). An LED lights (its color, or kLedOnLinear) while the control it follows is on, or with lit "off-center"
// while that control is away from its middle. Every change starts the averaging over.
const bridge = createBridge(window);
const SWEEP = THREE.MathUtils.degToRad(C.kKnobSweepDeg), TILT = THREE.MathUtils.degToRad(C.kToggleTiltDeg);
const LED_ON = new THREE.Color(...C.kLedOnLinear), LED_OFF = new THREE.Color(0, 0, 0);
let controlList = [];
const byNode = new Map(), byParam = new Map();
const known = new Map();   // the plugin's values, kept for controls not bound yet (the model loads after the page)
async function bindControls() {
  controlList = []; byNode.clear(); byParam.clear();
  if (!CONTROLS) return;
  const res = await fetch(fresh(CONTROLS), { cache: 'no-store' });
  if (!res.ok) throw new Error(`No controls file at ${CONTROLS.pathname} (look.json's "controls").`);
  for (const spec of (await res.json()).controls ?? []) {
    const node = spec.kind === 'stepper' ? new THREE.Object3D() : object.getObjectByName(spec.node);
    if (!node) { console.warn(`look: no node "${spec.node}" in the model for control ${spec.id}`); continue; }
    const c = { ...spec, obj: node, restQ: node.quaternion.clone(), restP: node.position.clone(), angle: 0, goal: 0,
                value: known.get(spec.param) ?? spec.value ?? (['knob', 'fader', 'wheel'].includes(spec.kind) ? 0.5 : 0), pressed: false, leds: [] };
    if (c.kind === 'led') c.on = spec.color ? new THREE.Color(...spec.color) : LED_ON;
    if (c.kind === 'led') node.traverse((o) => {
      if (o.isMesh && o.material.name === 'mat_led') { o.material = o.material.clone(); c.leds.push(o.material); }
    });
    controlList.push(c); if (spec.node) byNode.set(spec.node, c);
    if (Number.isInteger(c.param)) byParam.set(c.param, c);
  }
  for (const c of controlList) setValue(c, c.value, { send: false, jump: true });
}
const positions = (c) => c.positions ?? 2;
function setValue(c, value, { send = true, jump = false } = {}) {
  c.value = value;
  if (c.kind === 'knob') {
    c.obj.quaternion.copy(c.restQ).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -(value - 0.5) * SWEEP));
  } else if (c.kind === 'fader') {
    c.obj.position.copy(c.restP).add(new THREE.Vector3(0, 0, -faderOffset(value, c.travel)));
  } else if (c.kind === 'wheel') {
    c.obj.quaternion.copy(c.restQ).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -wheelTurn(value, c.rangeDeg)));
  } else if (c.kind === 'toggle') {
    const n = positions(c), state = Math.round(value * (n - 1));
    c.goal = (1 - (2 * state) / (n - 1)) * TILT;
    if (jump) { c.angle = c.goal; poseToggle(c); }
  }
  for (const led of controlList) {
    if (led.kind === 'led' && led.follows === c.id) for (const m of led.leds) m.emissive.copy(ledLit(value, led.lit) ? led.on : LED_OFF);
  }
  if (send && Number.isInteger(c.param)) bridge.send({ type: 'param', param: c.param, value });
  settle.restart();
}
function poseToggle(c) {
  c.obj.quaternion.copy(c.restQ).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), c.angle));
}
function pressKey(c, down) {
  c.pressed = down;
  c.obj.quaternion.copy(c.restQ).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), keyTip(down, c.pressDeg)));
  settle.restart();
}
function pressFootswitch(c, down) {
  c.pressed = down;
  c.obj.position.copy(c.restP);
  if (down) c.obj.position.add(new THREE.Vector3(0, -C.kPressMm / 1000, 0).applyQuaternion(c.restQ));
  settle.restart();
}
// A toggle swings to its new side over kSwingSeconds rather than jumping.
function swing(dt) {
  for (const c of controlList) {
    if (c.kind !== 'toggle' || c.angle === c.goal) continue;
    const step = (2 * TILT * dt) / C.kSwingSeconds;
    c.angle = Math.abs(c.goal - c.angle) <= step ? c.goal : c.angle + Math.sign(c.goal - c.angle) * step;
    poseToggle(c);
    settle.restart();
  }
}
bridge.onMessage((m) => {
  if (m.type === 'param') {
    known.set(m.param, m.value);
    if (byParam.has(m.param)) setValue(byParam.get(m.param), m.value, { send: false });
  } else if (m.type === 'still') showStill(m.dataUrl);
});
// The plugin answers this with its parameters' values and the last still it kept: a message it sent as the page loaded
// would have found no one listening yet.
if (PLUGIN) bridge.send({ type: 'hello' });

// Which control is under the pointer: the part the ray hits first, up its tree to a control's node; failing that, a toggle
// within kToggleHitHalfWidthMm of its bat (a thin bat is hard to hit).
const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2(), pv = new THREE.Vector3(), sphere = new THREE.Sphere();
function controlAt(e) {
  if (!object) return null;
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hit = raycaster.intersectObject(object, true)[0];
  for (let o = hit?.object; o; o = o.parent) {
    const c = byNode.get(o.name);
    if (c && c.kind !== 'led') return c;
  }
  const shown = [];
  let pxPerM = 0;
  for (const c of controlList) {
    if (c.kind !== 'toggle') continue;
    new THREE.Box3().setFromObject(c.obj).getBoundingSphere(sphere);
    pv.copy(sphere.center).project(camera);
    const x = (pv.x + 1) / 2 * r.width, y = (1 - pv.y) / 2 * r.height;
    const edge = pv.copy(sphere.center).addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion), sphere.radius).project(camera);
    const rad = Math.hypot((edge.x + 1) / 2 * r.width - x, (1 - edge.y) / 2 * r.height - y);
    shown.push({ id: c.id, kind: c.kind, x, y, r: rad });
    pxPerM = Math.max(pxPerM, rad / sphere.radius);
  }
  const id = hitTest(shown, { x: e.clientX - r.left, y: e.clientY - r.top },
                     { toggleHalfWidthPx: (C.kToggleHitHalfWidthMm / 1000) * pxPerM });
  return id ? controlList.find((c) => c.id === id) : null;
}

let held = null, lastY = 0, locked = false;
const canvas = renderer.domElement;
canvas.addEventListener('pointerdown', (e) => {
  const c = controlAt(e);
  if (!c) return;   // the body: the orbit turns the object (unless locked)
  e.stopImmediatePropagation();
  canvas.setPointerCapture(e.pointerId);
  held = c; lastY = e.clientY;
  if (Number.isInteger(c.param)) bridge.send({ type: 'begin', param: c.param });
  if (c.kind === 'toggle') setValue(c, toggleNext(Math.round(c.value * (positions(c) - 1)), positions(c)) / (positions(c) - 1));
  else if (c.kind === 'footswitch') { pressFootswitch(c, true); setValue(c, c.value >= 0.5 ? 0 : 1); }
  else if (c.kind === 'button') {
    pressFootswitch(c, true);
    const target = controlList.find((t) => t.id === c.steps);
    if (target) setValue(target, stepValue(target.value, positions(target), c.by));
  }
  else if (c.kind === 'key') pressKey(c, true);
}, { capture: true });
canvas.addEventListener('pointermove', (e) => {
  if (!held) { canvas.style.cursor = cursorFor(controlAt(e)); return; }
  e.stopImmediatePropagation();
  if (['knob', 'fader', 'wheel'].includes(held.kind) && e.clientY !== lastY) {
    setValue(held, knobDrag(held.value, lastY - e.clientY, { perPt: C.kKnobPerPt, fineFactor: C.kFineFactor, fine: e.shiftKey }));
    lastY = e.clientY;
  }
}, { capture: true });
const release = (e) => {
  if (!held) return;
  e.stopImmediatePropagation();
  if (held.kind === 'footswitch' || held.kind === 'button') pressFootswitch(held, false);
  if (held.kind === 'key') pressKey(held, false);
  if (held.kind === 'wheel' && held.spring) setValue(held, 0.5);
  if (Number.isInteger(held.param)) bridge.send({ type: 'end', param: held.param });
  held = null;
};
canvas.addEventListener('pointerup', release, { capture: true });
canvas.addEventListener('pointercancel', release, { capture: true });
const cursorFor = (c) => (c ? (['knob', 'fader', 'wheel'].includes(c.kind) ? 'ns-resize' : 'pointer') : locked ? 'default' : 'grab');

// ---- the bar -----------------------------------------------------------------------------------------------------------
for (const id of Object.keys(VIEWS)) {
  const b = document.getElementById(id);
  if (b) b.onclick = () => view(id);
}
const lockButton = document.getElementById('lock');
if (lockButton) lockButton.onclick = () => {
  locked = !locked;
  orbit.enableRotate = !locked;
  lockButton.setAttribute('aria-pressed', String(locked));
};
// Turning and zooming the model is the workshop's, for review while a look is being built. A shipped plugin window
// shows its controls and never turns its model (the owner's rule, 2026-12-04); a user's own way of moving theirs is theirs.
if (PLUGIN) {
  orbit.enableRotate = false;
  orbit.enableZoom = false;
  orbit.enablePan = false;
  locked = true;
  lockButton?.remove();
}

// ---- the plugin window's still -----------------------------------------------------------------------------------------
// The plugin shows the last picture it kept while the page starts, and the page fades it out (0.15 s) once its own first
// frame is whole; if that takes 10 s, it fades out anyway.
let still = null, firstShown = false;
function showStill(dataUrl) {
  if (firstShown || !dataUrl) return;
  still ??= Object.assign(document.body.appendChild(document.createElement('img')), { id: 'still', alt: '' });
  still.src = dataUrl;
  still.classList.add('shown');
}
const hideStill = () => still?.classList.remove('shown');
setTimeout(hideStill, 10000);

// ---- drawing -----------------------------------------------------------------------------------------------------------
const render = () => {
  checkStill();
  const [x, y] = settle.enabled && !(camera.view && camera.view.enabled) ? settle.offset() : [0, 0];
  if (x || y) camera.setViewOffset(bufferSize.x, bufferSize.y, x, y, bufferSize.x, bufferSize.y);
  renderMask(); composer.render();
  if (x || y) camera.clearViewOffset();
};
const clock = new THREE.Clock();
const frame = () => {
  const dt = Math.min(clock.getDelta(), 0.25);
  orbit.update(dt); follow(); swing(dt); checkStill();
  if (settle.n < SETTLE || !settle.enabled) {
    render();
    if (settle.enabled && settle.n === SETTLE && scene.environment) settled();
  }
};
// The picture just came whole: the plugin keeps it as its still; the first time, the page says it's up.
function settled() {
  if (!firstShown) {
    firstShown = true;
    bridge.send({ type: 'ready', ms: Math.round(performance.now()) });
    hideStill();
  }
  if (PLUGIN) bridge.send({ type: 'still', dataUrl: canvas.toDataURL('image/png') });
  dispatchEvent(new Event('kit-settled'));
}

window.kit = { THREE, renderer, scene, camera, orbit, render, frame, view, follow, setBackdrop, settle, fitDistance,
               views: VIEWS, constants: C, look, light: LIGHT, bridge, SETTLE, setValue, get controls() { return controlList; },
               get object() { return object; } };

resize();
await loadModel();
view('angled');
const [fill, reflect] = await maps;
mirror(reflect);
renderer.setRenderTarget(composer.readBuffer);
const compiled = renderer.compileAsync(scene, camera);   // shaders compile on the GPU's side while the fill is summed
renderer.setRenderTarget(null);
diffuse(fill);
await compiled;
frame();
renderer.setAnimationLoop(frame);

// The model is rebuilt while the page is open: reload it when its file changes (not in the plugin, which ships it).
if (!PLUGIN) setInterval(async () => {
  try {
    const res = await fetch(fresh(MODEL), { method: 'HEAD', cache: 'no-store' });
    if (res.ok && (res.headers.get('Last-Modified') || '') !== stamp) await loadModel();
  } catch { /* the server is restarting */ }
}, 1000);
