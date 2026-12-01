# Essenza d'Oriente, offerte di Natale (loop): "Dieci per cento di sconto. Più cinque euro in regalo per la prossima volta."
# Facts from the client: Christmas offer = 10% off the massage + 5 euro to use on the next visit. Treatments as on the site.
# No discounted prices shown (conditions not specified), no medical claims.
import sys
sys.path.insert(0, '../../eo-kit'); sys.path.insert(0, '.')
from kit import *
from xmas import snow, tcard
from times import T
R = Reel(T)
add = R.add
snow(R)
V0 = 4.0
D9 = round(T['END'] - T['perche'], 3)
RATE = (1.16 - 1.06) / T['piu']
COUPON = lambda i, top, big, small_: (f'<div class="cp" id="{i}" style="top:{top}px"><b>{big}</b><div><span>{small_}</span></div></div>')
CP_CSS = f'''
    .cp {{ position: absolute; left: 110px; width: 860px; height: 300px; border-radius: 36px; background: {PAPER}; display: flex; align-items: center; gap: 36px; padding: 0 50px;
           box-shadow: 0 40px 90px -30px rgba(0,0,0,0.6); opacity: 0; border: 4px dashed {ORO}; }}
    .cp b {{ flex: none; font: 500 150px/1 Fraunces; letter-spacing: -0.03em; color: {CUORE}; }}
    .cp span {{ display: block; font: italic 500 56px/1.1 Fraunces; color: {INK}; }}'''

# 1. "Dieci per cento di sconto." (real massage, a huge -10%)
add('o1', 'start', 'piu', f'''      {vid('a-v', 'clip1.mp4', T['piu'], V0)}
      <div id="a-n" style="position:absolute;left:0;right:0;top:330px;text-align:center;font:500 320px/1 Fraunces;letter-spacing:-0.04em;color:#EAD9A0;text-shadow:0 20px 60px rgba(0,0,0,0.5)">−10%</div>
      {zone(ln('a-l1', 'di sconto', 't-di cream', 'font-size:130px'), top=780)}''', '''    tl.fromTo("#a-v-w", { scale: 1.16 }, { scale: 1.06, duration: DUR, ease: "none" }, 0);
    tl.fromTo("#a-n", { scale: 1.15 }, { scale: 1, duration: 0.5, ease: "expo.out" }, 0);
    rise(tl, "#a-l1", «sconto» - 0.2);
    exit(tl, "#o1-st", "U", DUR - 0.18);''', cam=False,
    fx=[('impact-bass-1', 'start', 0.0, 0.22), ('sparkle', 'start', 0.05, 0.16), ('key-press', 'sconto', -0.2, 0.14), ('whoosh', 'piu', -0.2, 0.22)])

# 2. "Più cinque euro in regalo per la prossima volta." (a coupon tears in)
add('o2', 'piu', 'sono', f'''      {zone(ln('b-l1', 'in più', 't-sans mut', 'font-size:80px'), top=330)}
      {COUPON('b-c', 520, '+5€', 'in regalo per la<br>prossima volta')}''', '''    enter(tl, "#o2-st", "U");
    rise(tl, "#b-l1", 0.03);
    tl.fromTo("#b-c", { opacity: 0, scale: 0.4, rotation: -12 }, { opacity: 1, scale: 1, rotation: -3, duration: 0.45, ease: "back.out(2)" }, «cinque» - 0.2);
    tl.fromTo("#b-c", { y: 0 }, { y: -16, duration: 0.6, yoyo: true, repeat: 2, ease: "sine.inOut", immediateRender: false }, «cinque» + 0.4);
    exit(tl, "#o2-st", "Z", DUR - 0.16);''', CP_CSS,
    fx=[('key-press', 'piu', 0.03, 0.14), ('pop', 'cinque', -0.2, 0.26), ('sparkle', 'volta', -0.4, 0.16), ('whoosh', 'sono', -0.2, 0.22)])

