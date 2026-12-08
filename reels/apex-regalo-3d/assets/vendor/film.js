/* "Questa parrucchiera a dicembre incassa i soldi di febbraio." (buono regalo) — Apex Media 3D, Engine 4 sets + characters */
(function (root) {
  "use strict";
  const C4 = root.C4 || require("./apx4.js"), { lerp, seg, smooth } = C4, PI = Math.PI, s = Math.sin;
  /* Apex 3D overlay (Engine 4 sets + characters, 2026-12 style):
   big keyword titles instead of running captions, slanted tags and big numbers per shot,
   closing card with the comment keyword, no mid-video banner. Inlined into film.js by mk3d.py. */
function APEX3D(FILM, cfg) {
  const R = typeof window !== "undefined" ? window : globalThis, C4 = R.C4, T = R.THREE, WT = FILM.WT, seg = C4.seg, smooth = C4.smooth;
  const UB = (w, px) => w + " " + px + 'px "Unbounded"', SER = (px) => "italic 400 " + px + 'px "Instrument Serif"', BS = (px) => "900 " + px + 'px "Big Shoulders Display"';
  const ACC = cfg.accent || "#FF2A3D", INK = "#0c0c0e";
  const tw = (i, dt) => (i === 0 ? 0 : WT[i]) + (dt || 0);
  const COL = { acc: ACC, box: ACC, white: "#fff", grn: "#2fbf5a", yel: "#f2d21c", grey: "#b9bec6" };
  /* heroes: [word, small line, BIG WORD, style, dt]; each stays until the next one starts ([w] alone = clear) */
  const H = (cfg.heroes || []).map((h) => ({ w: h[0], small: h[1], big: h[2], st: h[3] || "acc", dt: h[4] || 0 }));
  H.forEach((h, i) => { h.t0 = tw(h.w, h.dt) - 0.05; });
  H.forEach((h, i) => { h.t1 = i + 1 < H.length ? H[i + 1].t0 - 0.02 : 1e9; });
  const fit = (g, txt, px, maxw, font) => { g.font = font(px); const w = g.measureText(txt).width; if (w > maxw) { px = (px * maxw) / w; g.font = font(px); } return [px, g.measureText(txt).width]; };
  function hero(g, t, h) {
    const y = cfg.heroY || 1500, p = C4.pop2(t, h.t0, 0.24), xl = h.st.indexOf("xl") >= 0, st = h.st.replace("xl", "") || "acc";
    g.save(); g.textAlign = "center"; g.textBaseline = "alphabetic"; g.shadowColor = "rgba(0,0,0,0.85)"; g.shadowBlur = 20; g.shadowOffsetY = 6;
    let bp = 0;
    if (h.big) { [bp] = fit(g, h.big, xl ? 190 : 140, st === "box" ? 880 : 980, (px) => UB(900, px)); }
    if (h.small) { const ps = smooth(seg(t, h.t0, h.t0 + 0.18)); g.globalAlpha = ps; fit(g, h.small, 78, 980, SER); g.fillStyle = "#fff"; g.fillText(h.small, 540, y - (bp ? bp * 0.95 : 0) - 26 + (1 - ps) * 18); g.globalAlpha = 1; }
    if (h.big && p > 0) { g.font = UB(900, bp); const w = g.measureText(h.big).width; g.save(); g.translate(540, y - bp * 0.36); g.scale(p, p);
      if (st === "box") { g.rotate((-2 * Math.PI) / 180); g.save(); g.transform(1, 0, -0.12, 1, 0, 0); g.fillStyle = ACC; g.fillRect(-w / 2 - 34, -bp * 0.64, w + 68, bp * 1.24); g.restore(); g.shadowColor = "transparent"; g.fillStyle = "#fff"; }
      else g.fillStyle = COL[st] || ACC;
      g.fillText(h.big, 0, bp * 0.36); g.restore(); }
    g.restore();
  }
  /* closing card: Scrivi / WORD / nei commenti / what you get */
  function card(g, t) {
    const c = cfg.card; if (!c) return; const t0 = tw(c.w) - 0.1, t1 = c.until !== undefined ? tw(c.until) - 0.1 : 1e9; if (t < t0 || t >= t1) return;
    const a = smooth(seg(t, t0, t0 + 0.3)), T4 = c.times.map((k) => tw(k) - 0.05);
    g.save(); g.globalAlpha = a * 0.76; g.fillStyle = "#050506"; g.fillRect(0, 0, 1080, 1920); g.globalAlpha = 1; g.textAlign = "center"; g.textBaseline = "middle";
    const ln = (txt, y, font, col, tt) => { const p = smooth(seg(t, tt, tt + 0.3)); if (p <= 0) return; g.globalAlpha = p; g.font = font; g.fillStyle = col; g.fillText(txt, 540, y + (1 - p) * 22); g.globalAlpha = 1; };
    ln("Scrivi", 640, UB(900, 78), "#fff", T4[0]);
    const p = C4.pop2(t, T4[1], 0.3); if (p > 0) { g.save(); g.translate(540, 810); g.scale(p, p); const [px, w0] = fit(g, c.word, 150, 860, (q) => UB(900, q)); const w = w0 + 100; g.fillStyle = ACC; g.beginPath(); g.roundRect(-w / 2, -px * 0.72, w, px * 1.44, 32); g.fill(); g.fillStyle = "#fff"; g.fillText(c.word, 0, px * 0.06); g.restore(); }
    ln("nei commenti", 985, UB(900, 70), "#fff", T4[2]);
    (c.lines || []).forEach((l, i) => ln(l, 1135 + i * 80, SER(76), "rgba(255,255,255,0.94)", T4[3] + i * 0.3));
    const lp = smooth(seg(t, T4[3] + 0.5, T4[3] + 1.0)); if (lp > 0) { g.globalAlpha = lp; g.strokeStyle = ACC; g.lineWidth = 7; g.lineJoin = "round"; g.beginPath(); g.moveTo(540, 1420); g.lineTo(588, 1504); g.lineTo(492, 1504); g.closePath(); g.stroke(); g.fillStyle = ACC; g.beginPath(); g.moveTo(540, 1458); g.lineTo(558, 1492); g.lineTo(522, 1492); g.closePath(); g.fill(); g.font = UB(900, 40); g.fillStyle = "#fff"; g.fillText("APEXMEDIA", 540, 1558); g.globalAlpha = 1; }
    g.restore();
  }
  /* small "ESEMPIO" style badge, top-left */
  function badge(g, t, b) { const t0 = tw(b[0]) - 0.05, t1 = tw(b[1]) - 0.05; if (t < t0 || t >= t1) return; const a = smooth(seg(t, t0, t0 + 0.25)) * (1 - smooth(seg(t, t1 - 0.25, t1))); g.save(); g.globalAlpha = a; g.font = UB(500, 30); const w = g.measureText(b[2]).width + 44; g.fillStyle = "rgba(12,12,14,0.78)"; g.beginPath(); g.roundRect(60, 150, w, 56, 28); g.fill(); g.fillStyle = "#fff"; g.textBaseline = "middle"; g.fillText(b[2], 82, 179); g.restore(); }
  FILM.overlay = (g, t, sh) => {
    (sh.tags || []).forEach((q) => { const t0 = tw(q.w, (q.dt || 0) - 0.05); if (q.until !== undefined && t >= tw(q.until, -0.06)) return; const p = C4.pop2(t, t0); if (q.big) C4.big(g, q.x || 540, q.y || 480, q.txt, { col: q.col, p, size: q.size || 170 }); else C4.tag(g, q.x || 540, q.y || 330, q.txt, { col: q.col || "#fff", fg: q.fg, p, size: q.size || 66, rot: q.rot }); });
    if (sh.draw) sh.draw(g, t, FILM.A, sh);
    (cfg.badges || []).forEach((b) => badge(g, t, b));
    const cardOn = cfg.card && t >= tw(cfg.card.w) - 0.1 && (cfg.card.until === undefined || t < tw(cfg.card.until) - 0.1);
    if (!cardOn) { let cur = null; for (const h of H) if (t >= h.t0 && t < h.t1) cur = h; if (cur && (cur.big || cur.small)) hero(g, t, cur); }
    card(g, t);
  };
  /* real model from assets/models/<name>.glb, scaled to height h (or width), sitting on its base */
  C4.props.glb = (name, h, o) => { o = o || {}; const src = C4.GLB && C4.GLB[name], g = C4.grp(); if (!src) { g.add(C4.rbox(20, 20, 20, 2, C4.MAT.paint("#ff00ff", 0.5), [0, 10, 0])); return g; }
    const m = src.clone(true); m.traverse((k) => { if (k.isMesh) { k.castShadow = true; k.receiveShadow = true; const fix = (mt) => { mt = mt.clone(); mt.envMap = C4.ENV; mt.envMapIntensity = o.env === undefined ? 1.0 : o.env; if (mt.map) mt.map.anisotropy = 8; return mt; }; k.material = Array.isArray(k.material) ? k.material.map(fix) : fix(k.material); } });
    const bb = new T.Box3().setFromObject(m), sz = new T.Vector3(), c = new T.Vector3(); bb.getSize(sz); bb.getCenter(c); const k = (h || 30) / (o.byWidth ? Math.max(sz.x, sz.z) : sz.y);
    m.position.set(-c.x, -bb.min.y, -c.z); const w = C4.grp(); w.add(m); w.scale.setScalar(k); if (o.ry) w.rotation.y = o.ry; g.add(w); return g; };
  return FILM;
}

  const RED = "#FF2A3D", GRN = "#2fbf5a", GREY = "#b9bec6", YEL = "#f2d21c";
  /* cameras (salon: stations x -220/0/220 at z -316, chairs z -180, desk at [110,0,360], sofa [-300,0,300], coffee bar [300,0,330]) */
  const HOOK = { eye: [[360, 225, 150], [250, 182, 232]], look: [[130, 112, 370], [125, 122, 380]], fov: [50, 44], ease: "drift", aperture: 0.9 };
  const DESK = { eye: [[200, 180, 200], [175, 170, 230]], look: [[118, 120, 385], [116, 122, 385]], fov: [44, 40], ease: "drift", aperture: 1.0 };
  const DESK_R = { eye: [[300, 176, 250], [270, 168, 272]], look: [[108, 120, 385], [110, 122, 385]], fov: [44, 40], ease: "drift", aperture: 1.0 };
  const TOP = { eye: [[200, 168, 228], [182, 160, 244]], look: [[140, 118, 360], [138, 120, 362]], fov: [42, 38], ease: "drift", aperture: 1.4, focus: [136, 112, 342] };
  const MONEY = { eye: [[240, 166, 270], [222, 158, 286]], look: [[160, 112, 362], [160, 114, 362]], fov: [38, 34], ease: "drift", aperture: 1.5, focus: [165, 110, 360] };
  const WIDE_L = { eye: [[-270, 205, 400], [-170, 182, 335]], look: [[40, 118, -150], [20, 118, -160]], fov: [56, 51], ease: "drift", aperture: 0.7, focus: [20, 110, -175] };
  const WIDE_R = { eye: [[270, 205, 400], [170, 182, 335]], look: [[-40, 118, -150], [-20, 118, -160]], fov: [56, 51], ease: "drift", aperture: 0.7, focus: [-20, 110, -175] };
  const CLOSE = { eye: [[-170, 196, -90], [-140, 190, -84]], look: [[36, 132, -178], [40, 134, -176]], fov: [46, 42], ease: "drift", aperture: 1.5, focus: [54, 152, -166] };
  const MIRROR = { eye: [[-190, 160, 60], [-135, 150, 15]], look: [[12, 122, -200], [16, 124, -200]], fov: [44, 41], ease: "drift", aperture: 1.0 };
  const ENTRY = { eye: [[-60, 188, 110], [-40, 180, 126]], look: [[150, 124, 268], [150, 126, 270]], fov: [50, 46], ease: "drift", aperture: 0.9 };
  const PHONE = { eye: [[215, 176, 420], [185, 168, 380]], look: [[42, 132, 118], [42, 134, 118]], fov: [46, 42], ease: "drift", aperture: 1.2 };
  const LD = { keyPos: [-120, 300, 120], target: [110, 90, 380], pt: [[110, 190, 330], 1.5, "#ffb46a"] };
  const HP = [54, 0, -166], CH = [0, 0, -180], DP = [110, 0, 400];
  /* poses */
  const work = (t, A, over) => A.put(A.h, C4.cutPose(t, HP, A.face(HP, CH), { seed: 2, speed: 5, calm: true, over: Object.assign({ smile: 0.9, brow: 0.3 }, over || {}) }));
  const seat = (t, A, c, x, i, over) => { A.put(c, C4.sitPose(t, [x, 0, -180], PI, { seed: i * 2 + 1, over: Object.assign({ hipY: 53, smile: 0.85, headYaw: 0.1 * s(t * 0.8 + i) }, over || {}) })); A.capes[i].visible = true; };
  const desk = (t, A, over) => A.put(A.h, C4.standPose(t, DP, PI, { seed: 2, over: Object.assign({ smile: 0.9, headPitch: 0.1, arm: [[-0.7, 0.1, -0.8, 0, 0.3], [-0.5, 0.1, -1.0, 0, 0.4]] }, over || {}) }));
  const count = (t, A) => desk(t, A, { headPitch: 0.34, smile: 1, brow: 0.4, lean: 0.12, arm: [[-0.75, 0.1, -0.75 + 0.06 * s(t * 7), 0, 0.3], [-0.65, 0.1, -0.9 + 0.06 * s(t * 7 + 1.5), 0, 0.35]] });
  const buyer = (t, A, p, yaw, over) => A.put(A.m, C4.standPose(t, p, yaw, { seed: 7, over: Object.assign({ smile: 0.6 }, over || {}) }));
  const props = (A, o) => { o = o || {}; A.v.visible = o.v !== false; A.cash.visible = !!o.cash; A.coins.visible = !!o.cash; A.gifts.visible = true; A.cal.visible = true; A.stack.forEach((n, i) => (n.visible = i < (o.stack || 0))); };
  const FILM = C4.film({ WT: [0.02, 0.35, 1.08, 1.14, 1.62, 2.04, 2.1, 2.4, 2.56, 3.19, 3.29, 3.4, 3.56, 4, 4.62, 4.93, 5.04, 5.21, 5.61, 5.96, 6.59, 6.81, 6.97, 7.3, 7.94, 8.22, 8.51, 8.66, 9, 9.33, 9.45, 9.74, 10.06, 10.13, 10.48, 10.63, 10.92, 11.09, 11.66, 12.42, 12.69, 13.05, 13.16, 13.52, 13.58, 13.88, 14.3, 14.42, 14.66, 15.38, 15.55, 15.95, 16.06, 16.54, 16.7, 16.98, 17.4, 17.57, 17.81, 18.38, 18.72, 18.96, 19.08, 19.25, 19.56, 20.18, 20.57, 20.64, 21.46, 21.78, 22.06, 22.28, 22.96, 23.32, 23.8, 24.28, 24.59, 24.71, 25.18, 25.46, 25.82, 25.91, 26.19, 26.28, 26.82, 27.11, 27.61, 27.67, 27.98, 28.42, 29.06, 29.63, 29.69, 30.02, 30.13, 30.4, 30.56, 30.89, 31.06, 31.43, 31.9, 32.06, 32.19, 32.52, 32.61, 33.24, 33.41, 33.74, 34.34, 34.91, 34.95, 35.3, 35.58, 36, 36.53, 36.57, 36.88, 36.94, 37.32, 37.45, 37.9, 38.54, 38.61, 39.11, 39.21, 39.4, 39.64, 40.34, 40.53, 40.91, 41.09, 41.44, 41.79, 41.98, 42.27, 42.39, 42.69, 42.94, 43.32, 43.8, 43.98, 44.52, 44.66, 44.75, 45.38, 45.71, 46.2, 46.48, 46.62, 46.89, 46.98, 47.57, 47.67, 47.92, 48.04, 48.18, 48.7, 48.98, 49.53, 49.82, 50.3, 50.5, 50.89, 51.24, 51.81, 52.46, 52.55, 52.64, 52.89, 53.04, 53.09, 53.33, 53.86, 54.24, 54.43, 55.02, 55.59, 56, 56.25, 56.94, 57.02, 57.21, 57.4, 57.56, 57.79, 57.96, 58.41, 58.64, 59.02, 59.04, 59.3, 59.38, 59.64], VOEND: 60.53, caps: "x", cta: [175, 176], motion: [], end: 188, tail: 0.3, look: "set", maxShot: 1.6, punch: [0.08, 0.14, 0.94], models: ["banknotes", "coins"],
    sets: { salon: { type: "salon", args: [true, { neon: "Salone" }], off: 0, light: "warm", grade: { contrast: 1.08, sat: 1.12, vignette: 0.5 } } },
    sfx: [["cash", 4, 0.4], ["register", 6, 0.3], ["sparkle", 57, 0.3], ["cash", 71, 0.42], ["register", 88, 0.32], ["snip", 112, 0.3], ["cash", 120, 0.36], ["notif", 157, 0.34], ["impact-bass-1", 127, 0.3]],
    cast: (A, mk, ex) => {
      const sc1 = C4.props.scissors(); sc1.position.set(0, -9, 3); sc1.rotation.x = -1.2;
      A.h = mk({ skin: "#f0c4a0", top: "#c2566a", bottom: "#1f2430", hair: "#3a2416", hairStyle: "long", seed: 4, eye: "#3a4a2a", apron: "#1b1c20" }, { rightHand: sc1 });
      A.g = [mk({ skin: "#e6b08a", top: "#2f7f78", bottom: "#1f2430", hair: "#6a3a22", hairStyle: "bun", seed: 5 }), mk({ skin: "#f6d6ba", top: "#c9962a", bottom: "#23262e", hair: "#b08a4a", hairStyle: "long", seed: 8 }), mk({ skin: "#c98d62", top: "#6a5aa8", bottom: "#2a2a2e", hair: "#17120e", hairStyle: "long", seed: 7, lod: 1 })];
      A.m = mk({ skin: "#e6b08a", top: "#2c3e57", bottom: "#2a2a2e", hair: "#2a1a10", seed: 9 }, { glasses: true, beard: true });
      A.capes = [-220, 0, 220].map((x) => { const c = C4.props.cape("#16171a"); c.position.set(x, 48, -180); return ex(c); });
      A.phone = ex(C4.props.phone()); A.agenda = ex(C4.props.agenda()); A.agenda.position.set(100, 105.5, 362);
      /* the voucher: cream envelope with gold ribbon and printed card, on a small easel on the counter */
      const vt = C4.cnv(512, (x, S) => { x.fillStyle = "#f6efe2"; x.fillRect(0, 0, S, S); x.strokeStyle = "#c9a24a"; x.lineWidth = 10; x.strokeRect(18, 18, S - 36, S - 36); x.fillStyle = "#c9a24a"; x.fillRect(S * 0.62, 0, 34, S); x.textAlign = "center"; x.fillStyle = "#1c1c1e"; x.font = 'italic 400 88px "Instrument Serif"'; x.fillText("Buono", S * 0.32, S * 0.36); x.fillText("Regalo", S * 0.32, S * 0.52); x.font = '900 92px "Big Shoulders Display"'; x.fillStyle = "#b8862a"; x.fillText("50 €", S * 0.32, S * 0.78); });
      const vtex = C4.tx(vt, 1, 1, true), vmat = new THREE.MeshStandardMaterial({ map: vtex, roughness: 0.45 });
      const mkV = (w) => { const g = C4.grp(), c = C4.grp(); c.add(C4.rbox(w, w * 0.68, 1.2, 0.3, C4.MAT.paint("#f6efe2", 0.5), [0, 0, 0])); c.add(C4.mesh(new THREE.PlaneGeometry(w * 0.98, w * 0.66), vmat, [0, 0, 0.64], { cast: false })); c.add(C4.sph(w * 0.07, C4.MAT.paint("#c9a24a", 0.3, 0.6), [w * 0.12, w * 0.34, 0.9], { s: [1.4, 0.8, 0.6] })); c.add(C4.sph(w * 0.07, C4.MAT.paint("#c9a24a", 0.3, 0.6), [w * 0.25, w * 0.34, 0.9], { s: [1.4, 0.8, 0.6] })); c.rotation.x = -0.32; c.position.y = w * 0.34; g.add(c); g.add(C4.rbox(w * 0.5, 1.4, 6, 0.4, C4.MAT.paint("#c9a24a", 0.3, 0.6), [0, 0.7, 2])); g.rotation.y = PI; return g; };
      A.v = ex(mkV(30)); A.v.position.set(132, 105.2, 342);
      A.stack = [0, 1, 2, 3, 4, 5].map((i) => { const e = ex(C4.rbox(26, 1.1, 17, 0.3, C4.MAT.paint(i % 2 ? "#f6efe2" : "#efe4cf", 0.5), [0, 0, 0])); e.position.set(196, 105.8 + i * 1.15, 352); e.rotation.y = 0.12 * s(i * 2.1); return e; });
      A.cash = ex(C4.props.glb("banknotes", 22, { byWidth: true })); A.cash.position.set(165, 105.2, 362);
      A.coins = ex(C4.props.glb("coins", 11, { byWidth: true })); A.coins.position.set(150, 105.2, 376);
      /* gift boxes on the coffee bar and by the desk */
      A.gifts = ex(C4.grp()); [[300, 97, 322, 18, "#b3261a"], [322, 97, 336, 13, "#1f5a46"], [196, 0, 318, 26, "#b3261a"], [222, 0, 300, 18, "#c9a24a"]].forEach((q) => { const g = C4.grp(), w = q[3]; g.add(C4.rbox(w, w * 0.8, w, 1, C4.MAT.paint(q[4], 0.45), [0, w * 0.4, 0])); g.add(C4.rbox(w + 0.4, w * 0.8 + 0.4, w * 0.16, 0.2, C4.MAT.paint("#f2e6c8", 0.3, 0.3), [0, w * 0.4, 0])); g.add(C4.rbox(w * 0.16, w * 0.8 + 0.4, w + 0.4, 0.2, C4.MAT.paint("#f2e6c8", 0.3, 0.3), [0, w * 0.4, 0])); g.add(C4.sph(w * 0.14, C4.MAT.paint("#f2e6c8", 0.3, 0.3), [-w * 0.1, w * 0.86, 0], { s: [1.3, 0.7, 0.7] })); g.add(C4.sph(w * 0.14, C4.MAT.paint("#f2e6c8", 0.3, 0.3), [w * 0.1, w * 0.86, 0], { s: [1.3, 0.7, 0.7] })); g.position.set(q[0], q[1], q[2]); g.rotation.y = 0.3; A.gifts.add(g); });
      /* wall calendar: DICEMBRE */
      const ct = C4.cnv(512, (x, S) => { x.fillStyle = "#fbf8f2"; x.fillRect(0, 0, S, S); x.fillStyle = "#c8202c"; x.fillRect(0, 0, S, 120); x.fillStyle = "#fff"; x.font = '900 74px "Big Shoulders Display"'; x.textAlign = "center"; x.fillText("DICEMBRE", S / 2, 88); x.fillStyle = "#333"; x.font = '700 34px "Big Shoulders Display"'; for (let i = 0; i < 31; i++) { const cx = 50 + (i % 7) * 69, cy = 175 + Math.floor(i / 7) * 70; x.fillStyle = i >= 20 && i <= 23 ? "#c8202c" : "#333"; x.fillText(String(i + 1), cx, cy); } });
      A.cal = ex(C4.mesh(new THREE.PlaneGeometry(58, 58), new THREE.MeshStandardMaterial({ map: C4.tx(ct, 1, 1, true), roughness: 0.7 }), [-110, 218, -316], { cast: false }));
    },
    shots: [
      /* HOOK: counting the money at the counter */
      { a: 0, b: 9, set: "salon", cam: HOOK, light: LD, tags: [{ w: 3, txt: "DICEMBRE", x: 300, y: 300, rot: -3 }, { w: 8, txt: "SOLDI DI FEBBRAIO", x: 700, y: 410, col: YEL, rot: 2, size: 60 }], stage: (t, A) => { count(t, A); props(A, { cash: true, stack: 6 }); } },
      { a: 9, b: 14, set: "salon", cam: WIDE_R, tags: [{ w: 12, txt: "0 % SCONTO", big: true, col: "#fff", y: 470, size: 150, sfx: "thud" }], stage: (t, A) => { work(t, A); seat(t, A, A.g[0], 0, 1); props(A, { stack: 6 }); } },
      { a: 14, b: 24, set: "salon", cam: TOP, light: LD, tags: [{ w: 20, txt: "PER IL 2027", y: 330, col: YEL }], stage: (t, A) => { desk(t, A, { headPitch: 0.3 }); props(A, { stack: 6 }); },
        draw: (g, t) => { const t0 = FILM.WT[18] - 0.1, p = C4.pop2(t, t0, 0.25); if (p <= 0) return; const n = Math.round(40 * smooth(seg(t, t0, t0 + 0.6))); C4.big(g, 540, 500, String(n), { col: GRN, p, size: 230 }); } },
      { a: 24, b: 38, set: "salon", cam: MIRROR, tags: [{ w: 30, txt: "IL TERZO MOTIVO", y: 300, col: YEL }], stage: (t, A) => { work(t, A); seat(t, A, A.g[0], 0, 1); seat(t, A, A.g[2], 220, 2); props(A); },
        draw: (g, t) => { const a = smooth(seg(t, FILM.WT[24] - 0.1, FILM.WT[24] + 0.2)); if (a <= 0) return; const k = seg(t, FILM.WT[24], FILM.WT[38]); g.save(); g.globalAlpha = a; g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.roundRect(140, 1700, 800, 14, 7); g.fill(); g.fillStyle = RED; g.beginPath(); g.roundRect(140, 1700, 800 * (0.15 + 0.8 * k), 14, 7); g.fill(); g.beginPath(); g.arc(140 + 800 * (0.15 + 0.8 * k), 1707, 17, 0, 6.3); g.fillStyle = "#fff"; g.fill(); g.restore(); } },
      /* December: everybody looks for a present */
      { a: 38, b: 49, set: "salon", cam: ENTRY, light: LD, tags: [{ w: 46, txt: "?", big: true, x: 790, y: 700, col: YEL, size: 260, sfx: "pop" }], stage: (t, A, sh) => { const k = smooth(seg(t, sh.t0 - 0.6, FILM.WT[44])); buyer(t, A, [lerp(330, 150, k), 0, lerp(170, 262, k)], lerp(-1.03, -2.3, k), { smile: 0.15, brow: -0.4, browTilt: -0.25, headYaw: 0.45 * s(t * 1.6), headPitch: 0.05, arm: [[0.04, 0, -0.16, 0, 0.5], [-0.5, 0.1, -1.9, 0.2, 0.4]] }); desk(t, A); props(A, { v: false }); } },
      { a: 49, b: 59, set: "salon", cam: TOP, light: LD, tags: [{ w: 56, txt: "BUONO REGALO", y: 330, col: YEL, sfx: "pop" }], stage: (t, A) => { desk(t, A, { headPitch: 0.3, arm: [[-0.7, 0.1, -0.8, 0, 0.3], [-0.95, 0.0, -0.7, 0, 0.2]] }); props(A); const k = C4.pop2(t, FILM.WT[56] - 0.1, 0.3); A.v.scale.setScalar(Math.max(0.001, k)); } },
      { a: 59, b: 68, set: "salon", cam: { eye: [[176, 140, 266], [162, 136, 276]], look: [[132, 114, 342], [132, 115, 342]], fov: [32, 28], ease: "drift", aperture: 1.8, focus: [132, 114, 342] }, light: LD, tags: [{ w: 59, txt: "50 €", big: true, x: 540, y: 470, col: "#fff", size: 200, sfx: "thud" }], stage: (t, A) => { desk(t, A); props(A); A.v.scale.setScalar(1); A.v.rotation.y = PI + 0.25 * s(t * 0.9); } },
      /* 40 vouchers = 2000 euro, now */
      { a: 68, b: 78, set: "salon", cam: MONEY, light: LD, tags: [{ w: 68, txt: "40 BUONI x 50 €", y: 300 }], stage: (t, A) => { count(t, A); props(A, { cash: true, stack: 6 }); const k = 0.6 + 0.5 * smooth(seg(t, FILM.WT[70], FILM.WT[72])); A.cash.scale.setScalar(k); },
        draw: (g, t) => { const t0 = FILM.WT[70] - 0.1, p = C4.pop2(t, t0, 0.25); if (p <= 0) return; const n = Math.round(2000 * smooth(seg(t, t0, FILM.WT[72]))); C4.big(g, 540, 470, String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €", { col: GRN, p, size: 200 }); } },
      { a: 78, b: 84, set: "salon", cam: { eye: [[150, 190, 300], [140, 182, 310]], look: [[100, 106, 362], [100, 106, 362]], fov: [36, 32], ease: "drift", aperture: 1.6 }, light: LD, tags: [{ w: 79, txt: "GENNAIO", y: 330, col: GREY }], stage: (t, A) => { desk(t, A, { smile: 0.4, headPitch: 0.4 }); props(A); A.agenda.visible = true; } },
      /* reason 1 */
      { a: 84, b: 90, set: "salon", cam: DESK_R, light: LD, tags: [{ w: 84, txt: "MOTIVO 1", y: 300, col: YEL }], stage: (t, A) => { count(t, A); props(A, { cash: true, stack: 3 }); A.cash.scale.setScalar(1.1); buyer(t, A, [110, 0, 300], 0, { smile: 0.9, arm: [[0.04, 0, -0.16, 0, 0.5], [-0.85, 0.05, -0.8, 0, 0.3]] }); } },
      /* reason 2: the friend brings a new client */
      { a: 90, b: 100, set: "salon", cam: ENTRY, light: LD, tags: [{ w: 90, txt: "MOTIVO 2", y: 300, col: YEL }], stage: (t, A, sh) => { desk(t, A, { smile: 1, brow: 0.4 }); props(A, { stack: 3 }); const k = smooth(seg(t, sh.t0 - 0.4, sh.t0 + 1.6)); [[lerp(250, 150, k), 0, lerp(230, 290, k)], [lerp(290, 190, k), 0, lerp(200, 262, k)]].forEach((p, i) => A.put(A.g[i], (k < 1 ? C4.walkPose(t, p, -1.05, 1.3, { seed: i * 3 + 4, over: { smile: 0.9 } }) : C4.standPose(t, p, 0.4 - i * 0.5, { seed: i * 3 + 4, over: { smile: 0.95, headYaw: 0.3 * s(t * 0.8 + i) } })))); } },
      { a: 100, b: 108, set: "salon", cam: DESK, light: LD, tags: [{ w: 100, txt: "PUBBLICITÀ", x: 330, y: 320, col: GREY, rot: -3 }, { w: 105, txt: "UN'AMICA", x: 740, y: 430, col: GRN, fg: "#fff", rot: 2, size: 76 }], stage: (t, A) => { desk(t, A, { smile: 1, brow: 0.4 }); props(A, { stack: 3 }); A.put(A.g[0], C4.standPose(t, [70, 0, 296], 0.25, { seed: 4, over: { smile: 1, headYaw: 0.3 } })); A.put(A.g[1], C4.standPose(t, [160, 0, 290], -0.3, { seed: 7, over: { smile: 0.95, arm: [[0.04, 0, -0.16, 0, 0.5], [-0.85, 0.05, -0.8, 0, 0.3]] } })); } },
      /* reason 3: the voucher is 50, the service is 70 */
      { a: 108, b: 121, set: "salon", cam: CLOSE, tags: [{ w: 108, txt: "MOTIVO 3", y: 300, col: YEL }, { w: 110, txt: "BUONO 50 €", x: 330, y: 430, rot: -3 }, { w: 115, txt: "PIEGA + COLORE 70 €", x: 700, y: 540, col: GRN, fg: "#fff", rot: 2, size: 54 }], stage: (t, A) => { work(t, A); seat(t, A, A.g[1], 0, 1); props(A); } },
      { a: 121, b: 127, set: "salon", cam: MIRROR, tags: [{ w: 122, txt: "+ 20 €", big: true, col: GRN, y: 470, size: 190, sfx: "cash" }], stage: (t, A) => { work(t, A, { smile: 1, brow: 0.5 }); seat(t, A, A.g[1], 0, 1, { smile: 1 }); props(A); } },
      /* three moves */
      { a: 127, b: 133, slide: true, set: "salon", cam: WIDE_L, stage: (t, A) => { work(t, A); [0, 1, 2].forEach((i) => seat(t, A, A.g[i], [-220, 0, 220][i], i)); props(A); } },
      { a: 133, b: 144, set: "salon", cam: { eye: [[176, 140, 266], [162, 136, 276]], look: [[132, 114, 342], [132, 115, 342]], fov: [32, 28], ease: "drift", aperture: 1.8, focus: [132, 114, 342] }, light: LD, tags: [{ w: 133, txt: "1", big: true, x: 200, y: 380, col: YEL, size: 220 }], stage: (t, A) => { desk(t, A); props(A); A.v.scale.setScalar(1); A.v.rotation.y = PI - 0.25 * s(t * 0.9); } },
      { a: 144, b: 156, set: "salon", cam: DESK, light: LD, tags: [{ w: 144, txt: "2", big: true, x: 200, y: 380, col: YEL, size: 220 }], stage: (t, A) => { desk(t, A, { smile: 1, headYaw: -0.2, open: Math.max(0, s(t * 9) * 0.5) * (t > FILM.WT[150] && t < FILM.WT[156] ? 0.8 : 0) }); props(A, { stack: 6 }); buyer(t, A, [110, 0, 300], 0, { smile: 0.8, arm: [[0.04, 0, -0.16, 0, 0.5], [-0.85, 0.05, -0.8, 0, 0.3]] }); },
        draw: (g, t) => { const p = C4.pop2(t, FILM.WT[151] - 0.1, 0.3); C4.bubble(g, 540, 620, "Vuoi farne uno per Natale?", p, { size: 52, tail: -0.6 }); } },
      { a: 156, b: 165, set: "salon", cam: PHONE, tags: [{ w: 156, txt: "3", big: true, x: 200, y: 380, col: YEL, size: 220 }], stage: (t, A) => { const p = [40, 0, 120]; A.put(A.h, C4.standPose(t, p, 0.45, { seed: 2, over: { smile: 0.9, headPitch: 0.28, arm: [[-0.42, -0.2, -1.5, 0.1, 0.5], [-0.42, -0.2, -1.5 + 0.03 * s(t * 14), 0.1, 0.45 + 0.1 * s(t * 14)]] } })); A.phone.visible = true; A.phone.position.set(p[0] + 13, 121, p[2] + 27); A.phone.rotation.set(-0.55, 0.45 + PI, 0); props(A); },
        draw: (g, t) => { const t0 = FILM.WT[160] - 0.15, a = smooth(seg(t, t0, t0 + 0.35)); if (a <= 0) return; const y = 980 + (1 - a) * 60; g.save(); g.globalAlpha = a; g.shadowColor = "rgba(0,0,0,0.5)"; g.shadowBlur = 40; g.shadowOffsetY = 16; g.fillStyle = "#111"; g.beginPath(); g.roundRect(330, y - 380, 420, 760, 56); g.fill(); g.shadowColor = "transparent"; const gr = g.createLinearGradient(0, y - 360, 0, y + 360); gr.addColorStop(0, "#c8202c"); gr.addColorStop(1, "#6a0f16"); g.fillStyle = gr; g.beginPath(); g.roundRect(346, y - 364, 388, 728, 44); g.fill(); g.fillStyle = "rgba(255,255,255,0.85)"; for (let i = 0; i < 3; i++) g.fillRect(370 + i * 120, y - 340, 108, 6); g.textAlign = "center"; g.fillStyle = "#fff"; g.font = 'italic 400 58px "Instrument Serif"'; g.fillText("Regalo", 540, y - 90); g.fillText("dell'ultimo", 540, y - 30); g.font = '900 86px "Unbounded"'; const p = C4.pop2(t, FILM.WT[163], 0.3); g.save(); g.translate(540, y + 70); g.scale(p, p); g.fillText("MINUTO", 0, 0); g.restore(); g.font = '500 28px "Unbounded"'; g.fillText("BUONI DA 50 €", 540, y + 200); g.restore(); } },
      /* the question */
      { a: 165, b: 175, set: "salon", cam: WIDE_R, stage: (t, A) => { work(t, A); [0, 1, 2].forEach((i) => seat(t, A, A.g[i], [-220, 0, 220][i], i)); props(A); } },
      /* closing card over the counter */
      { a: 175, b: 188, set: "salon", cam: DESK, light: LD, stage: (t, A) => { desk(t, A); props(A, { cash: true, stack: 6 }); } },
      /* loop back into the first frame */
      { end: true, set: "salon", cam: { eye: [[-120, 196, 170], HOOK.eye[0]], look: [[105, 118, 380], HOOK.look[0]], fov: [50, 52], ease: "drift", aperture: 0.9 }, light: LD, stage: (t, A) => { count(t, A); props(A, { cash: true, stack: 6 }); } },
    ] });
  const CFG = { accent: RED,
    heroes: [[0, "a dicembre incassa", "I SOLDI DI FEBBRAIO", "box"], [9, "non ha fatto", "NESSUNO SCONTO", "white"], [14, "eppure ha già venduto", "40 TRATTAMENTI", "acc"], [20, "che farà", "L'ANNO PROSSIMO", "white"],
      [24, "resta fino alla fine", "", "white"], [33, "è quello che porta", "PIÙ SOLDI", "grn"], [38, "", "DICEMBRE", "accxl"], [39, "tutti cercano", "UN REGALO", "white"], [43, "e quasi nessuno sa", "COSA PRENDERE", "box"],
      [49, "lei mette sul bancone", "UNA COSA SOLA", "white"], [56, "", "BUONO REGALO", "boxxl"], [61, "in una busta", "ELEGANTE", "yel"], [65, "pronta da", "INCARTARE", "white"],
      [73, "incassati", "ADESSO", "box"], [75, "prima di", "GENNAIO", "white"], [78, "quando l'agenda", "SI SVUOTA", "acc"], [84, "i soldi entrano", "SUBITO", "grnxl"],
      [91, "chi riceve il buono", "CLIENTE NUOVA", "acc"], [100, "non l'ha portata", "LA PUBBLICITÀ", "grey"], [105, "l'ha portata", "UN'AMICA", "box"],
      [109, "il buono vale", "50 €", "white"], [114, "ma piega e colore", "70 €", "grnxl"], [121, "la differenza", "LA PAGA LEI", "box"], [126, "", "VOLENTIERI", "yel"],
      [127, "", "3 MOSSE", "accxl"], [129, "per farlo", "ANCHE TU", "white"], [133, "deve essere", "BELLO", "box"], [139, "da regalare,", "NON UN FOGLIETTO", "white"],
      [144, "mettilo", "DOVE SI PAGA", "box"], [149, "e", "CHIEDI", "yel"], [151], [156, "pubblicalo", "NELLE STORIE", "acc"], [160],
      [165, "tu li vendi già", "I BUONI REGALO?", "white"], [172, "scrivilo", "NEI COMMENTI", "box"], [188, "e pensa che", "QUESTA PARRUCCHIERA", "white"]],
    badges: [[68, 84, "ESEMPIO"]],
    card: { w: 175, until: 188, word: "REGALO", times: [175, 176, 177, 179], lines: ["e ti mando le frasi", "per venderlo alla cassa"] } };
  if (typeof module !== "undefined" && module.exports) module.exports = FILM;
  root.FILM4 = FILM;
  if (typeof THREE !== "undefined") { C4.filmBrowser(FILM); APEX3D(FILM, CFG); }
})(typeof window !== "undefined" ? window : globalThis);
