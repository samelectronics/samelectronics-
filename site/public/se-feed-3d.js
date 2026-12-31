// R28 (owner: "the phone of the social media page is still awful, it's still 2D"): the Feed phone's body is now real 3D.
// A WebGL titanium frame (extruded, bevelled, lit by a studio environment so the metal's reflections move as it turns), its
// buttons, the back glass and the camera bump, rendered behind the live DOM screen. The DOM screen (the real, tappable feed)
// keeps its CSS 3D transform; the WebGL camera copies the CSS perspective exactly (same distance, same centre), and this
// script drives ONE rotation for both, so the glass of the 3D body and the live screen always line up.
//   mountFeedPhone(fxEl) -> stop()
let _L;
async function libs() {
  if (_L) return _L;
  const THREE = await import('/vendor/three/three.module.min.js');
  const { RoomEnvironment } = await import('/vendor/three/RoomEnvironment.js');
  const { RoundedBoxGeometry } = await import('/vendor/three/RoundedBoxGeometry.js');
  return (_L = { THREE, RoomEnvironment, RoundedBoxGeometry });
}
const rr = (sh, w, h, r) => { sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0); sh.lineTo(w / 2, h / 2 - r); sh.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2); sh.lineTo(-w / 2 + r, h / 2); sh.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI); sh.lineTo(-w / 2, -h / 2 + r); sh.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5); return sh; };

