# apex-buono-regalo: "Questa parrucchiera a dicembre incassa i soldi di febbraio. Non ha fatto nessuno sconto. Eppure ha già venduto 40 trattamenti..."
# Triple hook (context -> curiosity -> reversal), the gift voucher at the counter, the example maths (40 x 50 = 2.000, labelled ESEMPIO),
# three reasons, three moves, a comment question, keyword REGALO and a loop line.
# No study is quoted: every number is a worked example, shown as such. Flat motion graphics, a cut every 1-2 seconds, a sound on every cut.
import sys
sys.path.insert(0, '.'); sys.path.insert(0, '../../apex-kit')
from kit import *
from ui import keyboard, keys_js, commentbar, commentbar_js, dmcard, progress, progress_js, KBCSS
from flat import *
from times import T
from salon import salon, salon_js
BED = 0.07; ROOT = CREAM
R = Reel(T, FLATCSS, grounds=GROUNDS)
add = R.add

def coins_rain(p, n=10, y0=-300, y1=1750, t=0.0, st=0.09):
    html = ''.join(coin(f'{p}-c{k}', [80, 820, 300, 640, 140, 900, 460, 720, 220, 560][k % 10], y0, [0.9, 1.1, 0.8, 1.0, 1.2][k % 5]) for k in range(n))
    js = ''.join(f'    tl.fromTo("#{p}-c{k}", {{ y: 0, rotation: 0 }}, {{ y: {y1 - y0}, rotation: {[200, -260, 180, -220, 240][k % 5]}, duration: 0.95, ease: "power1.in" }}, {t + k * st:.2f});\n' for k in range(n))
    return html, js

# ================================================================ TRIPLE HOOK
def hookset(p):
    return (salon(p, top=700, mirror=True, sc=1.0)
            + calendar(f'{p}-cal', 70, 760, 'DIC', '24', 300, CORAL).replace('class="cd"', 'class="cd" ').replace('overflow:hidden', 'overflow:hidden;transform:rotate(-9deg)'))
CH, CJ = coins_rain('a', 10, -300, 1750, 0.0, 0.1)
# 1. CONTEXT: "Questa parrucchiera a dicembre..." (crash zoom into the salon, coins already falling, DICEMBRE slams)
add('r01', 'start', 'incassa', f'''      <div id="a-w" data-layout-allow-overlap style="position:absolute;inset:0;transform-origin:50% 45%">{hookset('a')}</div>
      {Hd('a-s', 'questa <span style="color:{CORAL}">parrucchiera</span>', 270, 92, INK)}
      {Hd('a-t', 'a <span class="hl" style="color:{CORAL}">DICEMBRE</span>', 420, 150)}
      {CH}''', salon_js('a', 0.0, T['incassa']) + CJ + '''    tl.fromTo("#a-w", { scale: 1.3, rotation: -3 }, { scale: 1, rotation: 0, duration: 0.7, ease: "expo.out" }, 0);
''' + '    punch(tl, "#a-s", 0.0, 1.08);\n' + J('#a-t', 'slam', '«dicembre» - 0.12') + '''    shake(tl, "#a-w", «dicembre» + 0.05, 14);''', ground='cream', cam=False,
    fx=[('hit', 'start', 0.0, 0.5), ('whoosh', 'start', 0.0, 0.3), ('snip', 'start', 0.05, 0.35), ('cash', 'start', 0.25, 0.3), ('snip', 'start', 0.4, 0.3),
        ('stamp', 'dicembre', -0.12, 0.5), ('snip', 'dicembre', 0.3, 0.25)])

# 2. CURIOSITY: "...incassa i soldi di febbraio" (the February page flips in, banknotes fly out of it)
BL = ''.join(bill(f'b-b{k}', 420, 820, 0.9, [-20, 15, -8, 24, -14, 6][k]) for k in range(6))
add('r02', 'incassa', 'non', f'''      {Sm('b-s', 'incassa i soldi di', 300, 72, GREY)}
      {BL}
      {calendar('b-cal', 280, 560, 'FEB', '€', 520, TEAL)}
      {Hd('b-t', 'FEBBRAIO', 1210, 190, CORAL)}''', '''    tl.fromTo("#b-s", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.2, ease: "expo.out" }, 0.0);
''' + J('#b-cal', 'flipx', 0.05, 0.42) + ''.join(f'    tl.fromTo("#b-b{k}", {{ x: 0, y: 0, scale: 0.3 }}, {{ x: {[-330, 330, -380, 370, -250, 260][k]}, y: {[-420, -380, 260, 300, 520, 560][k]}, scale: 0.9, duration: 0.5, ease: "back.out(1.4)" }}, «febbraio» - 0.35 + {k * 0.05:.2f});\n' for k in range(6))
    + J('#b-t', 'slam', '«febbraio» - 0.15') + '    punch(tl, "#b-cal", «febbraio» - 0.1, 1.08);', ground='cream',
    fx=[('swoosh', 'incassa', 0.0, 0.22), ('flutter', 'incassa', 0.05, 0.3), ('cash', 'febbraio', -0.35, 0.35), ('stamp', 'febbraio', -0.15, 0.4)])

# 3. "Non ha fatto nessuno sconto." (a -30% sticker gets crossed out)
add('r03', 'non', 'eppure', f'''      {Sm('c-s', 'non ha fatto', 300, 72, 'rgba(255,255,255,0.75)')}
      {Hd('c-t', 'ZERO <span style="color:{SUN}">sconti</span>', 400, 150, '#fff')}
      {stk('c-k', '−30%', 270, 820, CORAL, '#fff', -8, 190, 1)}
      {cross('c-x', 330, 700, 420)}''', J('#c-t', 'slam', 0.05) + J('#c-k', 'spin', 0.1, 0.36) + '''    draw(tl, "#c-x", «nessuno» - 0.05, 0.22);
    shake(tl, "#c-k", «nessuno» + 0.15, 16);''', ground='navy', mq='NO SCONTI',
    fx=[('thud', 'non', 0.05, 0.35), ('pop', 'non', 0.12, 0.2), ('tear', 'nessuno', -0.05, 0.4), ('glitch', 'nessuno', 0.15, 0.2)])

