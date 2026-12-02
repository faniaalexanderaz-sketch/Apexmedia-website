# Essenza d'Oriente, offerte di Natale (fast loop): "Meno dieci per cento. Più cinque euro in regalo."
# Facts from the client: Christmas offer = 10% off the massage + 5 euro to use on the next visit. Treatments as on the site.
# No discounted prices shown (conditions not specified), no medical claims.
import sys
sys.path.insert(0, '../../eo-kit'); sys.path.insert(0, '.')
from fast import *
from xmas import snow
from times import T
R = Reel(T)
snow(R)
def S_(*a, **k): S(R, *a, **k)
V0 = 3.0
RATE = 0.06
DL = round(T['END'] - T['perche'], 3)
GOLD = '#EAD9A0'
HOOK = lambda p, hidden=False: (f'''      {tx(p + '1', '-10%', 300, 300, GOLD, 't-x sh', 'opacity:0' if hidden else '')}
      {tx(p + '2', 'sul massaggio', 640, 100, PAPER, 't-x sh', 'opacity:0' if hidden else '')}''')

# 1. "Meno dieci per cento." (hook: real massage + the number + bass hit)
S_('o01', 'start', 'piu', f'''      {vid('a-v', 'clip1.mp4', T['piu'], V0)}
{HOOK('a-t')}''', f'''    tl.fromTo("#a-v-w", {{ scale: 1.16 }}, {{ scale: {1.16 - RATE * T['piu']:.3f}, duration: DUR, ease: "none" }}, 0);
    tl.fromTo("#a-t1", {{ scale: 1.12 }}, {{ scale: 1, duration: 0.4, ease: "expo.out" }}, 0);
    tl.fromTo("#a-t2", {{ scale: 1.12 }}, {{ scale: 1, duration: 0.4, ease: "expo.out" }}, 0);''', tr='N', cam=False, snd=None,
    fx=[('boom', 'start', 0.0, 0.3), ('hit', 'start', 0.0, 0.2)])

# 2. "Più cinque euro in regalo."
S_('o02', 'piu', 'solo', f'''      {tx('b-n', '+0€', 330, 380, GOLD, 't-d', 'font-weight:600')}
      {tx('b-t1', 'in regalo', 820, 170, PAPER, 't-x')}
      <div style="position:absolute;left:440px;top:1120px" id="b-g">{gift(200, CUORE, GOLD)}</div>''', f'''{slam('#b-n', 0.0, 1.6)}
    count(tl, "#b-n", 0, 5, 0.0, 0.5, (v) => "+" + Math.round(v) + "€");
{slam('#b-t1', '«regalo» - 0.05')}{drop('#b-g', '«regalo» + 0.1')}''', ink=True, tr='P',
    fx=[('typing', 'piu', 0.05, 0.2), ('sparkle', 'regalo', 0.0, 0.2)])

# 3. "Solo a Natale..."
S_('o03', 'solo', 'da', f'''      {vid('c-v', 'xstreet.mp4', T['da'] - T['solo'], 0.6)}
      {tx('c-t1', 'solo', 300, 150)}
      {tx('c-t2', 'a Natale', 450, 190, GOLD, 't-di sh', 'font-size:190px')}''', f'''{zoom('#c-v-w')}{slam('#c-t1', 0.0)}{up('#c-t2', '«natale» - 0.05')}''', tr='U',
    fx=[('pop', 'natale', -0.05, 0.2)])

# 4. "...da Essenza d'Oriente!"
S_('o04', 'da', 'dicembre', f'''      {lockup('d-lk', 640, full=False)}''', '''    tl.fromTo("#d-lk", { scale: 0.6, opacity: 0 }, { scale: 1.15, opacity: 1, duration: 0.4, ease: "back.out(1.8)" }, 0.03);''', ink=True, tr='L',
    fx=[('sparkle', 'da', 0.05, 0.18)])

# 5. "Dicembre ti distrugge:"
S_('o05', 'dicembre', 'regali', f'''      {vid('e-v', 'desk.mp4', T['regali'] - T['dicembre'], 0.3)}
      {tx('e-t1', 'dicembre', 260, 170)}
      {tx('e-t2', 'ti distrugge', 430, 140, '#E0584A', 't-x sh')}''', f'''{zoom('#e-v-w', 1.25, 1.08)}{slam('#e-t1', 0.0)}{slam('#e-t2', '«distrugge» - 0.05')}{shake('#e-t2', '«distrugge» + 0.2')}''', tr='P', snd='glitch',
    fx=[('hit', 'distrugge', -0.05, 0.2)])

