// ----------------------------------------------------------------------
// NOMMAD WEDDINGS — orbital hero (adapted from the Clares reference)
// 12 wedding photos orbit a flattened sphere with the NOMMAD logo centred.
// Uses the global THREE (r128) so it runs from file:// without a server.
// ----------------------------------------------------------------------
(function () {
'use strict';
const IMAGES = ['01','02','03','04','05','06','07','08','09','10','11','12']
  .map(n => `Visuals/hero/hero${n}.jpg`);

const CARD_W = 162, CARD_H = 216;
const CARD_ASPECT = CARD_W / CARD_H;
let SPHERE_RADIUS_FRAC = 0.50;   // larger sphere -> more open centre
const SPHERE_Y_FACTOR = 0.62;
// Centre clearance: pull cards away from the equator so the NOMMAD logo stays
// legible. 0 = no effect, higher = wider clear window. (live-tunable)
let CENTER_CLEAR = 0.60;

const MOBILE_BREAK = 768, TABLET_BREAK = 1024;
const MOBILE_ROLL = THREE.MathUtils.degToRad(80);
const MOBILE_CARD_SCALE = 140 / 170;
const MOBILE_RADIUS_FRAC_X = 0.78, MOBILE_RADIUS_FRAC_Y = 0.42;
const DEPTH_SCALE_MIN = 0.42, DEPTH_SCALE_MAX = 1.0;
const DEPTH_OPACITY_MIN = 0.28, DEPTH_OPACITY_MAX = 1.0;
const NAV_SAFE_GAP = 16;
let REVOLUTION_SECONDS = 95;
let IDLE_YAW_SPEED = (Math.PI * 2) / REVOLUTION_SECONDS;
const BOB_AMPLITUDE = 6, BOB_PERIOD = 4;
const MAX_TILT = THREE.MathUtils.degToRad(22);
const HOVER_SCALE = 1.14, HOVER_FORWARD = 38;
const FOV = 40;
const STAGGER = 0.11, CARD_ENTER_DUR = 0.6, NAV_DELAY = 0.5;

const canvas = document.getElementById('scene');
const heroEl = document.getElementById('hero');
const navEl = document.getElementById('nav');
const taglineEl = document.getElementById('hero-tagline');
const cueEl = document.getElementById('scroll-cue');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
// Correct colour output across THREE versions (r128 uses encoding).
if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
else if ('outputEncoding' in renderer && THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;

// Tag a texture as sRGB regardless of THREE version.
function srgb(tex) {
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  else if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
  return tex;
}

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 20000);

let cameraDist = 1000, radiusX = 340, radiusY = 200, radiusZ = 340, centerY = 0, viewportMin = 800;
let isMobile = false, cardScale = 1, rollCos = 1, rollSin = 0;

function heroSize() {
  // hero is a fixed-height (100vh) section pinned at top
  return { w: window.innerWidth, h: window.innerHeight };
}

function layout() {
  const { w, h } = heroSize();
  renderer.setSize(w, h);
  camera.aspect = w / h;
  cameraDist = (h / 2) / Math.tan(THREE.MathUtils.degToRad(FOV) / 2);
  camera.position.set(0, 0, cameraDist);
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
  viewportMin = Math.min(w, h);

  const navH = (navEl && navEl.offsetHeight) ? navEl.offsetHeight : 72;
  centerY = -navH / 2;

  isMobile = w < MOBILE_BREAK;
  cardScale = isMobile ? MOBILE_CARD_SCALE : 1;
  const roll = isMobile ? MOBILE_ROLL : 0;
  rollCos = Math.cos(roll); rollSin = Math.sin(roll);
  camera.updateMatrixWorld();

  if (isMobile) {
    radiusX = w * MOBILE_RADIUS_FRAC_X;
    radiusY = w * MOBILE_RADIUS_FRAC_Y;
    radiusZ = (radiusX + radiusY) / 2;
  } else {
    radiusX = viewportMin * SPHERE_RADIUS_FRAC;
    radiusZ = radiusX;
    const topBound = navH + NAV_SAFE_GAP;
    const botBound = h - NAV_SAFE_GAP;
    const yFactor = (w < TABLET_BREAK) ? 0.85 : SPHERE_Y_FACTOR;
    let r = radiusX * yFactor;
    for (let iter = 0; iter < 40; iter++) {
      const [minPx, maxPx] = verticalExtent(r);
      if (minPx >= topBound && maxPx <= botBound) break;
      r *= 0.95;
      if (r < 50) break;
    }
    radiusY = r;
  }
}

const _v = new THREE.Vector3(), _dir = new THREE.Vector3(), _m = new THREE.Matrix4();
function verticalExtent(rY) {
  const { h: H } = heroSize();
  let minPx = Infinity, maxPx = -Infinity;
  for (let s = 0; s < 360; s += 6) {
    _m.makeRotationY(THREE.MathUtils.degToRad(s));
    for (let i = 0; i < baseDirs.length; i++) {
      _dir.copy(baseDirs[i]).applyMatrix4(_m);
      const depthScale = DEPTH_SCALE_MIN + (DEPTH_SCALE_MAX - DEPTH_SCALE_MIN) * ((_dir.z + 1) / 2);
      const px = _dir.x * radiusX, py = _dir.y * rY + centerY, pz = _dir.z * radiusZ;
      const hw = (CARD_W / 2) * depthScale;
      const hh = (CARD_H / 2) * depthScale + BOB_AMPLITUDE;
      for (const oy of [-hh, hh]) {
        _v.set(px + hw, py + oy, pz).project(camera);
        const sy = (-_v.y * 0.5 + 0.5) * H;
        if (sy < minPx) minPx = sy;
        if (sy > maxPx) maxPx = sy;
      }
    }
  }
  return [minPx, maxPx];
}

function fibonacciSphere(n) {
  const pts = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    let y = 1 - (i / (n - 1)) * 2;
    // Push points away from the equator (y≈0) to open a clear horizontal band
    // in the middle so the centred NOMMAD logo stays legible behind the orbit.
    const sign = y >= 0 ? 1 : -1;
    y = sign * (Math.abs(y) * (1 - CENTER_CLEAR) + CENTER_CLEAR);
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    pts.push(new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r));
  }
  return pts;
}
let baseDirs = fibonacciSphere(IMAGES.length);
layout();

