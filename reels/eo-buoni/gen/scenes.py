# Essenza d'Oriente, buoni regalo di Natale (loop): "Il regalo di Natale che nessuno riporta indietro? Un'ora tutta per sé."
# Facts from the client: gift vouchers are available now at the centre; soon they can be bought online on the site, choosing the amount.
# Treatments named as on the site (oli essenziali, Tuina Shiatsu, massaggio Spa 90 min). No prices, no voucher amounts, no expiry terms.
import sys
sys.path.insert(0, '../../eo-kit'); sys.path.insert(0, '.')
from kit import *
from xmas import snow, voucher, tcard
from times import T
R = Reel(T)
add = R.add
snow(R)
V0 = 4.0                                   # media time of the opening footage (clip1); the loop scene plays the seconds just before it
D9 = round(T['END'] - T['perche'], 3)
RATE = (1.16 - 1.06) / T['unora']

# 1. "Il regalo di Natale che nessuno riporta indietro?"
add('b1', 'start', 'unora', f'''      {vid('a-v', 'clip1.mp4', T['unora'], V0)}
      {zone(ln('a-l1', 'il regalo', 't-d cream', 'font-size:150px'), ln('a-l2', 'che nessuno', 't-sans cream', 'font-size:80px', mt=-24), ln('a-l3', 'riporta indietro', 't-di split', 'font-size:150px;color:#EAD9A0', mt=-28), top=340)}''', '''    tl.fromTo("#a-v-w", { scale: 1.16 }, { scale: 1.06, duration: DUR, ease: "none" }, 0);
    tl.fromTo("#a-l1", { scale: 1.25, transformOrigin: "50% 80%" }, { scale: 1, duration: 0.4, ease: "expo.out" }, 0);
    rise(tl, "#a-l2", «regalo» + 0.9);
    flip(tl, "#a-l3", «indietro» - 0.45, 0.025);
    exit(tl, "#b1-st", "U", DUR - 0.18);''', cam=False,
    fx=[('impact-bass-1', 'start', 0.0, 0.2), ('sparkle', 'start', 0.05, 0.14), ('key-press', 'regalo', 0.9, 0.14), ('pop', 'indietro', -0.4, 0.24), ('whoosh', 'unora', -0.2, 0.24)])

# 2. "Un'ora tutta per sé." (real massage footage)
add('b2', 'unora', 'da', f'''      {vid('b-v', 'clip2.mp4', T['da'] - T['unora'], 1.0)}
      {zone(ln('b-l1', 'un’ora', 't-d cream', 'font-size:220px'), ln('b-l2', 'tutta per sé', 't-di split', 'font-size:160px;color:#EAD9A0', mt=-34), top=360)}''', '''    enter(tl, "#b2-st", "U");
    tl.fromTo("#b-v-w", { scale: 1.2 }, { scale: 1.05, duration: DUR, ease: "none" }, 0);
    rise(tl, "#b-l1", 0.03);
    flip(tl, "#b-l2", «se» - 0.7, 0.03);''', cam=False,
    fx=[('key-press', 'unora', 0.03, 0.14), ('pop', 'se', -0.6, 0.22), ('whoosh', 'da', -0.2, 0.22)])

