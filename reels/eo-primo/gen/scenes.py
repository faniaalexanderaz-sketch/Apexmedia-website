# Essenza d'Oriente, "4 cose da sapere prima del tuo primo massaggio" (fast loop).
# Facts: open every day 9:30-22:30; booking by WhatsApp 331 715 3533; treatments as on the site; Via San Lorenzo 46, Alessandria;
# 5,0 stars on Google with 146 reviews (as shown on the centre's listing). No prices, no medical claims.
import sys
sys.path.insert(0, '../../eo-kit'); sys.path.insert(0, '.')
from fast import *
from xmas import snow
from times import T
R = Reel(T)
snow(R)
def S_(*a, **k): S(R, *a, **k)
V0 = 5.0
RATE = 0.06
DL = round(T['END'] - T['perche'], 3)
GOLD = '#EAD9A0'
HOOK = lambda p, hidden=False: (f'''      {tx(p + '1', 'mai fatto un', 250, 105, PAPER, 't-x sh', 'opacity:0' if hidden else '')}
      {tx(p + '2', 'massaggio', 385, 132, GOLD, 't-x sh', 'opacity:0' if hidden else '')}
      {tx(p + '3', 'da noi?', 580, 150, PAPER, 't-di sh', 'font-size:150px' + (';opacity:0' if hidden else ''))}''')
CHIPS = ['Oli essenziali', 'Tuina Shiatsu', 'Riflessologia', 'Massaggio Spa']

# 1. "Non hai mai fatto un massaggio da noi?" (hook: real massage + the question + hit)
S_('p01', 'start', 'quattro', f'''      {vid('a-v', 'clip1.mp4', T['quattro'], V0)}
{HOOK('a-t')}''', f'''    tl.fromTo("#a-v-w", {{ scale: 1.16 }}, {{ scale: {1.16 - RATE * T['quattro']:.3f}, duration: DUR, ease: "none" }}, 0);
    tl.fromTo("#a-t1, #a-t2, #a-t3", {{ scale: 1.12 }}, {{ scale: 1, duration: 0.4, ease: "expo.out" }}, 0);''', tr='N', cam=False, snd=None,
    fx=[('boom', 'start', 0.0, 0.3), ('hit', 'start', 0.0, 0.2)])

# 2. "Quattro cose da sapere,"
S_('p02', 'quattro', 'veloci', f'''      {tx('b-n', '4', 330, 520, GOLD, 't-d', 'font-weight:600')}
      {tx('b-t1', 'cose da sapere', 980, 130, PAPER, 't-x')}''', f'''{slam('#b-n', 0.0, 2.2)}{up('#b-t1', '«sapere» - 0.3')}''', ink=True, tr='P',
    fx=[('boom', 'quattro', 0.0, 0.2), ('pop', 'sapere', -0.3, 0.2)])

# 3. "...veloci."
S_('p03', 'veloci', 'uno', f'''      {tx('c-t1', 'veloci', 700, 240, PAPER, 't-x')}''', f'''{slam('#c-t1', 0.0)}{shake('#c-t1', 0.2)}''', ink=True, tr='L',
    css=f'    #p03-st {{ background: {CUORE} !important; }}\n', fx=[('glitch', 'veloci', 0.0, 0.14)])

# 4. "Uno: siamo aperti tutti i giorni,"
S_('p04', 'uno', 'dalle', f'''      {badge('d-b', 1)}
      {tx('d-t1', 'aperti', 520, 200, PAPER, 't-x')}
      {tx('d-t2', 'tutti i giorni', 740, 130, GOLD, 't-x')}
      {week('d', 1020)}''', f'''{slam('#d-b', 0.0, 2.0)}{slam('#d-t1', 0.25)}{up('#d-t2', '«giorni» - 0.3')}
    tl.fromTo("#d-d0, #d-d1, #d-d2, #d-d3, #d-d4, #d-d5, #d-d6", {{ scale: 0, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.18, ease: "back.out(3)", stagger: 0.08 }}, 0.45);''', ink=True, tr='U',
    fx=[('ding', 'uno', 0.0, 0.2)] + [('click', 'uno', 0.45 + 0.08 * k, 0.2) for k in range(0, 7, 2)])

# 5. "...dalle nove e mezza alle dieci e mezza di sera."
S_('p05', 'dalle', 'due', f'''      {vid('e-v', 'xstreet.mp4', T['due'] - T['dalle'], 0.4)}
      {tx('e-t1', '9:30', 250, 250)}
      {tx('e-t2', '22:30', 560, 250, GOLD, 't-x sh')}
      {tx('e-t3', 'di sera', 860, 150, PAPER, 't-di sh', 'font-size:150px')}''', f'''{zoom('#e-v-w')}{slam('#e-t1', 0.0)}{slam('#e-t2', '«alle» - 0.05')}{up('#e-t3', '«sera» - 0.1')}''', tr='P',
    fx=[('key-press', 'dalle', 0.0, 0.2), ('hit', 'alle', -0.05, 0.18)])