# 6. "regali, cene, corse."
S_('o06', 'regali', 'collo', f'''      {vid('f-v', 'phone.mp4', T['collo'] - T['regali'], 0.4)}
      {tx('f-t1', 'regali', 260, 170)}
      {tx('f-t2', 'cene', 440, 170, GOLD, 't-x sh')}
      {tx('f-t3', 'corse', 620, 170)}''', f'''{zoom('#f-v-w')}{slam('#f-t1', 0.0)}{slam('#f-t2', '«cene» - 0.03')}{slam('#f-t3', '«corse» - 0.03')}''', tr='R',
    fx=[('hit', 'regali', 0.0, 0.14), ('hit', 'cene', -0.03, 0.14), ('hit', 'corse', -0.03, 0.14)])

# 7. "Collo rigido."
S_('o07', 'collo', 'spalle', f'''      {vid('g-v', 'desk.mp4', T['spalle'] - T['collo'], 1.6)}
      {tx('g-t1', 'collo', 280, 180)}
      {tx('g-t2', 'rigido', 460, 180, GOLD, 't-x sh')}''', f'''{zoom('#g-v-w', 1.4, 1.3)}{slam('#g-t1', 0.0)}{slam('#g-t2', 0.25)}''', tr='P',
    fx=[('pop', 'collo', 0.25, 0.2)])

# 8. "Spalle di pietra."
S_('o08', 'spalle', 'fermati', f'''      {vid('h-v', 'clip3.mp4', T['fermati'] - T['spalle'], 0.5)}
      {tx('h-t1', 'spalle', 280, 180)}
      {tx('h-t2', 'di pietra', 460, 180, GOLD, 't-x sh')}''', f'''{zoom('#h-v-w', 1.2, 1.08)}{slam('#h-t1', 0.0)}{slam('#h-t2', '«pietra» - 0.05')}{shake('#h-v-w', '«pietra» + 0.1')}''', tr='D',
    fx=[('impact-bass-1', 'pietra', -0.05, 0.18)])

# 9. "Fermati un'ora."
S_('o09', 'fermati', 'prenoti', f'''      {vid('i-v', 'clip2.mp4', T['prenoti'] - T['fermati'], 2.0)}
      {tx('i-t1', 'fermati', 280, 190)}
      {tx('i-t2', 'un’ora', 470, 200, GOLD, 't-di sh', 'font-size:200px')}''', f'''{zoom('#i-v-w', 1.08, 1.18)}{slam('#i-t1', 0.0)}{up('#i-t2', '«unora» - 0.05')}''', tr='P', snd='whoosh',
    fx=[('ping', 'unora', -0.05, 0.16)])

# 10. "Prenoti il tuo massaggio..."
S_('o10', 'prenoti', 'dieci2', f'''      {vid('j-v', 'clip1.mp4', T['dieci2'] - T['prenoti'], 8.0)}
      {tx('j-t1', 'prenoti il tuo', 260, 120)}
      {tx('j-t2', 'massaggio', 400, 180, GOLD, 't-x sh')}''', f'''{zoom('#j-v-w')}{up('#j-t1', 0.0)}{slam('#j-t2', '«massaggio» - 0.05')}''', tr='L',
    fx=[('pop', 'massaggio', -0.05, 0.2)])

# 11. "...con il dieci per cento di sconto,"
S_('o11', 'dieci2', 'alla', f'''      {tx('k-n', '-10%', 420, 330, PAPER, 't-x')}
      {tx('k-t1', 'di sconto', 860, 170, GOLD, 't-x')}''', f'''{slam('#k-n', 0.0, 2.0)}{slam('#k-t1', '«sconto» - 0.05')}''', ink=True, tr='P',
    css=f'    #o11-st {{ background: {CUORE} !important; }}\n',
    fx=[('boom', 'dieci2', 0.0, 0.22), ('ding', 'sconto', -0.05, 0.2)])

# 12. "...e alla fine ti regaliamo..." (the envelope handed over)
S_('o12', 'alla', 'cinque2', f'''      {vid('l-v', 'voucherdesk.mp4', T['cinque2'] - T['alla'], 1.2)}
      {tx('l-t1', 'e alla fine', 260, 140)}
      {tx('l-t2', 'ti regaliamo', 420, 140, GOLD, 't-x sh')}''', f'''{zoom('#l-v-w')}{slam('#l-t1', 0.0)}{slam('#l-t2', '«regaliamo» - 0.05')}''', tr='U',
    fx=[('pop', 'regaliamo', -0.05, 0.2)])

