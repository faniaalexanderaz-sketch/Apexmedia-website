# Essenza d'Oriente, "Un quarto delle tue ossa è nei piedi" (educational, fast, loop).
# Facts: each foot has 26 bones, 33 joints and more than 100 muscles, tendons and ligaments; 52 of the adult body's 206 bones
# (Arthritis Foundation, "Anatomy of the Foot"). Reflexology history: William Fitzgerald, ENT physician, introduced zone therapy
# in the USA in 1913 (pressure on hands and feet before surgery, reported less pain; body divided into 10 zones); Eunice Ingham,
# physiotherapist, mapped the zones onto the feet in the 1930s; her book "Stories the Feet Can Tell" (1938) holds the foot map
# (University of Minnesota "Taking Charge"; EBSCO Research Starters). No health claims for reflexology.
# Centre facts as published: riflessologia plantare 40 or 60 min; open every day; Via San Lorenzo 46.
import sys
sys.path.insert(0, '../../eo-kit'); sys.path.insert(0, '.')
from fast import *
from times import T
R = Reel(T)
def S_(*a, **k): S(R, *a, **k)
V0 = 2.6
RATE = 0.06
DL = round(T['END'] - T['ricordati'], 3)
GOLD = '#EAD9A0'
HOOK = lambda p, hidden=False: (f'''      {tx(p + '1', '1/4', 230, 320, GOLD, 't-x sh', 'opacity:0' if hidden else '')}
      {tx(p + '2', 'delle tue ossa', 560, 110, PAPER, 't-x sh', 'opacity:0' if hidden else '')}
      {tx(p + '3', 'è qui', 690, 150, PAPER, 't-x sh', 'opacity:0' if hidden else '')}''')

def num(sid, k0, k1, n, word, sub='', red=False, extra='', xjs='', fx=()):
    """a big counted number + its word, with the foot sole behind"""
    S_(sid, k0, k1, f'''      {sole(sid + '-f', 340, 700, 400, 'rgba(244,242,236,0.12)', 'rgba(0,0,0,0)')}
      {tx(sid + '-n', '0', 420, 330, CUORE if red else GOLD, 't-x')}
      {tx(sid + '-w', word, 790, 140, PAPER, 't-x')}{f"""
      {tx(sid + '-s', sub, 960, 80, PAPER, 't-x')}""" if sub else ''}{extra}''',
       f'''{slam('#' + sid + '-n', 0.0)}
    count(tl, "#{sid}-n", 0, {n}, 0.0, 0.45);
{up('#' + sid + '-w', 0.2)}''' + (up('#' + sid + '-s', 0.35) if sub else '') + xjs, ink=True, tr='P', css=f'    .{sid}-f-zn {{ opacity: 0; }}\n', fx=[('typing', k0, 0.0, 0.16)] + list(fx))

# 1. "Un quarto delle ossa del tuo corpo sta nei piedi." (hook: bare feet + 1/4 + hit)
S_('s01', 'start', 'e', f'''      {vid('a-v', 'walk.mp4', T['e'], V0)}
{HOOK('a-t')}''', f'''    tl.fromTo("#a-v-w", {{ scale: 1.16 }}, {{ scale: {1.16 - RATE * T['e']:.3f}, duration: DUR, ease: "none" }}, 0);
    tl.fromTo("#a-t1, #a-t2, #a-t3", {{ scale: 1.12 }}, {{ scale: 1, duration: 0.4, ease: "expo.out" }}, 0);
{shake('#a-t3', '«piedi» - 0.05')}''', tr='N', cam=False, snd=None,
    fx=[('boom', 'start', 0.0, 0.3), ('hit', 'start', 0.0, 0.2), ('key-press', 'piedi', -0.05, 0.2)])

# 2. "E non ci pensi mai."
S_('s02', 'e', 'ogni', f'''      {vid('b-v', 'heels.mp4', T['ogni'] - T['e'], 3.0)}
      {tx('b-t1', 'e non ci pensi', 260, 120)}
      {tx('b-t2', 'mai', 400, 260, GOLD, 't-x sh')}''', f'''{zoom('#b-v-w', 1.25, 1.1)}{slam('#b-t1', 0.0)}{slam('#b-t2', '«mai» - 0.05')}''', tr='P',
    fx=[('pop', 'mai', -0.05, 0.2)])