# 3. "Da Essenza d'Oriente sono arrivati i buoni regalo." (the voucher flips in, in 3D)
add('b3', 'da', 'scegli', f'''      {zone(ln('c-l1', 'sono arrivati i', 't-sans mut', 'font-size:76px'), ln('c-l2', 'buoni regalo', 't-di', 'font-size:170px', mt=-26), top=300)}
      {voucher('c-vc', 110, 760)}''', '''    enter(tl, "#b3-st", "U");
    rise(tl, "#c-l1", «da» + 0.9);
    flip(tl, "#c-l2", «buoni» - 0.15, 0.03);
    tl.fromTo("#c-vc", { rotationY: -90, rotationX: 20, y: 300, opacity: 0, transformPerspective: 1600 }, { rotationY: 0, rotationX: 0, y: 0, opacity: 1, duration: 0.7, ease: "back.out(1.3)" }, 0.1);
    tl.fromTo("#c-vc", { rotation: -2 }, { rotation: 2, duration: 1.0, yoyo: true, repeat: 2, ease: "sine.inOut", immediateRender: false }, 0.8);
    exit(tl, "#b3-st", "Z", DUR - 0.16);''',
    fx=[('whoosh-cinematic', 'da', 0.1, 0.14), ('sparkle', 'buoni', -0.1, 0.2), ('pop', 'buoni', -0.15, 0.22), ('whoosh', 'scegli', -0.2, 0.22)])

# 4. "Scegli il trattamento: un massaggio con oli essenziali, un Tuina Shiatsu, o un'ora e mezza di massaggio Spa."
add('b4', 'scegli', 'noi', f'''      {zone(ln('d-l1', 'scegli il', 't-sans cream', 'font-size:80px'), ln('d-l2', 'trattamento', 't-di cream', 'font-size:150px', mt=-26), top=300)}
      {tcard('d-c1', 110, 760, 'Oli essenziali', 'cervicale e schiena · 60 min')}
      {tcard('d-c2', 110, 960, 'Tuina Shiatsu', 'lungo i meridiani · 50 min')}
      {tcard('d-c3', 110, 1160, 'Massaggio Spa', 'corpo completo · 90 min')}''', '''    enter(tl, "#b4-st", "Z");
    rise(tl, "#d-l1", 0.03); rise(tl, "#d-l2", 0.3);
    tl.fromTo("#d-c1", { x: -1100 }, { x: 0, duration: 0.4, ease: "back.out(1.4)" }, «massaggio» - 0.3);
    tl.fromTo("#d-c2", { x: 1100 }, { x: 0, duration: 0.4, ease: "back.out(1.4)" }, «tui» - 0.3);
    tl.fromTo("#d-c3", { x: -1100 }, { x: 0, duration: 0.4, ease: "back.out(1.4)" }, «mezza» - 0.5);
    exit(tl, "#b4-st", "L", DUR - 0.18);''', ink=True,
    fx=[('key-press', 'scegli', 0.03, 0.14), ('whoosh-short', 'massaggio', -0.3, 0.2), ('whoosh-short', 'tui', -0.3, 0.2), ('whoosh-short', 'mezza', -0.5, 0.2), ('whoosh', 'noi', -0.2, 0.22)])

# 5. "Noi lo prepariamo, e chi lo riceve prenota il suo momento." (the wrapped gift footage)
add('b5', 'noi', 'per1', f'''      {vid('e-v', 'xbox.mp4', T['per1'] - T['noi'], 0.0, 'low')}
      {zone(ln('e-l1', 'noi lo prepariamo', 't-di cream', 'font-size:120px'), top=330)}
      {zone(ln('e-l2', 'chi lo riceve', 't-sans', 'font-size:76px;color:#D6E6C0'), ln('e-l3', 'prenota il suo momento', 't-di cream', 'font-size:100px', mt=-20), top=1240)}''', '''    enter(tl, "#b5-st", "L");
    tl.fromTo("#e-v-w", { scale: 1.2 }, { scale: 1.05, duration: DUR, ease: "none" }, 0);
    rise(tl, "#e-l1", 0.05);
    rise(tl, "#e-l2", «riceve» - 0.4); rise(tl, "#e-l3", «riceve» + 0.4);''', cam=False,
    fx=[('sparkle', 'noi', 0.05, 0.16), ('key-press', 'riceve', -0.4, 0.14), ('ping', 'riceve', 0.5, 0.14), ('whoosh', 'per1', -0.2, 0.22)])