function makeShadowTexture() {
  const s = 256, c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2);
  g.addColorStop(0, 'rgba(42,37,32,0.5)');
  g.addColorStop(0.5, 'rgba(42,37,32,0.2)');
  g.addColorStop(1, 'rgba(42,37,32,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
  return srgb(new THREE.CanvasTexture(c));
}
const shadowTex = makeShadowTexture();

function coverTexture(tex) {
  const img = tex.image;
  if (!img || !img.width) return;
  const imgAspect = img.width / img.height;
  tex.center.set(0.5, 0.5); tex.repeat.set(1, 1); tex.offset.set(0, 0);
  if (imgAspect > CARD_ASPECT) tex.repeat.x = CARD_ASPECT / imgAspect;
  else tex.repeat.y = imgAspect / CARD_ASPECT;
}

const loader = new THREE.TextureLoader();
const cardGeo = new THREE.PlaneGeometry(CARD_W, CARD_H);
const shadowGeo = new THREE.PlaneGeometry(CARD_W * 1.35, CARD_H * 1.2);
const cards = [];

baseDirs.forEach((dir, i) => {
  const group = new THREE.Group();
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0, depthWrite: false });
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.position.set(0, -10, -2); shadow.renderOrder = 0; group.add(shadow);

  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
  const mesh = new THREE.Mesh(cardGeo, mat); mesh.renderOrder = 1; group.add(mesh);
  scene.add(group);

  loader.load(IMAGES[i], (t) => {
    srgb(t);
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    coverTexture(t); mat.map = t; mat.needsUpdate = true;
  });

  cards.push({ group, mesh, mat, shadow, shadowMat, dir: dir.clone(),
    phase: Math.random() * Math.PI * 2, enterStart: i * STAGGER,
    hover: 0, holdDir: dir.clone(), holding: false });
});

