# Essenza d'Oriente, "4 massaggi, uno è il tuo" (fast loop): a quick quiz that matches an everyday situation to a treatment.
# Treatments and descriptions as on the centre's site: oli essenziali (cervicale e schiena), Tuina Shiatsu (lungo i meridiani),
# riflessologia plantare, massaggio Spa (corpo completo, 90 min). No prices, no medical claims.
import sys
sys.path.insert(0, '../../eo-kit'); sys.path.insert(0, '.')
from fast import *
from xmas import snow
from times import T
R = Reel(T)
snow(R)
def S_(*a, **k): S(R, *a, **k)
V0 = 4.0
RATE = 0.06
DL = round(T['END'] - T['ricorda'], 3)
GOLD = '#EAD9A0'
HOOK = lambda p, hidden=False: (f'''      {tx(p + '1', '4', 230, 440, GOLD, 't-d sh', 'font-weight:600' + (';opacity:0' if hidden else ''))}
      {tx(p + '2', 'massaggi', 720, 170, PAPER, 't-x sh', 'opacity:0' if hidden else '')}''')
CHIPS = [('Oli essenziali', PAPER), ('Tuina Shiatsu', PAPER), ('Riflessologia', PAPER), ('Massaggio Spa', PAPER)]

# 1. "Quattro massaggi." (hook: real massage + the number + hit)
S_('m01', 'start', 'uno', f'''      {vid('a-v', 'clip1.mp4', T['uno'], V0)}
{HOOK('a-t')}''', f'''    tl.fromTo("#a-v-w", {{ scale: 1.16 }}, {{ scale: {1.16 - RATE * T['uno']:.3f}, duration: DUR, ease: "none" }}, 0);
    tl.fromTo("#a-t1, #a-t2", {{ scale: 1.12 }}, {{ scale: 1, duration: 0.4, ease: "expo.out" }}, 0);''', tr='N', cam=False, snd=None,
    fx=[('boom', 'start', 0.0, 0.3), ('hit', 'start', 0.0, 0.2)])

# 2. "Uno è il tuo." (the four names stack, one lights up)
S_('m02', 'uno', 'rispondi', f'''      {tx('b-t1', 'uno è il tuo', 230, 140, GOLD, 't-x')}
''' + ''.join(f'''      <div class="chip" id="b-c{k}" style="left:0;right:0;margin:0 auto;width:fit-content;top:{540 + k * 200}px;font-size:84px">{n}</div>\n''' for k, (n, c) in enumerate(CHIPS)),
    f'''{slam('#b-t1', 0.0)}    tl.fromTo("#b-c0, #b-c1, #b-c2, #b-c3", {{ opacity: 0, x: (i) => i % 2 ? 700 : -700 }}, {{ opacity: 1, x: 0, duration: 0.25, ease: "back.out(1.6)", stagger: 0.07 }}, 0.05);
    tl.to("#b-c1", {{ backgroundColor: "{CUORE}", color: "{PAPER}", scale: 1.12, duration: 0.15 }}, 0.5);''', ink=True, tr='P',
    fx=[('whoosh-short', 'uno', 0.05, 0.14), ('whoosh-short', 'uno', 0.2, 0.14), ('ding', 'uno', 0.5, 0.2)])

# 3. "Rispondi di getto!" (a timer bar runs out)
S_('m03', 'rispondi', 'collo', f'''      {tx('c-t1', 'rispondi', 560, 200, PAPER, 't-x')}
      {tx('c-t2', 'di getto!', 780, 200, GOLD, 't-x')}
      <div style="position:absolute;left:140px;right:140px;top:1150px;height:26px;border-radius:13px;background:rgba(255,255,255,0.25)"><i id="c-bar" style="display:block;height:100%;border-radius:13px;background:{PAPER};transform-origin:0 50%"></i></div>''',
    f'''{slam('#c-t1', 0.0)}{slam('#c-t2', '«getto» - 0.05')}    tl.fromTo("#c-bar", {{ scaleX: 1 }}, {{ scaleX: 0, duration: DUR, ease: "none" }}, 0);''', ink=True, tr='D',
    css=f'    #m03-st {{ background: {CUORE} !important; }}\n', fx=[('typing', 'rispondi', 0.1, 0.18), ('hit', 'getto', -0.05, 0.16)])

# 4. "Collo rigido da scrivania?"
S_('m04', 'collo', 'massaggio', f'''      {vid('d-v', 'desk.mp4', T['massaggio'] - T['collo'], 0.3)}
      {tx('d-t1', 'collo rigido', 260, 150)}
      {tx('d-t2', 'da scrivania?', 430, 130, GOLD, 't-x sh')}''', f'''{zoom('#d-v-w', 1.25, 1.08)}{slam('#d-t1', 0.0)}{slam('#d-t2', '«scrivania» - 0.05')}''', tr='P',
    fx=[('pop', 'scrivania', -0.05, 0.2)])

