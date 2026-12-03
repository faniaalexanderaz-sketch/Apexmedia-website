# Essenza d'Oriente, "Chiudi il computer alle 7, alle 8 sei sul lettino" (fast loop).
# Facts: open every day 9:30-22:30 (as published by the centre); treatments and descriptions as on the site
# (oli essenziali per cervicale e schiena, Tuina Shiatsu lungo i meridiani, riflessologia plantare, massaggio Spa 90 min).
# "Ti diciamo se c'è posto": availability is not promised. No prices, no medical claims.
import sys
sys.path.insert(0, '../../eo-kit'); sys.path.insert(0, '.')
from fast import *
from xmas import snow
from times import T
R = Reel(T)
snow(R)
def S_(*a, **k): S(R, *a, **k)
V0 = 2.2
RATE = 0.06
DL = round(T['END'] - T['ricorda'], 3)
GOLD = '#EAD9A0'
HOOK = lambda p, hidden=False: (f'''      {tx(p + '1', 'chiudi il pc', 250, 115, PAPER, 't-x sh', 'opacity:0' if hidden else '')}
      {tx(p + '2', '19:00', 400, 300, GOLD, 't-x sh', 'opacity:0' if hidden else '')}''')

# 1. "Esci dal lavoro alle sette," (hook: the office at night + the hour + hit)
S_('s01', 'start', 'otto', f'''      {vid('a-v', 'laptop.mp4', T['otto'], V0)}
{HOOK('a-t')}''', f'''    tl.fromTo("#a-v-w", {{ scale: 1.16 }}, {{ scale: {1.16 - RATE * T['otto']:.3f}, duration: DUR, ease: "none" }}, 0);
    tl.fromTo("#a-t1, #a-t2", {{ scale: 1.12 }}, {{ scale: 1, duration: 0.4, ease: "expo.out" }}, 0);
{shake('#a-t2', '«sette» - 0.05')}''', tr='N', cam=False, snd=None,
    fx=[('boom', 'start', 0.0, 0.3), ('hit', 'start', 0.0, 0.2), ('key-press', 'sette', -0.05, 0.2)])

# 2. "...alle otto sei sul lettino."
S_('s02', 'otto', 'da', f'''      {vid('b-v', 'clip1.mp4', T['da'] - T['otto'], 4.5)}
      {tx('b-t1', '20:00', 230, 300, GOLD, 't-x sh')}
      {tx('b-t2', 'sei sul lettino', 560, 120)}''', f'''{zoom('#b-v-w')}{slam('#b-t1', 0.0)}{up('#b-t2', '«lettino» - 0.3')}''', tr='P',
    fx=[('ding', 'otto', 0.0, 0.2), ('pop', 'lettino', -0.3, 0.2)])

# 3. "Da Essenza d'Oriente..."
S_('s03', 'da', 'aperti', f'''      {lockup('c-lk', 640, full=False)}''', '''    tl.fromTo("#c-lk", { scale: 0.6, opacity: 0 }, { scale: 1.15, opacity: 1, duration: 0.4, ease: "back.out(1.8)" }, 0.03);''', ink=True, tr='L',
    fx=[('sparkle', 'da', 0.05, 0.18)])

# 4. "...siamo aperti tutti i giorni," (the seven days light up)
S_('s04', 'aperti', 'dalle', f'''      {tx('d-t1', 'aperti', 360, 200, PAPER, 't-x')}
      {tx('d-t2', 'tutti i giorni', 580, 130, GOLD, 't-x')}
      {week('d', 900)}''', f'''{slam('#d-t1', 0.0)}{up('#d-t2', '«giorni» - 0.4')}
    tl.fromTo("#d-d0, #d-d1, #d-d2, #d-d3, #d-d4, #d-d5, #d-d6", {{ scale: 0, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.18, ease: "back.out(3)", stagger: 0.09 }}, 0.15);''', ink=True, tr='P',
    fx=[('click', 'aperti', 0.15 + 0.09 * k, 0.2) for k in range(0, 7, 2)])

