# Essenza d'Oriente, calendario dell'Avvento (loop): "Ventiquattro giorni. Ventiquattro sorprese."
# Facts from the client: every day until Christmas a small, different offer for new clients. The single offers are not named
# (the client will reveal them day by day), so the video never shows a specific discount.
import sys
sys.path.insert(0, '../../eo-kit'); sys.path.insert(0, '.')
from kit import *
from xmas import snow, calendar, CAL_CSS
from times import T
R = Reel(T)
add = R.add
snow(R)
TITLE = lambda i: f'<div id="{i}" style="position:absolute;left:0;right:0;top:270px;text-align:center;color:{PAPER}"><div style="font:500 230px/0.95 Fraunces;letter-spacing:-0.04em;color:#EAD9A0">24</div><div style="font:italic 500 92px/1.1 Fraunces">giorni · sorprese</div></div>'
ALL = ', '.join(f'"#@-d{n}"' for n in range(1, 25))

# 1. "Ventiquattro giorni. Ventiquattro sorprese." (the advent calendar, doors shimmering)
add('v1', 'start', 'questanno', f'''      {TITLE('a-t')}
      {calendar('a', 150, 720, 780, 4, 6)}''', '''    tl.fromTo("#a-t", { scale: 1.08 }, { scale: 1, duration: 0.5, ease: "expo.out" }, 0);
    tl.fromTo([''' + ALL.replace('@', 'a') + '''], { rotationY: 0 }, { rotationY: -70, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out", stagger: { each: 0.04, from: "center" } }, «sorprese» - 0.6);
    exit(tl, "#v1-st", "U", DUR - 0.18);''', CAL_CSS, ink=True, cam=False,
    fx=[('impact-bass-1', 'start', 0.0, 0.2), ('sparkle', 'start', 0.05, 0.16), ('pop', 'giorni', -0.2, 0.2), ('click-soft', 'sorprese', -0.6, 0.2), ('click-soft', 'sorprese', -0.3, 0.2), ('click-soft', 'sorprese', 0.0, 0.2), ('whoosh', 'questanno', -0.2, 0.22)])

# 2. "Quest'anno Essenza d'Oriente ha il suo calendario dell'Avvento." (gift footage, the brand)
add('v2', 'questanno', 'ogni', f'''      {vid('b-v', 'xbox.mp4', T['ogni'] - T['questanno'], 0.0, 'full')}
      {lockup('b-lock', 330, full=False)}
      {zone(ln('b-l1', 'il calendario', 't-sans cream', 'font-size:80px'), ln('b-l2', 'dell’Avvento', 't-di split', 'font-size:180px;color:#EAD9A0', mt=-28), top=980)}''', '''    enter(tl, "#v2-st", "U");
    tl.fromTo("#b-v-w", { scale: 1.2 }, { scale: 1.05, duration: DUR, ease: "none" }, 0);
    tl.fromTo("#b-lock", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }, 0.1);
    rise(tl, "#b-l1", «calendario» - 0.3);
    flip(tl, "#b-l2", «calendario» + 0.3, 0.03);''', cam=False,
    fx=[('sparkle', 'questanno', 0.1, 0.16), ('key-press', 'calendario', -0.3, 0.14), ('pop', 'calendario', 0.3, 0.22), ('whoosh', 'ogni', -0.2, 0.22)])

