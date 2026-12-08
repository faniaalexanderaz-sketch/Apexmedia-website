# apex-gennaio: "A gennaio la sua agenda era vuota. Quest'anno è piena fino a febbraio. E non ha speso un euro in pubblicità. Le sono bastati tre messaggi su WhatsApp."
# Triple hook (context -> reversal -> curiosity), the slow month, the three WhatsApp messages typed on a phone, the example maths
# (300 messages, 1 in 10 replies, 30 bookings x 40 = 1.200, labelled ESEMPIO), a comment question, keyword GENNAIO and a loop line.
# No study is quoted: "gennaio è uno dei mesi più lenti" is said for many salons, not as a statistic. A cut every 1-2 seconds, a sound on every cut.
import sys
sys.path.insert(0, '.'); sys.path.insert(0, '../../apex-kit')
from kit import *
from ui import keyboard, keys_js, commentbar, commentbar_js, dmcard, progress, progress_js, KBCSS
from flat import *
from times import T
BED = 0.07; ROOT = CREAM
CSS2 = FLATCSS + f'''
    .chat {{ position: absolute; left: 0; right: 0; top: 170px; bottom: 0; background: #ece5dd; }}
    .ct {{ position: absolute; left: 0; right: 0; height: 120px; border-bottom: 4px solid rgba(27,27,31,0.08); }}
'''
R = Reel(T, CSS2, grounds=GROUNDS)
add = R.add

def chatphone(p, x, y, w, name, bubbles, col=PINK):
    """a WhatsApp phone; bubbles = [(id, html, top, me)] placed inside the chat area"""
    inner = wahead(name, col) + '<div class="chat"></div>' + ''.join(bubble(i, h, 26 if not me else 80, 170 + t, w - 130, me, 54) for i, h, t, me in bubbles)
    return phone(p, x, y, w, inner)

def msgcard(p, n, col):
    """MESSAGGIO n: a big title card"""
    return (f'''      {Sm(f'{p}-s', 'messaggio', 560, 100, INK)}
      <div class="num" id="{p}-n" style="left:395px;top:720px;width:290px;height:290px;font-size:190px;line-height:270px;background:{col}">{n}</div>
      {bubble(f'{p}-b', '', 180, 1120, 720, True, 40, 1, False).replace('min-height:0', '')}''')
def msgjs(p):
    return J(f'#{p}-s', 'slam', 0.0) + J(f'#{p}-n', 'spin', 0.05, 0.36) + J(f'#{p}-b', 'up', 0.15)

# ================================================================ TRIPLE HOOK
def hookset(p):
    return agenda(f'{p}-ag', 160, 560, 760, 7, 'GENNAIO', TEAL) + qmark(f'{p}-q', 820, 1350, 0.8, CORAL, 12)
HK = ''.join(f'    tl.set("#{{p}}-ag-r{k}", {{ scaleX: 0 }}, 0);\n' for k in range(7))
# 1. CONTEXT: "A gennaio la sua agenda era vuota." (an empty planner, crash zoom, VUOTA slams)
add('g01', 'start', 'questanno', f'''      <div id="a-w" data-layout-allow-overlap style="position:absolute;inset:0;transform-origin:50% 50%">{hookset('a')}</div>
      {Hd('a-t', 'A <span class="hl">GENNAIO</span>', 250, 150)}
      {stk('a-k', 'VUOTA', 250, 1000, RED, '#fff', -8, 190)}''', HK.replace('{p}', 'a') + '''    tl.fromTo("#a-w", { scale: 1.35, rotation: -4 }, { scale: 1, rotation: 0, duration: 0.7, ease: "expo.out" }, 0);
    punch(tl, "#a-t", 0.0, 1.1);
    tl.fromTo("#a-q", { rotation: -20 }, { rotation: 20, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: 5 }, 0);
    stamp(tl, "#a-k", «vuota» - 0.1, -8);
    shake(tl, "#a-w", «vuota» + 0.12, 14);''', ground='cream', cam=False,
    fx=[('hit', 'start', 0.0, 0.5), ('whoosh', 'start', 0.0, 0.3), ('flutter', 'start', 0.1, 0.3), ('tick', 'agenda', 0.0, 0.2), ('stamp', 'vuota', -0.1, 0.5)])

# 2. REVERSAL: "Quest'anno è piena fino a febbraio." (the rows fill in a burst, PIENA)
add('g02', 'questanno', 'non', f'''      {Sm('b-s', "quest'anno", 250, 80, GREY)}
      {agenda('b-ag', 160, 400, 760, 7, 'GENNAIO', TEAL)}
      {stk('b-k', 'PIENA', 270, 880, GRN, '#fff', 6, 190)}
      {tag('b-g', 'FINO A FEBBRAIO', 330, 1460, INK, -3)}''', J('#b-s', 'up', 0.0) + ''.join(f'    tl.fromTo("#b-ag-r{k}", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.16, ease: "power3.out" }}, «piena» - 0.6 + {k * 0.07:.2f});\n' for k in range(7))
    + '    stamp(tl, "#b-k", «piena» + 0.05, 6);\n' + J('#b-g', 'pop', '«febbraio» - 0.15'), ground='cream',
    fx=[('swoosh', 'questanno', 0.0, 0.22)] + [('pop', 'piena', -0.6 + k * 0.07, 0.14) for k in range(7)] + [('stamp', 'piena', 0.05, 0.45), ('ding', 'febbraio', -0.15, 0.25)])

# 3. "E non ha speso un euro in pubblicità." (0€, the ad crossed out)
add('g03', 'non', 'sono', f'''      {Sm('c-s', 'speso in pubblicità', 300, 76, 'rgba(255,255,255,0.8)')}
      {Hd('c-t', '0€', 460, 420, SUN)}
      {stk('c-a', 'ADS', 640, 1080, '#fff', GREY, 8, 110, 1)}
      {cross('c-x', 620, 960, 330)}''', J('#c-s', 'up', 0.0) + J('#c-t', 'slam', '«speso» - 0.05') + J('#c-a', 'pop', 0.4) + '    draw(tl, "#c-x", «pubblicita» - 0.1, 0.2);', ground='navy', mq='0€',
    fx=[('thud', 'speso', -0.05, 0.35), ('pop', 'non', 0.4, 0.2), ('tear', 'pubblicita', -0.1, 0.35)])