# 6. "Per la mamma che non si ferma mai. Per chi ha sempre le spalle tese. Per l'amica che dice: prima o poi me lo regalo." (three tags)
def gtag(i, top, who, line):
    return (f'<div class="gt" id="{i}" style="top:{top}px"><b>per</b><div><span>{who}</span><small>{line}</small></div></div>')
add('b6', 'per1', 'etra', f'''      {gtag('f-1', 420, 'la mamma', 'che non si ferma mai')}
      {gtag('f-2', 790, 'chi ha le spalle tese', 'sempre')}
      {gtag('f-3', 1160, 'l’amica', '“prima o poi me lo regalo”')}''', '''    enter(tl, "#b6-st", "U");
    tl.fromTo("#f-1", { opacity: 0, x: -400, rotation: -6 }, { opacity: 1, x: 0, rotation: -2, duration: 0.42, ease: "back.out(1.6)" }, «mamma» - 0.4);
    tl.fromTo("#f-2", { opacity: 0, x: 400, rotation: 6 }, { opacity: 1, x: 0, rotation: 2, duration: 0.42, ease: "back.out(1.6)" }, «spalle» - 0.9);
    tl.fromTo("#f-3", { opacity: 0, x: -400, rotation: -6 }, { opacity: 1, x: 0, rotation: -1, duration: 0.42, ease: "back.out(1.6)" }, «amica» - 0.25);
    exit(tl, "#b6-st", "Z", DUR - 0.16);''', f'''
    .gt {{ position: absolute; left: 90px; width: 900px; min-height: 300px; border-radius: 40px; background: #fff; box-shadow: 0 30px 80px -30px rgba(20,32,25,0.5); display: flex; align-items: center; gap: 34px; padding: 40px 50px; opacity: 0; }}
    .gt b {{ flex: none; width: 150px; height: 150px; border-radius: 50%; background: {CUORE}; color: {PAPER}; font: italic 500 60px/150px Fraunces; text-align: center; }}
    .gt span {{ display: block; font: 500 76px/1.05 Fraunces; color: {INK}; }}
    .gt small {{ display: block; margin-top: 10px; font: italic 500 42px/1.2 Fraunces; color: {MUT}; }}''',
    fx=[('pop', 'mamma', -0.4, 0.22), ('pop', 'spalle', -0.9, 0.22), ('pop', 'amica', -0.25, 0.22), ('sparkle', 'regalo2', 0.0, 0.14), ('whoosh', 'etra', -0.2, 0.22)])