# 3-5. The numbers of one foot.
num('s03', 'ogni', 'trentatre', 26, 'ossa', 'in ogni piede')
num('s04', 'trentatre', 'piu', 33, 'articolazioni')
num('s05', 'piu', 'tutti', 100, 'muscoli', 'tendini e legamenti', extra=f'''
      {tx('s05-p', 'più di', 300, 90, PAPER, 't-x')}''', xjs=up('#s05-p', 0.0))

# 6. "Tutti e due insieme: cinquantadue ossa, su duecentosei."
S_('s06', 'tutti', 'chiudi', f'''      {tx('f-t1', 'tutti e due', 240, 120, PAPER, 't-x')}
      {pie('f-p', 340, 450, 400)}
      {tx('f-n', '52', 920, 260, CUORE, 't-x')}
      {tx('f-t2', 'su 206 ossa', 1200, 120, PAPER, 't-x')}''', f'''{slam('#f-t1', 0.0)}
    tl.fromTo("#f-p", {{ scale: 0.4, opacity: 0, rotation: -90 }}, {{ scale: 1, opacity: 1, rotation: 0, duration: 0.4, ease: "back.out(1.8)" }}, 0.1);
    tl.fromTo("#f-p-q", {{ scale: 0, transformOrigin: "100% 0%" }}, {{ scale: 1, duration: 0.35, ease: "back.out(2)" }}, «cinquantadue» - 0.05);
{slam('#f-n', '«cinquantadue» - 0.05')}{up('#f-t2', '«duecentosei» - 0.1')}''', ink=True, tr='P',
    fx=[('swoosh', 'tutti', 0.1, 0.18), ('hit', 'cinquantadue', -0.05, 0.2), ('pop', 'duecentosei', -0.1, 0.2)])

# 7. "E li chiudi tutto il giorno dentro le scarpe."
S_('s07', 'chiudi', 'ma', f'''      {vid('g-v', 'heels.mp4', T['ma'] - T['chiudi'], 0.3)}
      {tx('g-t1', 'tutto il giorno', 260, 110)}
      {tx('g-t2', 'nelle scarpe', 390, 160, GOLD, 't-x sh')}''', f'''{zoom('#g-v-w')}{slam('#g-t1', 0.0)}{slam('#g-t2', '«scarpe» - 0.1')}''', tr='L',
    fx=[('hit', 'scarpe', -0.1, 0.18)])

# 8. "Ma la parte più strana è un'altra:"
S_('s08', 'ma', 'chi', f'''      {tx('h-t1', 'la parte', 520, 150, PAPER, 't-x')}
      {tx('h-t2', 'più strana', 690, 200, PAPER, 't-x')}
      {tx('h-t3', 'è un’altra', 920, 130, GOLD, 't-x')}''', f'''{slam('#h-t1', 0.0)}{slam('#h-t2', '«strana» - 0.05')}{shake('#h-t2', '«strana» + 0.2')}{up('#h-t3', '«altra» - 0.1')}''', ink=True, tr='P',
    css=f'    #s08-st {{ background: {CUORE} !important; }}\n', fx=[('glitch', 'strana', -0.05, 0.2)])

# 9. "...chi ha avuto l'idea di massaggiarli in un certo modo."
S_('s09', 'chi', 'te', f'''      {vid('i-v', 'feet.mp4', T['te'] - T['chi'], 0.5)}
      {tx('i-t1', 'chi ha avuto', 250, 120)}
      {tx('i-t2', 'l’idea?', 390, 190, GOLD, 't-x sh')}''', f'''{zoom('#i-v-w')}{slam('#i-t1', 0.0)}{slam('#i-t2', '«idea» - 0.05')}''', tr='P',
    fx=[('ding', 'idea', -0.05, 0.2)])

