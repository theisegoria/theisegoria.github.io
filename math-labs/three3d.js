/* three3d.js: the 3D layer of the encyclopedia's lab kit.
 *
 * Loaded on demand by Lab.view3d (experience.js); never imported by a page
 * directly. It mounts a three.js scene through the site's lab-kit runtime
 * (WebGPU with a WebGL 2 fallback, pausing off-screen, context loss) and adds
 * what a mathematical figure needs: Z-up coordinates, a soft studio light that
 * makes surfaces read as surfaces, orbit with damping that never hijacks page
 * scrolling, colours from the same --lab-* tokens as the 2D figures, DOM labels
 * that follow 3D points, draggable handles constrained to a plane or a sphere,
 * and helpers for surfaces, tubes, arrows and point clouds that update in place
 * when a slider moves. See KIT.md, "3D experiments".
 */
import * as THREE from 'three/webgpu';
import { mountLab, readColors, isDark, prefersReducedMotion } from '/assets/lab-kit/lab-kit.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LineSegments2 } from 'three/addons/lines/webgpu/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { screenUV, vec2, vec3, mix, smoothstep, float, materialColor, normalView, positionView, texture, uv } from 'three/tsl';

const TOKENS = ['c1', 'c2', 'c3', 'c4', 'hl', 'ink', 'muted', 'plate', 'grid', 'pos', 'neg', 'zero'];
const ja = document.documentElement.lang === 'ja';
const T = (en, jp) => (ja ? jp : en);

// The lamps of the figure studio, built Y-up: a key box, a cool edge strip, a front fill, and the light that a pale
// table bounces back up (a dark table bounces little). [w, h, color, strength, direction, soft]
const studioLamps = (dark) => [
  [1.8, 0.9, 0xfff6ea, 3.2, [-0.55, 0.7, 0.45]],
  [0.3, 1.8, 0xe6eeff, 3.0, [0.88, 0.2, -0.4]],
  [1.6, 0.7, 0xffffff, 0.8, [0.2, 0.15, 0.97]],
  [5.2, 5.2, 0xfffaf2, dark ? 0.22 : 0.75, [0, -1, 0.001], true],
];
function tokens(host) {
  const scope = host.closest('.math-wrap') || document.body;
  const raw = readColors(TOKENS.map((t) => '--lab-' + t), scope);
  const out = {};
  for (const t of TOKENS) out[t] = raw['lab-' + t];
  return out;
}

/* a smooth palette walk for scalar colouring: plate-tinted low end to highlight */
function ramp(cols, stops) {
  return (t) => {
    t = Math.min(1, Math.max(0, t));
    const n = stops.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i;
    return new THREE.Color().copy(cols[stops[i]]).lerp(cols[stops[i + 1]], f);
  };
}