# 4. REVERSAL: "Eppure..."
add('r04', 'eppure', 'quaranta', f'''      {Hd('d-t', 'eppure', 760, 250, '#fff')}''', J('#d-t', 'slam', 0.0) + '    glitch(tl, "#d-t", 0.3);', ground='coral', mq='EPPURE',
    fx=[('hit', 'eppure', 0.0, 0.4), ('glitch', 'eppure', 0.3, 0.18)])

# 5. "...ha già venduto 40 trattamenti che farà l'anno prossimo." (a fan of vouchers, the counter runs to 40)
FAN = ''.join(voucher(f'e-v{k}', 200, 980, 680, '', 'BUONO', '', '#fff', [CORAL, TEAL, SUN, PURP, PINK][k], 0) for k in range(5))
add('r05', 'quaranta', 'resta', f'''      {Sm('e-s', 'ha già venduto', 260, 70, GREY)}
      {Hd('e-n', '<span id="e-v">0</span>', 330, 380, INK)}
      {Sm('e-u', 'trattamenti', 720, 90, CORAL)}
      {FAN}
      {tag('e-g', "PER L'ANNO PROSSIMO", 250, 1500, INK, -4)}''', '''    tl.fromTo("#e-s", { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0.0);
    count(tl, "#e-v", 0, 40, 0.0, 0.55, function (v) { return String(Math.round(v)); }, "power2.out");
    punch(tl, "#e-n", 0.6, 1.12);
''' + J('#e-u', 'up', '«trattamenti» - 0.1') + ''.join(f'    tl.fromTo("#e-v{k}", {{ rotation: 0, y: 500, opacity: 0 }}, {{ rotation: {[-24, -12, 0, 12, 24][k]}, y: 0, opacity: 1, duration: 0.4, ease: "back.out(1.6)", transformOrigin: "50% 160%" }}, «trattamenti» + {k * 0.07:.2f});\n' for k in range(5))
    + J('#e-g', 'pop', '«prossimo» - 0.3'), ground='cream',
    fx=[('counter', 'quaranta', 0.0, 0.3), ('register', 'quaranta', 0.6, 0.3), ('cards', 'trattamenti', 0.0, 0.4), ('pop', 'prossimo', -0.3, 0.2)])

# 6. "Resta fino alla fine,"
add('r06', 'resta', 'terzo', f'''      {Sm('f-a', 'resta fino', 420, 80, GREY)}
      {Hd('f-b', 'alla <span class="hl">fine.</span>', 510, 180)}
      {progress('f', 860, CORAL, dark=False)}
      {gift('f-g', 440, 1080, 1.2)}''', J('#f-b', 'slam', 0.05) + progress_js('f', 0.15, 1.3) + J('#f-g', 'drop', 0.3) + '''    tl.fromTo("#f-g-lid", { y: 0, rotation: 0 }, { y: -60, rotation: -14, duration: 0.25, ease: "back.out(2)", svgOrigin: "20 70" }, 1.05);''', ground='cream',
    fx=[('swoosh', 'resta', 0.05, 0.22), ('thud', 'resta', 0.55, 0.25), ('pop', 'resta', 1.05, 0.2)])

# 7. "...perché il terzo motivo è quello che porta più soldi." (1, 2, 3: the third one bursts)
add('r07', 'terzo', 'dicembre2', f'''      {Hd('g-t', 'il <span style="color:{CORAL}">3°</span> motivo', 300, 140)}
      <div class="num" id="g-n0" style="left:120px;top:640px;background:#fff;color:{INK}">1</div>
      <div class="num" id="g-n1" style="left:445px;top:640px;background:#fff;color:{INK}">2</div>
      {burst('g-br', 660, 520, 420)}
      <div class="num" id="g-n2" style="left:770px;top:640px">3</div>
      {Hd('g-u', 'porta più <span class="hl">soldi</span>', 1000, 130)}
      {coin('g-c0', 160, 1240, 1.2)}{coin('g-c1', 480, 1300, 1.4)}{coin('g-c2', 800, 1240, 1.2)}''', J('#g-t', 'up', 0.0) + STAG(['#g-n0', '#g-n1', '#g-n2'], 'pop', 0.15, 0.12) + '''    tl.fromTo("#g-br", { scale: 0, rotation: 0 }, { scale: 1, rotation: 90, duration: 0.6, ease: "back.out(1.6)", transformOrigin: "50% 50%" }, «terzo» + 0.4);
    punch(tl, "#g-n2", «terzo» + 0.45, 1.3);
    tl.to("#g-n0, #g-n1", { opacity: 0.35, scale: 0.85, duration: 0.2 }, «terzo» + 0.45);
''' + J('#g-u', 'slam', '«soldi1» - 0.5') + STAG(['#g-c0', '#g-c1', '#g-c2'], 'drop', '«soldi1» - 0.35', 0.06), ground='cream',
    fx=[('pop', 'terzo', 0.15, 0.18), ('pop', 'terzo', 0.27, 0.18), ('pop', 'terzo', 0.39, 0.18), ('ding', 'terzo', 0.45, 0.25), ('cash', 'soldi1', -0.35, 0.35)])