# 6. "Due: prenoti in un attimo,"
S_('p06', 'due', 'messaggio', f'''      {vid('f-v', 'phone.mp4', T['messaggio'] - T['due'], 0.6)}
      {badge('f-b', 2)}
      {tx('f-t1', 'prenoti', 500, 200)}
      {tx('f-t2', 'in un attimo', 720, 140, GOLD, 't-x sh')}''', f'''{zoom('#f-v-w')}{slam('#f-b', 0.0, 2.0)}{slam('#f-t1', 0.3)}{slam('#f-t2', '«attimo» - 0.2')}''', tr='R',
    fx=[('ding', 'due', 0.0, 0.2), ('pop', 'attimo', -0.2, 0.2)])

# 7. "...con un messaggio su WhatsApp."
S_('p07', 'messaggio', 'tre', f'''      {tx('g-t1', 'un messaggio', 250, 140, PAPER, 't-x')}
      {bubble('g-b1', 'Ciao! Vorrei prenotare un massaggio', 600)}
      {wa('g-wa', 1050)}''', f'''{slam('#g-t1', 0.0)}{up('#g-b1', 0.2)}    pop(tl, "#g-wa", «whatsapp» - 0.1);
    tl.to("#g-wa", {{ scale: 1.08, duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut" }}, «whatsapp» + 0.3);''', ink=True, tr='P',
    css='    #p07-st { background: #0B2A17 !important; }\n', fx=[('notif', 'messaggio', 0.2, 0.25), ('pop', 'whatsapp', -0.1, 0.2)])

# 8. "Tre: scegli tu il trattamento:"
S_('p08', 'tre', 'oli', f'''      {badge('h-b', 3)}
      {tx('h-t1', 'scegli tu', 500, 190, PAPER, 't-x')}
''' + ''.join(f'''      <div class="chip" id="h-c{k}" style="left:0;right:0;margin:0 auto;width:fit-content;top:{780 + k * 190}px;font-size:76px">{n}</div>\n''' for k, n in enumerate(CHIPS)),
    f'''{slam('#h-b', 0.0, 2.0)}{slam('#h-t1', '«scegli» - 0.05')}    tl.fromTo("#h-c0, #h-c1, #h-c2, #h-c3", {{ opacity: 0, x: (i) => i % 2 ? 700 : -700 }}, {{ opacity: 1, x: 0, duration: 0.24, ease: "back.out(1.6)", stagger: 0.08 }}, «scegli» + 0.25);''', ink=True, tr='D',
    fx=[('ding', 'tre', 0.0, 0.2), ('whoosh-short', 'scegli', 0.25, 0.14), ('whoosh-short', 'scegli', 0.45, 0.14)])

# 9. "Oli essenziali, per cervicale e schiena."
S_('p09', 'oli', 'tui', f'''      {vid('i-v', 'oil.mp4', T['tui'] - T['oli'], 0.4)}
      {tx('i-t1', 'oli essenziali', 250, 140)}
      {tx('i-t2', 'cervicale e schiena', 1480, 90, GOLD, 't-x sh')}''', f'''{zoom('#i-v-w')}{slam('#i-t1', 0.0)}{up('#i-t2', '«cervicale» - 0.05')}''', tr='P',
    fx=[('ding', 'oli', 0.0, 0.2), ('pop', 'cervicale', -0.05, 0.2)])

# 10. "Tuina Shiatsu, lungo i meridiani."
S_('p10', 'tui', 'rifle', f'''      {vid('j-v', 'clip2.mp4', T['rifle'] - T['tui'], 5.0)}
      {tx('j-t1', 'tuina shiatsu', 250, 140)}
      {tx('j-t2', 'lungo i meridiani', 1480, 100, GOLD, 't-x sh')}''', f'''{zoom('#j-v-w')}{slam('#j-t1', 0.0)}{up('#j-t2', '«meridiani» - 0.2')}''', tr='L',
    fx=[('ding', 'tui', 0.0, 0.2), ('key-press', 'meridiani', -0.2, 0.2)])

# 11. "Riflessologia plantare."
S_('p11', 'rifle', 'massaggio2', f'''      {vid('k-v', 'feet.mp4', T['massaggio2'] - T['rifle'], 0.8)}
      {tx('k-t1', 'riflessologia', 250, 140)}
      {tx('k-t2', 'plantare', 420, 170, GOLD, 't-di sh', 'font-size:170px')}''', f'''{zoom('#k-v-w')}{slam('#k-t1', 0.0)}{up('#k-t2', 0.6)}''', tr='P',
    fx=[('ding', 'rifle', 0.0, 0.2)])

# 12. "O il massaggio Spa, da un'ora e mezza."
S_('p12', 'massaggio2', 'quattro2', f'''      {vid('l-v', 'clip1.mp4', T['quattro2'] - T['massaggio2'], 9.0)}
      {tx('l-t1', 'massaggio spa', 250, 140)}
      <div class="chip" id="l-ch" style="left:380px;top:460px;background:{GOLD};font-size:70px">90 MIN</div>''', f'''{zoom('#l-v-w')}{slam('#l-t1', 0.0)}    pop(tl, "#l-ch", «unora» - 0.05);''', tr='U',
    fx=[('ding', 'massaggio2', 0.0, 0.2), ('pop', 'unora', -0.05, 0.2)])