// Live-apply tuning params (separation / radius / speed) without reloading.
function applyHeroParams() {
  baseDirs = fibonacciSphere(IMAGES.length);
  for (let i = 0; i < cards.length; i++) {
    cards[i].dir.copy(baseDirs[i]);
    cards[i].holdDir.copy(baseDirs[i]);
  }
  IDLE_YAW_SPEED = (Math.PI * 2) / REVOLUTION_SECONDS;
  layout();
  if (logoMesh) {
    const aspect = 2048 / 512, logoW = logoWidth();
    logoMesh.geometry.dispose();
    logoMesh.geometry = new THREE.PlaneGeometry(logoW, logoW / aspect);
    logoMesh.position.set(0, centerY, 0);
  }
}

// ---- centre logo: NOMMAD ----
let logoMesh, logoMat;
function logoWidth() { return isMobile ? Math.min(window.innerWidth * 0.66, 340) : viewportMin * 0.50; }
function buildLogo() {
  const cw = 2048, ch = 512, c = document.createElement('canvas');
  c.width = cw; c.height = ch;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, cw, ch);
  ctx.fillStyle = '#1E1B18';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '30px';
  ctx.font = '500 200px "Playfair Display", Georgia, serif';
  ctx.fillText('NOMMAD', cw / 2 + 15, ch / 2 - 46);
  if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '20px';
  ctx.font = '400 70px "Playfair Display", Georgia, serif';
  ctx.fillStyle = '#A8894C';
  ctx.fillText('W E D D I N G S', cw / 2 + 10, ch / 2 + 82);

  const tex = srgb(new THREE.CanvasTexture(c));
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  logoMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false });
  const aspect = cw / ch, logoW = logoWidth();
  logoMesh = new THREE.Mesh(new THREE.PlaneGeometry(logoW, logoW / aspect), logoMat);
  logoMesh.position.set(0, centerY, 0);
  scene.add(logoMesh);
}
if (document.fonts && document.fonts.ready) {
  document.fonts.load('500 200px "Playfair Display"').then(() => document.fonts.ready.then(buildLogo));
} else buildLogo();

// ---- interaction ----
let yaw = 0, pitch = 0, yawVel = 0, dragging = false;
let lastX = 0, lastY = 0, lastMoveTime = 0, downX = 0, downY = 0, moved = false;
const raycaster = new THREE.Raycaster(), pointerNDC = new THREE.Vector2();
let pointerInside = false;
let heroActive = true;   // freeze the sim when the hero is scrolled out of view

// ---- project-detail state ----
// mode: 'hero' (orbiting) | 'enter' | 'project-anim' | 'project' | 'exit'
let mode = 'hero';
let activeCard = -1;
let sceneFade = 1;          // multiplies non-active card + logo opacity
let fade = null;            // timed fade { t0, durMs, from, to }
const PROJECT_NAMES = [
  'First Light', 'The Vows', 'Golden Hour', 'Held Close',
  'The Toast', 'Quiet Moments', 'Into the Garden', 'Forever',
  'The Details', 'Candlelight', 'Last Dance', 'Always'
];
const projectEl = document.getElementById('project');
const projectImg = document.getElementById('project-img');
const projectText = document.getElementById('project-text');
const pTitle = document.getElementById('p-title');
const pBack = document.getElementById('p-back');
const revealEls = ['p-title', 'p-eyebrow', 'p-1', 'p-2'].map(id => document.getElementById(id));
function startFade(to, durSec) { fade = { t0: performance.now(), durMs: durSec * 1000, from: sceneFade, to }; }