# 5. "...dalle nove e mezza del mattino..."
S_('s05', 'dalle', 'alle', f'''      {vid('e-v', 'phonedown.mp4', T['alle'] - T['dalle'], 0.3)}
      {tx('e-t0', 'dalle', 250, 110, GOLD, 't-x sh')}
      {tx('e-t1', '9:30', 360, 300)}''', f'''{zoom('#e-v-w')}{up('#e-t0', 0.0)}{slam('#e-t1', 0.25)}''', tr='U',
    fx=[('key-press', 'dalle', 0.25, 0.2)])

# 6. "...alle dieci e mezza di sera."
S_('s06', 'alle', 'quindi', f'''      {vid('f-v', 'xstreet.mp4', T['quindi'] - T['alle'], 0.4)}
      {tx('f-t0', 'alle', 250, 110, GOLD, 't-x sh')}
      {tx('f-t1', '22:30', 360, 300)}
      {tx('f-t2', 'di sera', 720, 170, GOLD, 't-di sh', 'font-size:170px')}''', f'''{zoom('#f-v-w')}{up('#f-t0', 0.0)}{slam('#f-t1', '«dieci» - 0.05')}{up('#f-t2', '«sera» - 0.1')}''', tr='P',
    fx=[('hit', 'dieci', -0.05, 0.18), ('pop', 'sera', -0.1, 0.2)])

# 7. "Quindi: non ho tempo..." (struck through)
S_('s07', 'quindi', 'vale', f'''      {vid('g-v', 'desk.mp4', T['vale'] - T['quindi'], 0.4)}
      {tx('g-t1', '“non ho', 280, 170)}
      {tx('g-t2', 'tempo”', 450, 200)}
      <i id="g-x" style="position:absolute;left:130px;width:820px;top:540px;height:24px;border-radius:12px;background:{CUORE};transform-origin:0 50%;transform:rotate(-7deg) scaleX(0)"></i>''', f'''{zoom('#g-v-w', 1.25, 1.1)}{slam('#g-t1', '«tempo» - 0.5')}{slam('#g-t2', '«tempo» - 0.05')}
    tl.fromTo("#g-x", {{ scaleX: 0, rotation: -7 }}, {{ scaleX: 1, rotation: -7, duration: 0.16, ease: "power3.out" }}, «tempo» + 0.35);''', tr='R',
    fx=[('swipe', 'tempo', 0.35, 0.2)])

# 8. "...non vale più."
S_('s08', 'vale', 'collo', f'''      {tx('h-t1', 'non vale', 560, 190, PAPER, 't-x')}
      {tx('h-t2', 'più', 780, 260, GOLD, 't-x')}''', f'''{slam('#h-t1', 0.0)}{slam('#h-t2', 0.4, 2.6)}{shake('#h-t2', 0.65)}''', ink=True, tr='P',
    css=f'    #s08-st {{ background: {CUORE} !important; }}\n', fx=[('boom', 'vale', 0.4, 0.22)])

# 9. "Collo bloccato dopo otto ore al computer?"
S_('s09', 'collo', 'massaggio', f'''      {vid('i-v', 'desk.mp4', T['massaggio'] - T['collo'], 1.8)}
      {tx('i-t1', 'collo bloccato', 250, 140)}
      {tx('i-t2', '8 ore al pc?', 420, 150, GOLD, 't-x sh')}''', f'''{zoom('#i-v-w', 1.4, 1.28)}{slam('#i-t1', 0.0)}{slam('#i-t2', '«computer» - 0.5')}''', tr='L',
    fx=[('hit', 'computer', -0.5, 0.16)])

# 10. "Massaggio con oli essenziali,"
S_('s10', 'massaggio', 'per', f'''      {vid('j-v', 'oil.mp4', T['per'] - T['massaggio'], 0.4)}
      {tx('j-t1', 'oli', 260, 220)}
      {tx('j-t2', 'essenziali', 480, 190, GOLD, 't-di sh', 'font-size:190px')}''', f'''{zoom('#j-v-w')}{slam('#j-t1', '«oli» - 0.05')}{up('#j-t2', '«oli» + 0.15')}''', tr='P',
    fx=[('ding', 'oli', -0.05, 0.2)])