# 3. "Ogni giorno, fino a Natale, una piccola offerta diversa." (today's door opens on a question mark)
add('v3', 'ogni', 'pensata', f'''      {zone(ln('c-l1', 'ogni giorno', 't-di cream', 'font-size:150px'), ln('c-l2', 'fino a Natale', 't-sans', 'font-size:72px;color:#D6E6C0', mt=-22), top=280)}
      {calendar('c', 150, 720, 780, 4, 6, today=1)}
      <div class="chip" id="c-o" style="left:0;right:0;margin:0 auto;width:fit-content;top:1720px;background:{ORO};font-size:56px">un’offerta diversa</div>''', '''    enter(tl, "#v3-st", "U");
    rise(tl, "#c-l1", 0.03); rise(tl, "#c-l2", «natale» - 0.3);
    tl.fromTo("#c-d1", { rotationY: 0 }, { rotationY: -160, duration: 0.6, ease: "power3.inOut" }, «offerta» - 0.7);
    pop(tl, "#c-o", «offerta» - 0.2);
    exit(tl, "#v3-st", "Z", DUR - 0.16);''', CAL_CSS, ink=True,
    fx=[('key-press', 'ogni', 0.03, 0.14), ('click', 'offerta', -0.7, 0.3), ('sparkle', 'offerta', -0.4, 0.18), ('pop', 'offerta', -0.2, 0.22), ('whoosh', 'pensata', -0.2, 0.22)])

# 4. "Ed è pensata per chi non è mai venuto da noi. Non hai mai provato un massaggio orientale?"
add('v4', 'pensata', 'questo', f'''      <div class="chip" id="d-b" style="left:0;right:0;margin:0 auto;width:fit-content;top:330px;background:{CUORE};color:{PAPER};font-size:60px;padding:24px 52px">nuovi clienti</div>
      {zone(ln('d-l1', 'per chi non è mai', 't-sans mut', 'font-size:76px'), ln('d-l2', 'venuto da noi', 't-di', 'font-size:150px', mt=-24), top=520)}
      {zone(ln('d-l3', 'mai provato un', 't-sans mut', 'font-size:76px'), ln('d-l4', 'massaggio orientale?', 't-di', 'font-size:118px;color:#2C5138', mt=-20), top=1020)}''', '''    enter(tl, "#v4-st", "Z");
    pop(tl, "#d-b", 0.05);
    rise(tl, "#d-l1", 0.4); rise(tl, "#d-l2", «mai» - 0.2);
    rise(tl, "#d-l3", «non2» - 0.1); rise(tl, "#d-l4", «massaggio» - 0.15);''',
    fx=[('pop', 'pensata', 0.05, 0.22), ('key-press', 'mai', -0.2, 0.14), ('key-press', 'non2', -0.1, 0.14), ('pop', 'massaggio', -0.1, 0.2), ('whoosh', 'questo', -0.2, 0.22)])

# 5. "Questo è il momento giusto. Un'ora in cui il telefono resta spento, le spalle si sciolgono, e finalmente respiri." (real massage footage)
add('v5', 'questo', 'lofferta', f'''      {vid('e-v', 'clip2.mp4', T['lofferta'] - T['questo'], 0.0)}
      {zone(ln('e-l1', 'il momento', 't-d cream', 'font-size:150px'), ln('e-l2', 'giusto', 't-di split', 'font-size:170px;color:#EAD9A0', mt=-30), top=330)}
      <div class="chip" id="e-c1" style="left:0;right:0;margin:0 auto;width:fit-content;top:1100px;font-size:62px">telefono spento</div>
      <div class="chip" id="e-c2" style="left:0;right:0;margin:0 auto;width:fit-content;top:1260px;font-size:62px;background:{SALVIA}">spalle sciolte</div>
      <div class="chip" id="e-c3" style="left:0;right:0;margin:0 auto;width:fit-content;top:1420px;font-size:62px;background:{ORO}">finalmente respiri</div>''', '''    enter(tl, "#v5-st", "Z");
    tl.fromTo("#e-v-w", { scale: 1.2 }, { scale: 1.04, duration: DUR, ease: "none" }, 0);
    rise(tl, "#e-l1", 0.03); flip(tl, "#e-l2", 0.5, 0.03);
    pop(tl, "#e-c1", «telefono» - 0.1); pop(tl, "#e-c2", «spalle» - 0.1); pop(tl, "#e-c3", «respiri» - 0.6);
    exit(tl, "#v5-st", "U", DUR - 0.18);''', cam=False,
    fx=[('key-press', 'questo', 0.03, 0.14), ('pop', 'questo', 0.5, 0.2), ('ping', 'telefono', -0.1, 0.14), ('ping', 'spalle', -0.1, 0.14), ('sparkle', 'respiri', -0.6, 0.16), ('whoosh', 'lofferta', -0.2, 0.22)])