# 10. "Te lo racconto in trenta secondi."
S_('s10', 'te', 'mille', f'''      {tx('j-t1', 'te lo racconto', 520, 130, PAPER, 't-x')}
      {tx('j-t2', 'in 30 secondi', 700, 150, GOLD, 't-x')}''', f'''{slam('#j-t1', 0.0)}{slam('#j-t2', '«trenta» - 0.05')}''', ink=True, tr='U',
    fx=[('click', 'trenta', -0.05, 0.2), ('click', 'trenta', 0.25, 0.2)])

# 11. "Millenovecentotredici, Stati Uniti."
S_('s11', 'mille', 'medico', f'''      {vid('k-v', 'study.mp4', T['medico'] - T['mille'], 0.2)}
      {tx('k-t1', '1913', 300, 300, GOLD, 't-x sh')}
      {tx('k-t2', 'Stati Uniti', 640, 140, PAPER, 't-x sh')}''', f'''{zoom('#k-v-w')}{slam('#k-t1', 0.0)}{up('#k-t2', '«stati» - 0.1')}''', tr='P',
    fx=[('boom', 'mille', 0.0, 0.22), ('pop', 'stati', -0.1, 0.2)])

# 12. "Un medico, William Fitzgerald,"
S_('s12', 'medico', 'specialista', f'''      {vid('l-v', 'study.mp4', T['specialista'] - T['medico'], 2.0)}
      {tx('l-t1', 'un medico', 280, 130, GOLD, 't-x sh')}
      {tx('l-t2', 'William', 440, 170, PAPER, 't-di sh', 'font-size:170px')}
      {tx('l-t3', 'Fitzgerald', 610, 170, PAPER, 't-di sh', 'font-size:170px')}''', f'''{zoom('#l-v-w', 1.25, 1.12)}{slam('#l-t1', 0.0)}{up('#l-t2', '«william» - 0.05')}{up('#l-t3', '«fitzgerald» - 0.05')}''', tr='L',
    fx=[('key-press', 'william', -0.05, 0.2)])

# 13. "...specialista di orecchio, naso e gola,"
S_('s13', 'specialista', 'preme', f'''      {tx('m-t0', 'specialista di', 460, 110, GOLD, 't-x')}
      {tx('m-t1', 'orecchio', 620, 160, PAPER, 't-x')}
      {tx('m-t2', 'naso', 790, 160, PAPER, 't-x')}
      {tx('m-t3', 'gola', 960, 160, PAPER, 't-x')}''', f'''{up('#m-t0', 0.0)}{slam('#m-t1', '«orecchio» - 0.05')}{slam('#m-t2', '«naso» - 0.05')}{slam('#m-t3', '«gola» - 0.05')}''', ink=True, tr='P',
    fx=[('pop', 'orecchio', -0.05, 0.2), ('pop', 'naso', -0.05, 0.2), ('pop', 'gola', -0.05, 0.2)])

# 14. "...preme alcuni punti delle mani e dei piedi dei pazienti,"
S_('s14', 'preme', 'prima', f'''      {vid('n-v', 'feet.mp4', T['prima'] - T['preme'], 2.0)}
      {tx('n-t1', 'preme dei punti', 250, 110)}
      {tx('n-t2', 'su mani e piedi', 380, 130, GOLD, 't-x sh')}''', f'''{zoom('#n-v-w', 1.3, 1.15)}{slam('#n-t1', 0.0)}{slam('#n-t2', '«mani» - 0.1')}''', tr='R',
    fx=[('click-soft', 'preme', 0.1, 0.25), ('pop', 'mani', -0.1, 0.2)])

# 15. "...prima di un intervento."
S_('s15', 'prima', 'secondo', f'''      {tx('o-t1', 'prima di un', 560, 130, PAPER, 't-x')}
      {tx('o-t2', 'intervento', 720, 190, GOLD, 't-x')}''', f'''{slam('#o-t1', 0.0)}{slam('#o-t2', '«intervento» - 0.05')}''', ink=True, tr='P',
    css=f'    #s15-st {{ background: {BOSCO} !important; }}\n', fx=[('hit', 'intervento', -0.05, 0.18)])