# ================================================================ THE STORY
# 8. "Dicembre. Tutti cercano un regalo," (people rush in, gifts rain)
PPL = ''.join(person(f'h-p{k}', [90, 330, 570, 810, 210, 690][k], [1000, 1040, 1000, 1040, 1300, 1300][k], k, 1.5, k % 2 == 0) for k in range(6))
GF = ''.join(gift(f'h-g{k}', [110, 440, 760][k], 640, 0.8, [CORAL, TEAL, PURP][k], SUN) for k in range(3))
add('r08', 'dicembre2', 'nessuno2', f'''      {Hd('h-t', 'DICEMBRE', 280, 190, CORAL)}
      {Sm('h-s', 'tutti cercano un regalo', 490, 70, INK)}
      {GF}{PPL}''', J('#h-t', 'slam', 0.0) + STAG([f'#h-p{k}' for k in range(6)], 'rise', 0.15, 0.07) + J('#h-s', 'up', '«regalo1» - 0.6')
    + STAG([f'#h-g{k}' for k in range(3)], 'drop', '«regalo1» - 0.2', 0.08)
    + ''.join(f'    tl.fromTo("#h-p{k}", {{ x: 0 }}, {{ x: {[-16, 16][k % 2]}, duration: 0.18, ease: "sine.inOut", yoyo: true, repeat: 7 }}, 0.6);\n' for k in range(6)), ground='cream', mq='DICEMBRE',
    fx=[('hit', 'dicembre2', 0.0, 0.35), ('crowd', 'dicembre2', 0.15, 0.25), ('thud', 'regalo1', -0.05, 0.2), ('thud', 'regalo1', 0.05, 0.2), ('thud', 'regalo1', 0.15, 0.2)])

# 9. "...e quasi nessuno sa cosa prendere." (one confused buyer, question marks)
add('r09', 'nessuno2', 'lei', f'''      {Hd('i-t', 'cosa <span style="color:{CORAL}">prendere?</span>', 300, 140)}
      {person('i-p', 480, 1180, 3, 3.2)}
      {qmark('i-q0', 170, 700, 1.3, CORAL, -14)}{qmark('i-q1', 780, 640, 1.5, TEAL, 12)}{qmark('i-q2', 820, 1040, 1.0, SUN, 18)}{qmark('i-q3', 120, 1080, 0.9, PURP, -8)}''',
    J('#i-p', 'rise', 0.0) + STAG(['#i-q0', '#i-q1', '#i-q2', '#i-q3'], 'spin', 0.15, 0.12) + J('#i-t', 'slam', '«prendere» - 0.35')
    + '    shake(tl, "#i-p", «prendere» - 0.1, 10);', ground='sun',
    fx=[('pop', 'nessuno2', 0.15, 0.18), ('pop', 'nessuno2', 0.27, 0.18), ('pop', 'nessuno2', 0.39, 0.18), ('pop', 'nessuno2', 0.51, 0.18), ('stamp', 'prendere', -0.35, 0.35)])

# 10. "Lei mette sul bancone..." (the stylist behind the counter)
COUNTER = (f'<div id="j-cn" data-layout-allow-overlap style="position:absolute;left:-40px;right:-40px;top:1260px;height:700px;background:{TEAL};border-top:12px solid {INK}">'
           f'<div style="position:absolute;left:0;right:0;top:0;height:70px;background:#fff;border-bottom:10px solid {INK}"></div></div>')
add('r10', 'lei', 'sola', f'''      {Sm('j-s', 'lei mette', 280, 76, GREY)}
      {Hd('j-t', 'sul <span class="hl">bancone</span>', 370, 160)}
      {person('j-p', 480, 1270, 1, 4.0, True)}
      {COUNTER}''', J('#j-t', 'up', 0.0) + J('#j-p', 'rise', 0.05) + J('#j-cn', 'rise', 0.0, 0.3) + '    punch(tl, "#j-t", «bancone» + 0.05, 1.1);', ground='cream',
    fx=[('swoosh', 'lei', 0.0, 0.22), ('thud', 'bancone', 0.0, 0.35)])

# 11. "...una cosa sola, un buono regalo." (the voucher flips in, 3D)
add('r11', 'sola', 'cinquanta', f'''      {Sm('k-s', 'una cosa sola', 300, 80, GREY)}
      {voucher('k-v', 160, 620, 760, '', 'BUONO REGALO', 'Salone · per te', '#fff', CORAL, -4)}
      {Hd('k-t', 'buono <span style="color:{CORAL}">regalo</span>', 1170, 150)}''', J('#k-s', 'up', 0.0) + J('#k-v', 'flip', 0.15, 0.5)
    + '    tl.fromTo("#k-v", { rotationY: 0 }, { rotationY: 12, rotationX: -6, transformPerspective: 1200, duration: 0.8, ease: "sine.inOut" }, 0.7);\n' + J('#k-t', 'slam', '«buono» - 0.1'), ground='cream',
    fx=[('whoosh-short', 'sola', 0.15, 0.25), ('sparkle', 'buono', -0.15, 0.3), ('ding', 'buono', 0.0, 0.2)])

# 12. "50 euro," (a starburst and a giant price)
add('r12', 'cinquanta', 'busta', f'''      {burst('l-br', 120, 560, 840)}
      {Hd('l-t', '50€', 760, 330, INK)}''', '''    tl.fromTo("#l-br", { scale: 0, rotation: -40 }, { scale: 1, rotation: 20, duration: 0.5, ease: "back.out(1.8)", transformOrigin: "50% 50%" }, 0.0);
''' + J('#l-t', 'slam', 0.05), ground='coral',
    fx=[('register', 'cinquanta', 0.0, 0.3), ('hit', 'cinquanta', 0.05, 0.3)])

# 13. "...in una busta elegante, pronta da incartare." (voucher slides into the envelope, a ribbon wraps it)
RIB = (f'<div id="m-r1" style="position:absolute;left:0;right:0;top:160px;height:50px;background:{SUN};border-top:8px solid {INK};border-bottom:8px solid {INK}"></div>'
       f'<div id="m-r2" style="position:absolute;top:0;bottom:0;left:275px;width:50px;background:{SUN};border-left:8px solid {INK};border-right:8px solid {INK}"></div>')
BOW = (f'<svg id="m-bow" viewBox="0 0 200 110" width="220" height="121" data-layout-allow-overlap style="position:absolute;left:190px;top:100px;overflow:visible">'
       f'<path d="M100 60 Q50 -10 30 30 Q20 70 100 60 Q150 -10 170 30 Q180 70 100 60 Z" fill="{SUN}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/><circle cx="100" cy="60" r="20" fill="{CORAL}" stroke="{INK}" stroke-width="7"/></svg>')