# 11. "...per cervicale e schiena."
S_('s11', 'per', 'vuoi', f'''      {vid('k-v', 'clip1.mp4', T['vuoi'] - T['per'], 6.0)}
      {tx('k-t1', 'cervicale', 260, 170)}
      {tx('k-t2', 'e schiena', 440, 170, GOLD, 't-x sh')}''', f'''{zoom('#k-v-w')}{slam('#k-t1', 0.1)}{slam('#k-t2', '«schiena» - 0.1')}''', tr='U',
    fx=[('pop', 'schiena', -0.1, 0.2)])

# 12. "Vuoi una pressione vera?"
S_('s12', 'vuoi', 'tui', f'''      {vid('l-v', 'clip3.mp4', T['tui'] - T['vuoi'], 0.2)}
      {tx('l-t1', 'pressione', 260, 170)}
      {tx('l-t2', 'vera?', 440, 220, GOLD, 't-x sh')}''', f'''{zoom('#l-v-w', 1.2, 1.06)}{slam('#l-t1', '«vera» - 0.5')}{slam('#l-t2', '«vera» - 0.05')}{shake('#l-v-w', '«vera» + 0.1')}''', tr='P',
    fx=[('impact-bass-1', 'vera', -0.05, 0.18)])

# 13. "Tuina Shiatsu, lungo i meridiani."
S_('s13', 'tui', 'piedi', f'''      {vid('m-v', 'clip2.mp4', T['piedi'] - T['tui'], 5.0)}
      {tx('m-t1', 'tuina', 250, 220)}
      {tx('m-t2', 'shiatsu', 470, 200, GOLD, 't-di sh', 'font-size:200px')}
      {tx('m-t3', 'lungo i meridiani', 1500, 100, PAPER, 't-x sh')}''', f'''{zoom('#m-v-w')}{slam('#m-t1', 0.0)}{up('#m-t2', 0.2)}{up('#m-t3', '«meridiani» - 0.2')}''', tr='R',
    fx=[('ding', 'tui', 0.2, 0.2), ('key-press', 'meridiani', -0.2, 0.2)])

# 14. "In piedi tutto il giorno?"
S_('s14', 'piedi', 'rifle', f'''      {vid('n-v', 'xstreet.mp4', T['rifle'] - T['piedi'], 2.0)}
      {tx('n-t1', 'in piedi', 280, 190)}
      {tx('n-t2', 'tutto il giorno?', 470, 120, GOLD, 't-x sh')}''', f'''{zoom('#n-v-w', 1.25, 1.08)}{slam('#n-t1', 0.0)}{slam('#n-t2', 0.35)}''', tr='P',
    fx=[('pop', 'piedi', 0.35, 0.2)])

# 15. "Riflessologia plantare."
S_('s15', 'rifle', 'oppure', f'''      {vid('o-v', 'feet.mp4', T['oppure'] - T['rifle'], 0.8)}
      {tx('o-t1', 'riflesso-', 250, 170)}
      {tx('o-t2', 'logia', 420, 170)}
      {tx('o-t3', 'plantare', 600, 180, GOLD, 't-di sh', 'font-size:180px')}''', f'''{zoom('#o-v-w')}{slam('#o-t1', 0.0)}{slam('#o-t2', 0.2)}{up('#o-t3', '«plantare» - 0.05')}''', tr='L',
    fx=[('ding', 'plantare', -0.05, 0.2)])

# 16. "Oppure spegni tutto per un'ora e mezza..."
S_('s16', 'oppure', 'massaggio2', f'''      {vid('p-v', 'phonedown.mp4', T['massaggio2'] - T['oppure'], 0.6)}
      {tx('p-t1', 'spegni tutto', 250, 160)}
      {tx('p-t2', 'per 90 minuti', 430, 130, GOLD, 't-x sh')}''', f'''{zoom('#p-v-w', 1.1, 1.24)}{slam('#p-t1', '«spegni» - 0.05')}{slam('#p-t2', '«unora» - 0.05')}''', tr='P', snd='swipe',
    fx=[('click-soft', 'spegni', 0.2, 0.25), ('ping', 'unora', -0.05, 0.16)])