# 16. "E secondo lui, sentono meno dolore."
S_('s16', 'secondo', 'divide', f'''      {tx('p-t1', 'secondo lui', 480, 130, GOLD, 't-x')}
      {tx('p-t2', 'meno', 660, 220, PAPER, 't-x')}
      {tx('p-t3', 'dolore', 900, 220, PAPER, 't-x')}''', f'''{up('#p-t1', 0.0)}{slam('#p-t2', '«meno» - 0.05')}{slam('#p-t3', '«dolore» - 0.05')}''', ink=True, tr='P',
    fx=[('ding', 'meno', -0.05, 0.2)])

# 17. "Divide il corpo in dieci zone, dalla testa ai piedi."
S_('s17', 'divide', 'chiama', f'''      {tx('q-t1', '10 zone', 220, 200, GOLD, 't-x')}
      {tx('q-t2', 'dalla testa ai piedi', 440, 90, PAPER, 't-x')}
      {sole('q-f', 300, 600, 480, 'rgba(244,242,236,0.9)', 'rgba(0,0,0,0)')}''', f'''{slam('#q-t1', '«dieci» - 0.05')}{up('#q-t2', '«testa» - 0.1')}
    tl.fromTo("#q-f", {{ y: 200, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: "expo.out" }}, 0.0);
    tl.fromTo(".q-f-zn", {{ scaleY: 0, transformOrigin: "50% 0%" }}, {{ scaleY: 1, duration: 0.3, ease: "power3.out", stagger: 0.05 }}, «dieci» - 0.05);''', ink=True, tr='P',
    fx=[('swipe', 'dieci', -0.05, 0.2)])

# 18. "La chiama: terapia zonale."
S_('s18', 'chiama', 'negli', f'''      {tx('r-t1', 'la chiama', 520, 120, GOLD, 't-x')}
      {tx('r-t2', 'terapia', 680, 190, PAPER, 't-di', 'font-size:190px')}
      {tx('r-t3', 'zonale', 880, 190, PAPER, 't-di', 'font-size:190px')}''', f'''{up('#r-t1', 0.0)}{slam('#r-t2', '«terapia» - 0.05')}{slam('#r-t3', '«zonale» - 0.05')}''', ink=True, tr='L',
    css=f'    #s18-st {{ background: {BOSCO} !important; }}\n', fx=[('sparkle', 'terapia', -0.05, 0.2)])

# 19. "Negli anni Trenta arriva una fisioterapista,"
S_('s19', 'negli', 'eunice', f'''      {vid('s-v', 'sketch.mp4', T['eunice'] - T['negli'], 0.2)}
      {tx('s-t1', 'anni ’30', 280, 220, GOLD, 't-x sh')}
      {tx('s-t2', 'una fisioterapista', 560, 100, PAPER, 't-x sh')}''', f'''{zoom('#s-v-w')}{slam('#s-t1', 0.0)}{up('#s-t2', '«fisioterapista» - 0.1')}''', tr='P',
    fx=[('boom', 'negli', 0.0, 0.2), ('pop', 'fisioterapista', -0.1, 0.2)])

# 20. "...Eunice Ingham."
S_('s20', 'eunice', 'prende', f'''      {vid('t-v', 'sketch.mp4', T['prende'] - T['eunice'], 2.0)}
      {tx('t-t1', 'Eunice', 300, 190, PAPER, 't-di sh', 'font-size:190px')}
      {tx('t-t2', 'Ingham', 500, 190, GOLD, 't-di sh', 'font-size:190px')}''', f'''{zoom('#t-v-w', 1.3, 1.15)}{up('#t-t1', 0.0)}{up('#t-t2', '«ingham» - 0.05')}''', tr='R',
    fx=[('key-press', 'ingham', -0.05, 0.2)])