function onPointerDown(e) {
  if (!heroActive || mode !== 'hero') return;
  dragging = true; canvas.classList.add('dragging');
  lastX = e.clientX; lastY = e.clientY; downX = e.clientX; downY = e.clientY; moved = false;
  pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(e.clientY / heroSize().h) * 2 + 1;
  lastMoveTime = performance.now(); yawVel = 0;
  canvas.setPointerCapture?.(e.pointerId);
}
function onPointerMove(e) {
  pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(e.clientY / heroSize().h) * 2 + 1;
  pointerInside = true;
  if (!dragging) return;
  if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) moved = true;
  const now = performance.now();
  const dt = Math.max((now - lastMoveTime) / 1000, 1e-4);
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  const yawDelta = dx * 0.006;
  yaw += yawDelta;
  pitch = THREE.MathUtils.clamp(pitch + dy * 0.006, -MAX_TILT, MAX_TILT);
  yawVel = yawDelta / dt;
  lastX = e.clientX; lastY = e.clientY; lastMoveTime = now;
}
function onPointerUp(e) {
  if (!dragging) return;
  dragging = false; canvas.classList.remove('dragging');
  canvas.releasePointerCapture?.(e.pointerId);
  // A tap (no real drag) on a card opens its detail view.
  if (!moved && mode === 'hero') {
    raycaster.setFromCamera(pointerNDC, camera);
    let best = -1, bestDist = Infinity;
    for (let i = 0; i < cards.length; i++) {
      if (!cards[i].mesh.visible) continue;
      const hit = raycaster.intersectObject(cards[i].mesh, false);
      if (hit.length && hit[0].distance < bestDist) { bestDist = hit[0].distance; best = i; }
    }
    if (best >= 0) { enterProject(best); return; }
  }
  yawVel = THREE.MathUtils.clamp(yawVel, -6, 6);
}
canvas.addEventListener('pointerdown', onPointerDown);
window.addEventListener('pointermove', onPointerMove);
window.addEventListener('pointerup', onPointerUp);
canvas.addEventListener('pointerleave', () => { pointerInside = false; });

window.addEventListener('resize', () => {
  layout();
  if (logoMesh) {
    const aspect = 2048 / 512, logoW = logoWidth();
    logoMesh.geometry.dispose();
    logoMesh.geometry = new THREE.PlaneGeometry(logoW, logoW / aspect);
    logoMesh.position.set(0, centerY, 0);
  }
});

// Pause rendering when hero leaves the viewport (perf + battery).
const io = new IntersectionObserver((entries) => {
  heroActive = entries[0].isIntersecting;
}, { threshold: 0.05 });
io.observe(heroEl);

// ---- animation ----
const rotM = new THREE.Matrix4(), qx = new THREE.Quaternion(), qy = new THREE.Quaternion();
const xAxis = new THREE.Vector3(1, 0, 0), yAxis = new THREE.Vector3(0, 1, 0);
const tmp = new THREE.Vector3(), toCam = new THREE.Vector3();
const clock = new THREE.Clock();
let elapsed = 0, bobTime = 0, navShown = false, hoveredIndex = -1;

function buildRotationMatrix() {
  qx.setFromAxisAngle(xAxis, pitch);
  qy.setFromAxisAngle(yAxis, yaw);
  qy.multiply(qx);
  rotM.makeRotationFromQuaternion(qy);
}
function updateHover() {
  if (dragging || !pointerInside) { hoveredIndex = -1; return; }
  raycaster.setFromCamera(pointerNDC, camera);
  let best = -1, bestDist = Infinity;
  for (let i = 0; i < cards.length; i++) {
    const hit = raycaster.intersectObject(cards[i].mesh, false);
    if (hit.length && hit[0].distance < bestDist) { bestDist = hit[0].distance; best = i; }
  }
  hoveredIndex = best;
}