# 3. "Sono le offerte di Natale di Essenza d'Oriente." (gift still-life, the brand)
add('o3', 'sono', 'dicembre', f'''      {vid('c-v', 'xstill.mp4', T['dicembre'] - T['sono'], 0.0, 'full')}
      {zone(ln('c-l1', 'le offerte di', 't-sans cream', 'font-size:80px'), ln('c-l2', 'Natale', 't-di split', 'font-size:230px;color:#EAD9A0', mt=-30), top=360)}
      {lockup('c-lock', 1060, full=False)}''', '''    enter(tl, "#o3-st", "Z");
    tl.fromTo("#c-v-w", { scale: 1.18 }, { scale: 1.05, duration: DUR, ease: "none" }, 0);
    rise(tl, "#c-l1", «offerte» - 0.2);
    flip(tl, "#c-l2", «offerte» + 0.3, 0.035);
    tl.fromTo("#c-lock", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }, «offerte» + 0.9);
    exit(tl, "#o3-st", "L", DUR - 0.18);''', cam=False,
    fx=[('key-press', 'offerte', -0.2, 0.14), ('pop', 'offerte', 0.3, 0.24), ('sparkle', 'offerte', 0.9, 0.16), ('whoosh', 'dicembre', -0.2, 0.22)])

# 4. "Dicembre è il mese più pieno dell'anno. Regali," (the busy Christmas street)
add('o4', 'dicembre', 'cene', f'''      {vid('d-v', 'xstreet.mp4', T['cene'] - T['dicembre'], 0.0, 'low')}
      {zone(ln('d-l1', 'dicembre', 't-di cream', 'font-size:170px'), ln('d-l2', 'il mese più pieno', 't-sans', 'font-size:72px;color:#D6E6C0', mt=-22), top=330)}
      <div class="chip" id="d-c1" style="left:0;right:0;margin:0 auto;width:fit-content;top:1180px;font-size:80px;padding:28px 60px">regali</div>''', '''    enter(tl, "#o4-st", "L");
    tl.fromTo("#d-v-w", { scale: 1.2 }, { scale: 1.05, duration: DUR, ease: "none" }, 0);
    rise(tl, "#d-l1", 0.03); rise(tl, "#d-l2", 0.6);
    pop(tl, "#d-c1", «regali» - 0.1);''', cam=False,
    fx=[('key-press', 'dicembre', 0.03, 0.14), ('pop', 'regali', -0.1, 0.22)])

# 4b. "cene, corse." (two quick tags on paper)
add('o4b', 'cene', 'corpo', f'''      <div class="chip" id="d2-c2" style="left:0;right:0;margin:0 auto;width:fit-content;top:620px;font-size:110px;padding:34px 80px;background:{ORO}">cene</div>
      <div class="chip" id="d2-c3" style="left:0;right:0;margin:0 auto;width:fit-content;top:960px;font-size:110px;padding:34px 80px;background:{CUORE};color:{PAPER}">corse</div>''', '''    pop(tl, "#d2-c2", 0.0); pop(tl, "#d2-c3", «corse» - 0.15);
    tl.fromTo("#d2-c3", { x: -24 }, { x: 24, duration: 0.07, yoyo: true, repeat: 7, ease: "sine.inOut", immediateRender: false }, «corse» + 0.25);
    exit(tl, "#o4b-st", "U", DUR - 0.18);''',
    fx=[('pop', 'cene', 0.0, 0.22), ('pop', 'corse', -0.15, 0.22), ('typing', 'corse', 0.25, 0.12), ('whoosh', 'corpo', -0.2, 0.22)])

# 5. "E il corpo se lo ricorda. Il collo si irrigidisce," (tired at the desk)
add('o5', 'corpo', 'spalle', f'''      {vid('e-v', 'desk.mp4', T['spalle'] - T['corpo'], 0.0, 'low')}
      {zone(ln('e-l1', 'e il corpo', 't-sans cream', 'font-size:80px'), ln('e-l2', 'se lo ricorda', 't-di cream', 'font-size:140px', mt=-24), top=330)}
      <div class="chip" id="e-c1" style="left:0;right:0;margin:0 auto;width:fit-content;top:1200px;font-size:66px">collo rigido</div>''', '''    enter(tl, "#o5-st", "U");
    tl.fromTo("#e-v-w", { scale: 1.2 }, { scale: 1.06, duration: DUR, ease: "none" }, 0);
    rise(tl, "#e-l1", 0.03); rise(tl, "#e-l2", 0.4);
    pop(tl, "#e-c1", «collo» - 0.1);''', cam=False,
    fx=[('key-press', 'corpo', 0.03, 0.14), ('ping', 'collo', -0.1, 0.14)])