# 21. "Prende quelle zone e le porta sulla pianta del piede, punto per punto."
S_('s21', 'prende', 'nel', f'''      {tx('u-t1', 'sulla pianta', 220, 140, PAPER, 't-x')}
      {tx('u-t2', 'del piede', 370, 140, GOLD, 't-x')}
      {sole('u-f', 330, 560, 420)}
      {tx('u-t3', 'punto per punto', 1430, 100, PAPER, 't-x')}''', f'''{slam('#u-t1', '«pianta» - 0.1')}{up('#u-t2', '«piede» - 0.1')}
    tl.fromTo("#u-f", {{ y: 200, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: "expo.out" }}, 0.0);
    tl.fromTo(".u-f-zn", {{ opacity: 0.9 }}, {{ opacity: 0.0, duration: 0.3 }}, «pianta» - 0.1);
    tl.fromTo(".u-f-dot", {{ scale: 0, transformOrigin: "50% 50%" }}, {{ scale: 1, duration: 0.18, ease: "back.out(3)", stagger: 0.07 }}, «punto» - 0.1);
{slam('#u-t3', '«punto» - 0.05')}''', ink=True, tr='P',
    fx=[('swoosh', 'prende', 0.0, 0.18)] + [('click', 'punto', -0.1 + 0.14 * k, 0.18) for k in range(5)])

# 22. "Nel millenovecentotrentotto pubblica un libro, con la mappa dei punti del piede."
S_('s22', 'nel', 'eda', f'''      {tx('v-t1', '1938', 230, 260, GOLD, 't-x')}
      <div id="v-bk" style="position:absolute;left:290px;top:560px;width:500px;height:680px;border-radius:12px 26px 26px 12px;background:{BOSCO};box-shadow:inset 22px 0 0 rgba(0,0,0,0.25),0 40px 90px -30px rgba(0,0,0,0.8);text-align:center;padding:90px 50px 0 70px;box-sizing:border-box" data-layout-allow-overlap>
        <div style="font:italic 500 62px/1.1 Fraunces;color:{PAPER}">Stories the Feet Can Tell</div>
        <div style="width:200px;height:3px;background:{ORO};margin:40px auto"></div>
        <div style="font:500 34px/1.2 Jost;letter-spacing:0.12em;color:#EAD9A0">EUNICE D. INGHAM</div>
      </div>
      {tx('v-t2', 'con la mappa del piede', 1330, 90, PAPER, 't-x')}''', f'''{slam('#v-t1', 0.0)}
    tl.fromTo("#v-bk", {{ y: 300, rotation: 8, opacity: 0 }}, {{ y: 0, rotation: -3, opacity: 1, duration: 0.4, ease: "back.out(1.6)" }}, «libro» - 0.15);
{up('#v-t2', '«mappa» - 0.1')}''', ink=True, tr='P',
    fx=[('boom', 'nel', 0.0, 0.2), ('swoosh', 'libro', -0.15, 0.2), ('pop', 'mappa', -0.1, 0.2)])

# 23. "È da lì che parte la riflessologia plantare moderna."
S_('s23', 'eda', 'ad', f'''      {vid('w-v', 'feet.mp4', T['ad'] - T['eda'], 0.8)}
      {tx('w-t1', 'riflesso-', 250, 170)}
      {tx('w-t2', 'logia', 420, 170)}
      {tx('w-t3', 'plantare', 600, 180, GOLD, 't-di sh', 'font-size:180px')}''', f'''{zoom('#w-v-w')}{slam('#w-t1', '«riflessologia» - 0.05')}{slam('#w-t2', '«riflessologia» + 0.2')}{up('#w-t3', '«plantare» - 0.05')}''', tr='L',
    fx=[('ding', 'plantare', -0.05, 0.2)])

# 24. "Ad Alessandria la puoi provare da Essenza d'Oriente:"
S_('s24', 'ad', 'quaranta', f'''      {tx('x-t1', 'provala ad', 320, 110, PAPER, 't-x')}
      {tx('x-t2', 'Alessandria', 450, 150, GOLD, 't-x')}
      {lockup('x-lk', 740, full=False)}''', f'''{slam('#x-t1', 0.0)}{slam('#x-t2', '«alessandria» - 0.05')}
    tl.fromTo("#x-lk", {{ scale: 0.6, opacity: 0 }}, {{ scale: 1.1, opacity: 1, duration: 0.4, ease: "back.out(1.8)" }}, «essenza» - 0.1);''', ink=True, tr='P',
    fx=[('sparkle', 'essenza', -0.1, 0.18)])

