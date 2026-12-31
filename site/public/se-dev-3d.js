// R28 · A19 (owner: "no 2D phone anywhere; the Teardown phone is the 3D standard"): a real 3D body for a DOM device.
// The device element keeps its live screen; its flat CSS frame steps aside and a WebGL body (metal band with real thickness,
// bevelled edges, side keys, back) is drawn behind it, under a studio environment so the metal reflects as it turns.
// The element turns with transform: perspective(P) rotateY rotateX rotateZ about its centre; the canvas sits centred on the
// element (same translate/scale/zoom context) and its camera copies that perspective, so the screen and the body stay locked.
//   mountDevice3D(el, { yaw, pitch, roll, sway, depth, keys, color, phase }) -> stop()
let _L;
async function libs() {
  if (_L) return _L;
  const THREE = await import('/vendor/three/three.module.min.js');
  const { RoomEnvironment } = await import('/vendor/three/RoomEnvironment.js');
  return (_L = { THREE, RoomEnvironment });
}
const rr = (sh, w, h, r) => { r = Math.max(0.5, Math.min(r, w / 2 - 0.5, h / 2 - 0.5)); sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0); sh.lineTo(w / 2, h / 2 - r); sh.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2); sh.lineTo(-w / 2 + r, h / 2); sh.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI); sh.lineTo(-w / 2, -h / 2 + r); sh.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5); return sh; };