# 4. CURIOSITY: "Le sono bastati tre messaggi su WhatsApp." (a phone, three green bubbles)
add('g04', 'sono', 'resta', f'''      {Hd('d-t', '3 messaggi', 250, 150)}
      {chatphone('d-ph', 220, 480, 640, 'Clienti', [('d-b0', 'Messaggio 1', 40, True), ('d-b1', 'Messaggio 2', 200, True), ('d-b2', 'Messaggio 3', 360, True)], WA)}
      {stk('d-k', 'WhatsApp', 520, 1400, WA, '#fff', -6, 100)}''', J('#d-ph', 'rise', 0.0, 0.4) + '    tl.set("#d-b0, #d-b1, #d-b2", { opacity: 1 }, 0);\n' + J('#d-t', 'slam', '«tre» - 0.1')
    + STAG(['#d-b0', '#d-b1', '#d-b2'], 'pop', '«tre» + 0.1', 0.15) + '    stamp(tl, "#d-k", «whatsapp» - 0.05, -6);', ground='cream',
    fx=[('swipe', 'sono', 0.0, 0.22), ('notif', 'tre', 0.1, 0.25), ('notif', 'tre', 0.25, 0.25), ('notif', 'tre', 0.4, 0.25), ('stamp', 'whatsapp', -0.05, 0.4)])

# 5. "Resta fino alla fine,"
add('g05', 'resta', 'terzo', f'''      {Sm('e-a', 'resta fino', 460, 80, GREY)}
      {Hd('e-b', 'alla <span class="hl">fine.</span>', 550, 180)}
      {progress('e', 900, WA, dark=False)}''', J('#e-b', 'slam', 0.05) + progress_js('e', 0.15, 1.3), ground='cream',
    fx=[('swoosh', 'resta', 0.05, 0.22), ('tick', 'resta', 0.6, 0.2), ('tick', 'resta', 1.0, 0.2)])

# 6. "...perché il terzo è quello che funziona di più." (three bubbles, the third bursts)
add('g06', 'terzo', 'per', f'''      {Hd('f-t', 'il <span style="color:{CORAL}">3°</span>', 280, 200)}
      {''.join(bubble(f'f-b{k}', f'messaggio {k + 1}', 200, 600 + k * 220, 680, True, 56, 1, k != 2) for k in range(3))}
      {burst('f-br', 700, 960, 320)}
      {Hd('f-u', 'funziona di più', 1360, 120, GRN)}''', J('#f-t', 'slam', 0.0) + STAG(['#f-b0', '#f-b1', '#f-b2'], 'L', 0.1, 0.08)
    + '''    tl.fromTo("#f-br", { scale: 0, rotation: 0 }, { scale: 1, rotation: 60, duration: 0.5, ease: "back.out(1.6)", transformOrigin: "50% 50%" }, «funziona» - 0.4);
    tl.to("#f-b0, #f-b1", { opacity: 0.35, duration: 0.2 }, «funziona» - 0.4);
    punch(tl, "#f-b2", «funziona» - 0.35, 1.1);
''' + J('#f-u', 'up', '«funziona» - 0.1'), ground='cream',
    fx=[('hit', 'terzo', 0.0, 0.3), ('swipe', 'terzo', 0.1, 0.2), ('ding', 'funziona', -0.4, 0.25), ('sparkle', 'funziona', -0.1, 0.3)])

# ================================================================ THE SLOW MONTH
# 7. "Per tanti parrucchieri ed estetiste,"
SCI = (f'<svg viewBox="0 0 200 200" width="220" height="220"><g stroke="{INK}" stroke-width="10" fill="none"><circle cx="50" cy="150" r="30" fill="{CORAL}"/><circle cx="150" cy="150" r="30" fill="{CORAL}"/>'
       f'<path d="M68 126 L150 20 M132 126 L50 20" stroke-width="16" stroke-linecap="round"/></g></svg>')
POL = (f'<svg viewBox="0 0 160 240" width="160" height="240"><rect x="50" y="10" width="60" height="80" rx="10" fill="{INK}"/><rect x="20" y="90" width="120" height="140" rx="26" fill="{PINK}" stroke="{INK}" stroke-width="10"/>'
       f'<path d="M45 120 Q40 170 50 200" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.7"/></svg>')
add('g07', 'per', 'gennaio1', f'''      {Sm('g-s', 'per tanti', 280, 80, GREY)}
      <div id="g-i0" data-layout-allow-overlap style="position:absolute;left:170px;top:520px">{SCI}</div>
      <div id="g-i1" data-layout-allow-overlap style="position:absolute;left:720px;top:500px">{POL}</div>
      {stk('g-k0', 'parrucchieri', 90, 870, CORAL, '#fff', -5, 110)}
      {stk('g-k1', 'estetiste', 330, 1110, PINK, INK, 5, 110)}''', J('#g-s', 'up', 0.0) + J('#g-i0', 'spin', '«parrucchieri» - 0.3') + '    stamp(tl, "#g-k0", «parrucchieri» - 0.1, -5);\n'
    + J('#g-i1', 'drop', 0.9, 0.4) + '    stamp(tl, "#g-k1", 1.15, 5);', ground='cream',
    fx=[('swoosh', 'per', 0.0, 0.2), ('snip', 'parrucchieri', -0.3, 0.35), ('stamp', 'parrucchieri', -0.1, 0.4), ('stamp', 'parrucchieri', 1.15 - 0.44, 0.4)])