add('r13', 'busta', 'quaranta2', f'''      {Hd('m-t', 'busta <span class="hl">elegante</span>', 300, 140)}
      {voucher('m-v', 270, 640, 540, '50€', 'BUONO REGALO', '', '#fff', CORAL)}
      <div id="m-env" data-layout-allow-overlap style="position:absolute;left:240px;top:800px;width:600px;height:372px">{envelope('m-e', 0, 0, 600, NAVY, CORAL)}
        <div id="m-rb" style="position:absolute;inset:0">{RIB}</div>{BOW}</div>
      {Hd('m-u', 'pronta da <span style="color:{CORAL}">incartare</span>', 1300, 110)}''', J('#m-t', 'up', 0.0) + J('#m-env', 'rise', 0.0, 0.35)
    + '''    tl.fromTo("#m-v", { y: -500, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "back.out(1.6)" }, 0.2);
    tl.to("#m-v", { y: 330, duration: 0.35, ease: "power3.in" }, 0.75);
    tl.fromTo("#m-e-fl", { scaleY: -1 }, { scaleY: 1, duration: 0.3, ease: "power3.out", svgOrigin: "300 14" }, 1.1);
    tl.fromTo("#m-r1", { scaleX: 0 }, { scaleX: 1, duration: 0.25, ease: "power3.out" }, «incartare» - 0.35);
    tl.fromTo("#m-r2", { scaleY: 0 }, { scaleY: 1, duration: 0.25, ease: "power3.out" }, «incartare» - 0.2);
''' + J('#m-bow', 'pop', '«incartare» - 0.05') + J('#m-u', 'slam', '«incartare» - 0.2') + '    tl.set("#m-v", { opacity: 0 }, 1.12);', ground='cream',
    fx=[('swoosh', 'busta', 0.0, 0.22), ('swipe', 'busta', 0.75, 0.25), ('hinge', 'busta', 1.1, 0.3), ('tear', 'incartare', -0.35, 0.3), ('sparkle', 'incartare', 0.0, 0.3)])

# 14. "40 buoni sono 2000 euro," (example maths)
add('r14', 'quaranta2', 'incassati', f'''      {tag('n-g', 'ESEMPIO', 400, 260, CORAL, -4)}
      {Hd('n-a', '40 <span style="color:{GREY};font-size:120px">buoni</span>', 420, 220)}
      {Hd('n-x', '× 50€', 680, 170, TEAL)}
      <div id="n-ln" style="position:absolute;left:160px;right:160px;top:900px;height:16px;border-radius:8px;background:{INK};transform-origin:0 50%"></div>
      {burst('n-br', 190, 880, 700)}
      {Hd('n-r', '<span id="n-v">0</span>€', 1080, 220, INK)}''', J('#n-g', 'pop', 0.0) + J('#n-a', 'slam', 0.0) + J('#n-x', 'L', '«buoni» - 0.05')
    + '''    tl.fromTo("#n-ln", { scaleX: 0 }, { scaleX: 1, duration: 0.25, ease: "power3.out" }, «duemila» - 0.3);
    tl.fromTo("#n-br", { scale: 0, rotation: 0 }, { scale: 1, rotation: 45, duration: 0.5, ease: "back.out(1.6)", transformOrigin: "50% 50%" }, «duemila» - 0.1);
    tl.fromTo("#n-r", { opacity: 0 }, { opacity: 1, duration: 0.1 }, «duemila» - 0.2);
    count(tl, "#n-v", 0, 2000, «duemila» - 0.2, 0.6, function (v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }, "power2.out");
    punch(tl, "#n-r", «duemila» + 0.45, 1.15);''', ground='cream',
    fx=[('pop', 'quaranta2', 0.0, 0.2), ('whoosh-short', 'buoni', -0.05, 0.22), ('counter', 'duemila', -0.2, 0.3), ('cash', 'duemila', 0.4, 0.35)])

# 15. "...incassati adesso," (the register drawer slides open)
BB = ''.join(bill(f'o-b{k}', [120, 720, 160, 700][k], [500, 520, 760, 780][k], 0.9, [-12, 14, 8, -16][k]) for k in range(4))
add('r15', 'incassati', 'gennaio', f'''      {Hd('o-t', 'incassati', 280, 150)}
      {stk('o-k', 'ADESSO', 290, 450, GRN, '#fff', -6, 130)}
      {BB}
      {register('o-r', 330, 980, 1.3)}''', J('#o-t', 'up', 0.0) + J('#o-r', 'rise', 0.0, 0.35) + '''    tl.fromTo("#o-r-dr", { y: 0 }, { y: 60, duration: 0.2, ease: "back.out(3)" }, «adesso» - 0.15);
''' + ''.join(f'    tl.fromTo("#o-b{k}", {{ x: 0, y: 0, opacity: 1 }}, {{ x: {[300, -300, 280, -260][k]}, y: {[640, 620, 420, 400][k]}, opacity: 0, rotation: {[30, -30, 20, -20][k]}, duration: 0.4, ease: "power2.in" }}, {0.15 + k * 0.08:.2f});\n' for k in range(4))
    + '    stamp(tl, "#o-k", «adesso» - 0.1, -6);', ground='cream',
    fx=[('register', 'incassati', 0.1, 0.35), ('flutter', 'incassati', 0.15, 0.25), ('stamp', 'adesso', -0.1, 0.45)])

# 16. "...prima di gennaio, quando l'agenda di solito si svuota." (the January planner empties row by row)
add('r16', 'gennaio', 'primo', f'''      {Sm('p-s', 'prima di', 250, 70, GREY)}
      {agenda('p-a', 160, 380, 760, 6, 'GENNAIO', TEAL)}
      {Hd('p-t', 'si <span style="color:{RED}">svuota</span>', 1380, 170)}''', J('#p-s', 'up', 0.0) + J('#p-a', 'flipx', 0.0, 0.4)
    + ''.join(f'    tl.fromTo("#p-a-r{k}", {{ scaleX: 1 }}, {{ scaleX: 0, duration: 0.18, ease: "power3.in" }}, «agenda» + {k * 0.12:.2f});\n' for k in range(6))
    + J('#p-t', 'slam', '«svuota» - 0.1') + '    shake(tl, "#p-a", «svuota», 10);', ground='cream', mq='GENNAIO',
    fx=[('swoosh', 'gennaio', 0.0, 0.22), ('tick', 'agenda', 0.0, 0.2), ('tick', 'agenda', 0.12, 0.2), ('tick', 'agenda', 0.24, 0.2), ('tick', 'agenda', 0.36, 0.2),
        ('tick', 'agenda', 0.48, 0.2), ('tick', 'agenda', 0.6, 0.2), ('thud', 'svuota', -0.1, 0.35)])