export async function create(host, opts = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'lab3d';
  const aspect = opts.aspect ?? 0.62;
  wrap.style.setProperty('--lab3d-aspect', String(aspect));
  if (opts.maxH) wrap.style.setProperty('--lab3d-maxh', opts.maxH + 'px');
  const canvas = document.createElement('canvas');
  canvas.className = 'lab3d-canvas';
  canvas.setAttribute('tabindex', '0');
  canvas.setAttribute('aria-label', opts.label || T('3D figure. Drag to rotate.', '3D図。ドラッグで回転できます。'));
  const overlay = document.createElement('div'); overlay.className = 'lab3d-labels';
  const hint = document.createElement('div'); hint.className = 'lab3d-hint';
  hint.textContent = opts.hint ?? T('Drag to rotate · ctrl + scroll to zoom', 'ドラッグで回転・ctrl + スクロールで拡大');
  const reset = document.createElement('button'); reset.type = 'button'; reset.className = 'lab3d-reset'; reset.textContent = T('Reset view', '視点を戻す');
  wrap.append(canvas, overlay, hint, reset);
  const wrapEl = wrap;
  host.appendChild(wrap);

  let cols = tokens(host);
  const dark = isDark();
  const camera = new THREE.PerspectiveCamera(opts.fov ?? 35, 1, 0.01, 500);
  camera.up.set(0, 0, 1);
  const camPos = new THREE.Vector3(...(opts.camera ?? [5.5, -7, 4.2]));
  const target = new THREE.Vector3(...(opts.target ?? [0, 0, 0]));
  camera.position.copy(camPos);
  camera.lookAt(target);

  const S = { THREE, host, wrap, canvas, camera, cols, dark, T, ja, labels: [], handles: [], disposers: [], state: {} };
  const q = location.search;
  const useStudio = opts.studio !== false && !/[?&]studio=0\b/.test(q);
  const noShadowQ = /[?&]shadows=0\b/.test(q);
  const small = matchMedia('(max-width: 600px)').matches || matchMedia('(pointer: coarse)').matches;
  const camDist = camPos.distanceTo(target);
  const stageScale = opts.scale ?? camDist * 0.5;
  // depth precision for the screen-space effects: a near plane in proportion to the view
  camera.near = Math.max(0.005, camDist * 0.015); camera.far = camDist * 30; camera.updateProjectionMatrix();

  const mountOpts = {
    camera,
    maxDpr: opts.maxDpr ?? 2,
    onDemand: true,
    setup: async ({ renderer, scene, lab: L }) => {
      S.renderer = renderer; S.scene = scene;
      // The photographic studio (studio-look.js): an HDRI with soft-box strips for image-based light,
      // a soft key shadow on a catcher under the figure, and on WebGPU the temporal pipeline with
      // ambient occlusion and screen-space reflections, stepping itself down on a slow device.
      // ?studio=0 (or opts.studio false) keeps the plain room light.
      if (useStudio) {
        try {
          const { createStudio } = await import('/assets/lab-kit/studio-look.js');
          const look = await createStudio(L, {
            scale: stageScale, center: [target.x, target.y, target.z], floorY: 0,
            hdri: opts.hdri ?? 'studio', strips: opts.strips ?? studioLamps(dark), toneMapping: 'neutral',
            exposure: opts.exposure ?? (dark ? 0.92 : 1.0), envIntensity: opts.envIntensity ?? (dark ? 0.66 : 0.72),
            keyIntensity: opts.keyIntensity ?? 1.2, keyDir: opts.keyDir ?? [0.55, -0.75, 1.15],
            shadowOpacity: dark ? 0.5 : 0.26, shadows: opts.shadows !== false && !noShadowQ,
            aoStrength: 1.1, bloom: { strength: 0.55, radius: 0.4 }, sharpen: 1.1,
          });
          // the studio is built Y-up; turn its sky to +Z, and lay its shadow catcher in a z plane
          scene.environmentRotation.set(-Math.PI / 2, 0, 0);   // lookup is rotated the other way: +PI/2 puts the lamps under the floor
          if (look.floor) { look.floor.rotation.set(0, 0, 0); look.floor.visible = false; }
          S.studio = look; S.key = look.key;
          S.disposers.push(() => look.dispose());
        } catch (err) { console.warn('three3d: studio unavailable, using the room light', err); S.studio = null; }
      }
      if (!S.studio) {
        renderer.toneMapping = THREE.AgXToneMapping;
        renderer.toneMappingExposure = dark ? 1.05 : 1.0;
        if (opts.shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
        // image-based light: a neutral room gives metals and glossy surfaces something to reflect
        const pmrem = new THREE.PMREMGenerator(renderer);
        const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = env;
        scene.environmentIntensity = opts.envIntensity ?? (dark ? 0.55 : 0.75);
        pmrem.dispose();
        S.disposers.push(() => env.dispose());
        const hemi = new THREE.HemisphereLight(0xffffff, cols.plate.clone().multiplyScalar(0.6), dark ? 0.5 : 0.9);
        hemi.position.set(0, 0, 1);
        const key = new THREE.DirectionalLight(0xffffff, dark ? 1.6 : 2.0);
        key.position.set(4, -6, 9);
        if (opts.shadows) { key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 4; const c = key.shadow.camera; c.left = c.bottom = -8; c.right = c.top = 8; c.near = 1; c.far = 40; }
        const rim = new THREE.DirectionalLight(0xffffff, dark ? 0.6 : 0.5);
        rim.position.set(-6, 5, 3);
        scene.add(hemi, key, rim);
        S.key = key;
      }
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      return {
        update(dt, t) {
          const moving = S.controls?.update();
          let more = !!moving;
          if (S.tick) { if (S.tick(dt, t) !== false) more = true; }
          if (S.labels.length) S.placeLabels();
          if (more) S.lab?.invalidate();
        },
        render: S.studio ? S.studio.render : undefined,
        resize() { S.placeLabels?.(); },
      };
    },
  };
  // a WebGPU adapter that exists but fails to initialise should still get WebGL 2, not the flat figure
  let lab = await mountLab(canvas, { ...mountOpts, fallback: null });
  if (!lab) { canvas.hidden = false; lab = await mountLab(canvas, { ...mountOpts, forceWebGL: true, fallback: null }); }
  if (!lab) { wrap.remove(); return null; }

  S.lab = lab;
  S.backend = lab.backend;

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(target);
  controls.enableDamping = !prefersReducedMotion();
  controls.dampingFactor = 0.09;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.rotateSpeed = 0.8;
  controls.minDistance = opts.minDistance ?? camPos.distanceTo(target) * 0.35;
  controls.maxDistance = opts.maxDistance ?? camPos.distanceTo(target) * 2.4;
  if (opts.minPolar !== undefined) controls.minPolarAngle = opts.minPolar;
  if (opts.maxPolar !== undefined) controls.maxPolarAngle = opts.maxPolar;
  controls.update();
  S.controls = controls;
  // let the page scroll on touch; horizontal drags still rotate
  canvas.style.touchAction = 'pan-y';
  const wheel = (e) => { controls.enableZoom = e.ctrlKey || e.metaKey; };
  canvas.addEventListener('wheel', wheel, { capture: true, passive: true });
  let touched = false;
  controls.addEventListener('start', () => { if (!touched) { touched = true; hint.classList.add('is-gone'); } });
  controls.addEventListener('change', () => lab.invalidate());
  reset.addEventListener('click', () => { camera.position.copy(camPos); controls.target.copy(target); controls.update(); lab.invalidate(); });
  // keyboard orbit for people who cannot drag
  canvas.addEventListener('keydown', (e) => {
    const step = 0.12;
    const off = camera.position.clone().sub(controls.target);
    const sph = new THREE.Spherical().setFromVector3(new THREE.Vector3(off.x, off.z, -off.y));
    if (e.key === 'ArrowLeft') sph.theta -= step; else if (e.key === 'ArrowRight') sph.theta += step;
    else if (e.key === 'ArrowUp') sph.phi = Math.max(0.05, sph.phi - step); else if (e.key === 'ArrowDown') sph.phi = Math.min(Math.PI - 0.05, sph.phi + step);
    else return;
    e.preventDefault();
    const v = new THREE.Vector3().setFromSpherical(sph);
    camera.position.copy(controls.target).add(new THREE.Vector3(v.x, -v.z, v.y));
    controls.update(); lab.invalidate();
  });

  /* ---------- materials and colour ---------- */
  const colour = (c) => (c instanceof THREE.Color ? c : typeof c === 'string' && cols[c] ? cols[c] : new THREE.Color(c ?? cols.c1));
  S.colour = colour;
  // In the studio a figure reads as a lacquered object: a tighter clear coat that the reflections pass
  // picks up, and a slightly smoother base. Anything with `glow` blooms on the WebGPU path.
  const ST = !!S.studio;
  S.mat = (c = 'c1', o = {}) => {
    // a self-luminous body (a star, a hot filament): unlit, its own colour, darkening toward the limb
    // as a photosphere does, I(mu) = 1 - u (1 - mu); blooms on the WebGPU path
    if (o.limb !== undefined) {
      const m = new THREE.MeshBasicNodeMaterial({ color: colour(c), transparent: (o.opacity ?? 1) < 1, opacity: o.opacity ?? 1 });
      const mu = normalView.dot(positionView.normalize().negate()).clamp(0, 1);
      const base = o.map ? texture(o.map, uv()).rgb.mul(materialColor) : materialColor;
      m.colorNode = base.mul(float(1).sub(float(o.limb).mul(float(1).sub(mu)))).mul(o.gain ?? 1);
      m.userData.limb = true;
      if (ST) S.studio.glow(m, o.bloom ?? 0.6);
      return m;
    }
    const m = new THREE.MeshPhysicalMaterial({
      color: o.vertexColors ? new THREE.Color(1, 1, 1) : colour(c), roughness: o.rough ?? (ST ? 0.36 : 0.42), metalness: o.metal ?? 0.0,
      clearcoat: o.coat ?? (ST ? 0.55 : 0.35), clearcoatRoughness: o.coatRough ?? (ST ? 0.14 : 0.35), side: o.side ?? THREE.DoubleSide,
      transparent: (o.opacity ?? 1) < 1, opacity: o.opacity ?? 1, depthWrite: (o.opacity ?? 1) >= 1 || o.depthWrite === true,
      vertexColors: !!o.vertexColors, emissive: o.glow ? colour(o.glowColour ?? c) : new THREE.Color(0), emissiveIntensity: o.glow ?? 0,
      flatShading: !!o.flat,
    });
    if (o.glass && ST) { m.transmission = 1; m.color = colour(c).clone().lerp(new THREE.Color(1, 1, 1), 0.82); m.thickness = o.thickness ?? 0.2; m.ior = o.ior ?? 1.45; m.roughness = o.rough ?? 0.06; m.transparent = false; m.opacity = 1; m.depthWrite = true; }
    if (o.sheen) { m.sheen = o.sheen; m.sheenColor = colour(o.sheenColour ?? 'hl'); m.sheenRoughness = 0.5; }
    if (o.iridescence) { m.iridescence = o.iridescence; m.iridescenceIOR = 1.3; }
    if (o.map) { m.map = o.map; m.color = new THREE.Color(1, 1, 1); }
    if (o.roughMap) m.roughnessMap = o.roughMap;
    if (o.bumpMap) { m.bumpMap = o.bumpMap; m.bumpScale = o.bumpScale ?? 1; }
    if (o.glow && ST) S.studio.glow(m, Math.min(1, o.glow));
    return m;
  };
  /* Glass refracts what is behind it, and a transparent canvas has nothing behind it but black. A scene
     with glass therefore paints the figure's own paper sweep (the .lab3d background) into the frame. */
  /* Space: a night sky for astronomical scenes, an equirectangular starfield (stars with a power-law brightness and their
     blackbody tints, a faint Milky Way band) behind everything, and white labels over it. */
  let starfield = null;
  S.space = () => {
    if (!starfield) {
      const W = 2048, H = 1024, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const g = cv.getContext('2d'); g.fillStyle = '#020306'; g.fillRect(0, 0, W, H);
      let seed = 12345; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
      // the galactic band: a tilted great circle of diffuse light with dark lanes
      const img = g.getImageData(0, 0, W, H), d = img.data;
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const lon = (i / W) * 2 * Math.PI, lat = Math.PI / 2 - (j / H) * Math.PI, x = Math.cos(lat) * Math.cos(lon), y = Math.cos(lat) * Math.sin(lon), z = Math.sin(lat);
        const b = Math.abs(0.46 * x - 0.2 * y + 0.86 * z), band = Math.exp(-((b / 0.16) ** 2)), n = fbm3(x * 5, y * 5, z * 5, 5), lane = fbm3(x * 11 + 3, y * 11, z * 11, 4);
        const v = band * (0.35 + 0.65 * n) * (1 - 0.6 * Math.max(0, lane - 0.5) * 2), k = 4 * (j * W + i);
        d[k] += 28 * v; d[k + 1] += 26 * v; d[k + 2] += 34 * v;
      }
      g.putImageData(img, 0, 0);
      const tints = ['#9bb0ff', '#aabfff', '#cad7ff', '#f8f7ff', '#fff4ea', '#ffd2a1', '#ffcc6f'];
      for (let s = 0; s < 9000; s++) {
        const u = rnd(), w = Math.acos(2 * rnd() - 1), x = u * W, y = (w / Math.PI) * H, m = Math.pow(rnd(), 7);
        g.globalAlpha = 0.25 + 0.75 * Math.min(1, m * 3); g.fillStyle = tints[Math.floor(rnd() * tints.length)];
        const r = 0.3 + 0.75 * m; g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI); g.fill();
        if (m > 0.6) { g.globalAlpha = 0.08; g.beginPath(); g.arc(x, y, r * 2.4, 0, 2 * Math.PI); g.fill(); }
      }
      g.globalAlpha = 1;
      starfield = new THREE.CanvasTexture(cv); starfield.mapping = THREE.EquirectangularReflectionMapping; starfield.colorSpace = THREE.SRGBColorSpace;
    }
    S.scene.background = starfield; S.scene.backgroundNode = null; S.scene.backgroundIntensity = 1;
    S.scene.backgroundRotation = new THREE.Euler(Math.PI / 2, 0, 0);   // the texture is Y-up, this world is Z-up
    wrapEl.classList.add('is-space'); S._space = true; if (S.studio?.floor) S.studio.floor.visible = false;
    lab.invalidate();
  };
  // the glow round a luminous body: an additive shell whose brightness falls from the limb outward
  S.corona = (p, r = 1, c = '#ffffff', o = {}) => {
    const k = o.size ?? 1.3, m = new THREE.MeshBasicNodeMaterial({ color: colour(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const mu = normalView.dot(positionView.normalize().negate()).clamp(0, 1), edge = Math.sqrt(1 - 1 / (k * k));
    m.colorNode = materialColor; m.opacityNode = (o.rim ? float(1).sub(mu) : mu.div(edge).clamp(0, 1)).pow(o.falloff ?? 2.4).mul(o.strength ?? 0.55);
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), m); mesh.scale.setScalar(r * k); mesh.position.copy(V(p)); mesh.userData.k = k;
    mesh.at = (q) => { mesh.position.copy(V(q)); lab.invalidate(); return mesh; };
    mesh.setR = (rr) => { mesh.scale.setScalar(rr * k); return mesh; };
    if (o.add !== false) S.add(mesh);
    return mesh;
  };
  let backdropOn = false;
  S.backdrop = () => {
    if (backdropOn) return; backdropOn = true;
    const c = (x) => vec3(x.r, x.g, x.b);
    const A = dark ? cols.plate.clone().lerp(new THREE.Color(0x6f7c99), 0.18) : cols.plate.clone().lerp(new THREE.Color(1, 1, 1), 0.3);
    const B = cols.plate.clone(), C = dark ? new THREE.Color(0x0d0c0b) : cols.plate.clone().lerp(cols.ink, 0.12);
    const d = screenUV.sub(vec2(0.5, 0.18)).div(vec2(1.2, 0.9)).length();
    S.scene.backgroundNode = mix(mix(c(A), c(B), smoothstep(float(0), float(0.58), d)), c(C), smoothstep(float(0.58), float(1), d));
    lab.invalidate();
  };
  /* shadows: in the studio every solid part casts onto the catcher (opts.shadows false turns it off);
     without it only figures that ask for shadows do. Faint, see-through parts never cast. */
  const SHADOWS = ST ? opts.shadows !== false && !noShadowQ : !!opts.shadows;
  const castOK = (m) => SHADOWS && ((m.material?.opacity ?? 1) >= 0.6);
  S.cmap = {
    seq: ramp({ a: cols.c1.clone().lerp(cols.plate, 0.15), b: cols.c3, c: cols.hl }, ['a', 'b', 'c']),
    warm: ramp({ a: cols.c4, b: cols.c2, c: cols.hl }, ['a', 'b', 'c']),
    div: (v) => { v = Math.max(-1, Math.min(1, v)); const mid = cols.plate.clone().lerp(cols.muted, dark ? 0.3 : 0.42); return v >= 0 ? mid.clone().lerp(cols.pos, v) : mid.clone().lerp(cols.neg, -v); },
    phase: (arg, mag = 1) => { const h = ((arg / (2 * Math.PI)) % 1 + 1) % 1; const band = mag > 0 ? (Math.log2(mag) % 1 + 1) % 1 : 0; return new THREE.Color().setHSL(h, 0.62, 0.42 + 0.14 * band, THREE.SRGBColorSpace); },
  };

  /* ---------- geometry helpers (all in math coordinates, Z up) ---------- */
  const V = (p) => (p instanceof THREE.Vector3 ? p : new THREE.Vector3(p[0], p[1], p[2] ?? 0));
  S.V = V;
  S.add = (o) => {
    S.scene.add(o);
    // glass anywhere under o joins the studio's glass reflections and gets the painted backdrop
    o.traverse?.((m) => { if (m.isMesh && m.material?.transmission > 0.5) { m.castShadow = false; S.backdrop(); S.studio?.addGlass(m); } });
    lab.invalidate(); return o;
  };
  S.invalidate = () => lab.invalidate();

  /* Lines are screen-space ribbons (LineSegments2) with smoothed edges, not 1 px hairlines: they keep
     their width on a high-density display and their edges stay anti-aliased however they turn.
     seg(flat, colours) takes [x0,y0,z0,x1,y1,z1, ...] and optional per-vertex rgb. */
  const fatLines = (c, opacity, width, vertexColors) => {
    const material = new THREE.Line2NodeMaterial({ color: vertexColors ? 0xffffff : colour(c), linewidth: width, transparent: true, opacity, depthWrite: false, vertexColors: !!vertexColors, worldUnits: false });
    // a ribbon is flat to the screen, so where it lies on a surface (a circle drawn on a sphere) half its
    // width dips under that surface; a small depth bias keeps it whole without lifting it off
    material.polygonOffset = true; material.polygonOffsetFactor = -2; material.polygonOffsetUnits = -8;
    const line = new LineSegments2(new LineSegmentsGeometry(), material);
    line.userData.noOcclude = true;
    line.raycast = () => {};
    line.seg = (flat, cols) => {
      line.geometry.dispose();
      const g = new LineSegmentsGeometry();
      g.setPositions(flat.length ? flat : [0, 0, 0, 0, 0, 0]);
      if (cols) g.setColors(cols);
      line.geometry = g;
      line.visible = flat.length > 0;
      return line;
    };
    return line;
  };
  S.fatLines = fatLines;
  /* parametric surface fn(u, v) -> [x, y, z]; colour(u, v, p) -> THREE.Color for vertex colours */
  S.surface = (fn, o = {}) => {
    const [u0, u1] = o.u ?? [0, 1], [v0, v1] = o.v ?? [0, 1];
    const nu = o.nu ?? 80, nv = o.nv ?? 80;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array((nu + 1) * (nv + 1) * 3);
    const col = new Float32Array((nu + 1) * (nv + 1) * 3);
    const idx = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j, b = a + nv + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    geo.setIndex(idx);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const material = S.mat(o.c ?? 'c1', { ...o, vertexColors: !!o.colour });
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = material.transmission > 0.5 ? false : castOK(mesh); mesh.receiveShadow = !!opts.shadows;
    let wire = null;
    if (o.wire) {
      wire = fatLines(o.wireColour ?? 'ink', o.wireOpacity ?? (dark ? 0.22 : 0.16), o.wireWidth ?? 1.1);
      mesh.add(wire);
    }
    mesh.update = (f = fn, colourFn = o.colour) => {
      fn = f;
      if (colourFn && !material.vertexColors) { material.vertexColors = true; material.color.set(1, 1, 1); material.needsUpdate = true; }
      let k = 0;
      const tmp = new THREE.Color();
      for (let i = 0; i <= nu; i++) {
        const u = u0 + (u1 - u0) * i / nu;
        for (let j = 0; j <= nv; j++) {
          const v = v0 + (v1 - v0) * j / nv;
          const p = fn(u, v);
          const ok = p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]);
          pos[k] = ok ? p[0] : 0; pos[k + 1] = ok ? p[1] : 0; pos[k + 2] = ok ? p[2] : 0;
          if (colourFn) { const c = colourFn(u, v, p) || tmp.set(0x888888); col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b; }
          k += 3;
        }
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;
      geo.computeVertexNormals();
      geo.computeBoundingSphere();
      if (wire) {
        const every = o.wireEvery ?? Math.max(1, Math.round(nu / 16));
        const seg = [];
        const P = (i, j) => { const q = (i * (nv + 1) + j) * 3; return [pos[q], pos[q + 1], pos[q + 2]]; };
        for (let i = 0; i <= nu; i += every) for (let j = 0; j < nv; j++) seg.push(...P(i, j), ...P(i, j + 1));
        const everyV = o.wireEveryV ?? Math.max(1, Math.round(nv / 16));
        for (let j = 0; j <= nv; j += everyV) for (let i = 0; i < nu; i++) seg.push(...P(i, j), ...P(i + 1, j));
        wire.seg(seg);
      }
      lab.invalidate();
      return mesh;
    };
    mesh.update(fn, o.colour);
    if (o.add !== false) S.add(mesh);
    return mesh;
  };
  /* graph of z = f(x, y) over a rectangle, coloured by height */
  S.graph = (f, o = {}) => {
    const [x0, x1] = o.x ?? [-2, 2], [y0, y1] = o.y ?? [-2, 2];
    const zr = o.zRange;
    const colourFn = o.colour ?? (zr ? (u, v, p) => S.cmap[o.cmap ?? 'seq']((p[2] - zr[0]) / (zr[1] - zr[0])) : null);
    const m = S.surface((u, v) => [u, v, f(u, v)], { ...o, u: [x0, x1], v: [y0, y1], colour: colourFn });
    const upd = m.update;
    m.update = (g = f, cf = colourFn) => { f = g; return upd((u, v) => [u, v, f(u, v)], cf); };
    return m;
  };

  /* tube along a polyline or along fn(t) on [t0, t1] */
  S.tube = (pts, o = {}) => {
    const material = S.mat(o.c ?? 'c2', { rough: 0.32, coat: 0.6, ...o });
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
    mesh.castShadow = castOK(mesh);
    mesh.update = (p = pts) => {
      pts = p;
      const arr = (typeof p === 'function' ? Array.from({ length: (o.n ?? 200) + 1 }, (_, i) => p((o.t?.[0] ?? 0) + ((o.t?.[1] ?? 1) - (o.t?.[0] ?? 0)) * i / (o.n ?? 200))) : p).filter((q) => q && q.every(Number.isFinite)).map(V);
      mesh.geometry.dispose();
      if (arr.length < 2) { mesh.geometry = new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(), new THREE.Vector3(0, 0, 1e-6)), 1, 1e-6, 3); mesh.visible = false; lab.invalidate(); return mesh; }
      mesh.visible = true;
      const curve = new THREE.CatmullRomCurve3(arr, !!o.closed, 'centripetal');
      mesh.geometry = new THREE.TubeGeometry(curve, o.segments ?? Math.min(1200, arr.length * 2), o.r ?? 0.035, o.radial ?? 10, !!o.closed);
      lab.invalidate();
      return mesh;
    };
    mesh.update(pts);
    if (o.add !== false) S.add(mesh);
    return mesh;
  };
  /* thin line, for many curves at once (grids, trails) */
  /* A cross-section swept along a path: path(u) -> [x, y, z] for u in [0, 1]; section(u) -> closed list of [a, b] in the
     plane normal to the path, a along the frame's first normal and b along the second (frames are parallel-transported, so
     they never flip); o.up (vector) fixes the first normal at u = 0. o.colour(u, j) paints vertices. o.caps closes the ends.
     Returns a mesh with .update(path, section, colour). Good for tapered tubes (dendrites, towers) and blades (aerofoils
     with chord and twist). */
  S.sweep = (path, section, o = {}) => {
    const nU = o.n ?? 120, geo = new THREE.BufferGeometry();
    const material = S.mat(o.c ?? 'c1', { ...o, vertexColors: !!o.colour });
    const mesh = new THREE.Mesh(geo, material); mesh.castShadow = castOK(mesh); mesh.receiveShadow = true;
    const tmp = new THREE.Color();
    mesh.update = (pth = path, sec = section, col = o.colour) => {
      path = pth; section = sec;
      const P = [], T = [];
      for (let i = 0; i <= nU; i++) P.push(V(pth(i / nU)));
      for (let i = 0; i <= nU; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(nU, i + 1)]; T.push(b.clone().sub(a).normalize()); }
      // parallel transport of the first normal
      let N = o.up ? V(o.up).clone() : (Math.abs(T[0].z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0));
      N.sub(T[0].clone().multiplyScalar(N.dot(T[0]))).normalize();
      const Ns = [], Bs = [];
      for (let i = 0; i <= nU; i++) {
        if (i > 0) { N.sub(T[i].clone().multiplyScalar(N.dot(T[i]))); if (N.lengthSq() < 1e-12) N = Ns[i - 1].clone(); N.normalize(); }
        Ns.push(N.clone()); Bs.push(T[i].clone().cross(N).normalize());
      }
      const s0 = sec(0), m = s0.length, pos = new Float32Array((nU + 1) * m * 3 + (o.caps ? 6 : 0)), cols = new Float32Array(pos.length), idx = [];
      for (let i = 0; i <= nU; i++) {
        const u = i / nU, sc = i === 0 ? s0 : sec(u);
        for (let j = 0; j < m; j++) {
          const [a, b] = sc[j], q = (i * m + j) * 3, p = P[i], n = Ns[i], bb = Bs[i];
          pos[q] = p.x + a * n.x + b * bb.x; pos[q + 1] = p.y + a * n.y + b * bb.y; pos[q + 2] = p.z + a * n.z + b * bb.z;
          if (col) { const c = col(u, j); tmp.copy(c instanceof THREE.Color ? c : colour(c)); cols[q] = tmp.r; cols[q + 1] = tmp.g; cols[q + 2] = tmp.b; }
        }
      }
      for (let i = 0; i < nU; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + ((j + 1) % m), c = a + m, d = b + m; idx.push(a, c, b, b, c, d); }
      if (o.caps) {
        const base = (nU + 1) * m;
        for (const [k, i] of [[0, 0], [1, nU]]) {
          const ctr = new THREE.Vector3(); for (let j = 0; j < m; j++) ctr.add(new THREE.Vector3(pos[(i * m + j) * 3], pos[(i * m + j) * 3 + 1], pos[(i * m + j) * 3 + 2])); ctr.multiplyScalar(1 / m);
          const q = (base + k) * 3; pos[q] = ctr.x; pos[q + 1] = ctr.y; pos[q + 2] = ctr.z;
          if (col) { const c = col(i / nU, 0); tmp.copy(c instanceof THREE.Color ? c : colour(c)); cols[q] = tmp.r; cols[q + 1] = tmp.g; cols[q + 2] = tmp.b; }
          for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + ((j + 1) % m); if (k === 0) idx.push(base, b, a); else idx.push(base + 1, a, b); }
        }
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      if (col) geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      geo.setIndex(idx); geo.computeVertexNormals(); geo.computeBoundingSphere();
      lab.invalidate(); return mesh;
    };
    mesh.update();
    if (o.add !== false) S.add(mesh);
    return mesh;
  };
  // a circle (or ellipse) section with k points, radius r, for S.sweep
  S.ring = (r, k = 24, r2 = r) => Array.from({ length: k }, (_, j) => [r * Math.cos((2 * Math.PI * j) / k), r2 * Math.sin((2 * Math.PI * j) / k)]);
  /* NACA four-digit aerofoil (closed, trailing edge to trailing edge over the upper then lower surface), chord 1 along +a
     from the leading edge at 0, thickness t (0.12 for a 0012), camber m at p; n points per surface */
  S.naca = (t = 0.12, m = 0, p = 0.4, n = 28) => {
    const yt = (x) => 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
    const yc = (x) => (m === 0 ? 0 : x < p ? (m / (p * p)) * (2 * p * x - x * x) : (m / ((1 - p) ** 2)) * (1 - 2 * p + 2 * p * x - x * x));
    const up = [], lo = [];
    for (let i = 0; i <= n; i++) { const x = (1 - Math.cos((Math.PI * i) / n)) / 2; up.push([x, yc(x) + yt(x)]); lo.push([x, yc(x) - yt(x)]); }
    return [...up.reverse(), ...lo.slice(1, n)];
  };
  S.lines = (segments, o = {}) => {
    const line = fatLines(o.c ?? 'muted', o.opacity ?? 0.6, o.w ?? 1.5, !!o.colours);
    line.update = (segs = segments, colours) => {
      if (!segs || !segs.length) segs = [];
      const flat = []; for (const [a, b] of segs) flat.push(a[0], a[1], a[2] ?? 0, b[0], b[1], b[2] ?? 0);
      let c = null;
      if (colours && !line.material.vertexColors) { line.material.vertexColors = true; line.material.color.set(0xffffff); line.material.needsUpdate = true; }
      if (colours) { c = []; for (const col of colours) c.push(col.r, col.g, col.b, col.r, col.g, col.b); }
      line.seg(flat, c); lab.invalidate(); return line;
    };
    line.update(segments, o.colours);
    if (o.add !== false) S.add(line);
    return line;
  };
  S.polyline = (pts, o = {}) => {
    const segs = []; for (let i = 0; i + 1 < pts.length; i++) segs.push([pts[i], pts[i + 1]]);
    const l = S.lines(segs, o);
    const up = l.update;
    l.update = (p) => { const s = []; for (let i = 0; i + 1 < p.length; i++) s.push([p[i], p[i + 1]]); return up(s); };
    return l;
  };
  /* arrow from a along vector d */
  S.arrow = (a, d, o = {}) => {
    const g = new THREE.Group();
    const material = S.mat(o.c ?? 'c2', { rough: o.rough ?? 0.3, metal: o.metal, coat: 0.7, glow: o.glow, opacity: o.opacity });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 14), material);
    const head = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 18), material);
    shaft.castShadow = head.castShadow = castOK(shaft) && !o.noShadow;
    g.add(shaft, head);
    const up = new THREE.Vector3(0, 1, 0);
    g.set = (from = a, vec = d) => {
      a = from; d = vec;
      const A = V(from), D = V(vec), len = D.length();
      g.visible = len > 1e-6;
      if (!g.visible) { lab.invalidate(); return g; }
      const r = o.r ?? 0.035, hl = Math.min(len * 0.4, o.head ?? r * 7), hr = r * 2.6;
      g.position.copy(A);
      g.quaternion.setFromUnitVectors(up, D.clone().normalize());
      shaft.scale.set(r, len - hl, r); shaft.position.set(0, (len - hl) / 2, 0);
      head.scale.set(hr, hl, hr); head.position.set(0, len - hl / 2, 0);
      lab.invalidate();
      return g;
    };
    g.set(a, d);
    if (o.add !== false) S.add(g);
    return g;
  };
  /* ---------- procedural textures: value noise, a canvas texture builder, a real-looking Earth and star surfaces ---------- */
  const hash3 = (x, y, z) => { let h = (x * 374761393 + y * 668265263 + z * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const noise3 = (x, y, z) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
    const s = (t) => t * t * (3 - 2 * t), u = s(xf), v = s(yf), w = s(zf), L2 = (a, b, t) => a + (b - a) * t;
    const c = (dx, dy, dz) => hash3(xi + dx, yi + dy, zi + dz);
    return L2(L2(L2(c(0, 0, 0), c(1, 0, 0), u), L2(c(0, 1, 0), c(1, 1, 0), u), v), L2(L2(c(0, 0, 1), c(1, 0, 1), u), L2(c(0, 1, 1), c(1, 1, 1), u), v), w);
  };
  const fbm3 = (x, y, z, oct = 5) => { let a = 0, amp = 0.5, f = 1, n = 0; for (let i = 0; i < oct; i++) { a += amp * noise3(x * f, y * f, z * f); n += amp; amp *= 0.5; f *= 2.03; } return a / n; };
  S.noise = { noise3, fbm3 };
  // a texture painted per pixel: fn(u, v, x, y, z) returns [r, g, b] or [r, g, b, a] in 0..255, where (x, y, z) is the point on
  // the unit sphere for equirectangular (u, v), so noise has no seam
  S.canvasTexture = (w, h, fn, o = {}) => {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), img = g.createImageData(w, h), d = img.data;
    for (let j = 0; j < h; j++) {
      const lat = Math.PI / 2 - (Math.PI * (j + 0.5)) / h, cl = Math.cos(lat), z = Math.sin(lat);
      for (let i = 0; i < w; i++) {
        const lon = -Math.PI + (2 * Math.PI * (i + 0.5)) / w, c = fn((i + 0.5) / w, (j + 0.5) / h, cl * Math.cos(lon), cl * Math.sin(lon), z, i, j), k = 4 * (j * w + i);
        d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = c[3] ?? 255;
      }
    }
    g.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = o.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true;
    return t;
  };
  // coarse continental outlines (longitude, latitude in degrees); the coastline detail comes from noise
  const LAND = [
    [-167,65,-160,71,-140,70,-120,70,-100,72,-85,70,-80,63,-95,58,-90,57,-82,53,-78,58,-70,61,-64,60,-56,52,-60,47,-66,44,-70,41,-75,37,-76,35,-81,31,-80,25,-82,27,-84,30,-90,30,-97,27,-98,22,-95,18,-91,19,-87,21,-88,16,-84,15,-83,10,-79,9,-80,7,-86,12,-92,15,-105,20,-112,29,-115,31,-110,23,-117,32,-121,35,-124,40,-124,46,-123,49,-130,54,-134,58,-140,60,-150,61,-152,58,-158,57,-165,60],
    [-73,78,-60,82,-30,83,-20,80,-20,70,-30,68,-42,60,-50,64,-55,70,-68,76],
    [-80,9,-75,11,-72,12,-62,11,-52,5,-50,0,-44,-2,-35,-5,-35,-9,-39,-13,-41,-22,-48,-26,-53,-34,-57,-36,-62,-39,-65,-45,-68,-52,-70,-55,-74,-50,-75,-42,-73,-36,-71,-28,-70,-18,-76,-14,-81,-6,-80,-1,-78,2,-77,7],
    [-10,36,-9,43,-2,44,-5,48,-1,49,4,52,8,54,10,54,14,54,20,55,22,58,30,60,30,65,33,66,40,68,44,66,55,69,70,73,80,73,100,77,112,74,130,72,140,72,160,70,170,70,180,67,180,65,170,60,163,58,160,53,156,51,155,57,142,59,135,54,141,51,140,46,133,43,129,41,127,38,126,35,122,40,118,38,122,37,120,32,122,29,118,24,110,21,108,21,106,18,109,12,105,9,103,10,100,13,100,8,103,1,100,3,98,8,98,16,94,17,91,22,87,21,80,16,80,10,77,8,73,16,70,21,67,25,62,25,57,26,56,24,59,22,52,17,44,12,43,15,39,21,35,28,33,30,34,32,36,36,27,37,26,40,23,40,22,37,20,40,19,42,13,45,16,41,18,40,16,38,12,38,12,42,8,44,3,43,-1,37,-5,36],
    [5,58,10,59,12,56,16,56,19,60,17,62,21,65,25,66,30,70,25,71,16,69,12,65,5,62],
    [-17,21,-17,15,-12,8,-8,4,-2,5,5,6,9,4,10,-1,12,-6,13,-12,12,-18,15,-27,18,-34,22,-34,27,-33,32,-29,35,-24,35,-18,40,-15,40,-10,39,-6,42,-1,48,5,51,11,44,11,43,13,38,18,33,28,32,31,25,32,20,31,15,32,10,34,10,37,3,37,-2,35,-6,36,-10,30,-14,26],
    [44,-25,47,-25,50,-15,49,-12,44,-17],
    [114,-22,114,-26,115,-34,118,-35,124,-34,130,-32,135,-35,138,-35,140,-38,145,-39,150,-37,153,-31,153,-25,149,-21,146,-18,145,-15,142,-11,141,-17,136,-15,137,-12,132,-11,129,-15,126,-14,122,-18],
    [130,31,132,34,135,34,140,35,141,38,142,41,140,42,141,45,145,44,143,42,140,40,139,36,136,36,133,35],
    [-5,50,1,51,2,53,-1,55,-2,57,-3,59,-6,58,-5,55,-3,54,-5,52], [-10,52,-6,52,-6,55,-8,55,-10,54],
    [95,5,98,4,104,-2,106,-6,102,-4,96,2], [109,1,111,-3,116,-4,119,1,117,7,113,4], [105,-6,114,-8,106,-7],
    [131,-1,138,-2,147,-6,150,-10,143,-9,138,-8,132,-4], [172,-34,178,-38,176,-41,172,-41,167,-46,170,-46,174,-41],
    [-24,65,-14,66,-14,64,-22,63], [120,18,122,18,124,12,126,7,122,7,120,13], [80,10,82,7,80,6], [-85,22,-74,20,-78,22], [121,25,122,24,120,22],
    [-72,19,-68,19,-70,18], [118,-8,124,-9,120,-10], [119,-2,125,1,121,-5], [142,53,143,46,141,49], [10,80,25,80,20,77],
  ];
  const WATER = [[47,45,50,47,54,44,53,39,50,37,49,40], [28,41,41,41,41,43,37,45,30,46]];
  let earthCache = null;
  function earthTextures() {
    if (earthCache) return earthCache;
    const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), P = (lon, lat) => [((lon + 180) / 360) * W, ((90 - lat) / 180) * H];
    const poly = (a) => { g.beginPath(); for (let i = 0; i < a.length; i += 2) { const [x, y] = P(a[i], a[i + 1]); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.fill(); };
    const paint = (blur) => {
      g.filter = blur ? `blur(${blur}px)` : 'none'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff';
      LAND.forEach(poly);
      g.beginPath(); g.moveTo(0, H); for (let lon = -180; lon <= 180; lon += 5) { const lat = lon > -75 && lon < -55 ? -64 + 0.0 * lon : -69 - 3 * Math.sin((lon + 30) * 0.05) - (lon > 160 || lon < -140 ? 8 : 0); const [x, y] = P(lon, lat); g.lineTo(x, y); } g.lineTo(W, H); g.closePath(); g.fill();
      g.fillStyle = '#000'; WATER.forEach(poly);
      return g.getImageData(0, 0, W, H).data;
    };
    const sharp = paint(2), wide = paint(18);
    const col = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const C = { deep: col('#0a2546'), mid: col('#12406a'), shelf: col('#2a7a96'), forest: col('#2b4f24'), jungle: col('#244a1f'), grass: col('#6b7a3a'), steppe: col('#8f8a55'), desert: col('#c8a46c'), sand: col('#d9bf8c'), rock: col('#6e5d48'), tundra: col('#76735a'), ice: col('#eef3f6') };
    const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const field = new Float32Array(W * H);
    const map = S.canvasTexture(W, H, (u, v, x, y, z, i, j) => {
      const k = 4 * (j * W + i), n = fbm3(x * 6 + 11, y * 6, z * 6, 6), m = sm(0.42, 0.58, sharp[k] / 255 + 0.34 * (n - 0.5)), lat = Math.asin(z) * 57.2958, al = Math.abs(lat);
      field[j * W + i] = m;
      const coast = wide[k] / 255;
      const ocean = mixc(mixc(C.deep, C.mid, sm(0.05, 0.4, coast)), C.shelf, sm(0.35, 0.75, coast) * 0.6);
      const n2 = fbm3(x * 14, y * 14 + 5, z * 14, 5), arid = Math.exp(-(((al - 23) / 10) ** 2)) * sm(0.45, 0.9, coast + 0.35 * (n2 - 0.5)), tropic = sm(18, 4, al), boreal = sm(48, 60, al);
      let land = mixc(C.grass, C.forest, sm(0.4, 0.7, n2));
      land = mixc(land, C.jungle, tropic * (1 - arid));
      land = mixc(land, C.steppe, sm(0.2, 0.5, arid));
      land = mixc(land, n2 > 0.55 ? C.sand : C.desert, sm(0.45, 0.8, arid));
      land = mixc(land, C.forest, boreal * (1 - sm(62, 70, al)) * 0.7);
      land = mixc(land, C.tundra, sm(64, 72, al));
      land = mixc(land, C.rock, sm(0.62, 0.78, fbm3(x * 9 + 3, y * 9, z * 9, 5)) * 0.55);
      land = mixc(land, C.ice, sm(73, 78, al) + (lat < -62 ? 1 : 0) + (lon_isGreenland(x, y, z) ? sm(62, 68, al) : 0));
      const c = mixc(ocean, land, m);
      return [c[0], c[1], c[2]];
    });
    function lon_isGreenland(x, y, z) { const lon = Math.atan2(y, x) * 57.2958, lat = Math.asin(z) * 57.2958; return lon > -75 && lon < -15 && lat > 59; }
    const rough = S.canvasTexture(W / 2, H / 2, (u, v, x, y, z, i, j) => { const q = field[(2 * j) * W + 2 * i]; const r = 70 + 175 * q; return [r, r, r]; }, { linear: true });
    const clouds = S.canvasTexture(W, H, (u, v, x, y, z) => {
      const lat = Math.asin(z) * 57.2958, al = Math.abs(lat);
      const belt = 0.45 * Math.exp(-((lat / 7) ** 2)) + 0.55 * Math.exp(-(((al - 55) / 14) ** 2)) + 0.2;
      const swirl = fbm3(x * 3 + fbm3(x * 2, y * 2, z * 2, 3) * 1.6, y * 3, z * 3 + 7, 4), n = fbm3(x * 7 + swirl * 2, y * 7, z * 7, 6);
      const a = sm(0.56, 0.82, n * 0.72 + swirl * 0.3 + belt * 0.3 - 0.12) * (0.55 + 0.45 * fbm3(x * 18, y * 18, z * 18, 3));
      return [255, 255, 255, 255 * a * 0.85];
    });
    earthCache = { map, rough, clouds };
    return earthCache;
  }
  // the Earth: land and ocean (glossy water, matte land), a cloud deck, a blue atmospheric rim; poles on z, 23.4 degree tilt
  S.earth = (p, r = 1, o = {}) => {
    const tx = earthTextures(), grp = new THREE.Group(), geo = new THREE.SphereGeometry(1, 128, 64);
    const surf = new THREE.Mesh(geo, S.mat('#ffffff', { map: tx.map, roughMap: tx.rough, rough: 1, coat: 0.15, coatRough: 0.4 }));
    const cl = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tx.clouds, transparent: true, depthWrite: false, roughness: 1 })); cl.scale.setScalar(1.012);
    const at = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide });
    const mu = normalView.dot(positionView.normalize().negate()).clamp(0, 1);
    at.colorNode = vec3(0.32, 0.58, 1.0); at.opacityNode = float(1).sub(mu).pow(2.6).mul(o.rim ?? 0.95);
    const atm = new THREE.Mesh(geo, at); atm.scale.setScalar(1.035);
    const spin = new THREE.Group(); spin.add(surf, cl); spin.rotation.x = Math.PI / 2; spin.rotation.y = o.lon ?? -0.9;
    const tilt = new THREE.Group(); tilt.add(spin); tilt.rotation.y = (o.tilt ?? 23.44) * Math.PI / 180;
    grp.add(tilt, atm); grp.scale.setScalar(r); grp.position.copy(V(p));
    surf.castShadow = surf.receiveShadow = true;
    grp.spin = spin; grp.clouds = cl;
    grp.at = (q) => { grp.position.copy(V(q)); lab.invalidate(); return grp; };
    if (o.add !== false) S.add(grp);
    return grp;
  };
  // a stellar photosphere: granulation as low-contrast cells, multiplied into the limb-darkened blackbody colour
  let starCache = null;
  S.starMap = () => starCache ?? (starCache = S.canvasTexture(512, 256, (u, v, x, y, z) => {
    const a = fbm3(x * 60, y * 60, z * 60, 2), b = fbm3(x * 140 + 4, y * 140, z * 140, 2), c = 0.93 + 0.05 * a + 0.03 * b;
    const q = Math.round(255 * Math.min(1, c)); return [q, q, q];
  }));
  S.sphere = (p, r = 0.08, o = {}) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), S.mat(o.c ?? 'hl', { rough: 0.25, coat: 0.8, ...o }));
    m.scale.setScalar(r); m.position.copy(V(p)); m.castShadow = castOK(m) && !m.material.userData.limb;
    m.at = (q) => { m.position.copy(V(q)); lab.invalidate(); return m; };
    if (o.add !== false) S.add(m);
    return m;
  };
  /* many small spheres, one draw call */
  S.points = (pts, o = {}) => {
    const n = o.max ?? pts.length;
    // per-instance colours multiply the material colour, so the base must be white when they are given
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), S.mat(o.colours ? new THREE.Color(1, 1, 1) : (o.c ?? 'c1'), { rough: 0.35, ...o }), Math.max(1, n));
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Sc = new THREE.Vector3();
    im.update = (p = pts, colours, radii) => {
      pts = p; im.count = Math.min(n, p.length);
      for (let i = 0; i < im.count; i++) {
        const r = radii ? radii[i] : (o.r ?? 0.04);
        M.compose(V(p[i]), Q, Sc.set(r, r, r)); im.setMatrixAt(i, M);
        if (colours) im.setColorAt(i, colours[i]);
      }
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere?.();
      lab.invalidate(); return im;
    };
    im.frustumCulled = false; im.castShadow = castOK(im);
    im.update(pts, o.colours, o.radii);
    if (o.add !== false) S.add(im);
    return im;
  };
  /* faint axes with tick-free arrow heads and labels */
  S.axes = (o = {}) => {
    const len = o.len ?? 2.4, g = new THREE.Group();
    const names = o.names ?? ['x', 'y', 'z'];
    const dirs = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    dirs.forEach((d, i) => {
      if (o.only && !o.only.includes(i)) return;
      const lo = o.neg === false ? 0 : -len * (o.negFrac ?? 1);
      g.add(S.arrow([d[0] * lo, d[1] * lo, d[2] * lo], [d[0] * (len - lo), d[1] * (len - lo), d[2] * (len - lo)], { c: 'muted', r: o.r ?? 0.012, add: false, noShadow: true, metal: ST ? 0.75 : 0, rough: ST ? 0.28 : 0.3 }));
      if (names[i]) S.label(names[i], [d[0] * (len + 0.18), d[1] * (len + 0.18), d[2] * (len + 0.18)], { math: true, c: 'muted' });
    });
    S.add(g);
    return g;
  };
  /* a floor grid in the plane z = z0 */
  S.floor = (o = {}) => {
    const half = o.size ?? 3, n = o.n ?? 12, z = o.z ?? 0;
    const segs = [];
    for (let i = 0; i <= n; i++) { const t = -half + 2 * half * i / n; segs.push([[t, -half, z], [t, half, z]], [[-half, t, z], [half, t, z]]); }
    const l = S.lines(segs, { c: 'grid', w: o.w ?? 1.1, opacity: o.opacity ?? (dark ? 0.55 : 0.9) });
    S._floorZ = z;
    if (o.shadow && !ST) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(half * 2, half * 2), new THREE.ShadowMaterial({ opacity: dark ? 0.35 : 0.16 }));
      m.position.z = z - 0.001; m.receiveShadow = true; S.add(m);
    }
    return l;
  };
  S.disc = (center, normal, r, o = {}) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 64), S.mat(o.c ?? 'c1', { opacity: o.opacity ?? 0.25, ...o }));
    m.position.copy(V(center)); m.lookAt(V(center).add(V(normal)));
    if (o.add !== false) S.add(m);
    return m;
  };
  S.box = (size, center, o = {}) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...size), S.mat(o.c ?? 'c1', o));
    m.position.copy(V(center)); m.castShadow = castOK(m); m.receiveShadow = !!opts.shadows;
    if (o.add !== false) S.add(m);
    return m;
  };

  /* ---------- labels: DOM text pinned to 3D points ---------- */
  const proj = new THREE.Vector3();
  const occRay = new THREE.Raycaster();
  S.label = (text, p, o = {}) => {
    const el = document.createElement('span');
    el.className = 'lab3d-label' + (o.math ? ' is-math' : '') + (o.small ? ' is-small' : '');
    if (o.c) el.style.color = colour(o.c).css ?? '#' + colour(o.c).getHexString();
    const item = { el, p: V(p), o, to: o.to ? V(o.to) : null, w: 0, h: 0, push: 0, dir: 0 };
    const put = (s) => { if (window.Lab?.hasTex?.(s)) el.innerHTML = window.Lab.texHTML(s); else el.textContent = s; item.w = 0; };
    put(text);
    overlay.appendChild(el);
    item.set = (q, t) => { if (q) item.p = V(q); if (t !== undefined) put(t); lab.invalidate(); return item; };
    item.show = (on) => { el.style.display = on ? '' : 'none'; return item; };
    item.point = (q) => { item.to = q ? V(q) : null; lab.invalidate(); return item; };   // move the end of the leader line
    item.remove = () => { el.remove(); item.lead?.remove(); S.labels.splice(S.labels.indexOf(item), 1); };
    S.labels.push(item);
    lab.invalidate();
    return item;
  };
  /* Labels are laid out together each frame: projected, moved apart where two would collide, kept inside the
     frame, and joined to the part they name by a hairline when `to` is given. */
  const NS = 'http://www.w3.org/2000/svg';
  let leads = null;
  const leadOf = (it) => {
    if (it.lead) return it.lead;
    if (!leads) { leads = document.createElementNS(NS, 'svg'); leads.setAttribute('class', 'lab3d-leads'); leads.setAttribute('aria-hidden', 'true'); overlay.prepend(leads); }
    const g = document.createElementNS(NS, 'g');
    g.append(document.createElementNS(NS, 'line'), document.createElementNS(NS, 'line'), document.createElementNS(NS, 'circle'));
    g.children[0].setAttribute('class', 'halo'); g.children[2].setAttribute('r', '2.2'); leads.append(g);
    return (it.lead = g);
  };
  S.placeLabels = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight, on = [];
    for (const it of S.labels) {
      proj.copy(it.p).project(camera);
      let hidden = proj.z > 1 || it.el.dataset.hidden === '1' || it.el.style.display === 'none';
      if (!hidden && it.o.occlude) {
        const dir = it.p.clone().sub(camera.position), dist = dir.length();
        occRay.set(camera.position, dir.normalize()); occRay.far = dist - (it.o.occludeSlack ?? 0.05);
        const hit = occRay.intersectObjects(S.scene.children, true).find((h) => h.object.isMesh && h.object.visible && !h.object.userData.noOcclude);
        if (hit) hidden = true;
      }
      it.el.style.opacity = hidden ? '0' : '';
      if (it.lead) it.lead.style.display = 'none';
      if (hidden) continue;
      if (!it.w) { it.w = it.el.offsetWidth; it.h = it.el.offsetHeight; }
      const al = it.o.align;
      it.x = (proj.x + 1) / 2 * w + (it.o.dx ?? (al === 'end' ? -6 : al === 'middle' ? 0 : 6)) - (al === 'end' ? it.w : al === 'middle' ? it.w / 2 : 0);
      it.y = (1 - proj.y) / 2 * h + (it.o.dy ?? -6) - it.h;
      // a label whose point has left the frame goes with it; one that only hangs over the edge is drawn back in
      if (it.x > -it.w && it.x < w) it.x = Math.min(Math.max(it.x, 6), Math.max(6, w - it.w - 6));
      if (it.y > -it.h && it.y < h) it.y = Math.min(Math.max(it.y, 4), Math.max(4, h - it.h - 4));
      it.push = 0; on.push(it);
    }
    for (let k = 0; k < 4; k++) {
      let moved = false;
      for (let a = 0; a < on.length; a++) for (let b = a + 1; b < on.length; b++) {
        const A = on[a], B = on[b];
        if (Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x) < 1) continue;
        const ya = A.y + A.push, yb = B.y + B.push, over = Math.min(ya + A.h, yb + B.h) - Math.max(ya, yb) - 2;
        if (over <= 0) continue;
        if (Math.abs(yb - ya) > 3 || !B.dir) B.dir = yb >= ya ? 1 : -1;       // keep to one side while the view turns
        const up = Math.min(over, 40);
        A.push -= B.dir * up / 2; B.push += B.dir * up / 2; moved = true;
      }
      if (!moved) break;
    }
    for (const it of on) {
      it.push = Math.max(-44, Math.min(44, it.push));
      const y = it.y + it.push;
      it.el.style.transform = `translate(${it.x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      if (!it.to) continue;
      proj.copy(it.to).project(camera);
      const tx = (proj.x + 1) / 2 * w, ty = (1 - proj.y) / 2 * h;
      const cx = Math.min(Math.max(tx, it.x + 4), it.x + it.w - 4), below = ty > y + it.h, above = ty < y;
      if (!below && !above && tx > it.x - 6 && tx < it.x + it.w + 6) continue;
      const sx = below || above ? cx : tx < it.x ? it.x - 3 : it.x + it.w + 3, sy = below ? y + it.h + 1 : above ? y - 1 : y + it.h / 2;
      const g = leadOf(it); g.style.display = '';
      for (const l of [g.children[0], g.children[1]]) { l.setAttribute('x1', sx.toFixed(1)); l.setAttribute('y1', sy.toFixed(1)); l.setAttribute('x2', tx.toFixed(1)); l.setAttribute('y2', ty.toFixed(1)); }
      g.children[2].setAttribute('cx', tx.toFixed(1)); g.children[2].setAttribute('cy', ty.toFixed(1));
    }
  };
  S.clearLabels = () => { for (const it of S.labels) { it.el.remove(); it.lead?.remove(); } S.labels.length = 0; };

  /* ---------- draggable handles ---------- */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const toNDC = (ev) => { const r = canvas.getBoundingClientRect(); ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); };
  /* o.plane: [normal, point] or o.sphere: [centre, radius] constrains the drag; onDrag(vec3) */
  S.handle = (p, o = {}) => {
    const m = S.sphere(p, o.r ?? 0.1, { c: o.c ?? 'hl', glow: 0.25 });
    const halo = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: colour(o.c ?? 'hl'), transparent: true, opacity: 0.18, depthWrite: false }));
    halo.scale.setScalar(1.9); m.add(halo);
    m.userData.handle = o; S.handles.push(m);
    m.setPlane = (nrm, q) => { o.plane = [nrm, q]; return m; };
    m.enable = (on) => { const i = S.handles.indexOf(m); if (on && i < 0) S.handles.push(m); if (!on && i >= 0) S.handles.splice(i, 1); m.visible = !!on; m.labelItem?.show(!!on); lab.invalidate(); return m; };
    m.setColour = (c) => { const col = colour(c); m.material.color.copy(col); m.material.emissive.copy(col); m.children[0].material.color.copy(col); lab.invalidate(); return m; };
    if (o.label) m.labelItem = S.label(o.label, p, { math: true });
    const at = m.at; m.at = (q) => { at(q); m.labelItem?.set(q); return m; };
    return m;
  };
  let dragging = null;
  const hitPoint = (o) => {
    if (o.sphere) {
      const c = V(o.sphere[0]), r = o.sphere[1];
      const sph = new THREE.Sphere(c, r), out = new THREE.Vector3();
      if (ray.ray.intersectSphere(sph, out)) return out;
      // outside the silhouette: project the closest point of the ray onto the sphere
      ray.ray.closestPointToPoint(c, out); return out.sub(c).setLength(r).add(c);
    }
    if (o.facing) { const nrm = camera.getWorldDirection(new THREE.Vector3()).negate(); const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(nrm, dragging.position); const out = new THREE.Vector3(); return ray.ray.intersectPlane(pl, out) ? out : null; }
    const [n, q] = o.plane ?? [[0, 0, 1], [0, 0, 0]];
    const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(V(n).normalize(), V(q));
    const out = new THREE.Vector3();
    return ray.ray.intersectPlane(pl, out) ? out : null;
  };
  canvas.addEventListener('pointerdown', (ev) => {
    if (!S.handles.length) return;
    toNDC(ev); ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(S.handles, true)[0];
    if (!hit) return;
    let obj = hit.object; while (obj && !obj.userData.handle) obj = obj.parent;
    if (!obj) return;
    dragging = obj; controls.enabled = false; canvas.setPointerCapture(ev.pointerId); wrap.classList.add('is-dragging');
    ev.preventDefault(); ev.stopPropagation();
  }, { capture: true });
  canvas.addEventListener('pointermove', (ev) => {
    if (!dragging) {
      if (!S.handles.length || ev.pointerType !== 'mouse') return;
      toNDC(ev); ray.setFromCamera(ndc, camera);
      canvas.style.cursor = ray.intersectObjects(S.handles, true).length ? 'grab' : '';
      return;
    }
    toNDC(ev); ray.setFromCamera(ndc, camera);
    const o = dragging.userData.handle, q = hitPoint(o);
    if (!q) return;
    if (o.bounds) { const [x0, x1, y0, y1, z0, z1] = o.bounds; q.x = Math.min(x1, Math.max(x0, q.x)); q.y = Math.min(y1, Math.max(y0, q.y)); if (z0 !== undefined) q.z = Math.min(z1, Math.max(z0, q.z)); }
    const res = o.onDrag?.(q.clone());
    dragging.at(res ? V(res) : q);
  });
  canvas.addEventListener('touchstart', (ev) => { if (dragging) ev.preventDefault(); }, { passive: false });
  const end = (ev) => { if (!dragging) return; dragging = null; controls.enabled = true; wrap.classList.remove('is-dragging'); try { canvas.releasePointerCapture(ev.pointerId); } catch (e) { /* released */ } };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);

  /* continuous animation while fn returns anything but false */
  S.animate = (fn) => { S.tick = fn; lab.invalidate(); };
  S.look = (pos, tgt, keep) => { camera.position.copy(V(pos)); if (tgt) controls.target.copy(V(tgt)); if (keep) { camPos.copy(V(pos)); if (tgt) target.copy(V(tgt)); } controls.update(); lab.invalidate(); };
  S.reduced = prefersReducedMotion;
  // a scene built off-screen can be skipped while its shaders compile; ask for frames until they are ready
  /* Fit the studio to the figure once it exists: the shadow catcher just under its lowest point (or on
     its floor grid), the key light's shadow frustum around it, so contact shadows stay crisp. */
  let fitted = false;
  S.fitStage = () => {
    const look = S.studio; if (!look?.floor) return;
    S.scene.updateMatrixWorld();
    const box = new THREE.Box3(), tmp = new THREE.Box3();
    S.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh) && o.visible && o !== look.floor && o.geometry) { o.geometry.computeBoundingBox?.(); if (!o.geometry.boundingBox) return; tmp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (Number.isFinite(tmp.min.x)) box.union(tmp); } });
    if (box.isEmpty()) return;
    fitted = true;
    const c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    const R = Math.max(0.5, Math.hypot(sz.x, sz.y) * 0.62 + sz.z * 0.25);
    const z = S._floorZ ?? (box.min.z - Math.max(0.02, R * 0.06));
    const f = look.floor; const r0 = f.geometry.parameters?.radius || 1;
    f.scale.setScalar((R * 1.25) / r0); f.position.set(c.x, c.y, z); f.visible = !S._space;
    const key = look.key, dir = key.position.clone().sub(key.target.position).normalize();
    key.target.position.set(c.x, c.y, (z + box.max.z) / 2); key.target.updateMatrixWorld();
    key.position.copy(key.target.position).addScaledVector(dir, R * 3);
    const sc = key.shadow.camera; sc.left = sc.bottom = -R * 1.3; sc.right = sc.top = R * 1.3; sc.near = R * 0.5; sc.far = R * 7; sc.updateProjectionMatrix();
    look.settle(); lab.invalidate();
  };
  S.settle = (ms = 4000) => {
    if (!fitted) S.fitStage(); const t0 = performance.now(); const tick = () => { lab.invalidate(); if (performance.now() - t0 < ms) setTimeout(tick, 250); }; tick(); };
  { const io = new IntersectionObserver((es) => { if (es[es.length - 1].isIntersecting) S.settle(2500); }); io.observe(wrap); S.disposers.push(() => io.disconnect()); }
  S.light = (k = 1) => { S.scene.environmentIntensity *= k; S.studio?.settle(); S.scene.children.forEach((o) => { if (o.isLight) o.intensity *= k; }); lab.invalidate(); };
  S.dispose = () => {
    S.disposers.forEach((f) => f());
    controls.dispose();
    canvas.removeEventListener('wheel', wheel, { capture: true });
    lab.dispose();
    wrap.remove();
  };
  return S;
}