# 8. "...gennaio è uno dei mesi più lenti." (December tall, January short, a snail crawls)
SNAIL = (f'<svg id="h-sn" viewBox="0 0 260 160" width="260" height="160" data-layout-allow-overlap style="position:absolute;left:120px;top:1350px;overflow:visible">'
         f'<path d="M20 140 H230 Q250 140 246 120 L230 100" fill="{SUN}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
         f'<path d="M236 104 L246 40 M226 104 L214 44" stroke="{INK}" stroke-width="8" stroke-linecap="round"/><circle cx="246" cy="38" r="9" fill="{INK}"/><circle cx="214" cy="42" r="9" fill="{INK}"/>'
         f'<circle cx="120" cy="86" r="62" fill="{CORAL}" stroke="{INK}" stroke-width="9"/><path d="M120 86 m0 -36 a36 36 0 1 1 -30 20 a22 22 0 1 1 26 -6" fill="none" stroke="{INK}" stroke-width="8"/></svg>')
add('g08', 'gennaio1', 'dopo', f'''      {Hd('h-t', 'mesi più <span style="color:{RED}">lenti</span>', 250, 140)}
      <div id="h-b0" data-layout-allow-overlap style="position:absolute;left:220px;top:560px;width:260px;height:700px;background:{TEAL};border:10px solid {INK};border-radius:24px 24px 0 0;box-sizing:border-box;box-shadow:12px 0 0 {INK}"></div>
      <div id="h-b1" data-layout-allow-overlap style="position:absolute;left:600px;top:1040px;width:260px;height:220px;background:{CORAL};border:10px solid {INK};border-radius:24px 24px 0 0;box-sizing:border-box;box-shadow:12px 0 0 {INK}"></div>
      <div style="position:absolute;left:-40px;right:-40px;top:1260px;height:12px;background:{INK}"></div>
      {Sm('h-l0', 'dicembre', 1290, 54, INK, 'left:200px;right:auto;width:300px')}
      {Sm('h-l1', 'gennaio', 1290, 54, CORAL, 'left:580px;right:auto;width:300px')}
      {SNAIL}''', J('#h-b0', 'grow', 0.0) + J('#h-b1', 'grow', '«lenti» - 0.5', 0.3) + J('#h-t', 'slam', '«lenti» - 0.25')
    + '    tl.fromTo("#h-sn", { x: -300 }, { x: 160, duration: DUR, ease: "none" }, 0);', ground='cream',
    fx=[('swoosh', 'gennaio1', 0.0, 0.22), ('pop', 'gennaio1', 0.1, 0.18), ('thud', 'lenti', -0.25, 0.35)])

# 9. "Dopo le feste, la gente rimanda." (an appointment card keeps getting pushed right)
APP = lambda i, x, d, col: (f'<div class="cd" id="{i}" style="left:{x}px;top:760px;width:300px;height:320px;overflow:hidden">'
                            f'<div style="position:absolute;left:0;right:0;top:0;height:90px;background:{col};border-bottom:8px solid {INK};font:800 46px/90px {SF};color:#fff;text-align:center">{d}</div>'
                            f'<div style="position:absolute;left:0;right:0;top:130px;text-align:center;font:800 110px/1 {SF};color:{INK}">✂</div></div>')
add('g09', 'dopo', 'lei', f'''      {Sm('i-s', 'dopo le feste', 260, 76, GREY)}
      {Hd('i-t', 'la gente <span class="hl">rimanda</span>', 360, 130)}
      {APP('i-c', 120, 'LUN', TEAL)}
      {arrow('i-a', 470, 860, 220, 0, INK)}
      {Hd('i-n', 'poi...', 1200, 110, GREY)}''', J('#i-s', 'up', 0.0) + J('#i-c', 'pop', 0.1) + J('#i-t', 'slam', '«rimanda» - 0.15')
    + '''    draw(tl, "#i-a-p", «rimanda» - 0.4, 0.25);
    tl.to("#i-c", { x: 540, rotation: 6, duration: 0.3, ease: "back.in(1.6)" }, «rimanda» - 0.1);
    tl.to("#i-c", { x: 1300, rotation: 14, duration: 0.3, ease: "power3.in" }, «rimanda» + 0.3);
''' + J('#i-n', 'up', '«rimanda» + 0.2'), ground='cream',
    fx=[('swoosh', 'dopo', 0.0, 0.2), ('whoosh-short', 'rimanda', -0.1, 0.25), ('whoosh-short', 'rimanda', 0.3, 0.25)])

# ================================================================ THE CONTACTS
CONTACTS = ['Giulia', 'Sara', 'Elena', 'Marta', 'Chiara', 'Laura', 'Paola', 'Anna', 'Silvia', 'Sofia', 'Irene', 'Valeria']
def rub(p, n=12, months=False):
    rows = ''.join(f'<div class="ct" style="top:{140 + k * 120}px"><div style="position:absolute;left:30px;top:22px;width:76px;height:76px;border-radius:50%;background:{[CORAL, TEAL, SUN, PURP, PINK][k % 5]};border:5px solid {INK}"></div>'
                   f'<div style="position:absolute;left:130px;top:34px;font:700 44px/1 {SF};color:{INK}">{c}</div>'
                   + (f'<div id="{p}-m{k}" style="position:absolute;right:30px;top:38px;font:700 34px/1 {SF};color:{RED}">{[5, 7, 4, 9, 6, 8, 5, 10, 6, 4, 7, 8][k]} mesi fa</div>' if months else '') + '</div>'
                   for k, c in enumerate(CONTACTS[:n]))
    return (f'<div id="{p}-ls" style="position:absolute;left:0;right:0;top:0">{rows}</div>'
            f'<div style="position:absolute;left:0;right:0;top:0;height:120px;background:#fff;border-bottom:6px solid {INK};font:800 50px/150px {SF};color:{INK};padding-left:30px;box-sizing:border-box">Rubrica</div>')