# ================================================================ THREE REASONS
def reason(p, n, col=CORAL):
    return f'<div class="num" id="{p}-n" style="left:445px;top:250px;background:{col}">{n}</div>'
# 17. "Primo motivo: i soldi entrano subito."
CR, CRJ = coins_rain('q', 8, -200, 1300, 0.9, 0.07)
add('r17', 'primo', 'secondo', f'''      {reason('q', 1)}
      {Hd('q-t', 'soldi', 560, 200)}
      {stk('q-k', 'SUBITO', 300, 790, GRN, '#fff', -6, 140)}
      {CR}
      {register('q-r', 330, 1150, 1.1)}''', J('#q-n', 'spin', 0.0) + J('#q-t', 'slam', '«soldi2» - 0.1') + J('#q-r', 'rise', 0.1) + CRJ + '    stamp(tl, "#q-k", «subito» - 0.1, -6);', ground='cream',
    fx=[('pop', 'primo', 0.0, 0.25), ('thud', 'soldi2', -0.1, 0.3), ('cash', 'soldi2', 0.3, 0.3), ('stamp', 'subito', -0.1, 0.45), ('register', 'subito', 0.3, 0.3)])

# 18. "Secondo: chi riceve il buono..." (a gift passes from one person to another)
add('r18', 'secondo', 'cliente', f'''      {reason('r', 2, TEAL)}
      {Hd('r-t', 'chi lo <span class="hl">riceve</span>', 560, 150)}
      {person('r-a', 170, 1350, 0, 3.0, True)}{person('r-b', 790, 1350, 4, 3.0, True)}
      {gift('r-g', 330, 1050, 0.9)}''', J('#r-n', 'spin', 0.0) + J('#r-t', 'up', 0.1) + STAG(['#r-a', '#r-b'], 'rise', 0.15, 0.1)
    + '''    tl.fromTo("#r-g", { x: 0, y: 0, scale: 0 }, { x: 0, y: 0, scale: 0.9, duration: 0.2, ease: "back.out(2)" }, 0.5);
    tl.to("#r-g", { keyframes: [{ x: 210, y: -180, duration: 0.3, ease: "power2.out" }, { x: 420, y: 0, duration: 0.3, ease: "power2.in" }] }, 0.8);
    punch(tl, "#r-b", 1.45, 1.1);''', ground='cream',
    fx=[('pop', 'secondo', 0.0, 0.25), ('whoosh-short', 'secondo', 0.8, 0.25), ('ding', 'secondo', 1.45, 0.25)])

# 19. "...può essere una cliente nuova." (a new client, with a NUOVA sticker)
add('r19', 'cliente', 'pubblicita', f'''      {Sm('s-s', 'può essere una', 280, 76, GREY)}
      {Hd('s-t', 'cliente', 370, 200)}
      {person('s-p', 480, 1450, 4, 4.4, True)}
      {stk('s-k', 'NUOVA', 560, 860, SUN, INK, 10, 130)}''', J('#s-t', 'up', 0.0) + J('#s-p', 'rise', 0.0) + '    stamp(tl, "#s-k", «nuova» - 0.1, 10);', ground='cream',
    fx=[('swoosh', 'cliente', 0.0, 0.22), ('stamp', 'nuova', -0.1, 0.45), ('sparkle', 'nuova', 0.1, 0.3)])

# 20. "Non l'ha portata la pubblicità, l'ha portata un'amica." (PUBBLICITÀ crossed out, UN'AMICA with a heart)
HEART = f'<svg id="t-h" viewBox="0 0 200 180" width="260" height="234" data-layout-allow-overlap style="position:absolute;left:410px;top:1020px"><path d="M100 170 L20 90 Q-10 50 30 20 Q70 -5 100 40 Q130 -5 170 20 Q210 50 180 90 Z" fill="{CORAL}" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/></svg>'
add('r20', 'pubblicita', 'terzo2', f'''      {stk('t-a', 'PUBBLICITÀ', 140, 360, '#fff', GREY, -5, 120, 1)}
      {cross('t-x', 340, 240, 400)}
      {person('t-p0', 250, 1400, 0, 3.0, True)}{person('t-p1', 710, 1400, 4, 3.0, True)}
      {HEART}
      {Hd('t-t', "un'<span class=\"hl\">amica</span>", 720, 170)}''', J('#t-a', 'pop', 0.0) + '    draw(tl, "#t-x", 0.3, 0.2);\n'
    + STAG(['#t-p0', '#t-p1'], 'rise', '«amica» - 0.45', 0.08) + J('#t-t', 'slam', '«amica» - 0.15') + J('#t-h', 'pop', '«amica» + 0.05')
    + '    tl.fromTo("#t-h", { scale: 1 }, { scale: 1.15, duration: 0.15, yoyo: true, repeat: 1 }, «amica» + 0.35);', ground='cream',
    fx=[('pop', 'pubblicita', 0.0, 0.2), ('tear', 'pubblicita', 0.3, 0.35), ('whoosh-short', 'amica', -0.45, 0.2), ('sparkle', 'amica', 0.05, 0.3)])