export async function mountFeedPhone(fx) {
  const L = await libs(), { THREE, RoomEnvironment, RoundedBoxGeometry } = L;
  const tiltEl = fx.querySelector('.fx-tilt'), bodyEl = fx.querySelector('.fx-body');
  if (!tiltEl || !bodyEl) return () => {};
  const cvs = document.createElement('canvas'); cvs.className = 'fx-gl'; Object.assign(cvs.style, { position: 'absolute', pointerEvents: 'none', zIndex: '0', display: 'block', maxWidth: 'none' }); cvs.setAttribute('aria-hidden', 'true'); fx.insertBefore(cvs, fx.firstChild);
  const r = new THREE.WebGLRenderer({ canvas: cvs, antialias: true, alpha: true, powerPreference: 'low-power' }); r.debug.checkShaderErrors = false;
  r.debug.checkShaderErrors = false; { let sw = false; try { const g = r.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); sw = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(x ? String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ''); } catch (e) {} r.setPixelRatio(sw ? 0.7 : Math.min(window.devicePixelRatio || 1, 1.75)); } /* no graphics card: draw lighter so the page never stalls */ r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; pm.dispose();
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-400, 900, 900); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffe2a0, 1.2); rim.position.set(900, 200, -300); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a3020, 0.4));
  const cam = new THREE.PerspectiveCamera(30, 1, 10, 6000);
  const grp = new THREE.Group(); scene.add(grp);
  let W = 0, H = 0, RAD = 0, built = false;
  const titan = new THREE.MeshPhysicalMaterial({ color: 0xcfd1d4, metalness: 1, roughness: 0.24, clearcoat: 0.5, clearcoatRoughness: 0.12, envMapIntensity: 1.35 });
  const backM = new THREE.MeshPhysicalMaterial({ color: 0x9ea2a8, metalness: 0.35, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.25 });
  const lensM = new THREE.MeshPhysicalMaterial({ color: 0x05060a, metalness: 0.2, roughness: 0.04, clearcoat: 1, iridescence: 0.6, iridescenceIOR: 1.5 });
  const build = () => {
    while (grp.children.length) { const c = grp.children.pop(); c.traverse?.((m) => m.geometry?.dispose()); }
    const D = Math.round(H * 0.052), ring = 4;
    // the frame band: outer edge = the phone's outline, hole = the bezel; front face flush with the DOM glass (z = 0)
    const s = rr(new THREE.Shape(), W, H, RAD); s.holes.push(rr(new THREE.Path(), W - ring * 2, H - ring * 2, Math.max(2, RAD - ring)));
    const bev = Math.min(5, D * 0.2), geo = new THREE.ExtrudeGeometry(s, { depth: D - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.6, bevelSegments: 6, curveSegments: 36 });
    geo.translate(0, 0, -D + bev); grp.add(new THREE.Mesh(geo, titan));
    // the back glass and the camera bump (seen past the edge when it turns)
    const bk = new THREE.Mesh(new THREE.ShapeGeometry(rr(new THREE.Shape(), W - 2, H - 2, RAD - 1), 36), backM); bk.rotation.y = Math.PI; bk.position.z = -D + 0.5; grp.add(bk);
    const bump = new THREE.Mesh(new RoundedBoxGeometry(W * 0.44, W * 0.46, 6, 4, 14), backM); bump.position.set(-W * 0.22, H * 0.36, -D - 2); grp.add(bump);
    [[-W * 0.31, H * 0.42], [-W * 0.31, H * 0.30], [-W * 0.13, H * 0.36]].forEach(([x, y]) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(W * 0.075, W * 0.075, 8, 40), titan); c.rotation.x = Math.PI / 2; c.position.set(x, y, -D - 5); grp.add(c); const l = new THREE.Mesh(new THREE.CylinderGeometry(W * 0.058, W * 0.058, 9, 40), lensM); l.rotation.x = Math.PI / 2; l.position.set(x, y, -D - 5.5); grp.add(l); });
    // the side keys (action + volume on the left, power on the right), proud of the band
    const key2 = (x, y, h) => { const b = new THREE.Mesh(new RoundedBoxGeometry(5, h, D * 0.46, 3, 2), titan); b.position.set(x, y, -D / 2); grp.add(b); };
    key2(-W / 2 - 1.2, H * 0.29, H * 0.045); key2(-W / 2 - 1.2, H * 0.19, H * 0.08); key2(-W / 2 - 1.2, H * 0.08, H * 0.08); key2(W / 2 + 1.2, H * 0.17, H * 0.11);
    built = true; };
  // motion: one rotation for the WebGL body and the DOM screen
  const rtl = () => document.documentElement.dir === 'rtl';
  let alive = true, vis = true, t0 = performance.now(), cw = 0, ch = 0, intro = 0;
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { rootMargin: '120px' }); io.observe(fx);
  fx.classList.add('gl-on');
  const stageEl = fx.closest('.fw-stage');
  const size = () => {
    const w = fx.offsetWidth, h = fx.offsetHeight; if (!w || !h) return false;
    const br = parseFloat(getComputedStyle(bodyEl).borderTopLeftRadius) || w * 0.18;
    if (w !== W || h !== H || br !== RAD) { W = w; H = h; RAD = br; build(); }
    const P = parseFloat(getComputedStyle(fx).perspective) || 1700;
    const nw = Math.round(W * 2), nh = Math.round(H * 1.4);
    if (nw !== cw || nh !== ch) { cw = nw; ch = nh; cvs.style.width = cw + 'px'; cvs.style.height = ch + 'px'; cvs.style.left = (W - cw) / 2 + 'px'; cvs.style.top = (H - ch) / 2 + 'px'; r.setSize(cw, ch, false); }
    cam.aspect = cw / ch; cam.fov = (2 * Math.atan(ch / 2 / P) * 180) / Math.PI; cam.position.set(0, 0, P); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
    return true; };
  /* the float is slow: 30 pictures a second look the same as 60 and cost half; a machine that struggles draws it 15 times a second and keeps the page free */
  let last = 0, prev = 0, gap = 16;
  const tick = (now) => {
    if (!alive) return; requestAnimationFrame(tick);
    if (prev) gap += (Math.min(200, now - prev) - gap) * 0.05; prev = now; if (now - last < (gap > 34 ? 64 : 30)) return; last = now;
    if (!vis || document.hidden || window.__seFast) return; if (!size() || !built) return;
    const t = (now - t0) / 1000, s = rtl() ? -1 : 1;
    intro = Math.min(1, intro + 1 / 54); const e = 1 - Math.pow(1 - intro, 3);
    const py = stageEl ? parseFloat(stageEl.style.getPropertyValue('--py')) || 0 : 0, px = stageEl ? parseFloat(stageEl.style.getPropertyValue('--px')) || 0 : 0;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const yaw = s * (-30 + (reduce ? 0 : Math.sin(t * 0.52) * 9)) * e + py + (1 - e) * s * -60, pitch = (8 + (reduce ? 0 : Math.sin(t * 0.37 + 1) * 2.5)) * e + px, roll = s * 1.5 * e;
    tiltEl.style.transform = `rotateY(${yaw.toFixed(3)}deg) rotateX(${pitch.toFixed(3)}deg) rotateZ(${roll.toFixed(3)}deg)`;
    grp.rotation.set((-pitch * Math.PI) / 180, (yaw * Math.PI) / 180, (-roll * Math.PI) / 180, 'YXZ');
    r.render(scene, cam); };
  requestAnimationFrame(tick);
  return () => { alive = false; io.disconnect(); fx.classList.remove('gl-on'); tiltEl.style.transform = ''; cvs.remove(); r.dispose(); };
}