# 13. "...cinque euro per la volta dopo."
S_('o13', 'cinque2', 'oli', f'''      {tx('m-n', '5€', 300, 400, GOLD, 't-d', 'font-weight:600')}
      {tx('m-t1', 'per la', 800, 110, PAPER, 't-x')}
      {tx('m-t2', 'volta dopo', 920, 170, PAPER, 't-x')}''', f'''{slam('#m-n', 0.0, 2.2)}{up('#m-t1', 0.25)}{slam('#m-t2', '«volta» - 0.05')}
    tl.fromTo("#m-n", {{ rotation: -6 }}, {{ rotation: 6, duration: 0.5, yoyo: true, repeat: 2, ease: "sine.inOut", immediateRender: false }}, 0.3);''', ink=True, tr='D',
    fx=[('boom', 'cinque2', 0.0, 0.2), ('sparkle', 'volta', -0.05, 0.2)])

# 14-17. the treatments, one per cut
for sid, k0, k1, clip, ms, a, b in [('o14', 'oli', 'tuina', 'clip1.mp4', 1.0, 'oli', 'essenziali'),
                                     ('o15', 'tuina', 'rifle', 'clip2.mp4', 6.0, 'tuina', 'shiatsu'),
                                     ('o16', 'rifle', 'massaggio2', 'clip3.mp4', 2.5, 'riflesso-', 'logia'),
                                     ('o17', 'massaggio2', 'unora2', 'clip1.mp4', 10.0, 'massaggio', 'spa')]:
    S_(sid, k0, k1, f'''      {vid(sid + '-v', clip, T[k1] - T[k0], ms)}
      {tx(sid + '-t1', a, 300, 170)}
      {tx(sid + '-t2', b, 470, 190, GOLD, 't-di sh', 'font-size:190px')}''', f'''{zoom('#' + sid + '-v-w')}{slam('#' + sid + '-t1', 0.0)}{up('#' + sid + '-t2', 0.22)}''',
       tr={'o14': 'P', 'o15': 'L', 'o16': 'R', 'o17': 'U'}[sid], fx=[('pop', k0, 0.22, 0.18)])

# 18. "...da un'ora e mezza."
S_('o18', 'unora2', 'scrivici', f'''      {tx('s-n', '0', 360, 400, PAPER, 't-d', 'font-weight:600')}
      {tx('s-t1', 'minuti', 820, 170, GOLD, 't-x')}''', f'''{slam('#s-n', 0.0, 1.6)}
    count(tl, "#s-n", 0, 90, 0.0, 0.7);
{slam('#s-t1', '«mezza» - 0.05')}''', ink=True, tr='P',
    fx=[('typing', 'unora2', 0.0, 0.2), ('ding', 'mezza', -0.05, 0.2)])

# 19. "Scrivici adesso su WhatsApp..."
S_('o19', 'scrivici', 'prenota', f'''      {lockup('t-lk', 300, full=True)}
      {tx('t-t1', 'scrivici adesso', 900, 110, GOLD, 't-x')}
      {wa('t-wa', 1080)}''', f'''    tl.fromTo("#t-lk", {{ y: -80, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: "expo.out" }}, 0.0);
{slam('#t-t1', 0.1)}    pop(tl, "#t-wa", 0.3);
    tl.to("#t-wa", {{ scale: 1.07, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }}, «whatsapp» + 0.1);''', ink=True, tr='D',
    fx=[('notif', 'scrivici', 0.3, 0.25)])

# 20. "...e prenota il tuo momento."
S_('o20', 'prenota', 'perche', f'''      {vid('u-v', 'clip2.mp4', T['perche'] - T['prenota'], 7.0)}
      {tx('u-t1', 'prenota il tuo', 280, 120)}
      {tx('u-t2', 'momento', 420, 200, GOLD, 't-di sh', 'font-size:200px')}''', f'''{zoom('#u-v-w')}{up('#u-t1', 0.0)}{slam('#u-t2', '«momento» - 0.05')}''', tr='P',
    fx=[('pop', 'momento', -0.05, 0.2)])

# 21. "Perché a Natale..." (back onto the opening footage, ending on its first frame)
S_('o21', 'perche', 'END', f'''      {vid('w-v', 'clip1.mp4', DL, round(V0 - DL, 3))}
      {tx('w-t0', 'perché a Natale…', 330, 110, GOLD, 't-x sh')}
{HOOK('w-t', True)}''', f'''    tl.fromTo("#w-v-w", {{ scale: {1.16 + RATE * DL:.3f} }}, {{ scale: 1.16, duration: DUR, ease: "none" }}, 0);
{up('#w-t0', 0.0)}    tl.to("#w-t0", {{ opacity: 0, duration: 0.08 }}, DUR - 0.12);
    tl.fromTo("#w-t1, #w-t2", {{ opacity: 0, scale: 1.12 }}, {{ opacity: 1, scale: 1.12, duration: 0.01 }}, DUR - 0.06);''', tr='P', cam=False,
    fx=[('riser', 'perche', 0.0, 0.16)])