# 5b. "le spalle salgono, e la sera sei a pezzi." (late on the phone)
add('o5b', 'spalle', 'per', f'''      {vid('e2-v', 'phone.mp4', T['per'] - T['spalle'], 0.4, 'low')}
      <div class="chip" id="e2-c2" style="left:0;right:0;margin:0 auto;width:fit-content;top:420px;font-size:72px">spalle su</div>
      {zone(ln('e2-l1', 'la sera', 't-sans cream', 'font-size:80px'), ln('e2-l2', 'sei a pezzi', 't-di', 'font-size:170px;color:#EAD9A0', mt=-24), top=1080)}''', '''    tl.fromTo("#e2-v-w", { scale: 1.2 }, { scale: 1.06, duration: DUR, ease: "none" }, 0);
    pop(tl, "#e2-c2", 0.0);
    tl.fromTo("#e2-c2", { y: 0 }, { y: -40, duration: 0.3, ease: "back.out(2)" }, 0.3);
    rise(tl, "#e2-l1", «sera» - 0.2); rise(tl, "#e2-l2", «sera» + 0.3);
    exit(tl, "#o5b-st", "Z", DUR - 0.16);''', cam=False,
    fx=[('ping', 'spalle', 0.0, 0.14), ('key-press', 'sera', -0.2, 0.14), ('impact-bass-1', 'sera', 0.4, 0.14), ('whoosh', 'per', -0.2, 0.22)])

# 6. "Per questo, per Natale, prenoti il tuo massaggio con il 10% di sconto. E alla fine ti regaliamo 5 euro da usare la volta dopo." (the two coupons)
add('o6', 'per', 'oli', f'''      {zone(ln('f-l1', 'per Natale', 't-di', 'font-size:150px'), top=300)}
      {COUPON('f-c1', 620, '−10%', 'sul tuo<br>massaggio')}
      {COUPON('f-c2', 980, '+5€', 'da usare<br>la volta dopo')}''', '''    enter(tl, "#o6-st", "Z");
    rise(tl, "#f-l1", 0.03);
    tl.fromTo("#f-c1", { opacity: 0, x: -1100, rotation: -10 }, { opacity: 1, x: 0, rotation: -2, duration: 0.45, ease: "back.out(1.6)" }, «dieci2» - 0.3);
    tl.fromTo("#f-c2", { opacity: 0, x: 1100, rotation: 10 }, { opacity: 1, x: 0, rotation: 2, duration: 0.45, ease: "back.out(1.6)" }, «cinque2» - 0.3);
    tl.fromTo("#f-c2", { scale: 1 }, { scale: 1.06, duration: 0.15, yoyo: true, repeat: 1, immediateRender: false }, «volta2»);
    exit(tl, "#o6-st", "L", DUR - 0.18);''', CP_CSS,
    fx=[('key-press', 'per', 0.03, 0.14), ('whoosh-short', 'dieci2', -0.3, 0.2), ('pop', 'dieci2', 0.0, 0.22), ('whoosh-short', 'cinque2', -0.3, 0.2), ('pop', 'cinque2', 0.0, 0.22), ('sparkle', 'volta2', 0.0, 0.16), ('whoosh', 'oli', -0.2, 0.22)])