# 21. "Terzo: il buono vale 50 euro,"
add('r21', 'terzo2', 'piega', f'''      {reason('u', 3, SUN)}
      {Sm('u-s', 'il buono vale', 540, 76, GREY)}
      {voucher('u-v', 200, 700, 680, '50€', 'BUONO REGALO', '', '#fff', CORAL, -3)}''', J('#u-n', 'spin', 0.0) + J('#u-s', 'up', 0.3) + J('#u-v', 'flip', '«vale» - 0.15', 0.45)
    + '    punch(tl, "#u-v-a", «cinquanta2» + 0.05, 1.2);', ground='cream',
    fx=[('pop', 'terzo2', 0.0, 0.25), ('whoosh-short', 'vale', -0.15, 0.22), ('register', 'cinquanta2', 0.05, 0.25)])

# 22. "...ma piega e colore ne costano 70." (two bars: the voucher 50, the services 70)
def barc(p, x, h, col, lab, val):
    return (f'<div id="{p}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{1450 - h}px;width:300px;height:{h}px;background:{col};border:10px solid {INK};border-radius:24px 24px 0 0;box-shadow:12px 0 0 {INK};box-sizing:border-box">'
            f'<div style="position:absolute;left:0;right:0;top:30px;text-align:center;font:800 100px/1 {SF};color:{INK}">{val}</div></div>'
            f'<div id="{p}-l" style="position:absolute;left:{x - 40}px;width:380px;top:1480px;text-align:center;font:700 50px/1.1 {SF};color:{INK}" data-layout-allow-overlap>{lab}</div>')
add('r22', 'piega', 'differenza', f'''      {Hd('v-t', 'piega + colore', 280, 120)}
      {barc('v-a', 170, 520, '#fff', 'buono', '50€')}
      {barc('v-b', 610, 760, CORAL, 'piega + colore', '70€')}
      <div style="position:absolute;left:-40px;right:-40px;top:1450px;height:12px;background:{INK}"></div>''', J('#v-t', 'up', 0.0) + J('#v-a', 'grow', 0.1) + J('#v-a-l', 'up', 0.2)
    + J('#v-b', 'grow', '«settanta» - 0.4', 0.45) + J('#v-b-l', 'up', '«settanta» - 0.3') + '    punch(tl, "#v-b", «settanta» + 0.1, 1.05);', ground='cream',
    fx=[('swoosh', 'piega', 0.0, 0.22), ('pop', 'piega', 0.15, 0.2), ('riser', 'settanta', -0.45, 0.15), ('hit', 'settanta', 0.05, 0.3)])

# 23. "La differenza la paga lei, volentieri." (+20€ burst)
add('r23', 'differenza', 'mosse', f'''      {Sm('w-s', 'la differenza', 280, 76, 'rgba(255,255,255,0.8)')}
      {burst('w-br', 140, 400, 800)}
      {Hd('w-n', '+20€', 640, 260, INK)}
      {Hd('w-t', 'la paga lei', 1260, 140, '#fff')}
      {tag('w-g', 'VOLENTIERI', 360, 1460, SUN, 4).replace('class="tag"', 'class="tag" ').replace(f'background:{SUN}', f'background:{SUN};color:{INK}')}''',
    '''    tl.fromTo("#w-br", { scale: 0, rotation: -30 }, { scale: 1, rotation: 30, duration: 0.5, ease: "back.out(1.7)", transformOrigin: "50% 50%" }, 0.0);
''' + J('#w-n', 'slam', 0.08) + J('#w-t', 'up', '«paga1» - 0.3') + J('#w-g', 'pop', '«volentieri» - 0.05'), ground='navy', mq='+20€',
    fx=[('hit', 'differenza', 0.05, 0.35), ('cash', 'differenza', 0.15, 0.3), ('swoosh', 'paga1', -0.3, 0.2), ('ding', 'volentieri', -0.05, 0.25)])

# ================================================================ THREE MOVES
# 24. "Tre mosse per farlo anche tu."
add('r24', 'mosse', 'uno', f'''      {Hd('x-t', '3 MOSSE', 620, 230, '#fff')}
      {Sm('x-s', 'per farlo anche tu', 900, 80, INK)}
      {''.join(f'<div class="num" id="x-n{k}" style="left:{150 + k * 300}px;top:1120px;background:#fff;color:{INK}">{k + 1}</div>' for k in range(3))}''',
    J('#x-t', 'slam', 0.0) + J('#x-s', 'up', '«farlo» - 0.1') + STAG(['#x-n0', '#x-n1', '#x-n2'], 'pop', 0.4, 0.12), ground='coral', mq='3 MOSSE',
    fx=[('boom', 'mosse', 0.0, 0.4), ('pop', 'mosse', 0.4, 0.2), ('pop', 'mosse', 0.52, 0.2), ('pop', 'mosse', 0.64, 0.2)])

# 25. "Uno: il buono deve essere..."
add('r25', 'uno', 'bello', f'''      {reason('y', 1)}
      {Sm('y-s', 'il buono deve essere', 540, 76, GREY)}
      {voucher('y-v', 230, 720, 620, '', 'BUONO REGALO', '', '#fff', CORAL, 4)}''', J('#y-n', 'spin', 0.0) + J('#y-s', 'up', 0.2) + J('#y-v', 'flip', 0.35, 0.5), ground='cream',
    fx=[('pop', 'uno', 0.0, 0.25), ('whoosh-short', 'uno', 0.35, 0.22)])

# 26. "...bello, da regalare, non un foglietto." (the nice voucher gets a tick, a crumpled slip gets a cross)
SLIP = (f'<div id="z-f" data-layout-allow-overlap style="position:absolute;left:610px;top:900px;width:340px;height:250px;transform:rotate(9deg)">'
        f'<svg viewBox="0 0 340 250" width="340" height="250"><path d="M10 20 L90 8 L170 26 L250 6 L330 22 L322 120 L334 230 L240 244 L160 226 L70 246 L14 232 L24 130 Z" fill="#e9e5dc" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
        f'<path d="M60 90 H270 M60 140 H230" stroke="{GREY}" stroke-width="10" stroke-linecap="round"/></svg></div>')
