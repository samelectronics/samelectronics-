// R28 · B15 (owner: "the repair rig's phone is unreal, not 3D like the Teardown; the rig too: materials, shadows, depth").
// The Bench Test rig turns a little toward the text, and gets a real 3D body: a WebGL machined-graphite block (bevelled
// edges, real thickness, a recessed bay with inner walls and a floor) and, lying in the bay, the phone's titanium band and
// back. The rig's live face (tiles, counters, clamps) and the phone's test screen stay the DOM; the WebGL camera copies the
// CSS perspective (same distance, same centre) and one rotation drives both, so DOM and 3D stay locked together.
//   mountRig3D(wrapEl) -> stop()
let _L;
async function libs() {
  if (_L) return _L;
  const THREE = await import('/vendor/three/three.module.min.js');
  const { RoomEnvironment } = await import('/vendor/three/RoomEnvironment.js');
  return (_L = { THREE, RoomEnvironment });
}
const rr = (sh, x, y, w, h, r) => { r = Math.max(0.5, Math.min(r, w / 2 - 0.5, h / 2 - 0.5)); sh.moveTo(x - w / 2 + r, y - h / 2); sh.lineTo(x + w / 2 - r, y - h / 2); sh.absarc(x + w / 2 - r, y - h / 2 + r, r, -Math.PI / 2, 0); sh.lineTo(x + w / 2, y + h / 2 - r); sh.absarc(x + w / 2 - r, y + h / 2 - r, r, 0, Math.PI / 2); sh.lineTo(x - w / 2 + r, y + h / 2); sh.absarc(x - w / 2 + r, y + h / 2 - r, r, Math.PI / 2, Math.PI); sh.lineTo(x - w / 2, y - h / 2 + r); sh.absarc(x - w / 2 + r, y - h / 2 + r, r, Math.PI, Math.PI * 1.5); return sh; };