# 25. "...quaranta o sessanta minuti, solo per i tuoi piedi."
S_('s25', 'quaranta', 'via', f'''      {vid('y-v', 'feet.mp4', T['via'] - T['quaranta'], 2.5)}
      {tx('y-t1', '40 o 60', 250, 250, GOLD, 't-x sh')}
      {tx('y-t2', 'minuti', 520, 140)}
      {tx('y-t3', 'solo per i tuoi piedi', 1450, 90, PAPER, 't-x sh')}''', f'''{zoom('#y-v-w')}{slam('#y-t1', 0.0)}{up('#y-t2', '«minuti» - 0.1')}{up('#y-t3', '«solo» - 0.1')}''', tr='U',
    fx=[('key-press', 'quaranta', 0.0, 0.2), ('pop', 'solo', -0.1, 0.2)])

# 26. "Via San Lorenzo quarantasei,"
S_('s26', 'via', 'aperti', f'''      {pin('z-pin', 420, 470, 240)}
      {tx('z-t1', 'via san lorenzo 46', 860, 100, PAPER, 't-x')}
      {tx('z-t2', 'Alessandria', 990, 140, GOLD, 't-di', 'font-size:140px')}''', f'''{drop('#z-pin', 0.0)}{slam('#z-t1', '«lorenzo» - 0.2')}{up('#z-t2', '«lorenzo» + 0.3')}''', ink=True, tr='D',
    fx=[('pop', 'via', 0.2, 0.2), ('key-press', 'lorenzo', -0.2, 0.2)])

# 27. "...aperti tutti i giorni."
S_('s27', 'aperti', 'scrivici', f'''      {tx('aa-t1', 'aperti', 360, 200, PAPER, 't-x')}
      {tx('aa-t2', 'tutti i giorni', 580, 130, GOLD, 't-x')}
      {week('aa', 900)}''', f'''{slam('#aa-t1', 0.0)}{up('#aa-t2', '«giorni» - 0.3')}
    tl.fromTo("#aa-d0, #aa-d1, #aa-d2, #aa-d3, #aa-d4, #aa-d5, #aa-d6", {{ scale: 0, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.18, ease: "back.out(3)", stagger: 0.07 }}, 0.12);''', ink=True, tr='P',
    fx=[('click', 'aperti', 0.12 + 0.07 * k, 0.2) for k in range(0, 7, 2)])

# 28. "Scrivici su WhatsApp."
S_('s28', 'scrivici', 'ricordati', f'''      {lockup('ab-lk', 300, full=True)}
      {wa('ab-wa', 900)}''', f'''    tl.fromTo("#ab-lk", {{ y: -80, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: "expo.out" }}, 0.0);
    pop(tl, "#ab-wa", 0.15);
    tl.to("#ab-wa", {{ scale: 1.07, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }}, «whatsapp» + 0.1);''', ink=True, tr='D',
    fx=[('notif', 'scrivici', 0.15, 0.25)])

# 29. "E ricordati:" (back onto the opening footage, ending on its first frame)
S_('s29', 'ricordati', 'END', f'''      {vid('zz-v', 'walk.mp4', DL, round(V0 - DL, 3))}
      {tx('zz-t0', 'e ricordati…', 330, 120, GOLD, 't-x sh')}
{HOOK('zz-t', True)}''', f'''    tl.fromTo("#zz-v-w", {{ scale: {1.16 + RATE * DL:.3f} }}, {{ scale: 1.16, duration: DUR, ease: "none" }}, 0);
{up('#zz-t0', 0.0)}    tl.to("#zz-t0", {{ opacity: 0, duration: 0.08 }}, DUR - 0.12);
    tl.fromTo("#zz-t1, #zz-t2, #zz-t3", {{ opacity: 0, scale: 1.12 }}, {{ opacity: 1, scale: 1.12, duration: 0.01 }}, DUR - 0.06);''', tr='P', cam=False,
    fx=[('riser', 'ricordati', 0.0, 0.16)])