add('r26', 'bello', 'due', f'''      {Hd('z-t', '<span class="hl">BELLO</span>', 270, 200)}
      {Sm('z-s', 'da regalare', 500, 76, GREY)}
      {voucher('z-v', 70, 880, 460, '', 'BUONO REGALO', '', '#fff', CORAL, -6)}
      {check('z-c', 220, 1200, 200)}
      {SLIP}
      {cross('z-x', 640, 880, 290)}
      {Sm('z-u', 'non un foglietto', 1460, 66, RED)}''', J('#z-t', 'slam', 0.0) + J('#z-v', 'L', 0.1) + J('#z-s', 'up', '«regalare» - 0.1') + '    draw(tl, "#z-c", «regalare» + 0.1, 0.25);\n'
    + J('#z-f', 'R', '«foglietto» - 0.6') + '    draw(tl, "#z-x", «foglietto» - 0.05, 0.2);\n' + J('#z-u', 'up', '«foglietto» - 0.05') + '    shake(tl, "#z-f", «foglietto» + 0.1, 14);', ground='cream',
    fx=[('sparkle', 'bello', 0.0, 0.3), ('ding', 'regalare', 0.1, 0.25), ('swipe', 'foglietto', -0.6, 0.2), ('tear', 'foglietto', -0.05, 0.3)])

# 27. "Due: mettilo dove si paga..." (the voucher stands on the register)
add('r27', 'due', 'chiedi', f'''      {reason('aa', 2, TEAL)}
      {Hd('aa-t', 'dove si <span class="hl">paga</span>', 540, 150)}
      {register('aa-r', 330, 1100, 1.2)}
      {voucher('aa-v', 330, 760, 420, '', 'BUONO', '', '#fff', CORAL, 8)}''', J('#aa-n', 'spin', 0.0) + J('#aa-t', 'up', 0.15) + J('#aa-r', 'rise', 0.1) + J('#aa-v', 'drop', '«paga2» - 0.4', 0.4), ground='cream',
    fx=[('pop', 'due', 0.0, 0.25), ('register', 'due', 0.4, 0.3), ('thud', 'paga2', -0.1, 0.3)])

# 28. "...e chiedi: vuoi farne uno per Natale?" (a speech bubble)
add('r28', 'chiedi', 'tre', f'''      {Sm('ab-s', 'e chiedi', 280, 80, GREY)}
      <div class="cd" id="ab-b" style="left:110px;top:420px;width:860px;height:420px;border-radius:60px">
        <div style="position:absolute;left:60px;right:60px;top:70px;font:800 96px/1.12 {SF};letter-spacing:-0.03em;color:{INK}">“Vuoi farne uno per <span style="color:{CORAL}">Natale</span>?”</div></div>
      <svg viewBox="0 0 120 120" width="120" height="120" data-layout-allow-overlap style="position:absolute;left:300px;top:826px"><path id="ab-tl" d="M10 0 L110 0 L20 110 Z" fill="#fff" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/></svg>
      {person('ab-p', 300, 1480, 1, 3.6, True)}
      {gift('ab-g', 690, 1240, 1.1, CORAL, SUN)}''', J('#ab-p', 'rise', 0.0) + J('#ab-b', 'pop', '«chiedi» + 0.35') + J('#ab-g', 'drop', '«natale» - 0.3')
    + '    punch(tl, "#ab-b", «natale» + 0.05, 1.06);', ground='sun',
    fx=[('swoosh', 'chiedi', 0.0, 0.22), ('notif', 'chiedi', 0.35, 0.3), ('ding', 'natale', 0.0, 0.25)])

# 29. "Tre: pubblicalo nelle storie," (a phone with a story)
STORY = (f'<div style="position:absolute;inset:0;background:linear-gradient(160deg,{CORAL},{PURP})"></div>'
         + ''.join(f'<i style="position:absolute;left:{30 + k * 160}px;top:60px;width:140px;height:8px;border-radius:4px;background:{"#fff" if k == 0 else "rgba(255,255,255,0.4)"}"></i>' for k in range(3))
         + voucher('ac-v', 60, 330, 400, '50€', 'BUONO REGALO', '', '#fff', CORAL, -5))
add('r29', 'tre', 'scritto', f'''      {reason('ac', 3, SUN)}
      {Hd('ac-t', 'nelle <span class="hl">storie</span>', 500, 140)}
      {phone('ac-ph', 260, 760, 560, STORY)}''', J('#ac-n', 'spin', 0.0) + J('#ac-ph', 'rise', 0.15, 0.45) + J('#ac-t', 'up', '«storie» - 0.2') + J('#ac-v', 'pop', '«storie»'), ground='cream',
    fx=[('pop', 'tre', 0.0, 0.25), ('swipe', 'tre', 0.15, 0.25), ('pop', 'storie', 0.0, 0.2)])

# 30. "...con scritto: regalo dell'ultimo minuto." (the story caption slams in, a clock spins)
STORY2 = (f'<div style="position:absolute;inset:0;background:linear-gradient(160deg,{CORAL},{PURP})"></div>'
          + voucher('ad-v', 40, 520, 440, '50€', 'BUONO REGALO', '', '#fff', CORAL, 4))
add('r30', 'scritto', 'tu', f'''      {phone('ad-ph', 230, 300, 620, STORY2)}
      <div id="ad-k" data-layout-allow-overlap style="position:absolute;left:150px;top:520px;width:780px;padding:26px 30px;border-radius:24px;background:#fff;border:8px solid {INK};box-shadow:10px 10px 0 {INK};transform:rotate(-5deg);font:800 76px/1.05 {SF};letter-spacing:-0.03em;color:{INK};text-align:center;opacity:0">REGALO DELL'<span style="color:{CORAL}">ULTIMO MINUTO</span></div>
      {clock('ad-c', 720, 1100, 280)}''', J('#ad-ph', 'pop', 0.0, 0.3) + '    stamp(tl, "#ad-k", «minuto» - 0.45, -5);\n' + J('#ad-c', 'spin', '«minuto» - 0.2')
    + '''    tl.fromTo("#ad-c-m", { rotation: 0 }, { rotation: 720, duration: 1.0, ease: "power2.inOut", svgOrigin: "100 100" }, «minuto» - 0.1);
    tl.fromTo("#ad-c-h", { rotation: 0 }, { rotation: 60, duration: 1.0, ease: "power2.inOut", svgOrigin: "100 100" }, «minuto» - 0.1);''', ground='cream',
    fx=[('typing', 'scritto', 0.1, 0.25), ('stamp', 'minuto', -0.45, 0.45), ('tick', 'minuto', 0.0, 0.2), ('tick', 'minuto', 0.25, 0.2), ('tick', 'minuto', 0.5, 0.2)])