# 5. "Massaggio con oli essenziali..."
S_('m05', 'massaggio', 'per', f'''      {vid('e-v', 'oil.mp4', T['per'] - T['massaggio'], 0.5)}
      {tx('e-t1', 'oli', 260, 220)}
      {tx('e-t2', 'essenziali', 480, 190, GOLD, 't-di sh', 'font-size:190px')}''', f'''{zoom('#e-v-w')}{slam('#e-t1', '«oli» - 0.05')}{up('#e-t2', '«oli» + 0.15')}''', tr='L',
    fx=[('ding', 'oli', -0.05, 0.2)])

# 6. "...per cervicale e schiena."
S_('m06', 'per', 'vuoi', f'''      {vid('f-v', 'clip1.mp4', T['vuoi'] - T['per'], 6.0)}
      {tx('f-t1', 'cervicale', 260, 170)}
      {tx('f-t2', 'e schiena', 440, 170, GOLD, 't-x sh')}''', f'''{zoom('#f-v-w')}{slam('#f-t1', 0.1)}{slam('#f-t2', '«schiena» - 0.1')}''', tr='P',
    fx=[('pop', 'schiena', -0.1, 0.2)])

# 7. "Vuoi una pressione vera, all'orientale?"
S_('m07', 'vuoi', 'tuina', f'''      {vid('g-v', 'clip3.mp4', T['tuina'] - T['vuoi'], 0.2)}
      {tx('g-t1', 'pressione', 260, 170)}
      {tx('g-t2', 'vera', 440, 220, GOLD, 't-x sh')}
      {tx('g-t3', 'all’orientale?', 1480, 110, PAPER, 't-x sh')}''', f'''{zoom('#g-v-w', 1.2, 1.06)}{slam('#g-t1', '«vera» - 0.5')}{slam('#g-t2', '«vera» - 0.05')}{shake('#g-v-w', '«vera» + 0.1')}{up('#g-t3', '«orientale» - 0.05')}''', tr='U',
    fx=[('impact-bass-1', 'vera', -0.05, 0.18), ('pop', 'orientale', -0.05, 0.2)])

# 8. "Tuina Shiatsu, lungo i meridiani."
S_('m08', 'tuina', 'piedi', f'''      {vid('h-v', 'clip2.mp4', T['piedi'] - T['tuina'], 5.0)}
      {tx('h-t1', 'tuina', 250, 220)}
      {tx('h-t2', 'shiatsu', 470, 200, GOLD, 't-di sh', 'font-size:200px')}
      {tx('h-t3', 'lungo i meridiani', 1500, 100, PAPER, 't-x sh')}''', f'''{zoom('#h-v-w')}{slam('#h-t1', 0.0)}{up('#h-t2', 0.2)}{up('#h-t3', '«meridiani» - 0.2')}''', tr='P',
    fx=[('ding', 'tuina', 0.2, 0.2), ('key-press', 'meridiani', -0.2, 0.2)])

# 9. "In piedi tutto il giorno?"
S_('m09', 'piedi', 'rifle', f'''      {vid('i-v', 'xstreet.mp4', T['rifle'] - T['piedi'], 1.0)}
      {tx('i-t1', 'in piedi', 280, 190)}
      {tx('i-t2', 'tutto il giorno?', 470, 120, GOLD, 't-x sh')}''', f'''{zoom('#i-v-w', 1.25, 1.08)}{slam('#i-t1', 0.0)}{slam('#i-t2', 0.35)}''', tr='R',
    fx=[('pop', 'piedi', 0.35, 0.2)])

# 10. "Riflessologia plantare."
S_('m10', 'rifle', 'vuoi2', f'''      {vid('j-v', 'feet.mp4', T['vuoi2'] - T['rifle'], 0.8)}
      {tx('j-t1', 'riflesso-', 250, 170)}
      {tx('j-t2', 'logia', 420, 170)}
      {tx('j-t3', 'plantare', 600, 180, GOLD, 't-di sh', 'font-size:180px')}''', f'''{zoom('#j-v-w')}{slam('#j-t1', 0.0)}{slam('#j-t2', 0.2)}{up('#j-t3', '«plantare» - 0.05')}''', tr='P',
    fx=[('ding', 'plantare', -0.05, 0.2)])