# 10. "Lei invece apre la rubrica." (a phone with the contact list scrolling)
add('g10', 'lei', 'trecento', f'''      {Sm('j-s', 'lei invece apre la', 250, 76, GREY)}
      {Hd('j-t', 'rubrica', 340, 170, CORAL)}
      {phone('j-ph', 240, 620, 600, rub('j'))}''', J('#j-s', 'up', 0.0) + J('#j-ph', 'rise', 0.0, 0.4) + J('#j-t', 'slam', '«rubrica» - 0.15')
    + '    tl.fromTo("#j-ls", { y: 0 }, { y: -500, duration: 0.9, ease: "power2.inOut" }, 0.5);', ground='cream',
    fx=[('swipe', 'lei', 0.0, 0.22), ('pop', 'rubrica', -0.15, 0.2), ('flutter', 'rubrica', 0.0, 0.2)])

# 11. "...300 clienti." (the counter)
add('g11', 'trecento', 'tante', f'''      {Hd('k-n', '<span id="k-v">0</span>', 560, 400, INK)}
      {Sm('k-s', 'clienti', 1000, 110, CORAL)}
      {''.join(person(f'k-p{k}', 60 + k * 170, 1360, k, 1.2, k % 2 == 0) for k in range(6))}''', '''    count(tl, "#k-v", 0, 300, 0.0, 0.6, function (v) { return String(Math.round(v)); }, "power2.out");
    punch(tl, "#k-n", 0.65, 1.12);
''' + J('#k-s', 'up', 0.2) + STAG([f'#k-p{k}' for k in range(6)], 'rise', 0.2, 0.06), ground='cream',
    fx=[('counter', 'trecento', 0.0, 0.3), ('register', 'trecento', 0.65, 0.3), ('pop', 'trecento', 0.3, 0.15)])

# 12. "Tante non le sente da mesi." (the list again, a red 'mesi fa' on every row)
add('g12', 'tante', 'm1', f'''      {Hd('k2-t', 'da <span style="color:{RED}">mesi</span>', 260, 170)}
      {phone('k2-ph', 240, 560, 600, rub('k2', 8, True))}''', J('#k2-ph', 'pop', 0.0, 0.3) + STAG([f'#k2-m{k}' for k in range(8)], 'pop', 0.2, 0.07) + J('#k2-t', 'slam', '«mesi» - 0.2'), ground='cream',
    fx=[('swoosh', 'tante', 0.0, 0.2)] + [('tick', 'tante', 0.2 + k * 0.07, 0.15) for k in range(8)] + [('thud', 'mesi', -0.2, 0.3)])

# ================================================================ MESSAGE 1
# 13. "Messaggio 1."
add('g13', 'm1', 'ciao', f'''      {Sm('l-s', 'messaggio', 560, 110, INK)}
      <div class="num" id="l-n" style="left:395px;top:740px;width:290px;height:290px;font-size:190px;line-height:270px;background:{CORAL}">1</div>''',
    J('#l-s', 'slam', 0.0) + J('#l-n', 'spin', 0.05, 0.36), ground='sun',
    fx=[('hit', 'm1', 0.0, 0.35), ('pop', 'm1', 0.1, 0.2)])

M1 = 'Ciao Giulia, è passato un po’ dall’ultima volta.'
M1B = 'Ti tengo un posto la prossima settimana?'
# 14. "Ciao Giulia, è passato un po' dall'ultima volta." (typed on WhatsApp)
add('g14', 'ciao', 'tengo', f'''      {tag('m-g', 'MESSAGGIO 1', 370, 200, CORAL, -4)}
      {chatphone('m-ph', 200, 300, 680, 'Giulia', [('m-b0', f'<span class="wsplit">{M1}</span>', 60, True)])}''',
    J('#m-ph', 'pop', 0.0, 0.3) + J('#m-g', 'pop', 0.05) + '''    tl.fromTo("#m-b0", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2)", transformOrigin: "100% 100%" }, 0.15);
    wordsIn(tl, "#m-b0 .wsplit", 0.2, 0.09);''', ground='cream',
    fx=[('swipe', 'ciao', 0.0, 0.22), ('typing', 'ciao', 0.2, 0.3), ('typing', 'ciao', 0.95, 0.3)])

# 15. "Ti tengo un posto la prossima settimana?" (the question lands, the phone tilts in 3D)
add('g15', 'tengo', 'personale', f'''      {chatphone('n-ph', 200, 300, 680, 'Giulia', [('n-b0', M1, 60, True), ('n-b1', f'<span class="wsplit">{M1B}</span>', 380, True)])}
      {stk('n-k', '?', 820, 1180, SUN, INK, 10, 200)}''', '''    tl.set("#n-b0", { opacity: 1 }, 0);
    tl.fromTo("#n-ph", { rotationY: 0, transformPerspective: 1400 }, { rotationY: -12, rotationX: 4, transformPerspective: 1400, duration: DUR, ease: "sine.inOut" }, 0);
    tl.fromTo("#n-b1", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2)", transformOrigin: "100% 100%" }, 0.05);
    wordsIn(tl, "#n-b1 .wsplit", 0.1, 0.09);
    stamp(tl, "#n-k", «settimana» + 0.1, 10);''', ground='cream',
    fx=[('typing', 'tengo', 0.05, 0.3), ('notif', 'settimana', 0.0, 0.25), ('pop', 'settimana', 0.1, 0.2)])

# 16. "Personale, con il nome, e con una domanda." (a three-item checklist)
CHK = ['personale', 'con il nome', 'con una domanda']
KEYS16 = ['personale', 'nome', 'domanda']
add('g16', 'personale', 'm2', ''.join(f'''      <div class="cd" id="o-c{k}" style="left:110px;top:{420 + k * 300}px;width:860px;height:230px">
        <div style="position:absolute;left:220px;top:0;bottom:0;display:flex;align-items:center;font:800 80px/1 {SF};letter-spacing:-0.03em;color:{INK}">{c}</div></div>
      {check(f'o-k{k}', 140, 425 + k * 300, 190)}''' for k, c in enumerate(CHK)),
    ''.join(J(f'#o-c{k}', 'L' if k % 2 == 0 else 'R', f'«{KEYS16[k]}» - 0.25') + f'    draw(tl, "#o-k{k}", «{KEYS16[k]}», 0.2);\n' for k in range(3)), ground='cream',
    fx=[x for k in range(3) for x in [('whoosh-short', KEYS16[k], -0.25, 0.2), ('ding', KEYS16[k], 0.05, 0.22)]])