function step(dt) {
  elapsed += dt;
  const heroMode = (mode === 'hero');
  if (heroMode) bobTime += dt;   // freeze bob the moment a card is tapped

  // timed scene fade (non-active cards + logo)
  if (fade) {
    const k = Math.min(1, (performance.now() - fade.t0) / fade.durMs);
    sceneFade = fade.from + (fade.to - fade.from) * k;
    if (k >= 1) fade = null;
  }

  if (heroMode && !dragging) {
    yaw += (IDLE_YAW_SPEED + yawVel) * dt;
    yawVel *= Math.exp(-dt / 0.7);
    if (Math.abs(yawVel) < 1e-4) yawVel = 0;
    pitch += (0 - pitch) * (1 - Math.exp(-dt / 1.1));
  }
  buildRotationMatrix();
  if (heroMode) updateHover();

  for (let i = 0; i < cards.length; i++) {
    const c = cards[i];
    const eIn = THREE.MathUtils.clamp((elapsed - c.enterStart) / CARD_ENTER_DUR, 0, 1);
    const ease = eIn < 1 ? (1 - Math.pow(1 - eIn, 3)) : 1;
    const enterOpacity = ease, enterScale = 0.7 + 0.3 * ease;

    if (heroMode) {
      const isHover = (i === hoveredIndex);
      if (isHover && !c.holding) { c.holdDir.copy(c.dir).applyMatrix4(rotM); c.holding = true; }
      else if (!isHover) c.holding = false;
      const hoverTarget = isHover ? 1 : 0;
      const hoverRate = isHover ? (dt / 0.4) : (dt / 0.6);
      c.hover += (hoverTarget - c.hover) * Math.min(1, hoverRate * 2.2);
      c.hover = THREE.MathUtils.clamp(c.hover, 0, 1);
    }
    const hEase = c.hover * c.hover * (3 - 2 * c.hover);

    tmp.copy(c.dir).applyMatrix4(rotM);
    if (c.hover > 0.001) tmp.lerp(c.holdDir, hEase).normalize();

    let px = tmp.x * radiusX, py = tmp.y * radiusY + centerY, pz = tmp.z * radiusZ;
    const depthT = (tmp.z + 1) / 2;
    const depthScale = DEPTH_SCALE_MIN + (DEPTH_SCALE_MAX - DEPTH_SCALE_MIN) * depthT;
    const depthOpacity = DEPTH_OPACITY_MIN + (DEPTH_OPACITY_MAX - DEPTH_OPACITY_MIN) * depthT;
    py += BOB_AMPLITUDE * Math.sin(bobTime * (Math.PI * 2 / BOB_PERIOD) + c.phase);

    if (isMobile) {
      const rx = px, ry = py - centerY;
      px = rx * rollCos - ry * rollSin;
      py = centerY + rx * rollSin + ry * rollCos;
    }
    if (c.hover > 0.001) {
      toCam.set(camera.position.x - px, camera.position.y - py, camera.position.z - pz).normalize();
      const fwd = HOVER_FORWARD * hEase;
      px += toCam.x * fwd; py += toCam.y * fwd; pz += toCam.z * fwd;
    }
    c.group.position.set(px, py, pz);
    c.group.lookAt(camera.position);

    const sc = enterScale * depthScale * (1 + (HOVER_SCALE - 1) * hEase);
    c.group.scale.setScalar(sc * cardScale);
    const opacity = depthOpacity + (1 - depthOpacity) * hEase;
    // non-active cards fade out during the transition; the clicked card holds.
    const sf = (i === activeCard) ? 1 : sceneFade;
    c.mat.opacity = enterOpacity * opacity * sf;
    c.shadowMat.opacity = enterOpacity * opacity * (0.35 + 0.55 * hEase) * sf;
    c.shadow.position.y = -10 - 8 * hEase;

    const dist = camera.position.distanceTo(c.group.position);
    c.mesh.renderOrder = -dist;
    c.shadow.renderOrder = -dist - 0.5;
  }

  if (logoMesh) {
    logoMesh.lookAt(camera.position);
    logoMesh.renderOrder = -camera.position.distanceTo(logoMesh.position);
    const logoIn = THREE.MathUtils.clamp((elapsed - NAV_DELAY) / 1.0, 0, 1);
    logoMat.opacity = logoIn * sceneFade;
  }

  if (!navShown && elapsed > NAV_DELAY) {
    navEl.classList.add('visible');
    taglineEl.classList.add('show');
    cueEl.classList.add('show');
    document.body.classList.remove('intro-lock');
    navShown = true;
  }
}