# 11. "Vuoi sparire per un'ora e mezza?"
S_('m11', 'vuoi2', 'massaggio2', f'''      {tx('k-t1', 'vuoi sparire', 300, 150, PAPER, 't-x')}
      {tx('k-n', '0', 520, 400, GOLD, 't-d', 'font-weight:600')}
      {tx('k-t2', 'minuti?', 990, 150, PAPER, 't-x')}''', f'''{slam('#k-t1', 0.0)}{slam('#k-n', '«unora» - 0.1', 1.6)}
    count(tl, "#k-n", 0, 90, «unora» - 0.1, 0.6);
{up('#k-t2', '«unora» + 0.2')}''', ink=True, tr='U',
    fx=[('glitch', 'sparire', 0.0, 0.14), ('typing', 'unora', -0.1, 0.2)])

# 12. "Massaggio Spa. Corpo completo."
S_('m12', 'massaggio2', 'qual', f'''      {vid('l-v', 'clip1.mp4', T['qual'] - T['massaggio2'], 9.5)}
      {tx('l-t1', 'massaggio', 260, 180)}
      {tx('l-t2', 'spa', 440, 230, GOLD, 't-di sh', 'font-size:230px')}
      {tx('l-t3', 'corpo completo', 1500, 110, PAPER, 't-x sh')}''', f'''{zoom('#l-v-w')}{slam('#l-t1', 0.0)}{up('#l-t2', 0.25)}{up('#l-t3', '«corpo» - 0.05')}''', tr='P',
    fx=[('sparkle', 'massaggio2', 0.25, 0.2), ('pop', 'corpo', -0.05, 0.2)])

# 13. "Qual è il tuo? Scrivilo nei commenti..."
S_('m13', 'qual', 'prenotalo', f'''      {tx('m-t1', 'qual è il tuo?', 260, 150, GOLD, 't-x')}
''' + ''.join(f'''      <div class="chip" id="m-c{k}" style="left:150px;top:{500 + k * 180}px;font-size:72px"><b style="color:{CUORE}">{k + 1}</b>&nbsp; {n}</div>\n''' for k, (n, c) in enumerate(CHIPS)) + f'''
      <div id="m-cm" style="position:absolute;left:0;right:0;top:1300px;margin:0 auto;width:fit-content;padding:30px 50px;border-radius:44px 44px 44px 8px;background:{PAPER};font:600 66px/1 Jost;color:{INK}">scrivilo nei commenti</div>''',
    f'''{slam('#m-t1', 0.0)}    tl.fromTo("#m-c0, #m-c1, #m-c2, #m-c3", {{ opacity: 0, x: -500 }}, {{ opacity: 1, x: 0, duration: 0.22, ease: "back.out(1.6)", stagger: 0.06 }}, 0.1);
{drop('#m-cm', '«commenti» - 0.4')}''', ink=True, tr='D',
    fx=[('whoosh-short', 'qual', 0.1, 0.14), ('notif', 'commenti', -0.4, 0.22)])

# 14. "...o prenotalo subito su WhatsApp."
S_('m14', 'prenotalo', 'ricorda', f'''      {lockup('n-lk', 300, full=True)}
      {tx('n-t1', 'prenotalo subito', 900, 110, GOLD, 't-x')}
      {wa('n-wa', 1080)}''', f'''    tl.fromTo("#n-lk", {{ y: -80, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: "expo.out" }}, 0.0);
{slam('#n-t1', 0.1)}    pop(tl, "#n-wa", 0.3);
    tl.to("#n-wa", {{ scale: 1.07, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }}, «whatsapp» + 0.1);''', ink=True, tr='P',
    fx=[('notif', 'prenotalo', 0.3, 0.25)])

# 15. "E ricorda:" (back onto the opening footage, ending on its first frame)
S_('m15', 'ricorda', 'END', f'''      {vid('w-v', 'clip1.mp4', DL, round(V0 - DL, 3))}
      {tx('w-t0', 'e ricorda…', 330, 120, GOLD, 't-x sh')}
{HOOK('w-t', True)}''', f'''    tl.fromTo("#w-v-w", {{ scale: {1.16 + RATE * DL:.3f} }}, {{ scale: 1.16, duration: DUR, ease: "none" }}, 0);
{up('#w-t0', 0.0)}    tl.to("#w-t0", {{ opacity: 0, duration: 0.08 }}, DUR - 0.12);
    tl.fromTo("#w-t1, #w-t2", {{ opacity: 0, scale: 1.12 }}, {{ opacity: 1, scale: 1.12, duration: 0.01 }}, DUR - 0.06);''', tr='P', cam=False,
    fx=[('riser', 'ricorda', 0.0, 0.16)])