# 17. "...con il massaggio Spa."
S_('s17', 'massaggio2', 'scrivici', f'''      {vid('q-v', 'clip1.mp4', T['scrivici'] - T['massaggio2'], 9.5)}
      {tx('q-t1', 'massaggio', 260, 180)}
      {tx('q-t2', 'spa', 440, 230, GOLD, 't-di sh', 'font-size:230px')}''', f'''{zoom('#q-v-w')}{slam('#q-t1', 0.0)}{up('#q-t2', 0.2)}''', tr='U',
    fx=[('sparkle', 'massaggio2', 0.2, 0.2)])

# 18. "Scrivici su WhatsApp, anche all'ultimo momento,"
S_('s18', 'scrivici', 'diciamo', f'''      {lockup('r-lk', 280, full=True)}
      {wa('r-wa', 860)}
      {tx('r-t1', 'anche all’ultimo', 1130, 110, GOLD, 't-x')}
      {tx('r-t2', 'momento', 1260, 150, PAPER, 't-x')}''', f'''    tl.fromTo("#r-lk", {{ y: -80, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: "expo.out" }}, 0.0);
    pop(tl, "#r-wa", 0.15);
    tl.to("#r-wa", {{ scale: 1.07, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }}, «whatsapp» + 0.1);
{slam('#r-t1', '«ultimo» - 0.1')}{slam('#r-t2', '«ultimo» + 0.3')}''', ink=True, tr='D',
    fx=[('notif', 'scrivici', 0.15, 0.25), ('pop', 'ultimo', -0.1, 0.2)])

# 19. "...e ti diciamo se c'è posto stasera." (a chat on WhatsApp green)
S_('s19', 'diciamo', 'ricorda', f'''      {tx('s-t1', 'c’è posto', 250, 170, PAPER, 't-x')}
      {tx('s-t2', 'stasera?', 430, 190, GOLD, 't-x')}
      {bubble('s-b1', 'Ciao! C’è posto stasera?', 900)}
      <div id="s-dots" style="position:absolute;left:90px;top:1090px;padding:34px 44px;border-radius:44px 44px 44px 8px;background:{PAPER};display:flex;gap:16px">{''.join(f'<i class="s-dt" style="display:block;width:22px;height:22px;border-radius:50%;background:{MUT}"></i>' for _ in range(3))}</div>''',
    f'''{slam('#s-t1', 0.0)}{slam('#s-t2', '«stasera» - 0.05')}{up('#s-b1', 0.15)}{up('#s-dots', 0.6)}
    tl.fromTo(".s-dt", {{ y: 0 }}, {{ y: -14, duration: 0.18, yoyo: true, repeat: 3, ease: "sine.inOut", stagger: 0.08 }}, 0.75);''', ink=True, tr='P',
    css='    #s19-st { background: #0B2A17 !important; }\n', fx=[('notif', 'diciamo', 0.15, 0.25), ('typing', 'diciamo', 0.7, 0.14)])

# 20. "E ricorda:" (back onto the office footage, ending on its first frame)
S_('s20', 'ricorda', 'END', f'''      {vid('w-v', 'laptop.mp4', DL, round(V0 - DL, 3))}
      {tx('w-t0', 'e ricorda…', 330, 120, GOLD, 't-x sh')}
{HOOK('w-t', True)}''', f'''    tl.fromTo("#w-v-w", {{ scale: {1.16 + RATE * DL:.3f} }}, {{ scale: 1.16, duration: DUR, ease: "none" }}, 0);
{up('#w-t0', 0.0)}    tl.to("#w-t0", {{ opacity: 0, duration: 0.08 }}, DUR - 0.12);
    tl.fromTo("#w-t1, #w-t2", {{ opacity: 0, scale: 1.12 }}, {{ opacity: 1, scale: 1.12, duration: 0.01 }}, DUR - 0.06);''', tr='P', cam=False,
    fx=[('riser', 'ricorda', 0.0, 0.16)])