# 7. "E tra poco i buoni regalo li potrai acquistare anche online, direttamente dal nostro sito, scegliendo tu l'importo." (a phone with the voucher page)
add('b7', 'etra', 'intanto', f'''      <div class="chip" id="g-soon" style="left:0;right:0;margin:0 auto;width:fit-content;top:300px;background:{ORO};font-size:52px;padding:24px 46px">presto online</div>
      <div id="g-ph" data-layout-allow-overlap style="position:absolute;left:250px;top:470px;width:580px;height:1160px;border-radius:80px;background:#0b1410;box-shadow:0 0 0 14px #26322b, 0 50px 120px -30px rgba(0,0,0,0.7);overflow:hidden">
        <div style="position:absolute;left:0;right:0;top:0;height:1160px;background:{PAPER}">
          <div style="padding:90px 40px 0;font:500 50px/1 Fraunces;color:{INK}">Essenza d’Oriente</div>
          <div style="padding:10px 40px 0;font:600 26px/1 Jost;letter-spacing:0.18em;color:{MUT}">BUONI REGALO</div>
          <div style="position:absolute;left:40px;top:220px;transform:scale(0.58);transform-origin:0 0">{voucher('g-vc', 0, 0, 860, 'Scegli tu l’importo')}</div>
          <div style="position:absolute;left:40px;right:40px;top:560px;font:600 28px/1 Jost;letter-spacing:0.12em;color:{MUT}">IMPORTO</div>
          <div id="g-amt" style="position:absolute;left:40px;right:40px;top:610px;height:130px;border-radius:30px;border:4px solid {ORO};display:flex;align-items:center;justify-content:center;font:500 80px/1 Fraunces;color:{INK}">€ <span id="g-v" style="margin-left:14px">…</span></div>
          <div id="g-btn" style="position:absolute;left:40px;right:40px;top:800px;height:130px;border-radius:65px;background:{BOSCO};color:{PAPER};font:600 46px/130px Jost;text-align:center">Acquista online</div>
        </div>
      </div>''', '''    enter(tl, "#b7-st", "Z");
    pop(tl, "#g-soon", 0.05);
    tl.fromTo("#g-ph", { y: 1300, rotation: 8 }, { y: 0, rotation: 0, duration: 0.55, ease: "back.out(1.2)" }, «online» - 0.6);
    tl.fromTo("#g-amt", { borderColor: "#B99A45" }, { borderColor: "#C0392B", duration: 0.2, yoyo: true, repeat: 3 }, «importo» - 0.5);
    tl.fromTo("#g-btn", { scale: 1 }, { scale: 0.94, duration: 0.1, yoyo: true, repeat: 1 }, «importo» + 0.4);''', ink=True,
    fx=[('pop', 'etra', 0.05, 0.22), ('whoosh-short', 'online', -0.6, 0.22), ('key-press', 'sito', 0.0, 0.14), ('typing', 'importo', -0.5, 0.16), ('click-soft', 'importo', 0.4, 0.3), ('whoosh', 'intanto', -0.2, 0.22)])

# 8. "Intanto scrivici su WhatsApp, e lo prepariamo noi per te." (lockup + WhatsApp over the gift still-life)
add('b8', 'intanto', 'perche', f'''      {vid('h-v', 'xstill.mp4', T['perche'] - T['intanto'], 0.0, 'full')}
      {lockup('h-lock', 380, full=True)}
      {wa('h-wa', 1180)}''', '''    enter(tl, "#b8-st", "Z");
    tl.fromTo("#h-v-w", { scale: 1.18 }, { scale: 1.05, duration: DUR, ease: "none" }, 0);
    tl.fromTo("#h-lock", { opacity: 0, y: 90, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "expo.out" }, 0.04);
    tl.fromTo("#h-wa", { opacity: 0, y: 200 }, { opacity: 1, y: 0, duration: 0.4, ease: "back.out(1.6)" }, «whatsapp» - 0.5);
    tl.fromTo("#h-wa", { scale: 1 }, { scale: 1.1, duration: 0.14, yoyo: true, repeat: 1, immediateRender: false }, «whatsapp» + 0.3);''', cam=False,
    fx=[('impact-bass-1', 'intanto', 0.04, 0.18), ('sparkle', 'intanto', 0.1, 0.14), ('pop', 'whatsapp', -0.5, 0.24), ('ping', 'whatsapp', 0.3, 0.14), ('whoosh', 'perche', -0.2, 0.22)])

# 9. loop: "Perché quest'anno, il regalo che nessuno riporta indietro..." -> back into the opening footage
add('b9', 'perche', 'END', f'''      {vid('z-v', 'clip1.mp4', D9, round(V0 - D9, 3))}
      {zone(ln('z-l1', 'perché quest’anno', 't-sans cream', 'font-size:84px'), ln('z-l2', 'il regalo', 't-d cream', 'font-size:150px', mt=-20), top=340)}''', f'''    enter(tl, "#b9-st", "U");
    tl.fromTo("#z-v-w", {{ scale: {1.16 + RATE * D9:.4f} }}, {{ scale: 1.16, duration: DUR, ease: "none" }}, 0);
    rise(tl, "#z-l1", 0.03);
    rise(tl, "#z-l2", «regalo3» - 0.15);''', cam=False,
    fx=[('key-press', 'perche', 0.03, 0.14), ('pop', 'regalo3', -0.15, 0.2)])
