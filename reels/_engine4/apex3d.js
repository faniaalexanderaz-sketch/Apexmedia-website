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