export async function mountRig3D(wrap) {
  const { THREE, RoomEnvironment } = await libs();
  const rig = wrap.querySelector('.bt-rig'), bay = wrap.querySelector('.bt-bay'), phone = wrap.querySelector('.bt-phone');
  if (!rig || !bay || !phone) return () => {};
  const cvs = document.createElement('canvas'); cvs.className = 'bt-gl'; cvs.setAttribute('aria-hidden', 'true');
  Object.assign(cvs.style, { position: 'absolute', pointerEvents: 'none', zIndex: '0', display: 'block', maxWidth: 'none' });
  wrap.insertBefore(cvs, wrap.firstChild);
  const r = new THREE.WebGLRenderer({ canvas: cvs, antialias: true, alpha: true, powerPreference: 'low-power' }); r.debug.checkShaderErrors = false;
  r.debug.checkShaderErrors = false; { let sw = false; try { const g = r.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); sw = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(x ? String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ''); } catch (e) {} r.setPixelRatio(sw ? 0.7 : Math.min(window.devicePixelRatio || 1, 1.75)); } /* no graphics card: draw lighter so the page never stalls */ r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; pm.dispose();
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-600, 900, 1000); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd88a, 1.1); rim.position.set(900, 300, -200); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a3020, 0.35));
  const cam = new THREE.PerspectiveCamera(30, 1, 10, 8000);
  const grp = new THREE.Group(); scene.add(grp);
  // brushed graphite: fine horizontal grain in the roughness, so the light runs along the machining
  const grain = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 1400; i++) { const v = 90 + Math.random() * 90 | 0; x.strokeStyle = `rgba(${v},${v},${v},.5)`; x.beginPath(); const y = Math.random() * 256; x.moveTo(0, y); x.lineTo(256, y + Math.random() - 0.5); x.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; })();
  const body = new THREE.MeshPhysicalMaterial({ color: 0x4a4d52, metalness: 0.5, roughness: 0.42, roughnessMap: grain, clearcoat: 0.35, clearcoatRoughness: 0.28, envMapIntensity: 1.35 /* R33 G21: graphite, not black */ });
  const bayM = new THREE.MeshPhysicalMaterial({ color: 0x26282b, metalness: 0.3, roughness: 0.7 });
  const titan = new THREE.MeshPhysicalMaterial({ color: 0xc9ccd0, metalness: 1, roughness: 0.22, clearcoat: 0.5, clearcoatRoughness: 0.1, envMapIntensity: 1.4 });
  const backG = new THREE.MeshPhysicalMaterial({ color: 0x2a2c30, metalness: 0.3, roughness: 0.35, clearcoat: 1 });
  let geo = null, cw = 0, ch = 0;
  const measure = () => {
    const prev = rig.style.transform; rig.style.transform = 'none';
    const R = rig.getBoundingClientRect(), k = rig.offsetWidth / (R.width || 1), B = bay.getBoundingClientRect(), Pp = phone.getBoundingClientRect();
    rig.style.transform = prev;
    const rel = (q) => ({ x: (q.left + q.width / 2 - (R.left + R.width / 2)) * k, y: -(q.top + q.height / 2 - (R.top + R.height / 2)) * k, w: q.width * k, h: q.height * k });
    return { W: rig.offsetWidth, H: rig.offsetHeight, RR: parseFloat(getComputedStyle(rig).borderTopLeftRadius) || 18, bay: rel(B), bayR: parseFloat(getComputedStyle(bay).borderTopLeftRadius) || 10, ph: rel(Pp), phR: parseFloat(getComputedStyle(phone).borderTopLeftRadius) || 30 };
  };
  const build = (m) => {
    while (grp.children.length) { const c = grp.children.pop(); c.geometry?.dispose(); }
    const DEP = 64, bev = 5;
    // the block, with the bay cut through its face
    const s = rr(new THREE.Shape(), 0, 0, m.W, m.H, m.RR); s.holes.push(rr(new THREE.Path(), m.bay.x, m.bay.y, m.bay.w, m.bay.h, m.bayR));
    const g1 = new THREE.ExtrudeGeometry(s, { depth: DEP - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.8, bevelSegments: 5, curveSegments: 28 }); g1.translate(0, 0, -DEP + bev); grp.add(new THREE.Mesh(g1, body));
    const floor = new THREE.Mesh(new THREE.ShapeGeometry(rr(new THREE.Shape(), m.bay.x, m.bay.y, m.bay.w + 4, m.bay.h + 4, m.bayR), 24), bayM); floor.position.z = -26; grp.add(floor);
    // the phone lying in the bay: glass flush with the face (the DOM screen), band and back going down into the bay
    const PD = 18, ring = 5;
    const ps = rr(new THREE.Shape(), m.ph.x, m.ph.y, m.ph.w, m.ph.h, m.phR); ps.holes.push(rr(new THREE.Path(), m.ph.x, m.ph.y, m.ph.w - ring * 2, m.ph.h - ring * 2, m.phR - ring));
    const g2 = new THREE.ExtrudeGeometry(ps, { depth: PD - 4, bevelEnabled: true, bevelThickness: 2, bevelSize: 1.6, bevelSegments: 5, curveSegments: 28 }); g2.translate(0, 0, -PD + 2); grp.add(new THREE.Mesh(g2, titan));
    const pb = new THREE.Mesh(new THREE.ShapeGeometry(rr(new THREE.Shape(), m.ph.x, m.ph.y, m.ph.w - 2, m.ph.h - 2, m.phR - 1), 28), backG); pb.position.z = -PD + 1; grp.add(pb);
    geo = m; };
  const rtl = () => document.documentElement.dir === 'rtl';
  let alive = true, vis = true, t0 = performance.now(), intro = 0, sig = '', frame = 0;
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { rootMargin: '200px' }); io.observe(wrap);
  wrap.classList.add('gl-on');
  const P = 1800;
  const tick = (now) => {
    if (!alive) return; requestAnimationFrame(tick);
    if (!vis || document.hidden || window.__seFast) return;
    if (!rig.offsetWidth) return;
    frame++; const m = (!geo || frame % 40 === 0) ? measure() : geo, s2 = [m.W, m.H, m.bay.x, m.bay.y, m.bay.w, m.ph.x, m.ph.y, m.ph.w, m.ph.h].map(Math.round).join(',');
    if (s2 !== sig) { sig = s2; build(m); }
    // canvas centred on the rig, a margin all round for the turned edges and the shadow side
    const ox = rig.offsetLeft, oy = rig.offsetTop, nw = Math.round(m.W * 1.5), nh = Math.round(m.H * 1.5);
    if (nw !== cw || nh !== ch) { cw = nw; ch = nh; cvs.style.width = cw + 'px'; cvs.style.height = ch + 'px'; r.setSize(cw, ch, false); }
    cvs.style.left = ox + m.W / 2 - cw / 2 + 'px'; cvs.style.top = oy + m.H / 2 - ch / 2 + 'px';
    wrap.style.perspective = P + 'px'; wrap.style.perspectiveOrigin = `${ox + m.W / 2}px ${oy + m.H / 2}px`;
    cam.aspect = cw / ch; cam.fov = (2 * Math.atan(ch / 2 / P) * 180) / Math.PI; cam.position.set(0, 0, P); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
    const t = (now - t0) / 1000, sg = rtl() ? 1 : -1, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    intro = Math.min(1, intro + 1 / 60); const e = 1 - Math.pow(1 - intro, 3);
    const yaw = 0 * sg * e, pitch = 0; /* R33 G21 (owner: the rig must be real, not tilted): it stands straight */
    rig.style.transform = `rotateY(${yaw.toFixed(3)}deg) rotateX(${pitch.toFixed(3)}deg)`;
    grp.rotation.set((-pitch * Math.PI) / 180, (yaw * Math.PI) / 180, 0, 'YXZ');
    r.render(scene, cam); };
  requestAnimationFrame(tick);
  return () => { alive = false; io.disconnect(); wrap.classList.remove('gl-on'); rig.style.transform = ''; wrap.style.perspective = ''; cvs.remove(); r.dispose(); };
}