# ================================================================ QUESTION + KEYWORD + LOOP
# 31. "Tu li vendi già i buoni regalo?"
add('r31', 'tu', 'scrivilo', f'''      {Sm('ae-s', 'tu li vendi', 360, 90, 'rgba(255,255,255,0.8)')}
      {Hd('ae-t', 'GIÀ?', 480, 300, SUN)}
      {voucher('ae-v', 270, 950, 540, '', 'BUONO REGALO', '', '#fff', CORAL, -6)}''', J('#ae-s', 'up', 0.0) + J('#ae-t', 'slam', '«gia» - 0.15') + J('#ae-v', 'flip', 0.2)
    + '    tl.fromTo("#ae-v", { rotationY: 0 }, { rotationY: 360, transformPerspective: 1200, duration: 0.9, ease: "power2.inOut" }, 0.6);', ground='navy', mq='GIÀ?',
    fx=[('swoosh', 'tu', 0.0, 0.22), ('hit', 'gia', -0.15, 0.35), ('whoosh-short', 'tu', 0.6, 0.2)])

# 32. "Scrivilo nei commenti."
add('r32', 'scrivilo', 'cta', f'''      <div class="bt" id="af-c" data-layout-allow-overlap style="left:110px;top:460px;width:860px;height:170px;background:#fff;color:{INK};line-height:150px">scrivilo nei commenti</div>
      {''.join(f'<div class="bt" id="af-n{k}" data-layout-allow-overlap style="left:{[110, 400, 690][k]}px;top:760px;width:{[260, 260, 280][k]}px;height:150px;background:{[GRN, CORAL, SUN][k]};color:{"#fff" if k < 2 else INK};font-size:{[80, 80, 50][k]}px;line-height:{[130, 130, 130][k]}px">{["SÌ", "NO", "non ancora"][k]}</div>' for k in range(3))}''',
    J('#af-c', 'rise', 0.0, 0.32) + STAG(['#af-n0', '#af-n1', '#af-n2'], 'pop', 0.3, 0.1), ground='cream',
    fx=[('notif', 'scrivilo', 0.0, 0.3), ('pop', 'scrivilo', 0.3, 0.2), ('pop', 'scrivilo', 0.4, 0.2), ('pop', 'scrivilo', 0.5, 0.2)])

# 33. "Scrivi REGALO nei commenti" (comment bar + keyboard)
add('r33', 'cta', 'mando', f'''      {Sm('ag-a', 'scrivi nei commenti', 300, 66, GREY)}
      {Hd('ag-w', 'REGALO', 390, 220, CORAL)}
      {commentbar('ag', 'REGALO', 780, dark=False)}
      {keyboard('ag', 1230, dark=False)}''', '''    tl.fromTo("#ag-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);
    tl.fromTo("#ag-bar", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.26, ease: "expo.out" }, 0.0);
    tl.fromTo("#ag-w", { scale: 1.6, opacity: 0, rotation: -6 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.26, ease: "back.out(2)" }, «regaloK» - 0.2);
''' + commentbar_js('ag', '«regaloK» - 0.2', 0.08) + keys_js('ag', 'REGALO', '«regaloK» - 0.2', 0.08) + '''    tl.fromTo("#ag-pub", { scale: 1 }, { scale: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, «regaloK» + 0.6);''', KBCSS, ground='cream',
    fx=[('swipe', 'cta', -0.15, 0.24), ('typing', 'regaloK', -0.2, 0.25), ('click', 'regaloK', 0.6, 0.4)])

# 34. "...e ti mando le frasi per venderlo alla cassa." (the DM)
add('r34', 'mando', 'epensa', f'''      {Sm('ah-a', 'ti arriva in DM', 300, 66, GREY)}
      {dmcard('ah', 440, 'Le frasi per venderlo', 'alla cassa, pronte da usare', dark=False, icon=CORAL)}
      {gift('ah-g', 440, 1120, 1.3)}''', '''    tl.fromTo("#ah-dm", { y: -900, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: "back.out(1.4)" }, 0.0);
    tl.fromTo("#ah-doc", { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.4)" }, 0.45);
''' + J('#ah-g', 'drop', '«cassa» - 0.5') + '''    tl.fromTo("#ah-g-lid", { y: 0, rotation: 0 }, { y: -70, rotation: -16, duration: 0.25, ease: "back.out(2)", svgOrigin: "20 70" }, «cassa» + 0.05);''', ground='cream',
    fx=[('notif', 'mando', 0.0, 0.3), ('pop', 'mando', 0.45, 0.2), ('thud', 'cassa', -0.1, 0.25), ('sparkle', 'cassa', 0.05, 0.3)])

# 35. loop: "E pensa che questa parrucchiera..." -> "Questa parrucchiera a dicembre..." (zoom back into the first frame)
add('r35', 'epensa', 'END', f'''      <div id="ai-w" data-layout-allow-overlap style="position:absolute;inset:0;transform-origin:50% 45%">{hookset('ai')}</div>
      {Hd('ai-s', 'questa <span style="color:{CORAL}">parrucchiera</span>', 270, 92, INK)}''',
    salon_js('ai', 0.0, T['END'] - T['epensa']) + '''    tl.fromTo("#ai-w", { scale: 0.85, rotation: 2 }, { scale: 1.3, rotation: -3, duration: DUR, ease: "power2.in" }, 0);
    tl.fromTo("#ai-s", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, 0.45);''', ground='cream', cam=False,
    fx=[('riser', 'epensa', -0.2, 0.18), ('snip', 'epensa', 0.3, 0.25), ('snip', 'epensa', 0.8, 0.25)])