// ----------------------------------------------------------------------
// Project-detail transitions (photo flies out of the sphere to the right)
// ----------------------------------------------------------------------
const _rc = new THREE.Vector3();
function cardScreenRect(group) {
  camera.updateMatrixWorld();
  group.updateWorldMatrix(true, false);
  const W = window.innerWidth, H = heroSize().h;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const corners = [[-CARD_W/2,-CARD_H/2],[CARD_W/2,-CARD_H/2],[-CARD_W/2,CARD_H/2],[CARD_W/2,CARD_H/2]];
  for (const [x, y] of corners) {
    _rc.set(x, y, 0).applyMatrix4(group.matrixWorld).project(camera);
    const sx = (_rc.x * 0.5 + 0.5) * W, sy = (-_rc.y * 0.5 + 0.5) * H;
    minX = Math.min(minX, sx); maxX = Math.max(maxX, sx);
    minY = Math.min(minY, sy); maxY = Math.max(maxY, sy);
  }
  return { left: minX, top: minY, width: maxX - minX, height: maxY - minY };
}
const IMG_ASPECT = CARD_W / CARD_H;
function computeImageRect() {
  const navBottom = navEl.getBoundingClientRect().bottom;
  const pad = Math.max(40, window.innerWidth * 0.05);
  const top = navBottom + pad * 0.6;
  const right = window.innerWidth - pad;
  const bottom = heroSize().h - pad;
  const height = bottom - top;
  const width = Math.min(height * 0.78, window.innerWidth * 0.42);
  const left = right - width;
  return { left, top, width, height, padLeft: pad };
}
function computeMobileImageRect() {
  const pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-pad')) || 20;
  const navBottom = navEl.getBoundingClientRect().bottom;
  const top = navBottom + 16;
  return { left: pad, top, width: window.innerWidth - pad * 2, height: heroSize().h * 0.52, pad, navBottom };
}
function positionProjectText(fin) {
  projectText.style.left = fin.padLeft + 'px';
  projectText.style.top = fin.top + 'px';
  projectText.style.width = Math.max(280, fin.left - fin.padLeft - 48) + 'px';
  projectText.style.height = Math.max(200, heroSize().h - fin.top - 60) + 'px';
}
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
function imgMoveTransition(dur) {
  return `top ${dur}s ${EASE}, left ${dur}s ${EASE}, width ${dur}s ${EASE}, height ${dur}s ${EASE}, opacity 0.6s ease, box-shadow ${dur}s ease`;
}