# ================================================================ MESSAGE 2
# 17. "Messaggio 2."
add('g17', 'm2', 'lunedi', f'''      {Sm('p-s', 'messaggio', 560, 110, INK)}
      <div class="num" id="p-n" style="left:395px;top:740px;width:290px;height:290px;font-size:190px;line-height:270px;background:{TEAL}">2</div>''',
    J('#p-s', 'slam', 0.0) + J('#p-n', 'spin', 0.05, 0.36), ground='sun',
    fx=[('hit', 'm2', 0.0, 0.35), ('pop', 'm2', 0.1, 0.2)])

M2 = 'Ho liberato 2 posti giovedì pomeriggio.'
M2B = 'Il primo che risponde lo prende!'
# 18. "Il lunedì: ho liberato due posti giovedì pomeriggio." (a LUN tag, the message types in)
add('g18', 'lunedi', 'primo', f'''      {tag('q-g', 'LUNEDÌ', 420, 220, INK, -4)}
      {chatphone('q-ph', 200, 330, 680, 'Clienti', [('q-b0', f'<span class="wsplit">{M2}</span>', 60, True)], WA)}''',
    J('#q-g', 'pop', 0.0) + J('#q-ph', 'rise', 0.0, 0.35) + '''    tl.fromTo("#q-b0", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2)", transformOrigin: "100% 100%" }, «liberato» - 0.2);
    wordsIn(tl, "#q-b0 .wsplit", «liberato» - 0.15, 0.09);''', ground='cream',
    fx=[('pop', 'lunedi', 0.0, 0.2), ('swipe', 'lunedi', 0.05, 0.2), ('typing', 'liberato', -0.15, 0.3), ('typing', 'giovedi', 0.0, 0.3)])

# 19. "Il primo che risponde lo prende." (the second bubble, two seats, a race)
add('g19', 'primo', 'pochi', f'''      {chatphone('r-ph', 200, 330, 680, 'Clienti', [('r-b0', M2, 60, True), ('r-b1', f'<span class="wsplit">{M2B}</span>', 330, True), ('r-b2', 'Io!', 560, False)], WA)}''',
    '''    tl.set("#r-b0", { opacity: 1 }, 0);
    tl.fromTo("#r-b1", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2)", transformOrigin: "100% 100%" }, 0.0);
    wordsIn(tl, "#r-b1 .wsplit", 0.05, 0.09);
    tl.fromTo("#r-b2", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.22, ease: "back.out(2.6)", transformOrigin: "0% 100%" }, «prende» + 0.05);
    tl.fromTo("#r-ph", { rotationY: 10, transformPerspective: 1400 }, { rotationY: -8, transformPerspective: 1400, duration: DUR, ease: "sine.inOut" }, 0);''', ground='cream',
    fx=[('typing', 'primo', 0.05, 0.3), ('notif', 'prende', 0.05, 0.3)])

# 20. "Pochi posti, e una scadenza vera." (two seats, an hourglass)
GLASS = (f'<svg id="s-hg" viewBox="0 0 200 300" width="220" height="330" data-layout-allow-overlap style="position:absolute;left:700px;top:930px;overflow:visible">'
         f'<rect x="20" y="10" width="160" height="26" rx="10" fill="{INK}"/><rect x="20" y="264" width="160" height="26" rx="10" fill="{INK}"/>'
         f'<path d="M40 36 Q40 130 100 150 Q160 130 160 36 Z M40 264 Q40 170 100 150 Q160 170 160 264 Z" fill="#fff" stroke="{INK}" stroke-width="9"/>'
         f'<path id="s-sa" d="M60 60 Q100 120 140 60 Z" fill="{SUN}"/><path id="s-sb" d="M50 262 Q100 200 150 262 Z" fill="{SUN}"/></svg>')
add('g20', 'pochi', 'm3', f'''      {Hd('s-t', 'pochi posti', 260, 140)}
      {''.join(f'<div class="cd" id="s-c{k}" style="left:{120 + k * 260}px;top:540px;width:220px;height:260px;background:{[CORAL, CORAL, "#e9e5dc", "#e9e5dc"][k]}"><div style="position:absolute;left:0;right:0;top:60px;text-align:center;font:800 110px/1 {SF};color:{INK}">{["✓", "✓", "", ""][k]}</div></div>' for k in range(2))}
      {Hd('s-u', 'scadenza <span class="hc">vera</span>', 1340, 130)}
      {GLASS}''', J('#s-t', 'slam', 0.0) + STAG(['#s-c0', '#s-c1'], 'drop', 0.1, 0.1, 0.4) + J('#s-hg', 'spin', '«scadenza» - 0.4')
    + '''    tl.fromTo("#s-sa", { scaleY: 1 }, { scaleY: 0.2, duration: 1.2, ease: "none", svgOrigin: "100 150" }, «scadenza» - 0.2);
    tl.fromTo("#s-sb", { scaleY: 0.3 }, { scaleY: 1, duration: 1.2, ease: "none", svgOrigin: "100 262" }, «scadenza» - 0.2);
''' + J('#s-u', 'up', '«scadenza» - 0.1'), ground='cream',
    fx=[('thud', 'pochi', 0.1, 0.25), ('thud', 'pochi', 0.2, 0.25), ('whoosh-short', 'scadenza', -0.4, 0.2), ('tick', 'scadenza', 0.1, 0.2), ('tick', 'scadenza', 0.4, 0.2)])