# 13. "Quattro: ci trovi in Via San Lorenzo 46, ad Alessandria."
S_('p13', 'quattro2', 'cinque', f'''      {badge('m-b', 4)}
      {pin('m-pin', 420, 470, 240)}
      {tx('m-t1', 'via san lorenzo 46', 860, 100, PAPER, 't-x')}
      {tx('m-t2', 'Alessandria', 990, 140, GOLD, 't-di', 'font-size:140px')}''', f'''{slam('#m-b', 0.0, 2.0)}{drop('#m-pin', 0.3)}{slam('#m-t1', '«lorenzo» - 0.2')}{up('#m-t2', '«alessandria» - 0.05')}''', ink=True, tr='P',
    fx=[('ding', 'quattro2', 0.0, 0.2), ('pop', 'quattro2', 0.35, 0.2), ('key-press', 'lorenzo', -0.2, 0.2)])

# 14. "Cinque stelle su Google, con 146 recensioni."
S_('p14', 'cinque', 'adesso', f'''      {tx('n-t0', '5,0', 260, 260, GOLD, 't-x')}
      {stars('n', 600)}
      {tx('n-t1', 'su Google', 820, 120, PAPER, 't-x')}
      {tx('n-n', '0', 1050, 220, PAPER, 't-x')}
      {tx('n-t2', 'recensioni', 1300, 110, GOLD, 't-x')}''', f'''{slam('#n-t0', 0.0)}
    tl.fromTo(".n-st", {{ scale: 0, rotation: -60, transformOrigin: "50% 50%" }}, {{ scale: 1, rotation: 0, duration: 0.24, ease: "back.out(3)", stagger: 0.08 }}, 0.15);
{up('#n-t1', '«google» - 0.1')}{slam('#n-n', '«centoq» - 0.1')}
    count(tl, "#n-n", 0, 146, «centoq» - 0.1, 0.6);
{up('#n-t2', '«recensioni» - 0.05')}''', ink=True, tr='D',
    fx=[('sparkle', 'cinque', 0.15, 0.2)] + [('click', 'cinque', 0.15 + 0.08 * k, 0.18) for k in range(0, 5, 2)] + [('typing', 'centoq', -0.1, 0.2)])

# 15. "Adesso sai tutto."
S_('p15', 'adesso', 'scrivici', f'''      {vid('o-v', 'phonedown.mp4', T['scrivici'] - T['adesso'], 1.0)}
      {tx('o-t1', 'adesso', 280, 190)}
      {tx('o-t2', 'sai tutto', 470, 170, GOLD, 't-x sh')}''', f'''{zoom('#o-v-w')}{slam('#o-t1', 0.0)}{slam('#o-t2', 0.4)}''', tr='P',
    fx=[('pop', 'adesso', 0.4, 0.2)])

# 16. "Scrivici su WhatsApp e prenota il tuo primo massaggio."
S_('p16', 'scrivici', 'perche', f'''      {lockup('q-lk', 280, full=True)}
      {wa('q-wa', 860)}
      {tx('q-t1', 'prenota il tuo', 1130, 100, GOLD, 't-x')}
      {tx('q-t2', 'primo massaggio', 1250, 130, PAPER, 't-x')}''', f'''    tl.fromTo("#q-lk", {{ y: -80, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: "expo.out" }}, 0.0);
    pop(tl, "#q-wa", 0.15);
    tl.to("#q-wa", {{ scale: 1.07, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }}, 0.7);
{slam('#q-t1', '«prenota» - 0.1')}{slam('#q-t2', '«primo» - 0.05')}''', ink=True, tr='D',
    fx=[('notif', 'scrivici', 0.15, 0.25), ('pop', 'primo', -0.05, 0.2)])

# 17. "Perché se non sei mai venuto..." (back onto the opening footage, ending on its first frame)
S_('p17', 'perche', 'END', f'''      {vid('w-v', 'clip1.mp4', DL, round(V0 - DL, 3))}
      {tx('w-t0', 'perché se non sei', 330, 100, GOLD, 't-x sh')}
      {tx('w-t00', 'mai venuto…', 450, 120, PAPER, 't-x sh')}
{HOOK('w-t', True)}''', f'''    tl.fromTo("#w-v-w", {{ scale: {1.16 + RATE * DL:.3f} }}, {{ scale: 1.16, duration: DUR, ease: "none" }}, 0);
{up('#w-t0', 0.0)}{up('#w-t00', 0.4)}    tl.to("#w-t0, #w-t00", {{ opacity: 0, duration: 0.08 }}, DUR - 0.12);
    tl.fromTo("#w-t1, #w-t2, #w-t3", {{ opacity: 0, scale: 1.12 }}, {{ opacity: 1, scale: 1.12, duration: 0.01 }}, DUR - 0.06);''', tr='P', cam=False,
    fx=[('riser', 'perche', 0.0, 0.16)])