function enterProject(i) {
  if (mode !== 'hero') return;
  // Align the hero with the viewport BEFORE measuring any card rects:
  // cardScreenRect/computeImageRect use viewport coords, so the hero must be
  // pinned at scroll 0 for the flying photo to start from the correct spot.
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });  // instant (override smooth-scroll)
  mode = 'enter'; activeCard = i;
  dragging = false; canvas.classList.remove('dragging'); hoveredIndex = -1;
  startFade(0, 0.5);
  heroEl.classList.add('detail');
  // Lock page scroll so the detail view stays contained over the hero
  // and never overlaps the sections below.
  document.body.classList.add('detail-open');
  document.documentElement.classList.add('detail-open');
  pTitle.textContent = PROJECT_NAMES[i % PROJECT_NAMES.length];
  revealEls.forEach(el => { el.style.transitionDelay = '0s'; el.classList.remove('show'); });
  pBack.classList.remove('show');
  projectEl.classList.add('active');
  projectImg.src = IMAGES[i];
  if (projectImg.decode) projectImg.decode().catch(() => {});

  setTimeout(() => {
    if (mode !== 'enter') return;
    const c = cards[i];
    const rect = cardScreenRect(c.group);
    c.startRect = rect;
    const held = c.mat.opacity;
    c.mesh.visible = false; c.shadow.visible = false;

    projectImg.classList.remove('m-inflow');
    projectImg.style.position = 'fixed';
    projectImg.style.transition = 'none';
    projectImg.style.display = 'block';
    projectImg.style.left = rect.left + 'px';
    projectImg.style.top = rect.top + 'px';
    projectImg.style.width = rect.width + 'px';
    projectImg.style.height = rect.height + 'px';
    projectImg.style.opacity = String(held);
    projectImg.style.boxShadow = '0 12px 40px rgba(42,37,32,0.18)';
    void projectImg.offsetWidth;

    const fin = isMobile ? computeMobileImageRect() : computeImageRect();
    if (isMobile) {
      ['left','top','width','height'].forEach(p => projectText.style[p] = '');
      projectEl.style.paddingTop = fin.top + 'px';
      projectEl.scrollTop = 0;
    } else {
      positionProjectText(fin);
    }
    projectImg.style.transition = imgMoveTransition(1.0);
    projectImg.style.left = fin.left + 'px';
    projectImg.style.top = fin.top + 'px';
    projectImg.style.width = fin.width + 'px';
    projectImg.style.height = fin.height + 'px';
    projectImg.style.opacity = '1';
    projectImg.style.boxShadow = 'none';
    mode = 'project-anim';

    setTimeout(() => {
      if (mode !== 'project-anim') return;
      if (isMobile) {
        ['position','left','top','width','height'].forEach(p => projectImg.style[p] = '');
        projectImg.classList.add('m-inflow');
      }
      const delays = [0, 0.15, 0.30, 0.45];
      revealEls.forEach((el, k) => { el.style.transitionDelay = delays[k] + 's'; el.classList.add('show'); });
      pBack.style.transitionDelay = '0.6s'; pBack.classList.add('show');
      mode = 'project';
    }, 1000);
  }, 600);
}

function returnToHero() {
  if (mode !== 'project') return;
  mode = 'exit';
  const outDelays = [0.18, 0.12, 0.06, 0];
  revealEls.forEach((el, k) => { el.style.transitionDelay = outDelays[k] + 's'; el.classList.remove('show'); });
  pBack.classList.remove('show');

  setTimeout(() => {
    if (mode !== 'exit') return;
    const c = cards[activeCard];
    const rect = c.startRect || cardScreenRect(c.group);
    if (isMobile) {
      const r = projectImg.getBoundingClientRect();
      projectImg.classList.remove('m-inflow');
      projectImg.style.position = 'fixed';
      projectImg.style.transition = 'none';
      projectImg.style.left = r.left + 'px';
      projectImg.style.top = r.top + 'px';
      projectImg.style.width = r.width + 'px';
      projectImg.style.height = r.height + 'px';
      projectImg.style.boxShadow = '0 12px 40px rgba(42,37,32,0.18)';
      void projectImg.offsetWidth;
    }
    projectImg.style.transition = imgMoveTransition(0.8);
    projectImg.style.left = rect.left + 'px';
    projectImg.style.top = rect.top + 'px';
    projectImg.style.width = rect.width + 'px';
    projectImg.style.height = rect.height + 'px';
    projectImg.style.boxShadow = '0 12px 40px rgba(42,37,32,0.18)';

    setTimeout(() => {
      if (mode !== 'exit') return;
      projectImg.style.display = 'none';
      ['position','left','top','width','height'].forEach(p => projectImg.style[p] = '');
      projectImg.classList.remove('m-inflow');
      projectEl.style.paddingTop = '';
      projectEl.scrollTop = 0;
      c.mesh.visible = true; c.shadow.visible = true;
      projectEl.classList.remove('active');
      heroEl.classList.remove('detail');
      // Restore page scroll now that the detail view is closed.
      document.body.classList.remove('detail-open');
      document.documentElement.classList.remove('detail-open');
      activeCard = -1;
      startFade(1, 0.5);
      mode = 'hero';
    }, 800);
  }, 400);
}