# ================================================================ MESSAGE 3
# 21. "Messaggio 3."
add('g21', 'm3', 'porta', f'''      {Sm('t-s', 'messaggio', 560, 110, '#fff')}
      <div class="num" id="t-n" style="left:395px;top:740px;width:290px;height:290px;font-size:190px;line-height:270px;background:{SUN};color:{INK}">3</div>''',
    J('#t-s', 'slam', 0.0) + J('#t-n', 'spin', 0.05, 0.36), ground='coral',
    fx=[('hit', 'm3', 0.0, 0.35), ('sparkle', 'm3', 0.1, 0.25)])

# 22. "Porta un'amica a gennaio." (typed)
M3 = 'Porta un’amica a gennaio!'
add('g22', 'porta', 'lei2', f'''      {tag('u-g', 'MESSAGGIO 3', 370, 200, CORAL, -4)}
      {chatphone('u-ph', 200, 330, 680, 'Clienti', [('u-b0', f'<span class="wsplit">{M3}</span>', 60, True)], WA)}
      {person('u-p0', 140, 1640, 0, 1.8, True)}{person('u-p1', 820, 1640, 4, 1.8, True)}''',
    J('#u-ph', 'rise', 0.0, 0.32) + J('#u-g', 'pop', 0.05) + '''    tl.fromTo("#u-b0", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2)", transformOrigin: "100% 100%" }, 0.1);
    wordsIn(tl, "#u-b0 .wsplit", 0.15, 0.09);
''' + STAG(['#u-p0', '#u-p1'], 'rise', '«gennaio2» - 0.2', 0.08), ground='cream',
    fx=[('swipe', 'porta', 0.0, 0.2), ('typing', 'porta', 0.15, 0.3), ('pop', 'gennaio2', -0.2, 0.2)])

# 23. "A lei il primo trattamento scontato." (a coupon card for the friend)
add('g23', 'lei2', 'te', f'''      {Sm('v-s', 'a lei', 280, 90, GREY)}
      {person('v-p', 480, 900, 4, 3.0, True)}
      <div class="cd" id="v-c" style="left:160px;top:980px;width:760px;height:330px;background:{PINK}">
        <div style="position:absolute;left:50px;top:50px;font:800 70px/1.1 {SF};color:{INK}">1° trattamento</div>
        <div style="position:absolute;left:50px;top:160px;font:800 100px/1 {SF};color:{INK}">SCONTATO</div></div>''',
    J('#v-s', 'up', 0.0) + J('#v-p', 'rise', 0.0) + J('#v-c', 'flip', '«scontato» - 0.7', 0.45) + '    punch(tl, "#v-c", «scontato» + 0.05, 1.06);', ground='cream',
    fx=[('swoosh', 'lei2', 0.0, 0.2), ('whoosh-short', 'scontato', -0.7, 0.2), ('register', 'scontato', 0.05, 0.25)])

# 24. "A te un regalo." (a gift for the client who brought her)
add('g24', 'te', 'ogni', f'''      {Sm('w-s', 'a te', 280, 90, 'rgba(255,255,255,0.8)')}
      {Hd('w-t', 'un regalo', 390, 170, SUN)}
      {gift('w-g', 440, 1100, 2.0)}''', J('#w-s', 'up', 0.0) + J('#w-t', 'slam', '«regalo» - 0.15') + J('#w-g', 'drop', 0.05, 0.4)
    + '    tl.fromTo("#w-g-lid", { y: 0, rotation: 0 }, { y: -60, rotation: -16, duration: 0.25, ease: "back.out(2)", svgOrigin: "20 70" }, «regalo» + 0.2);', ground='navy', mq='REGALO',
    fx=[('thud', 'te', 0.1, 0.3), ('sparkle', 'regalo', 0.2, 0.3)])

# 25. "Ogni cliente ne porta un'altra." (1 -> 2 -> 4: a chain of people)
CH = [(480, 0), (300, 1), (660, 1), (150, 2), (380, 2), (580, 2), (810, 2)]
add('g25', 'ogni', 'facciamo', f'''      {Hd('x-t', 'ne porta <span class="hl">un’altra</span>', 260, 120)}
      {''.join(person(f'x-p{k}', x, [740, 1060, 1380][r], k, 1.6, k % 2 == 0) for k, (x, r) in enumerate(CH))}''',
    J('#x-p0', 'pop', 0.0).replace('scale: 1,', 'scale: 1.6,') + STAG(['#x-p1', '#x-p2'], 'rise', 0.35, 0.08) + J('#x-t', 'slam', '«unaltra» - 0.3')
    + STAG(['#x-p3', '#x-p4', '#x-p5', '#x-p6'], 'rise', '«unaltra» - 0.1', 0.06), ground='cream',
    fx=[('pop', 'ogni', 0.0, 0.2), ('pop', 'ogni', 0.35, 0.2), ('pop', 'ogni', 0.43, 0.2), ('thud', 'unaltra', -0.3, 0.25), ('pop', 'unaltra', -0.1, 0.15), ('pop', 'unaltra', 0.02, 0.15), ('pop', 'unaltra', 0.14, 0.15)])

# ================================================================ THE MATHS (example)
# 26. "Facciamo i conti."
add('g26', 'facciamo', 'trecento2', f'''      {Hd('y-t', 'FACCIAMO<br>I CONTI', 680, 170, '#fff')}
      {tag('y-g', 'ESEMPIO', 410, 1100, INK, -4)}''', J('#y-t', 'slam', 0.0) + J('#y-g', 'pop', 0.25), ground='coral', mq='CONTI',
    fx=[('hit', 'facciamo', 0.0, 0.35), ('register', 'facciamo', 0.25, 0.2)])

