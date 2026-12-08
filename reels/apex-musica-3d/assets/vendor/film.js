/* "La musica del tuo ristorante decide quanto spendono i clienti." — Apex Media 3D, Engine 4 sets + characters */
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
  /* trattoria: tables [150,40] [-170,150] [120,280], counter [-150,_,-110] top y 103, wine wall x -225 z -304 */
  const WIDE = { eye: [[-300, 250, 425], [-215, 228, 395]], look: [[30, 95, 20], [25, 95, 10]], fov: [64, 60], ease: "drift", aperture: 0.6, focus: [60, 100, 0] };
  const WIDE_R = { eye: [[320, 250, 425], [240, 228, 395]], look: [[-50, 95, 20], [-45, 95, 10]], fov: [64, 60], ease: "drift", aperture: 0.6, focus: [-60, 100, -60] };
  const SPK = { eye: [[70, 150, 10], [48, 146, -8]], look: [[-24, 124, -116], [-24, 126, -116]], fov: [36, 32], ease: "drift", aperture: 1.6, focus: [-24, 124, -116] };
  const T1 = { eye: [[10, 158, 215], [40, 150, 180]], look: [[150, 105, 40], [160, 112, 40]], fov: [44, 40], ease: "drift", aperture: 1.0, focus: [170, 110, 40] };
  const T1F = { eye: [[140, 176, 215], [152, 168, 196]], look: [[150, 98, 40], [150, 100, 40]], fov: [44, 40], ease: "drift", aperture: 1.3, focus: [150, 100, 40] };
  const BAR = { eye: [[-40, 176, 70], [-80, 166, 25]], look: [[-170, 106, -112], [-172, 108, -112]], fov: [42, 38], ease: "drift", aperture: 1.0 };
  const T2 = { eye: [[10, 178, 350], [-40, 166, 305]], look: [[-170, 84, 150], [-170, 86, 150]], fov: [46, 42], ease: "drift", aperture: 1.0 };
  const DOOR = { eye: [[-120, 190, 300], [-150, 180, 270]], look: [[260, 120, 380], [250, 122, 380]], fov: [50, 46], ease: "drift", aperture: 0.8 };
  const EVE = { amb: 0.5, key: 1.0, pt: [[0, 180, 60], 1.7, "#ff9a4c"] }, DAY = { amb: 1.05, key: 1.35, keyCol: "#fff3e0", fill: 1.1, fillCol: "#dfe8ff", pt: [[0, 220, 60], 0.6, "#fff1dc"] };
  const GE = { contrast: 1.08, sat: 1.12, vignette: 0.62 }, GD = { contrast: 1.04, sat: 1.04, vignette: 0.38 };
  const table = (t, A, i, a, b, oa, ob) => { const q = A.S.tr.tables[i]; if (a) A.put(a, C4.sitPose(t, [q[0] - 48, 0, q[1]], PI / 2, { seed: i * 3 + 1, over: Object.assign({ smile: 0.75, lean: 0.12, open: Math.max(0, s(t * 9 + i) * 0.5 + s(t * 5.3) * 0.4) * 0.8, arm: [[-0.85 - 0.2 * s(t * 2.3 + i), 0.22, -1.25 - 0.3 * s(t * 2.3 + i), 0.2, 0.25], [-0.6, 0.05, -1.2, 0, 0.6]] }, oa || {}) })); if (b) A.put(b, C4.sitPose(t, [q[0] + 48, 0, q[1]], -PI / 2, { seed: i * 3 + 2, over: Object.assign({ smile: 0.85, headYaw: 0.1 * s(t * 0.7 + i), headRoll: 0.05 * s(t * 0.9), arm: [[-0.62, 0.05, -1.25, 0, 0.5], [-0.62, 0.05, -1.25, 0, 0.5]] }, ob || {}) })); };
  const fast = (t, k) => ({ smile: 0.4, lean: 0.24, headPitch: 0.3, open: 0, arm: [[-0.9 - 0.25 * s(t * 9 + k), 0.22, -1.2 - 0.35 * s(t * 9 + k), 0.2, 0.25], [-0.9 - 0.25 * s(t * 9 + k + 1.5), 0.2, -1.2 - 0.3 * s(t * 9 + k + 1.5), 0.2, 0.25]] });
  const relax = (t, k) => ({ smile: 1, lean: -0.04, headRoll: 0.06 * s(t * 0.8 + k), headYaw: 0.25 * s(t * 0.5 + k), arm: [[-0.62, 0.05, -1.25, 0, 0.5], [-0.62, 0.05, -1.25, 0, 0.5]] });
  const waiter = (t, A, x0, v, z) => { const x = x0 + t * v; A.put(A.wt, C4.walkPose(t, [x, 0, z], v > 0 ? PI / 2 : -PI / 2, Math.abs(v) > 90 ? 1.9 : 1.15, { seed: 5, over: { headYaw: v > 0 ? -0.3 : 0.3 } })); };
  const pour = (t, A, q) => A.put(A.wt, C4.standPose(t, [q[0] + 10, 0, q[1] + 62], PI, { seed: 5, over: { smile: 0.9, lean: 0.18, headPitch: 0.35, arm: [[0.04, 0, -0.16, 0, 0.5], [-1.0, 0.1, -0.7 + 0.05 * s(t * 2), 0.3, 0.3]] } }));
  const speaker = (A) => { A.spk.visible = true; };
  /* flying notes from the speaker (screen space), slow = few and floating, fast = many and quick */
  const notes = (g, t, t0, t1, quick) => { if (t < t0 || t >= t1) return; const p = C4.project([-24, 140, -116]); if (!p) return; const n = quick ? 9 : 5, sp = quick ? 1.6 : 0.6; g.save(); g.textAlign = "center"; g.textBaseline = "middle"; for (let i = 0; i < n; i++) { const u = ((t - t0) * sp + i / n) % 1, x = p[0] + s(u * 6 + i) * 70 + (i % 2 ? 1 : -1) * u * 260, y = p[1] - u * 520; g.globalAlpha = Math.min(1, u * 4) * (1 - u); g.font = "900 " + (54 + (i % 3) * 14) + "px DejaVu Sans, sans-serif"; g.fillStyle = i % 3 ? "#fff" : quick ? RED : YEL; g.shadowColor = "rgba(0,0,0,0.5)"; g.shadowBlur = 12; g.fillText(i % 2 ? "♪" : "♫", x, y); } g.restore(); };
  /* tempo pulse: a bar that beats slow or fast */
  const pulse = (g, t, t0, t1, quick, label) => { if (t < t0 || t >= t1) return; const a = smooth(seg(t, t0, t0 + 0.25)), bpm = quick ? 2.4 : 1.0, b = Math.pow(0.5 + 0.5 * Math.cos(t * bpm * 2 * PI), 6); g.save(); g.globalAlpha = a; g.fillStyle = "rgba(12,12,14,0.78)"; g.beginPath(); g.roundRect(290, 110, 500, 110, 55); g.fill(); g.fillStyle = quick ? RED : YEL; g.beginPath(); g.arc(360, 165, 22 + 14 * b, 0, 6.3); g.fill(); g.fillStyle = "#fff"; g.font = '900 40px "Unbounded"'; g.textBaseline = "middle"; g.fillText(label, 410, 168); g.restore(); };
  const FILM = C4.film({ WT: [0.02, 0.12, 0.48, 0.66, 0.9, 1.46, 1.93, 2.23, 2.74, 2.8, 3.28, 3.45, 3.64, 4.04, 4.68, 4.76, 5.04, 5.59, 5.86, 6.09, 6.32, 6.68, 7.04, 7.13, 7.51, 7.81, 7.98, 8.32, 8.36, 8.83, 9.01, 9.94, 10.11, 10.8, 11.56, 11.92, 12.65, 12.75, 12.98, 13.14, 13.58, 13.67, 13.76, 14.43, 14.75, 15.08, 15.42, 15.81, 16.1, 16.43, 16.77, 17.43, 17.73, 18.15, 18.47, 18.89, 19.06, 19.18, 19.54, 19.96, 20.02, 20.44, 21.03, 21.16, 21.23, 21.52, 21.62, 22.02, 22.16, 22.57, 22.67, 22.82, 22.92, 23.27, 23.72, 23.78, 24.18, 24.54, 25.02, 25.12, 25.55, 25.67, 26.29, 26.57, 26.69, 27, 27.48, 27.85, 27.97, 28.57, 28.61, 29.05, 29.49, 29.57, 29.68, 29.9, 29.95, 30.23, 30.71, 31.02, 31.18, 31.85, 31.94, 32.35, 32.48, 32.76, 32.86, 33.3, 33.54, 33.64, 34.31, 34.43, 34.76, 34.96, 35.02, 35.22, 35.96, 36.01, 36.23, 36.69, 36.9, 37.07, 37.22, 37.65, 37.76, 38.14, 38.2, 38.49, 38.61, 38.68, 38.9, 39.45, 39.83, 39.94, 40.53, 40.99, 41.49, 41.81, 42.45, 42.49, 42.67, 42.88, 43.11, 43.61, 43.8, 44.05, 44.38, 44.56, 44.84, 45.33, 45.74, 45.96, 46.09], VOEND: 46.52, caps: "x", cta: [134, 135], motion: [], end: 149, tail: 0.3, look: "set", maxShot: 1.6, punch: [0.08, 0.14, 0.94], models: ["speaker"],
    sets: { tr: { type: "pizzeria", args: [{ trattoria: true }], off: 0, light: "pizza", grade: GE } },
    sfx: [["impact-bass-1", 5, 0.32], ["thud", 29, 0.4], ["clink", 84, 0.34], ["sparkle", 87, 0.3], ["click", 98, 0.3], ["cash", 69, 0.36], ["impact-bass-1", 117, 0.34], ["pop", 110, 0.2]],
    cast: (A, mk, ex) => {
      const bt = C4.props.bottle("#3a1420"); bt.scale.setScalar(0.8); bt.position.set(0, -8, 4); bt.rotation.x = -1.9;
      A.wt = mk({ skin: "#f0c4a0", top: "#efece4", bottom: "#15161a", hair: "#22160e", seed: 2, apron: "#1b1c20", bow: "#15161a" }, { rightHand: bt });
      A.g = [mk({ skin: "#c98d62", top: "#2c3e57", bottom: "#2a2a2e", hair: "#17120e", seed: 7 }), mk({ skin: "#f0c4a0", top: "#b23a48", bottom: "#1f2430", hair: "#5a2e1a", hairStyle: "long", seed: 4, eye: "#3a4a2a" }), mk({ skin: "#f6d6ba", top: "#4a5a3a", bottom: "#33363d", hair: "#b08a4a", seed: 8, lod: 1 }), mk({ skin: "#e6b08a", top: "#c9962a", bottom: "#1f2430", hair: "#3a2416", hairStyle: "bun", seed: 5, lod: 1 })];
      A.q = [mk({ skin: "#f2c9a5", top: "#7b7f86", bottom: "#2a2a2e", hair: "#6a4a2a", seed: 3, lod: 1 }), mk({ skin: "#e0a880", top: "#2f7f78", bottom: "#23262e", hair: "#2a1a10", hairStyle: "long", seed: 6, lod: 1 }), mk({ skin: "#c98d62", top: "#a0522d", bottom: "#1f2430", hair: "#17120e", seed: 9, lod: 1 })];
      A.spk = ex(C4.props.glb("speaker", 30, { ry: -PI / 2 })); A.spk.position.set(-24, 106, -116);
      A.dessert = ex(C4.grp()); const pl = C4.props.plate(9); A.dessert.add(pl); A.dessert.add(C4.cyl(5, 5.5, 5, C4.MAT.paint("#6a3a1e", 0.5), [0, 3.5, 0])); A.dessert.add(C4.cyl(5.2, 5.2, 1.2, C4.MAT.paint("#f4ead8", 0.4), [0, 6.4, 0])); A.dessert.add(C4.sph(1.6, C4.MAT.paint("#b3261a", 0.3), [0, 7.6, 0])); A.dessert.position.set(150, 75.5, 56);
      A.glass2 = ex(C4.props.glass("#7a1422")); A.glass2.position.set(176, 75, 26);
    },
    shots: [
      /* hook */
      { a: 0, b: 6, set: "tr", cam: SPK, light: EVE, stage: (t, A) => { speaker(A); table(t, A, 0, A.g[0], A.g[1], relax(t, 0), relax(t, 1)); }, draw: (g, t, A, sh) => notes(g, t, sh.t0, sh.t1, false) },
      { a: 6, b: 10, set: "tr", cam: T1, light: EVE, tags: [{ w: 7, txt: "€ € €", big: true, col: GRN, y: 470, size: 180, sfx: "cash" }], stage: (t, A) => { speaker(A); table(t, A, 0, A.g[0], A.g[1], relax(t, 0), relax(t, 1)); } },
      { a: 10, b: 17, set: "tr", cam: WIDE, light: EVE, stage: (t, A, sh) => { speaker(A); table(t, A, 0, A.g[0], A.g[1]); table(t, A, 1, A.g[2], A.g[3]); waiter(t - sh.t0, A, 300, -62, -30); } },
      { a: 17, b: 29, set: "tr", cam: WIDE_R, light: EVE, tags: [{ w: 26, txt: "PRANZO", x: 330, y: 310, rot: -3, col: YEL }, { w: 28, txt: "CENA", x: 720, y: 420, rot: 2, col: RED, fg: "#fff" }], stage: (t, A) => { speaker(A); table(t, A, 0, A.g[0], A.g[1]); table(t, A, 1, A.g[2], A.g[3]); },
        draw: (g, t) => { const a = smooth(seg(t, FILM.WT[17] - 0.1, FILM.WT[17] + 0.2)); if (a <= 0) return; const k = seg(t, FILM.WT[17], FILM.WT[29]); g.save(); g.globalAlpha = a; g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.roundRect(140, 1700, 800, 14, 7); g.fill(); g.fillStyle = RED; g.beginPath(); g.roundRect(140, 1700, 800 * (0.15 + 0.8 * k), 14, 7); g.fill(); g.beginPath(); g.arc(140 + 800 * (0.15 + 0.8 * k), 1707, 17, 0, 6.3); g.fillStyle = "#fff"; g.fill(); g.restore(); } },
      /* the study */
      { a: 29, b: 43, set: "tr", cam: T2, light: EVE, stage: (t, A) => { speaker(A); table(t, A, 1, A.g[2], A.g[3]); table(t, A, 2, A.g[0], A.g[1]); },
        draw: (g, t) => { const W = FILM.WT, a = smooth(seg(t, W[34] - 0.15, W[34] + 0.25)); if (a <= 0) return; const y = 470 - (1 - a) * 30; g.save(); g.globalAlpha = a; g.shadowColor = "rgba(0,0,0,0.45)"; g.shadowBlur = 30; g.shadowOffsetY = 12; g.fillStyle = "#f6f1e6"; g.beginPath(); g.roundRect(150, y - 120, 780, 240, 26); g.fill(); g.shadowColor = "transparent"; g.fillStyle = "#14161a"; g.textAlign = "left"; g.textBaseline = "middle"; g.font = '900 40px "Unbounded"'; g.fillText("R. E. Milliman", 200, y - 50); g.font = 'italic 400 42px "Instrument Serif"'; g.fillText("Journal of Consumer Research, 1986", 200, y + 10); g.font = '500 26px "Unbounded"'; g.fillStyle = "#777"; g.fillText("vol. 13, n. 2 · esperimento in un ristorante", 200, y + 62); g.restore(); } },
      { a: 43, b: 51, set: "tr", cam: SPK, light: EVE, stage: (t, A) => { speaker(A); table(t, A, 0, A.g[0], A.g[1], relax(t, 0), relax(t, 1)); }, draw: (g, t, A, sh) => { const m = FILM.WT[47] - 0.05; notes(g, t, sh.t0, m, false); notes(g, t, m, sh.t1, true); pulse(g, t, sh.t0, m, false, "LENTA"); pulse(g, t, m, sh.t1, true, "VELOCE"); } },
      { a: 51, b: 55, set: "tr", cam: WIDE, light: EVE, tags: [{ w: 51, txt: "STESSO LOCALE", x: 330, y: 310, rot: -3 }, { w: 53, txt: "STESSO MENÙ", x: 720, y: 420, rot: 2, col: YEL }], stage: (t, A) => { speaker(A); table(t, A, 0, A.g[0], A.g[1]); table(t, A, 1, A.g[2], A.g[3]); } },
      /* result: slow music = longer stay, more at the bar */
      { a: 55, b: 67, set: "tr", cam: T1F, light: EVE, tags: [{ w: 61, txt: "PIÙ TEMPO A TAVOLA", y: 300, col: YEL, size: 60 }], stage: (t, A) => { speaker(A); table(t, A, 0, A.g[0], A.g[1], relax(t, 0), relax(t, 1)); A.glass2.visible = true; }, draw: (g, t) => pulse(g, t, FILM.WT[55] - 0.05, FILM.WT[67], false, "LENTA") },
      { a: 67, b: 73, set: "tr", cam: BAR, light: EVE, tags: [{ w: 69, txt: "+ € AL BAR", big: true, col: GRN, y: 460, size: 170 }], stage: (t, A) => { speaker(A); A.put(A.wt, C4.standPose(t, [-150, 0, -160], 0, { seed: 5, over: { smile: 0.9, headPitch: 0.2, arm: [[0.04, 0, -0.16, 0, 0.5], [-1.0, 0.1, -0.7, 0.3, 0.3]] } })); [[-205, 0, -40], [-120, 0, -45]].forEach((p, i) => A.put(A.g[i], C4.standPose(t, p, PI, { seed: i * 3 + 1, over: { smile: 1, headYaw: 0.3 * s(t * 0.7 + i), arm: [[0.04, 0, -0.16, 0, 0.5], [-0.85, 0.05, -0.8, 0, 0.3]] } }))); } },
      /* dinner: slow music */
      { a: 73, b: 82, set: "tr", cam: T1, light: EVE, tags: [{ w: 75, txt: "CENA", x: 320, y: 300, rot: -3, col: RED, fg: "#fff" }], stage: (t, A) => { speaker(A); table(t, A, 0, A.g[0], A.g[1], relax(t, 0), relax(t, 1)); A.glass2.visible = true; }, draw: (g, t) => pulse(g, t, FILM.WT[75] - 0.05, FILM.WT[82], false, "LENTA") },
      { a: 82, b: 89, set: "tr", cam: T1F, light: EVE, stage: (t, A) => { speaker(A); table(t, A, 0, A.g[0], A.g[1], relax(t, 0), { smile: 1, squint: 0.4, headPitch: -0.04 }); pour(t, A, A.S.tr.tables[0]); A.glass2.visible = true; A.dessert.visible = true; A.dessert.scale.setScalar(Math.max(0.001, C4.pop2(t, FILM.WT[87] - 0.1, 0.3))); } },
      /* lunch: queue, fast music */
      { a: 89, b: 98, set: "tr", cam: DOOR, light: DAY, grade: GD, tags: [{ w: 89, txt: "PRANZO", x: 320, y: 300, rot: -3, col: YEL }], stage: (t, A) => { speaker(A); [[250, 0, 330], [290, 0, 368], [326, 0, 404]].forEach((p, i) => A.put(A.q[i], C4.standPose(t, p, -2.4, { seed: i * 3 + 2, over: { smile: 0.3, headYaw: 0.3 * s(t * 0.9 + i), arm: i === 1 ? [[0.04, 0, -0.16, 0, 0.5], [-0.5, 0.1, -1.9, 0.2, 0.4]] : undefined } }))); table(t, A, 2, A.g[0], A.g[1], fast(t, 0), fast(t, 2)); } },
      { a: 98, b: 101, set: "tr", cam: SPK, light: DAY, grade: GD, stage: (t, A) => { speaker(A); }, draw: (g, t, A, sh) => { notes(g, t, sh.t0, sh.t1, true); pulse(g, t, sh.t0, sh.t1, true, "VELOCE"); } },
      { a: 101, b: 107, set: "tr", cam: WIDE, light: DAY, grade: GD, stage: (t, A, sh) => { speaker(A); table(t, A, 0, A.g[0], A.g[1], fast(t, 0), fast(t, 1)); table(t, A, 1, A.g[2], A.g[3], fast(t, 2), fast(t, 3)); waiter(t - sh.t0, A, 320, -120, -30); }, draw: (g, t) => pulse(g, t, FILM.WT[101] - 0.05, FILM.WT[107], true, "VELOCE") },
      { a: 107, b: 110, set: "tr", cam: DOOR, light: DAY, grade: GD, stage: (t, A, sh) => { speaker(A); const k = smooth(seg(t, sh.t0, sh.t1 + 0.4)); A.put(A.q[0], C4.walkPose(t, [lerp(250, 175, k), 0, lerp(330, 270, k)], -2.2, 1.5, { seed: 2, over: { smile: 0.9 } })); [[290, 0, 368], [326, 0, 404]].forEach((p, i) => A.put(A.q[i + 1], C4.standPose(t, p, -2.4, { seed: i * 3 + 5, over: { smile: 0.5 } }))); } },
      /* the lever */
      { a: 110, b: 119, set: "tr", cam: WIDE_R, light: EVE, stage: (t, A) => { speaker(A); table(t, A, 0, A.g[0], A.g[1], relax(t, 0), relax(t, 1)); table(t, A, 1, A.g[2], A.g[3]); },
        draw: (g, t) => { const W = FILM.WT, p = C4.pop2(t, W[117] - 0.1, 0.3); if (p <= 0) return; const r = -0.6 + 1.2 * smooth(seg(t, W[117], W[117] + 0.35)); g.save(); g.translate(540, 760); g.scale(p, p); g.fillStyle = "#2a2c33"; g.beginPath(); g.roundRect(-170, 40, 340, 70, 20); g.fill(); g.save(); g.rotate(r); g.strokeStyle = "#e9e4da"; g.lineWidth = 22; g.lineCap = "round"; g.beginPath(); g.moveTo(0, 40); g.lineTo(0, -170); g.stroke(); g.fillStyle = RED; g.beginPath(); g.arc(0, -190, 42, 0, 6.3); g.fill(); g.restore(); g.fillStyle = YEL; g.beginPath(); g.arc(0, 40, 22, 0, 6.3); g.fill(); g.restore(); } },
      /* the question */
      { a: 119, b: 134, set: "tr", cam: WIDE, light: EVE, stage: (t, A, sh) => { speaker(A); table(t, A, 0, A.g[0], A.g[1]); table(t, A, 1, A.g[2], A.g[3]); waiter(t - sh.t0, A, -320, 62, -30); } },
      { a: 134, b: 149, set: "tr", cam: T1, light: EVE, stage: (t, A) => { speaker(A); table(t, A, 0, A.g[0], A.g[1], relax(t, 0), relax(t, 1)); } },
      { end: true, set: "tr", cam: { eye: [[96, 156, 34], SPK.eye[0]], look: [[-24, 124, -116], SPK.look[0]], fov: [38, 36], ease: "drift", aperture: 1.5 }, light: EVE, stage: (t, A) => { speaker(A); table(t, A, 0, A.g[0], A.g[1], relax(t, 0), relax(t, 1)); }, draw: (g, t, A, sh) => notes(g, t, sh.t0, sh.t1 + 1, false) },
    ] });
  const CFG = { accent: RED,
    heroes: [[0, "la musica del tuo ristorante", "DECIDE", "boxxl"], [6, "quanto spendono", "I CLIENTI", "white"], [10, "e quasi nessun ristoratore", "LA SCEGLIE", "acc"], [16, "la sceglie", "DAVVERO", "box"],
      [17, "resta fino alla fine", "", "white"], [21, "il trucco cambia tra", "PRANZO E CENA", "yel"], [29, "nel", "1986", "accxl"], [31, "un ricercatore americano", "RONALD MILLIMAN", "white"], [36, "ha fatto", "UN ESPERIMENTO", "box"],
      [43, "alcune sere", "MUSICA LENTA", "yel"], [47, "altre sere", "MUSICA VELOCE", "acc"], [51, "stesso locale,", "STESSO MENÙ", "white"],
      [55, "con la musica lenta", "", "white"], [59, "i clienti restavano", "PIÙ A LUNGO", "yel"], [67, "e spendevano", "DI PIÙ AL BAR", "grn"],
      [73, "quindi, a cena,", "MUSICA LENTA", "box"], [78, "il cliente", "SI RILASSA", "white"], [82, "ordina", "UN ALTRO CALICE", "acc"], [86, "magari", "IL DOLCE", "yel"],
      [89, "a pranzo, quando hai", "LA FILA", "acc"], [95, "e", "POCHI TAVOLI", "white"], [98, "", "MUSICA PIÙ VELOCE", "box"], [101, "si mangia,", "SI LIBERA IL TAVOLO", "white"], [107, "entra", "IL PROSSIMO", "grn"],
      [110, "il ritmo", "NON È UN DETTAGLIO", "white"], [116, "è una", "LEVA", "accxl"], [119, "tu, nel tuo locale,", "LA SCEGLI?", "white"], [127, "o va", "LA RADIO?", "box"], [131, "scrivilo", "NEI COMMENTI", "box"], [149, "e pensa che", "LA MUSICA...", "white"]],
    card: { w: 134, until: 149, word: "MUSICA", times: [134, 135, 136, 138], lines: ["e ti mando come scegliere", "la musica giusta per ogni momento"] } };
  if (typeof module !== "undefined" && module.exports) module.exports = FILM;
  root.FILM4 = FILM;
  if (typeof THREE !== "undefined") { C4.filmBrowser(FILM); APEX3D(FILM, CFG); }
})(typeof window !== "undefined" ? window : globalThis);