pBack.addEventListener('click', returnToHero);
window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && mode === 'project') returnToHero(); });

// Expose a small API so site.js (nav links) can close the detail view the same
// way the "back to gallery" button does, before navigating to a section.
window.NommadHero = {
  // true when the photo detail is open (or animating in/out) — i.e. not idle.
  isDetailOpen: () => mode !== 'hero',
  // close the detail; returns a promise that resolves once the close finishes.
  closeDetail: () => {
    if (mode === 'project') {
      returnToHero();
      // returnToHero animates ~0.4s (text out) + 0.8s (image back) ≈ 1.2s
      return new Promise((res) => setTimeout(res, 1250));
    }
    // already closed (or mid-transition) — resolve on next tick
    return Promise.resolve();
  },
};
// Keep the detail layout aligned on resize (desktop only; mobile is CSS-driven).
window.addEventListener('resize', () => {
  if (mode !== 'project' || isMobile) return;
  const fin = computeImageRect();
  projectImg.style.transition = 'none';
  projectImg.style.left = fin.left + 'px';
  projectImg.style.top = fin.top + 'px';
  projectImg.style.width = fin.width + 'px';
  projectImg.style.height = fin.height + 'px';
  positionProjectText(fin);
});

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  // Keep stepping while a project is open (so the frozen frame stays composited),
  // but skip when the hero is scrolled fully out of view.
  if (heroActive) { step(dt); renderer.render(scene, camera); }
}
animate();

// ----------------------------------------------------------------------
// Tuning panel (separation / sphere size / speed) — live, no reload.
// Toggle with the gear button, or press "T". Values can be copied to lock in.
// ----------------------------------------------------------------------
(function tuner() {
  const panel = document.getElementById('hero-tuner');
  if (!panel) return;
  const $ = id => document.getElementById(id);
  const ctl = {
    clear: { el: $('t-clear'), out: $('t-clear-v'), get: () => CENTER_CLEAR, set: v => CENTER_CLEAR = v },
    radius:{ el: $('t-radius'), out: $('t-radius-v'), get: () => SPHERE_RADIUS_FRAC, set: v => SPHERE_RADIUS_FRAC = v },
    speed: { el: $('t-speed'), out: $('t-speed-v'), get: () => REVOLUTION_SECONDS, set: v => REVOLUTION_SECONDS = v },
  };
  // init slider positions from current defaults
  Object.values(ctl).forEach(c => { c.el.value = c.get(); c.out.textContent = c.get(); });
  function onInput(c) {
    return () => {
      c.set(parseFloat(c.el.value));
      c.out.textContent = c.el.value;
      applyHeroParams();
    };
  }
  Object.values(ctl).forEach(c => c.el.addEventListener('input', onInput(c)));

  // open/close
  const btn = document.getElementById('hero-tuner-btn');
  function toggle() { panel.classList.toggle('open'); }
  if (btn) btn.addEventListener('click', toggle);
  window.addEventListener('keydown', e => { if ((e.key === 't' || e.key === 'T') && !e.metaKey && !e.ctrlKey) toggle(); });

  // copy current values
  const copyBtn = document.getElementById('t-copy');
  if (copyBtn) copyBtn.addEventListener('click', () => {
    const txt = `CENTER_CLEAR = ${CENTER_CLEAR}\nSPHERE_RADIUS_FRAC = ${SPHERE_RADIUS_FRAC}\nREVOLUTION_SECONDS = ${REVOLUTION_SECONDS}`;
    navigator.clipboard?.writeText(txt);
    copyBtn.textContent = '✓ ' + (copyBtn.dataset.done || 'Copied');
    setTimeout(() => copyBtn.textContent = copyBtn.dataset.label || 'Copy values', 1400);
  });
})();
})();