# 27. "300 messaggi." (a grid of green bubbles fills the screen)
GR = ''.join(f'<div id="z-q{k}" data-layout-allow-overlap style="position:absolute;left:{90 + (k % 6) * 155}px;top:{560 + (k // 6) * 130}px;width:130px;height:96px;border-radius:26px 26px 6px 26px;background:{WAB};border:6px solid {INK}"></div>' for k in range(48))
add('z27', 'trecento2', 'risponde', f'''      {tag('z-g', 'ESEMPIO', 410, 240, INK, -4)}
      {Hd('z-t', '300 messaggi', 330, 130)}
      {GR}''', J('#z-t', 'slam', 0.0) + ''.join(f'    tl.fromTo("#z-q{k}", {{ scale: 0 }}, {{ scale: 1, duration: 0.14, ease: "back.out(2.4)" }}, {0.05 + k * 0.012:.3f});\n' for k in range(48)), ground='cream',
    fx=[('thud', 'trecento2', 0.0, 0.25), ('notif', 'trecento2', 0.1, 0.2), ('notif', 'trecento2', 0.3, 0.2), ('notif', 'trecento2', 0.5, 0.2)])

# 28. "Se risponde una cliente su dieci," (10 people, one lights up)
add('z28', 'risponde', 'trenta', f'''      {tag('za-g', 'ESEMPIO', 410, 240, INK, -4)}
      {Hd('za-t', '1 su <span style="color:{CORAL}">10</span>', 330, 200)}
      {Sm('za-s', 'risponde', 560, 80, GREY)}
      {''.join(person(f'za-p{k}', 100 + (k % 5) * 180, [1000, 1300][k // 5], 1 if k == 3 else 2, 1.3, True) for k in range(10))}''',
    J('#za-s', 'up', 0.0) + STAG([f'#za-p{k}' for k in range(10)], 'rise', 0.05, 0.04) + J('#za-t', 'slam', '«dieci» - 0.3')
    + '    tl.to("' + ', '.join(f'#za-p{k}' for k in range(10) if k != 3) + '", { opacity: 0.25, duration: 0.2 }, «dieci» - 0.1);\n    tl.fromTo("#za-p3", { y: 0 }, { y: -60, duration: 0.2, ease: "back.out(3)" }, «dieci» - 0.1);', ground='cream',
    fx=[('swoosh', 'risponde', 0.0, 0.2), ('thud', 'dieci', -0.3, 0.25), ('ding', 'dieci', -0.1, 0.25)])

# 29. "...sono 30 appuntamenti." (the January planner fills up)
add('z29', 'trenta', 'quaranta', f'''      {Hd('zb-n', '<span id="zb-v">0</span>', 260, 260, INK)}
      {Sm('zb-s', 'appuntamenti', 540, 76, CORAL)}
      {agenda('zb-ag', 210, 700, 660, 6, 'GENNAIO', TEAL)}''', '''    count(tl, "#zb-v", 0, 30, 0.0, 0.4, function (v) { return String(Math.round(v)); }, "power2.out");
''' + J('#zb-s', 'up', 0.1) + J('#zb-ag', 'rise', 0.0, 0.3) + ''.join(f'    tl.fromTo("#zb-ag-r{k}", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.12 }}, {0.3 + k * 0.08:.2f});\n' for k in range(6)), ground='cream',
    fx=[('counter', 'trenta', 0.0, 0.3)] + [('pop', 'trenta', 0.3 + k * 0.08, 0.13) for k in range(6)])

# 30. "A 40 euro, 1.200 euro." (x40, the total counts up in a burst)
add('z30', 'quaranta', 'gennaio3', f'''      {tag('zc-g', 'ESEMPIO', 410, 240, INK, -4)}
      {Hd('zc-a', '30 × 40€', 330, 150, TEAL)}
      <div id="zc-ln" style="position:absolute;left:160px;right:160px;top:560px;height:16px;border-radius:8px;background:{INK};transform-origin:0 50%"></div>
      {burst('zc-br', 100, 560, 880)}
      {Hd('zc-r', '<span id="zc-v">0</span>€', 880, 230, INK)}''', J('#zc-a', 'slam', 0.0) + '''    tl.fromTo("#zc-ln", { scaleX: 0 }, { scaleX: 1, duration: 0.25, ease: "power3.out" }, «milleduecento» - 0.5);
    tl.fromTo("#zc-br", { scale: 0, rotation: 0 }, { scale: 1, rotation: 45, duration: 0.5, ease: "back.out(1.6)", transformOrigin: "50% 50%" }, «milleduecento» - 0.3);
    tl.fromTo("#zc-r", { opacity: 0 }, { opacity: 1, duration: 0.1 }, «milleduecento» - 0.35);
    count(tl, "#zc-v", 0, 1200, «milleduecento» - 0.35, 0.6, function (v) { return String(Math.round(v)).replace(/\\B(?=(\\d{3})+(?!\\d))/g, "."); }, "power2.out");
    punch(tl, "#zc-r", «milleduecento» + 0.3, 1.15);''', ground='cream',
    fx=[('pop', 'quaranta', 0.0, 0.2), ('counter', 'milleduecento', -0.35, 0.3), ('cash', 'milleduecento', 0.3, 0.35)])

# 31. "A gennaio." (stamp)
add('z31', 'gennaio3', 'tu', f'''      {Hd('zd-t', 'A GENNAIO.', 780, 170, '#fff')}''', J('#zd-t', 'slam', 0.0) + '    shake(tl, "#zd-t", 0.2, 12);', ground='navy', mq='GENNAIO',
    fx=[('boom', 'gennaio3', 0.0, 0.4)])

# ================================================================ QUESTION + KEYWORD + LOOP
# 32. "Tu a gennaio scrivi ai tuoi clienti..." (send button pressed)
SEND = f'<svg viewBox="0 0 200 200" width="240" height="240"><circle cx="100" cy="100" r="92" fill="{WA}" stroke="{INK}" stroke-width="10"/><path d="M60 60 L150 100 L60 140 L72 100 Z" fill="#fff" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/></svg>'
add('z32', 'tu', 'aspetti', f'''      {Sm('ze-s', 'tu a gennaio', 300, 90, GREY)}
      {Hd('ze-t', '<span class="hl">scrivi</span>', 420, 230)}
      <div id="ze-b" data-layout-allow-overlap style="position:absolute;left:420px;top:900px">{SEND}</div>''',
    J('#ze-s', 'up', 0.0) + J('#ze-t', 'slam', '«scrivi1» - 0.15') + J('#ze-b', 'pop', '«scrivi1» + 0.2')
    + '    tl.fromTo("#ze-b", { scale: 1 }, { scale: 0.8, duration: 0.08, yoyo: true, repeat: 1 }, «scrivi1» + 0.75);', ground='cream',
    fx=[('swoosh', 'tu', 0.0, 0.2), ('thud', 'scrivi1', -0.15, 0.3), ('click', 'scrivi1', 0.75, 0.4), ('whoosh-short', 'scrivi1', 0.85, 0.2)])