export async function mountDevice3D(el, o = {}) {
  const { THREE, RoomEnvironment } = await libs();
  const scr = el.querySelector('[data-hero-screen]'); if (!scr) return () => {};
  const frame = scr.parentElement, slab = frame.previousElementSibling;
  const P = o.P || 1600, ring = parseFloat(getComputedStyle(scr).top) || 4;
  const cvs = document.createElement('canvas'); cvs.setAttribute('aria-hidden', 'true'); cvs.className = 'se-dev-gl';
  Object.assign(cvs.style, { position: 'absolute', pointerEvents: 'none', display: 'block', maxWidth: 'none', zIndex: String((parseInt(getComputedStyle(el).zIndex) || 3) - 1 + 0) });
  el.parentElement.insertBefore(cvs, el);
  const r = new THREE.WebGLRenderer({ canvas: cvs, antialias: true, alpha: true, powerPreference: 'low-power' }); r.debug.checkShaderErrors = false;
  r.debug.checkShaderErrors = false; { let sw = false; try { const g = r.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); sw = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(x ? String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ''); } catch (e) {} r.setPixelRatio(sw ? 0.7 : Math.min(window.devicePixelRatio || 1, 1.75)); } /* no graphics card: draw lighter so the page never stalls */ r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; pm.dispose();
  const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(-500, 900, 900); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffdf9a, 1.2); rim.position.set(900, 200, -300); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a3020, 0.4));
  const cam = new THREE.PerspectiveCamera(30, 1, 10, 8000), grp = new THREE.Group(); scene.add(grp);
  const metal = new THREE.MeshPhysicalMaterial({ color: o.color ?? 0xd3d6da, metalness: 1, roughness: 0.22, clearcoat: 0.5, clearcoatRoughness: 0.1, envMapIntensity: 1.35 });
  const back = new THREE.MeshPhysicalMaterial({ color: 0x8e9298, metalness: 0.8, roughness: 0.35 });
  let W = 0, H = 0, cw = 0, ch = 0;
  const build = () => {
    while (grp.children.length) grp.children.pop().geometry?.dispose();
    const RAD = parseFloat(getComputedStyle(frame).borderTopLeftRadius) || 30, D = o.depth || Math.round(Math.max(W, H) * 0.035), bev = Math.min(4, D * 0.22);
    const s = rr(new THREE.Shape(), W, H, RAD); s.holes.push(rr(new THREE.Path(), W - ring * 2, H - ring * 2, Math.max(1, RAD - ring)));
    const g = new THREE.ExtrudeGeometry(s, { depth: D - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.6, bevelSegments: 5, curveSegments: 32 }); g.translate(0, 0, -D + bev); grp.add(new THREE.Mesh(g, metal));
    const b = new THREE.Mesh(new THREE.ShapeGeometry(rr(new THREE.Shape(), W - 1, H - 1, RAD), 32), back); b.rotation.y = Math.PI; b.position.z = -D + 0.4; grp.add(b);
    (o.keys || []).forEach(([side, y, h]) => { const k = new THREE.Mesh(new THREE.BoxGeometry(4, h, D * 0.45), metal); k.position.set(side * (W / 2 + 1), H / 2 - y - h / 2, -D / 2); grp.add(k); });
  };
  let alive = true, vis = true, t0 = performance.now(), intro = 0;
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { rootMargin: '100px' }); io.observe(el);
  frame.dataset.gl = '1'; if (slab) slab.dataset.gl = '1'; el.classList.add('gl-on');
  /* the float is slow: 30 pictures a second look the same as 60 and cost half; a machine that struggles draws it 15 times a second and keeps the page free */
  let last = 0, prev = 0, gap = 16;
  const tick = (now) => {
    if (!alive) return; requestAnimationFrame(tick);
    if (prev) gap += (Math.min(200, now - prev) - gap) * 0.05; prev = now; if (now - last < (gap > 34 ? 64 : 30)) return; last = now;
    if (!vis || document.hidden || window.__seFast) return;
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return;
    if (w !== W || h !== H) { W = w; H = h; build(); }
    const nw = Math.round(W * 1.6), nh = Math.round(H * 1.3);
    if (nw !== cw || nh !== ch) { cw = nw; ch = nh; cvs.style.width = cw + 'px'; cvs.style.height = ch + 'px'; r.setSize(cw, ch, false); }
    // the canvas shares the element's layout box centre and its translate / scale, so both land on the same pixels
    const cs = getComputedStyle(el);
    cvs.style.left = el.offsetLeft + W / 2 - cw / 2 + 'px'; cvs.style.top = el.offsetTop + H / 2 - ch / 2 + 'px';
    const [ox, oy] = cs.transformOrigin.split(' ').map(parseFloat);
    cvs.style.translate = cs.translate; cvs.style.scale = cs.scale; el.style.rotate = cvs.style.rotate = (o.roll || 0) + 'deg'; cvs.style.transformOrigin = `${ox - W / 2 + cw / 2}px ${oy - H / 2 + ch / 2}px`;
    cam.aspect = cw / ch; cam.fov = (2 * Math.atan(ch / 2 / P) * 180) / Math.PI; cam.position.set(0, 0, P); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
    const t = (now - t0) / 1000, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    intro = Math.min(1, intro + 1 / 26); const e = 1 - Math.pow(1 - intro, 3);
    const sw = reduce ? 0 : Math.sin(t * 0.45 + (o.phase || 0)) * (o.sway ?? 4);
    const yaw = ((o.yaw ?? -12) + sw) * e, pitch = (o.pitch ?? 5) * e + (reduce ? 0 : Math.sin(t * 0.33 + (o.phase || 0)) * (o.wobble ?? 1.2));
    // R36 D3 (owner: "a very very soft float, and a better shadow that moves as the floating happens, as if flying"):
    // the device rises and settles on a slow breath; its contact shadow tightens and fades as it lifts
    const lift = reduce ? 0 : (Math.sin((t * Math.PI * 2) / (o.period || 6.5) + (o.phase || 0)) * 0.5 + 0.5) * (o.float || 0) * e;
    cvs.style.transform = lift ? `translateY(${(-lift).toFixed(2)}px)` : '';
    if (o.shadow) { const k = o.float ? lift / o.float : 0; o.shadow.style.transform = `scale(${(1 - k * 0.14).toFixed(3)}, ${(1 - k * 0.22).toFixed(3)})`; o.shadow.style.opacity = (1 - k * 0.38).toFixed(3); }
    // turn about the element's centre whatever its transform-origin (the tablet layout scales it about its foot)
    const dx = W / 2 - ox, dy = H / 2 - oy;
    el.style.transform = `translateY(${(-lift).toFixed(2)}px) translate(${dx}px, ${dy}px) perspective(${P}px) rotateY(${yaw.toFixed(3)}deg) rotateX(${pitch.toFixed(3)}deg) translate(${-dx}px, ${-dy}px)`;
    grp.rotation.set((-pitch * Math.PI) / 180, (yaw * Math.PI) / 180, 0, 'YXZ');
    r.render(scene, cam); };
  requestAnimationFrame(tick);
  return () => { alive = false; io.disconnect(); delete frame.dataset.gl; if (slab) delete slab.dataset.gl; el.classList.remove('gl-on'); el.style.transform = ''; el.style.rotate = ''; cvs.remove(); if (o.shadow) { o.shadow.style.transform = ''; o.shadow.style.opacity = ''; } r.dispose(); };
}