# 7. "Massaggio con oli essenziali, per cervicale e schiena. Tuina Shiatsu, lungo i meridiani. Riflessologia plantare. O un'ora e mezza di massaggio Spa." (the menu over real footage)
add('o7', 'oli', 'scrivici', f'''      {vid('g-v', 'clip2.mp4', T['scrivici'] - T['oli'], 0.0, 'full')}
      {zone(ln('g-l1', 'scegli il tuo', 't-di cream', 'font-size:130px'), top=260)}
      {tcard('g-c1', 110, 560, 'Oli essenziali', 'cervicale e schiena · 60 min')}
      {tcard('g-c2', 110, 760, 'Tuina Shiatsu', 'lungo i meridiani · 50 min')}
      {tcard('g-c3', 110, 960, 'Riflessologia plantare', 'punti riflessi del piede · 40 o 60 min')}
      {tcard('g-c4', 110, 1160, 'Massaggio Spa', 'corpo completo · 90 min')}''', '''    enter(tl, "#o7-st", "L");
    tl.fromTo("#g-v-w", { scale: 1.2 }, { scale: 1.05, duration: DUR, ease: "none" }, 0);
    rise(tl, "#g-l1", 0.03);
    tl.fromTo("#g-c1", { x: -1100 }, { x: 0, duration: 0.4, ease: "back.out(1.4)" }, 0.1);
    tl.fromTo("#g-c2", { x: 1100 }, { x: 0, duration: 0.4, ease: "back.out(1.4)" }, «tuina» - 0.3);
    tl.fromTo("#g-c3", { x: -1100 }, { x: 0, duration: 0.4, ease: "back.out(1.4)" }, «riflesso» - 0.3);
    tl.fromTo("#g-c4", { x: 1100 }, { x: 0, duration: 0.4, ease: "back.out(1.4)" }, «mezza» - 0.6);
    exit(tl, "#o7-st", "Z", DUR - 0.16);''', cam=False,
    fx=[('whoosh-short', 'oli', 0.1, 0.2), ('whoosh-short', 'tuina', -0.3, 0.2), ('whoosh-short', 'riflesso', -0.3, 0.2), ('whoosh-short', 'mezza', -0.6, 0.2), ('whoosh', 'scrivici', -0.2, 0.22)])

# 8. "Scrivici su WhatsApp, e prenota il tuo momento."
add('o8', 'scrivici', 'perche', f'''      {zone(ln('h-l1', 'prenota il tuo', 't-sans cream', 'font-size:80px'), ln('h-l2', 'momento', 't-di split', 'font-size:200px;color:#EAD9A0', mt=-30), top=360)}
      {wa('h-wa', 820)}
      <div id="h-info" style="position:absolute;left:0;right:0;top:1030px;text-align:center;color:{PAPER}">
        <div style="font:500 46px/1.3 Jost">Via San Lorenzo 46 · Alessandria</div>
        <div style="font:500 40px/1.3 Jost;opacity:0.75;margin-top:8px">tutti i giorni · 9:30 – 22:30</div>
        <div style="font:400 30px/1.3 Jost;opacity:0.6;margin-top:60px">Trattamenti olistici per il benessere, non prestazioni sanitarie.</div>
      </div>''', '''    enter(tl, "#o8-st", "Z");
    rise(tl, "#h-l1", 0.03);
    flip(tl, "#h-l2", 0.4, 0.03);
    tl.fromTo("#h-wa", { opacity: 1, y: 460, scale: 1 }, { y: 0, scale: 1.14, duration: 0.4, ease: "back.out(1.6)" }, 0.05);
    tl.fromTo("#h-info", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.35, ease: "expo.out" }, 0.4);
    tl.fromTo("#h-wa", { scale: 1.14 }, { scale: 1.24, duration: 0.14, yoyo: true, repeat: 1, immediateRender: false }, 1.2);''', ink=True,
    fx=[('impact-bass-1', 'scrivici', 0.02, 0.2), ('pop', 'scrivici', 0.1, 0.24), ('ping', 'scrivici', 1.2, 0.16), ('whoosh', 'perche', -0.2, 0.22)])

# 9. loop: "Perché a Natale, ricordati..." -> "Dieci per cento di sconto."
add('o9', 'perche', 'END', f'''      {vid('z-v', 'clip1.mp4', D9, round(V0 - D9, 3))}
      {zone(ln('z-l1', 'perché a Natale', 't-sans cream', 'font-size:84px'), ln('z-l2', 'ricordati…', 't-di', 'font-size:170px;color:#EAD9A0', mt=-24), top=340)}''', f'''    enter(tl, "#o9-st", "U");
    tl.fromTo("#z-v-w", {{ scale: {1.16 + RATE * D9:.4f} }}, {{ scale: 1.16, duration: DUR, ease: "none" }}, 0);
    rise(tl, "#z-l1", 0.03);
    rise(tl, "#z-l2", «natale3» + 0.3);''', cam=False,
    fx=[('key-press', 'perche', 0.03, 0.14), ('pop', 'natale3', 0.3, 0.2)])