# 33. "...o aspetti che tornino?" (a waiting person, a clock)
add('z33', 'aspetti', 'scrivilo', f'''      {Hd('zf-t', 'o <span style="color:{RED}">aspetti?</span>', 300, 180)}
      {person('zf-p', 300, 1450, 3, 3.2)}
      {clock('zf-c', 660, 800, 260)}''', J('#zf-t', 'slam', 0.0) + J('#zf-p', 'rise', 0.05) + J('#zf-c', 'pop', 0.1)
    + '''    tl.fromTo("#zf-c-m", { rotation: 0 }, { rotation: 360, duration: DUR, ease: "none", svgOrigin: "100 100" }, 0);''', ground='cream',
    fx=[('thud', 'aspetti', 0.0, 0.3), ('tick', 'aspetti', 0.3, 0.2), ('tick', 'aspetti', 0.6, 0.2)])

# 34. "Scrivilo nei commenti."
add('z34', 'scrivilo', 'cta', f'''      <div class="bt" id="zg-c" data-layout-allow-overlap style="left:110px;top:460px;width:860px;height:170px;background:#fff;color:{INK};line-height:150px">scrivilo nei commenti</div>
      {''.join(f'<div class="bt" id="zg-n{k}" data-layout-allow-overlap style="left:{[110, 560][k]}px;top:760px;width:410px;height:150px;background:{[GRN, CORAL][k]};color:#fff;font-size:66px;line-height:130px">{["scrivo", "aspetto"][k]}</div>' for k in range(2))}''',
    J('#zg-c', 'rise', 0.0, 0.32) + STAG(['#zg-n0', '#zg-n1'], 'pop', 0.3, 0.12), ground='cream',
    fx=[('notif', 'scrivilo', 0.0, 0.3), ('pop', 'scrivilo', 0.3, 0.2), ('pop', 'scrivilo', 0.42, 0.2)])

# 35. "Scrivi GENNAIO nei commenti" (comment bar + keyboard)
add('z35', 'cta', 'mando', f'''      {Sm('zh-a', 'scrivi nei commenti', 300, 66, GREY)}
      {Hd('zh-w', 'GENNAIO', 390, 200, CORAL)}
      {commentbar('zh', 'GENNAIO', 780, dark=False)}
      {keyboard('zh', 1230, dark=False)}''', '''    tl.fromTo("#zh-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);
    tl.fromTo("#zh-bar", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.26, ease: "expo.out" }, 0.0);
    tl.fromTo("#zh-w", { scale: 1.6, opacity: 0, rotation: -6 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.26, ease: "back.out(2)" }, «gennaioK» - 0.2);
''' + commentbar_js('zh', '«gennaioK» - 0.2', 0.08) + keys_js('zh', 'GENNAIO', '«gennaioK» - 0.2', 0.08) + '''    tl.fromTo("#zh-pub", { scale: 1 }, { scale: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, «gennaioK» + 0.7);''', KBCSS, ground='cream',
    fx=[('swipe', 'cta', -0.15, 0.24), ('typing', 'gennaioK', -0.2, 0.25), ('click', 'gennaioK', 0.7, 0.4)])

# 36. "...e ti mando i tre messaggi pronti da copiare." (the DM)
add('z36', 'mando', 'epensa', f'''      {Sm('zi-a', 'ti arriva in DM', 300, 66, GREY)}
      {dmcard('zi', 440, 'I 3 messaggi', 'pronti da copiare e incollare', dark=False, icon=WA)}
      {''.join(bubble(f'zi-b{k}', f'messaggio {k + 1}', 220 + k * 40, 1000 + k * 150, 560, True, 46, 0) for k in range(3))}''',
    '''    tl.fromTo("#zi-dm", { y: -900, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: "back.out(1.4)" }, 0.0);
    tl.fromTo("#zi-doc", { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.4)" }, 0.45);
''' + ''.join(f'    tl.fromTo("#zi-b{k}", {{ opacity: 0, x: 300 }}, {{ opacity: 1, x: 0, duration: 0.25, ease: "back.out(2)" }}, «pronti» - 0.2 + {k * 0.12:.2f});\n' for k in range(3)), ground='cream',
    fx=[('notif', 'mando', 0.0, 0.3), ('pop', 'mando', 0.45, 0.2), ('notif', 'pronti', -0.2, 0.2), ('notif', 'pronti', -0.08, 0.2), ('notif', 'pronti', 0.04, 0.2)])

# 37. loop: "E pensa che a gennaio..." -> "A gennaio la sua agenda era vuota." (zoom back into the first frame)
add('z37', 'epensa', 'END', f'''      <div id="zj-w" data-layout-allow-overlap style="position:absolute;inset:0;transform-origin:50% 50%">{hookset('zj')}</div>
      {Hd('zj-t', 'A <span class="hl">GENNAIO</span>', 250, 150)}''', HK.replace('{p}', 'zj') + '''    tl.fromTo("#zj-w", { scale: 0.85, rotation: 2 }, { scale: 1.35, rotation: -4, duration: DUR, ease: "power2.in" }, 0);
    tl.fromTo("#zj-q", { rotation: -20 }, { rotation: 20, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: 3 }, 0);
    tl.fromTo("#zj-t", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, 0.4);''', ground='cream', cam=False,
    fx=[('riser', 'epensa', -0.2, 0.18), ('flutter', 'epensa', 0.4, 0.25)])