# 6. "L'offerta cambia ogni giorno, e la scopri solo aprendo la casella del giorno." (a door opens)
add('v6', 'lofferta', 'seguici', f'''      {zone(ln('f-l1', 'cambia', 't-sans cream', 'font-size:80px'), ln('f-l2', 'ogni giorno', 't-di', 'font-size:160px;color:#EAD9A0', mt=-24), top=280)}
      {calendar('f', 150, 720, 780, 4, 6, today=2)}
      {zone(ln('f-l3', 'apri la casella', 't-di cream', 'font-size:100px'), top=1690)}''', '''    enter(tl, "#v6-st", "U");
    gsap.set("#f-d1", { rotationY: -160 });
    rise(tl, "#f-l1", 0.03); rise(tl, "#f-l2", 0.35);
    tl.fromTo("#f-d2", { rotationY: 0 }, { rotationY: -160, duration: 0.6, ease: "power3.inOut" }, «casella» - 0.5);
    rise(tl, "#f-l3", «scopri» - 0.1);
    exit(tl, "#v6-st", "Z", DUR - 0.16);''', CAL_CSS, ink=True,
    fx=[('key-press', 'lofferta', 0.03, 0.14), ('key-press', 'scopri', -0.1, 0.14), ('click', 'casella', -0.5, 0.3), ('sparkle', 'casella', -0.2, 0.18), ('whoosh', 'seguici', -0.2, 0.22)])

# 7. "Seguici: ogni giorno ti sveliamo quella nuova." (a follow button gets tapped, the bell rings)
BELL = f'<svg viewBox="0 0 24 24" width="120" height="120"><path d="M12 2 C8 2 6 5 6 9 V14 L4 17 H20 L18 14 V9 C18 5 16 2 12 2 Z M10 19 a2 2 0 0 0 4 0 Z" fill="{ORO}"/></svg>'
add('v7', 'seguici', 'ese', f'''      {zone(ln('g-l1', 'Seguici', 't-di split', 'font-size:220px'), top=380)}
      <div id="g-btn" data-layout-allow-overlap style="position:absolute;left:290px;top:800px;width:500px;height:150px;border-radius:40px;background:#0095F6;color:#fff;font:600 64px/150px Jost;text-align:center"><span id="g-a" style="position:absolute;left:0;right:0">Segui</span><span id="g-b" style="position:absolute;left:0;right:0;opacity:0;color:#142019">Segui già</span></div>
      <div id="g-bell" data-layout-allow-overlap style="position:absolute;left:480px;top:1030px">{BELL}</div>
      {zone(ln('g-l2', 'ogni giorno una nuova', 't-sans mut', 'font-size:62px'), top=1220)}''', '''    enter(tl, "#v7-st", "Z");
    flip(tl, "#g-l1", 0.02, 0.03);
    tl.fromTo("#g-btn", { opacity: 0, y: 200 }, { opacity: 1, y: 0, duration: 0.35, ease: "back.out(1.6)" }, 0.15);
    tl.to("#g-btn", { scale: 0.92, duration: 0.08, yoyo: true, repeat: 1 }, 0.8);
    tl.to("#g-btn", { backgroundColor: "#EFEFEF", color: "#142019", duration: 0.05 }, 0.9);
    tl.to("#g-a", { opacity: 0, duration: 0.05 }, 0.9); tl.to("#g-b", { opacity: 1, duration: 0.05 }, 0.9);
    tl.fromTo("#g-bell", { rotation: -20, transformOrigin: "50% 10%" }, { rotation: 20, duration: 0.09, yoyo: true, repeat: 7, ease: "sine.inOut" }, «sveliamo» - 0.1);
    rise(tl, "#g-l2", «sveliamo» - 0.1);''',
    fx=[('pop', 'seguici', 0.02, 0.22), ('click', 'seguici', 0.8, 0.32), ('ping', 'sveliamo', -0.1, 0.18)])

