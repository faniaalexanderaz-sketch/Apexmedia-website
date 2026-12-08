/* "A gennaio la sua agenda era vuota. Quest'anno è piena fino a febbraio." (3 messaggi WhatsApp) — Apex Media 3D, Engine 4 sets + characters */
(function (root) {
  "use strict";
  const C4 = root.C4 || require("./apx4.js"), { lerp, seg, smooth } = C4, PI = Math.PI, s = Math.sin;
  /*__APEX3D__*/
  const RED = "#FF2A3D", GRN = "#2fbf5a", GREY = "#b9bec6", YEL = "#f2d21c";
  /* beauty set: beds [-125,-128] [135,-128], desk [230,0,330] (estetista behind at z 372), sofa [-300,0,300] */
  const WIDE_L = { eye: [[-290, 220, 440], [-200, 198, 380]], look: [[10, 105, -80], [5, 105, -90]], fov: [60, 56], ease: "drift", aperture: 0.6, focus: [0, 100, -100] };
  const WIDE_R = { eye: [[290, 220, 440], [200, 198, 380]], look: [[-10, 105, -80], [-5, 105, -90]], fov: [60, 56], ease: "drift", aperture: 0.6, focus: [0, 100, -100] };
  const BED = { eye: [[60, 178, 0], [25, 168, -45]], look: [[-122, 100, -195], [-124, 102, -198]], fov: [44, 40], ease: "drift", aperture: 1.0 };
  const FACE = { eye: [[-10, 190, -40], [-30, 184, -70]], look: [[-125, 130, -230], [-125, 132, -230]], fov: [44, 40], ease: "drift", aperture: 1.6, focus: [-125, 154, -262] };
  const DESK = { eye: [[30, 176, 190], [62, 166, 222]], look: [[230, 124, 338], [232, 126, 338]], fov: [46, 42], ease: "drift", aperture: 0.9 };
  const DESK_R = { eye: [[380, 170, 200], [350, 164, 225]], look: [[228, 120, 345], [230, 122, 345]], fov: [44, 40], ease: "drift", aperture: 1.0 };
  const AG = { eye: [[170, 190, 228], [184, 182, 240]], look: [[222, 118, 340], [222, 120, 342]], fov: [42, 38], ease: "drift", aperture: 1.3, focus: [214, 106, 318] };
  const SOFA = { eye: [[-40, 128, 405], [-72, 116, 372]], look: [[-236, 98, 300], [-232, 96, 300]], fov: [40, 37], ease: "drift", aperture: 1.3, focus: [-290, 110, 300] };
  const PHONE = { eye: [[195, 178, 390], [165, 170, 350]], look: [[20, 132, 90], [22, 134, 90]], fov: [46, 42], ease: "drift", aperture: 1.2 };
  const ENTRY = { eye: [[60, 172, 140], [40, 166, 170]], look: [[240, 120, 290], [235, 122, 290]], fov: [48, 44], ease: "drift", aperture: 0.9 };
  const LD = { keyPos: [-100, 310, 120], target: [230, 90, 340], pt: [[230, 190, 300], 1.0, "#ffe2c8"] }, LS = { target: [-220, 60, 300], pt: [[-205, 160, 300], 1.1, "#ffe2c8"] };
  const COLD = { key: 0.8, keyCol: "#dfe8ff", amb: 0.55, pt: [[0, 200, 0], 0.5, "#cfd8ff"] };
  const EP = [-125, 0, -262], DP = [230, 0, 372];
  const treat = (t, A, c, bed, happy) => { const q = A.S.spa.beds[bed], m = s(t * 3.2); A.lie(c, C4.standPose(t, [0, 0, 0], 0, { seed: bed + 3, over: { smile: 0.9, squint: 1, headYaw: 0, arm: [[0.05, 0.02, -0.1, 0, 0.4], [0.05, 0.02, -0.1, 0, 0.4]], hipY: 84 } }), q[0], q[1] + 78, 87); A.tw[bed].visible = true;
    if (bed === 0) A.put(A.e, C4.standPose(t, EP, 0, { seed: 2, over: { lean: 0.3, headPitch: 0.36, smile: happy === false ? 0.15 : 0.8, brow: happy === false ? -0.4 : 0.2, arm: [[-0.7 + m * 0.04, 0.05, -0.55 - m * 0.06, 0.1, 0.4], [-0.7 - m * 0.04, 0.05, -0.55 + m * 0.06, 0.1, 0.4]], sway: [0.015 * s(t * 3.2 - 0.6), 0.01 * s(t * 1.6), 0] } })); };
  const atDesk = (t, A, over) => A.put(A.e, C4.standPose(t, DP, PI, { seed: 2, over: Object.assign({ smile: 0.9, headPitch: 0.06, arm: [[-0.6, 0.1, -0.9, 0, 0.3], [-0.5, 0.1, -1.0, 0, 0.4]] }, over || {}) }));
  const sad = { smile: 0.08, brow: -0.45, browTilt: -0.25, headPitch: 0.3 };
  const sit = (t, A, c, over) => A.put(c, C4.sitPose(t, [-292, 0, 300], PI / 2, { seed: 6, over: Object.assign({ hipY: 50, smile: 0.5 }, over || {}) }));
  const texting = (t, A, p, yaw) => { A.put(A.e, C4.standPose(t, p, yaw, { seed: 2, over: { smile: 0.9, headPitch: 0.28, arm: [[-0.42, -0.2, -1.5, 0.1, 0.5], [-0.42, -0.2, -1.5 + 0.03 * s(t * 14), 0.1, 0.45 + 0.1 * s(t * 14)]] } })); A.phone.visible = true; A.phone.position.set(p[0] + 13, 121, p[2] + 27); A.phone.rotation.set(-0.55, yaw + PI, 0); };
  const full = (A, on) => { A.agE.visible = !on; A.agF.visible = !!on; };
  const busy = (t, A) => { treat(t, A, A.c[1], 0); treat(t, A, A.c[2], 1); sit(t, A, A.c[3], { smile: 0.9, headYaw: 0.2 * s(t * 0.7) }); full(A, true); };
  /* WhatsApp-style card, the words appear on the voice */
  const chat = (g, t, w0, text, o) => { o = o || {}; const W = FILM.WT, a = smooth(seg(t, W[w0] - 0.35, W[w0] - 0.05)); if (a <= 0) return; const words = text.split(" "), n = words.filter((x, i) => t >= W[w0 + i] - 0.06).length, y0 = (o.y || 760) + (1 - a) * 40;
    g.save(); g.globalAlpha = a; g.shadowColor = "rgba(0,0,0,0.5)"; g.shadowBlur = 36; g.shadowOffsetY = 14; g.fillStyle = "#efe7dc"; g.beginPath(); g.roundRect(110, y0, 860, o.h || 520, 40); g.fill(); g.shadowColor = "transparent";
    g.fillStyle = "#1f7a5a"; g.beginPath(); g.roundRect(110, y0, 860, 110, [40, 40, 0, 0]); g.fill(); g.fillStyle = "#d9d2c7"; g.beginPath(); g.arc(180, y0 + 55, 34, 0, 6.3); g.fill(); g.fillStyle = "#1f7a5a"; g.font = '900 34px "Unbounded"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText((o.to || "G")[0], 180, y0 + 57); g.textAlign = "left"; g.fillStyle = "#fff"; g.font = '900 36px "Unbounded"'; g.fillText(o.to || "Giulia", 236, y0 + 44); g.font = '500 24px "Unbounded"'; g.fillStyle = "rgba(255,255,255,0.8)"; g.fillText(o.sub || "online", 236, y0 + 80);
    g.font = '500 40px "Unbounded"'; const lines = [], maxw = 640; let cur = ""; words.slice(0, Math.max(n, 0)).forEach((w) => { const tt = cur ? cur + " " + w : w; if (g.measureText(tt).width > maxw && cur) { lines.push(cur); cur = w; } else cur = tt; }); if (cur) lines.push(cur);
    if (lines.length) { const bh = 56 * lines.length + 60, bw = Math.min(720, Math.max(...lines.map((l) => g.measureText(l).width)) + 70), bx = 930 - bw, by = y0 + 150; g.fillStyle = "#d4f5c4"; g.beginPath(); g.roundRect(bx, by, bw, bh, 26); g.fill(); g.fillStyle = "#14161a"; lines.forEach((l, i) => g.fillText(l, bx + 35, by + 50 + i * 56)); g.fillStyle = "#4fa3e0"; g.font = '900 26px "Unbounded"'; if (n >= words.length) g.fillText("✓✓", bx + bw - 64, by + bh - 22); }
    g.restore(); };
  const FILM = C4.film({ WT: __W__, VOEND: __VOEND__, caps: __CAPS__, cta: [176, 177], motion: [], end: 189, tail: 0.3, look: "set", maxShot: 1.6, punch: [0.08, 0.14, 0.94],
    sets: { spa: { type: "beauty", args: [], off: 0, light: "soft", grade: { contrast: 1.06, sat: 1.08, vignette: 0.55 } } },
    sfx: [["thud", 5, 0.4], ["sparkle", 9, 0.32], ["notif", 25, 0.4], ["notif", 74, 0.36], ["typing", 75, 0.22], ["notif", 99, 0.36], ["typing", 102, 0.22], ["notif", 121, 0.36], ["typing", 122, 0.22], ["cash", 158, 0.42], ["impact-bass-1", 144, 0.3], ["tick", 153, 0.3]],
    cast: (A, mk, ex) => {
      A.e = mk({ skin: "#f0c4a0", top: "#d9d3c7", bottom: "#cfc8ba", hair: "#3a2416", hairStyle: "bun", seed: 5, eye: "#3a4a2a", sleeves: "short" });
      A.c = [mk({ skin: "#e6b08a", top: "#c9962a", bottom: "#1f2430", hair: "#5a2e1a", hairStyle: "long", seed: 4 }), mk({ skin: "#f6d6ba", top: "#2f7f78", bottom: "#23262e", hair: "#b08a4a", hairStyle: "long", seed: 8, lod: 1 }), mk({ skin: "#c98d62", top: "#b23a48", bottom: "#2a2a2e", hair: "#17120e", hairStyle: "bun", seed: 7, lod: 1 }), mk({ skin: "#f2c9a5", top: "#6a5aa8", bottom: "#1f2430", hair: "#6a3a22", hairStyle: "long", seed: 3, lod: 1 })];
      A.tw = [0, 1].map((i) => { const q = [[-125, -128], [135, -128]][i]; return ex(C4.rbox(60, 9, 104, 4, C4.MAT.cloth("#d9cfc0", 3, 5), [q[0], 92, q[1] + 26])); });
      A.phone = ex(C4.props.phone());
      /* agenda on the desk: empty and full pages */
      const page = (fullp) => C4.cnv(512, (x, S) => { x.fillStyle = "#f6f1e6"; x.fillRect(0, 0, S, S); x.strokeStyle = "rgba(0,0,0,0.18)"; x.lineWidth = 2; x.beginPath(); x.moveTo(S / 2, 0); x.lineTo(S / 2, S); x.stroke(); x.fillStyle = "#c8202c"; x.font = '900 34px "Big Shoulders Display"'; x.fillText(fullp ? "FEBBRAIO" : "GENNAIO", 24, 46); x.fillText(fullp ? "GENNAIO" : "GENNAIO", S / 2 + 24, 46);
        for (let k = 0; k < 2; k++) for (let i = 0; i < 10; i++) { const y = 80 + i * 42; x.strokeStyle = "rgba(0,0,0,0.12)"; x.beginPath(); x.moveTo(k * S / 2 + 16, y + 30); x.lineTo(k * S / 2 + S / 2 - 16, y + 30); x.stroke(); x.fillStyle = "#777"; x.font = '700 18px "Big Shoulders Display"'; x.fillText(String(9 + i) + ":00", k * S / 2 + 18, y + 24); if (fullp) { x.fillStyle = ["#2f7f78", "#b23a48", "#c9962a", "#6a5aa8"][(i + k) % 4]; x.fillRect(k * S / 2 + 70, y + 6, 150 + ((i * 37 + k * 19) % 40), 20); } } });
      const ag = (fullp) => { const g = C4.grp(); g.add(C4.rbox(46, 3, 32, 1, C4.MAT.paint("#1d1d1f", 0.6), [0, 1.5, 0])); g.add(C4.mesh(new THREE.PlaneGeometry(44, 30), new THREE.MeshStandardMaterial({ map: C4.tx(page(fullp), 1, 1, true), roughness: 0.8 }), [0, 3.1, 0], { r: [-PI / 2, 0, 0], cast: false })); g.position.set(214, 105.2, 318); g.rotation.y = PI; return ex(g); };
      A.agE = ag(false); A.agF = ag(true);
    },
    shots: [
      { a: 0, b: 7, set: "spa", cam: AG, light: LD, tags: [{ w: 1, txt: "GENNAIO", x: 320, y: 300, rot: -3 }], stage: (t, A) => { atDesk(t, A, sad); full(A, false); } },
      { a: 7, b: 13, set: "spa", cam: AG, light: LD, tags: [{ w: 10, txt: "FINO A FEBBRAIO", y: 300, col: GRN, fg: "#fff" }], stage: (t, A) => { atDesk(t, A, { smile: 1, brow: 0.4, headPitch: 0.3 }); full(A, true); } },
      { a: 13, b: 21, set: "spa", cam: WIDE_L, tags: [{ w: 16, txt: "0 €", big: true, col: "#fff", y: 470, size: 220, sfx: "thud" }], stage: (t, A) => busy(t, A) },
      { a: 21, b: 28, set: "spa", cam: PHONE, stage: (t, A) => { texting(t, A, [20, 0, 90], 0.45); full(A, true); },
        draw: (g, t) => { [0, 1, 2].forEach((k) => { const p = C4.pop2(t, FILM.WT[24] + k * 0.18, 0.25); if (p <= 0) return; g.save(); g.translate(560 + (k - 1) * 20, 560 + k * 130); g.scale(p, p); g.shadowColor = "rgba(0,0,0,0.4)"; g.shadowBlur = 22; g.fillStyle = "#d4f5c4"; g.beginPath(); g.roundRect(-300, -48, 600, 96, 30); g.fill(); g.shadowColor = "transparent"; g.fillStyle = "#14161a"; g.font = '900 38px "Unbounded"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("MESSAGGIO " + (k + 1), 0, 2); g.restore(); }); } },
      { a: 28, b: 41, set: "spa", cam: FACE, tags: [{ w: 34, txt: "IL TERZO", y: 300, col: YEL }], stage: (t, A) => { treat(t, A, A.c[1], 0); full(A, true); },
        draw: (g, t) => { const a = smooth(seg(t, FILM.WT[28] - 0.1, FILM.WT[28] + 0.2)); if (a <= 0) return; const k = seg(t, FILM.WT[28], FILM.WT[41]); g.save(); g.globalAlpha = a; g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.roundRect(140, 1700, 800, 14, 7); g.fill(); g.fillStyle = RED; g.beginPath(); g.roundRect(140, 1700, 800 * (0.15 + 0.8 * k), 14, 7); g.fill(); g.beginPath(); g.arc(140 + 800 * (0.15 + 0.8 * k), 1707, 17, 0, 6.3); g.fillStyle = "#fff"; g.fill(); g.restore(); } },
      /* the slow month */
      { a: 41, b: 53, set: "spa", cam: WIDE_R, light: COLD, grade: { contrast: 1.02, sat: 0.7, vignette: 0.65 }, tags: [{ w: 50, txt: "MESI LENTI", y: 300, col: GREY }], stage: (t, A) => { A.put(A.e, C4.standPose(t, [10, 0, -40], 0.3, { seed: 2, over: { smile: 0.1, brow: -0.4, browTilt: -0.2, headYaw: 0.4 * s(t * 0.7), headPitch: 0.1 } })); full(A, false); } },
      { a: 53, b: 59, set: "spa", cam: SOFA, light: LS, tags: [{ w: 58, txt: "LA PROSSIMA VOLTA...", y: 300, col: GREY, size: 58 }], stage: (t, A) => { sit(t, A, A.c[0], { smile: 0.2, brow: -0.2, headPitch: 0.3, headRoll: 0.12, lean: 0.2, arm: [[-0.5, 0.05, -1.1, 0, 0.6], [-0.9, -0.2, -2.1, 0.2, 0.7]] }); full(A, false); } },
      /* she opens the contacts */
      { a: 59, b: 73, set: "spa", cam: PHONE, stage: (t, A) => { texting(t, A, [20, 0, 90], 0.45); full(A, false); },
        draw: (g, t) => { const W = FILM.WT, a = smooth(seg(t, W[61] - 0.1, W[61] + 0.25)); if (a <= 0) return; const y = 980 + (1 - a) * 60, names = ["Giulia", "Sara", "Marta", "Elena", "Chiara", "Laura", "Paola", "Anna", "Silvia", "Federica", "Valeria", "Roberta"], sc = seg(t, W[62], W[73]) * 520;
          g.save(); g.globalAlpha = a; g.shadowColor = "rgba(0,0,0,0.5)"; g.shadowBlur = 40; g.fillStyle = "#111"; g.beginPath(); g.roundRect(310, y - 400, 460, 800, 56); g.fill(); g.shadowColor = "transparent"; g.fillStyle = "#f7f5f1"; g.beginPath(); g.roundRect(326, y - 384, 428, 768, 44); g.fill(); g.save(); g.beginPath(); g.rect(326, y - 270, 428, 640); g.clip();
          names.forEach((nm, i) => { const yy = y - 230 + i * 92 - sc; g.fillStyle = ["#e3b9b0", "#cfd8c4", "#d9c4a0", "#b8c8d0"][i % 4]; g.beginPath(); g.arc(380, yy, 30, 0, 6.3); g.fill(); g.fillStyle = "#14161a"; g.font = '500 32px "Unbounded"'; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(nm, 428, yy); g.fillStyle = "rgba(0,0,0,0.4)"; g.font = '500 20px "Unbounded"'; g.fillText(i % 3 ? "ultima visita: 4 mesi fa" : "ultima visita: 6 mesi fa", 428, yy + 30); }); g.restore();
          g.fillStyle = "#14161a"; g.font = '900 40px "Unbounded"'; g.textAlign = "center"; g.fillText("Rubrica", 540, y - 320); const p = C4.pop2(t, W[65] - 0.1, 0.3); if (p > 0) { g.save(); g.translate(540, y - 450); g.scale(p, p); g.fillStyle = RED; g.beginPath(); g.roundRect(-150, -50, 300, 100, 50); g.fill(); g.fillStyle = "#fff"; g.font = '900 52px "Unbounded"'; g.fillText("300", 0, 4); g.restore(); } g.restore(); } },
      /* message 1 */
      { a: 73, b: 90, set: "spa", cam: DESK, light: LD, stage: (t, A) => { atDesk(t, A, { headPitch: 0.34, arm: [[-0.42, -0.2, -1.5, 0.1, 0.5], [-0.42, -0.2, -1.5 + 0.03 * s(t * 14), 0.1, 0.45 + 0.1 * s(t * 14)]] }); full(A, false); },
        draw: (g, t) => chat(g, t, 75, "Ciao Giulia, è passato un po' dall'ultima volta. Ti tengo un posto la prossima settimana?", { to: "Giulia" }) },
      { a: 90, b: 98, set: "spa", cam: DESK_R, light: LD, tags: [{ w: 90, txt: "PERSONALE", x: 330, y: 300, rot: -3, col: GRN, fg: "#fff" }, { w: 93, txt: "IL NOME", x: 720, y: 410, rot: 2 }, { w: 96, txt: "UNA DOMANDA", x: 420, y: 520, rot: -2, col: YEL }], stage: (t, A) => { atDesk(t, A, { smile: 1 }); full(A, false); } },
      /* message 2 */
      { a: 98, b: 114, set: "spa", cam: AG, light: LD, stage: (t, A) => { atDesk(t, A, { headPitch: 0.3 }); full(A, false); },
        draw: (g, t) => chat(g, t, 102, "Ho liberato due posti giovedì pomeriggio. Il primo che risponde lo prende.", { to: "Clienti", sub: "lista broadcast · 300" }) },
      { a: 114, b: 120, set: "spa", cam: WIDE_L, tags: [{ w: 114, txt: "POCHI POSTI", x: 330, y: 310, rot: -3, col: RED, fg: "#fff" }, { w: 118, txt: "SCADENZA VERA", x: 720, y: 420, rot: 2, col: YEL }], stage: (t, A) => { treat(t, A, A.c[1], 0); treat(t, A, A.c[2], 1); full(A, true); } },
      /* message 3 */
      { a: 120, b: 136, set: "spa", cam: DESK, light: LD, stage: (t, A) => { atDesk(t, A, { headPitch: 0.34, arm: [[-0.42, -0.2, -1.5, 0.1, 0.5], [-0.42, -0.2, -1.5 + 0.03 * s(t * 14), 0.1, 0.45 + 0.1 * s(t * 14)]] }); full(A, true); },
        draw: (g, t) => chat(g, t, 122, "Porta un'amica a gennaio. A lei il primo trattamento scontato. A te un regalo.", { to: "Giulia" }) },
      { a: 136, b: 141, set: "spa", cam: ENTRY, light: LD, tags: [{ w: 139, txt: "+1", big: true, col: GRN, y: 470, size: 220, sfx: "pop" }], stage: (t, A, sh) => { atDesk(t, A, { smile: 1, brow: 0.4 }); full(A, true); const k = smooth(seg(t, sh.t0 - 0.4, sh.t0 + 1.2)); [[lerp(330, 230, k), 0, lerp(150, 262, k)], [lerp(370, 290, k), 0, lerp(120, 236, k)]].forEach((p, i) => A.put(A.c[i], k < 1 ? C4.walkPose(t, p, -0.7, 1.3, { seed: i * 3 + 4, over: { smile: 0.9 } }) : C4.standPose(t, p, 0.1 - i * 0.6, { seed: i * 3 + 4, over: { smile: 0.95, headYaw: 0.3 * s(t * 0.8 + i) } }))); } },
      /* the maths */
      { a: 141, b: 146, set: "spa", cam: DESK_R, light: LD, tags: [{ w: 144, txt: "300 MESSAGGI", y: 330, col: "#fff", size: 80 }], stage: (t, A) => { atDesk(t, A, { smile: 0.9 }); full(A, true); } },
      { a: 146, b: 155, set: "spa", cam: WIDE_R, tags: [{ w: 148, txt: "1 SU 10", x: 330, y: 310, rot: -3, col: YEL }, { w: 153, txt: "30 APPUNTAMENTI", x: 700, y: 420, rot: 2, col: GRN, fg: "#fff", size: 60 }], stage: (t, A) => busy(t, A) },
      { a: 155, b: 162, set: "spa", cam: AG, light: LD, tags: [{ w: 155, txt: "30 x 40 €", y: 300 }], stage: (t, A) => { atDesk(t, A, { smile: 1, brow: 0.5, headPitch: 0.3 }); full(A, true); },
        draw: (g, t) => { const t0 = FILM.WT[158] - 0.1, p = C4.pop2(t, t0, 0.25); if (p <= 0) return; const n = Math.round(1200 * smooth(seg(t, t0, t0 + 0.6))); C4.big(g, 540, 470, String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €", { col: GRN, p, size: 210 }); } },
      /* the question */
      { a: 162, b: 176, set: "spa", cam: WIDE_L, stage: (t, A) => busy(t, A) },
      { a: 176, b: 189, set: "spa", cam: DESK, light: LD, stage: (t, A) => { atDesk(t, A); full(A, true); } },
      { end: true, set: "spa", cam: { eye: [[160, 196, 216], AG.eye[0]], look: [[222, 118, 340], AG.look[0]], fov: [44, 42], ease: "drift", aperture: 1.4 }, light: LD, stage: (t, A) => { atDesk(t, A, sad); full(A, false); } },
    ] });
  const CFG = { accent: RED,
    heroes: [[0, "a gennaio la sua agenda", "ERA VUOTA", "grey"], [7, "quest'anno è", "PIENA", "grnxl"], [13, "non ha speso", "UN EURO", "box"], [19, "in", "PUBBLICITÀ", "white"], [21, "sono bastati", "3 MESSAGGI", "grn"], [26, "su", "WHATSAPP", "grnxl"],
      [28, "resta fino alla fine", "", "white"], [33, "il terzo è quello che", "FUNZIONA DI PIÙ", "yel"], [41, "per tanti parrucchieri", "ED ESTETISTE", "white"], [46, "gennaio è uno dei", "MESI PIÙ LENTI", "grey"],
      [53, "dopo le feste", "LA GENTE RIMANDA", "grey"], [59, "lei invece apre", "LA RUBRICA", "box"], [64], [67, "tante non le sente", "DA MESI", "white"],
      [73, "", "MESSAGGIO 1", "boxxl"], [75], [90, "personale,", "CON IL NOME", "white"], [94, "e con", "UNA DOMANDA", "yel"],
      [98, "", "MESSAGGIO 2", "boxxl"], [100, "il lunedì", "", "white"], [102], [114, "", "POCHI POSTI", "acc"], [116, "è una", "SCADENZA VERA", "box"],
      [120, "", "MESSAGGIO 3", "boxxl"], [122], [136, "ogni cliente", "NE PORTA UN'ALTRA", "grn"], [141, "", "FACCIAMO I CONTI", "box"], [144], [146, "se risponde", "1 CLIENTE SU 10", "white"], [152, "sono", "30 APPUNTAMENTI", "grn"],
      [155, "a 40 euro", "", "white"], [160, "a", "GENNAIO", "accxl"], [162, "tu a gennaio", "SCRIVI AI CLIENTI", "white"], [169, "o aspetti", "CHE TORNINO?", "box"], [173, "scrivilo", "NEI COMMENTI", "box"], [189, "e pensa che è", "GENNAIO", "accxl"]],
    badges: [[141, 162, "ESEMPIO"]],
    card: { w: 176, until: 189, word: "GENNAIO", times: [176, 177, 178, 180], lines: ["e ti mando i 3 messaggi", "pronti da copiare"] } };
  if (typeof module !== "undefined" && module.exports) module.exports = FILM;
  root.FILM4 = FILM;
  if (typeof THREE !== "undefined") { C4.filmBrowser(FILM); APEX3D(FILM, CFG); }
})(typeof window !== "undefined" ? window : globalThis);