# 8. "E se conosci qualcuno che ne ha bisogno, mandagli questo video." (a send button, the video flies away)
PLANE = f'<svg viewBox="0 0 24 24" width="200" height="200"><path d="M2 11 L22 3 L15 21 L11.5 13.5 Z" fill="{PAPER}" stroke="{ORO}" stroke-width="1.2" stroke-linejoin="round"/><path d="M11.5 13.5 L22 3" stroke="{ORO}" stroke-width="1.2"/></svg>'
add('v8', 'ese', 'essenza', f'''      {zone(ln('h-l1', 'mandalo a chi', 't-sans cream', 'font-size:80px'), ln('h-l2', 'ne ha bisogno', 't-di', 'font-size:150px;color:#EAD9A0', mt=-24), top=360)}
      <div id="h-pl" data-layout-allow-overlap style="position:absolute;left:440px;top:900px">{PLANE}</div>''', '''    enter(tl, "#v8-st", "U");
    rise(tl, "#h-l1", 0.03); rise(tl, "#h-l2", «mandagli» - 1.2);
    tl.fromTo("#h-pl", { scale: 0, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.35, ease: "back.out(2)" }, 0.3);
    tl.to("#h-pl", { x: 700, y: -800, rotation: 20, scale: 0.4, duration: 0.6, ease: "power2.in" }, «mandagli» + 0.3);''', ink=True,
    fx=[('key-press', 'ese', 0.03, 0.14), ('pop', 'ese', 0.3, 0.2), ('whoosh-cinematic', 'mandagli', 0.3, 0.14), ('whoosh', 'essenza', -0.2, 0.22)])

# 9. "Essenza d'Oriente, via San Lorenzo 46, Alessandria." (lockup over real footage, WhatsApp)
add('v9', 'essenza', 'perche', f'''      {vid('i-v', 'clip3.mp4', T['perche'] - T['essenza'], 0.4, 'full')}
      {lockup('i-lock', 380, full=True)}
      {wa('i-wa', 1180)}''', '''    enter(tl, "#v9-st", "U");
    tl.fromTo("#i-v-w", { scale: 1.2 }, { scale: 1.06, duration: DUR, ease: "none" }, 0);
    tl.fromTo("#i-lock", { opacity: 0, y: 90, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "expo.out" }, 0.04);
    tl.fromTo("#i-wa", { opacity: 0, y: 200 }, { opacity: 1, y: 0, duration: 0.4, ease: "back.out(1.6)" }, 0.6);
    exit(tl, "#v9-st", "U", DUR - 0.18);''', cam=False,
    fx=[('impact-bass-1', 'essenza', 0.04, 0.18), ('sparkle', 'essenza', 0.1, 0.14), ('pop', 'essenza', 0.6, 0.22), ('whoosh', 'perche', -0.2, 0.22)])

# 10. loop: "Perché da oggi, ogni giorno..." -> back to the closed calendar of the opening
add('v10', 'perche', 'END', f'''      {calendar('z', 150, 720, 780, 4, 6)}
      {TITLE('z-t')}
      {zone(ln('z-l1', 'da oggi, ogni giorno…', 't-di cream', 'font-size:96px'), top=1640)}''', '''    enter(tl, "#v10-st", "U");
    tl.fromTo("#z-t", { opacity: 0 }, { opacity: 1, duration: 0.3 }, DUR - 0.45);
    tl.fromTo("#z-t", { scale: 1.3 }, { scale: 1.08, duration: 0.45, ease: "power2.out" }, DUR - 0.45);
    rise(tl, "#z-l1", 0.05);
    tl.to("#z-l1", { opacity: 0, duration: 0.2 }, DUR - 0.3);''', CAL_CSS, ink=True, cam=False,
    fx=[('key-press', 'perche', 0.05, 0.14), ('sparkle', 'oggi', 0.2, 0.14)])
