# Essenza d'Oriente, "Il tuo collo sta reggendo 27 chili" (educational, fast, loop).
# Facts: Hansraj K.K., "Assessment of stresses in the cervical spine caused by posture and position of the head",
# Surgical Technology International, 2014: head about 10-12 lb upright (about 5 kg), 27 lb at 15 deg (12 kg), 40 lb at 30 (18 kg),
# 49 lb at 45 (22 kg), 60 lb at 60 (27 kg); 2-4 hours a day hunched over a phone, 700-1400 hours a year (as reported, e.g. NPR 20/11/2014).
# Centre facts as published: massaggio con oli essenziali per cervicale e schiena, 60 min; open every day until 22:30; Via San Lorenzo 46.
# No medical claims: the massage is offered, not promised to cure.
import sys
sys.path.insert(0, '../../eo-kit'); sys.path.insert(0, '.')
from fast import *
from times import T
R = Reel(T)
def S_(*a, **k): S(R, *a, **k)
V0 = 2.6
RATE = 0.06
DL = round(T['END'] - T['eadesso'], 3)
GOLD = '#EAD9A0'
HOOK = lambda p, hidden=False: (f'''      {tx(p + '1', 'il tuo telefono', 250, 110, PAPER, 't-x sh', 'opacity:0' if hidden else '')}
      {tx(p + '2', '200 g', 390, 300, GOLD, 't-x sh', 'opacity:0' if hidden else '')}''')

def tilt(p, a0, a1, t=0.0, d=0.4):
    L0 = 225 * math.pi * a0 / 180; L1 = 225 * math.pi * a1 / 180
    return (f'    tl.fromTo("#{p}-g", {{ rotation: {a0}, svgOrigin: "300 455" }}, {{ rotation: {a1}, svgOrigin: "300 455", duration: {d}, ease: "back.out(1.6)" }}, {t});\n'
            f'    tl.fromTo("#{p}-arc", {{ attr: {{ "stroke-dasharray": "{L0:.1f} 1000" }} }}, {{ attr: {{ "stroke-dasharray": "{L1:.1f} 1000" }}, duration: {d}, ease: "back.out(1.6)" }}, {t});\n')

def angle(sid, k0, k1, a0, a1, label, kg, red=False, extra='', xjs='', fx=()):
    """one step of the head-tilt diagram: the head bends from a0 to a1, the weight slams in"""
    col = CUORE if red else GOLD
    S_(sid, k0, k1, f'''      {tx(sid + '-l', label, 230, 110, PAPER, 't-x')}
      {neck(sid + '-n', 430, PAPER, col)}
      {tx(sid + '-kg', kg, 1330, 260, col, 't-x')}{extra}''', tilt(sid + '-n', a0, a1, 0.05) + slam('#' + sid + '-l', 0.0) + slam('#' + sid + '-kg', 0.22) + xjs,
       ink=True, tr='N' if a0 else 'P', snd='whoosh-short', fx=[('hit', k0, 0.22, 0.2)] + list(fx))

# 1. "Il tuo telefono pesa duecento grammi." (hook: someone bent over the phone + 200 g + hit)
S_('s01', 'start', 'ma', f'''      {vid('a-v', 'phone.mp4', T['ma'], V0)}
{HOOK('a-t')}''', f'''    tl.fromTo("#a-v-w", {{ scale: 1.16 }}, {{ scale: {1.16 - RATE * T['ma']:.3f}, duration: DUR, ease: "none" }}, 0);
    tl.fromTo("#a-t1, #a-t2", {{ scale: 1.12 }}, {{ scale: 1, duration: 0.4, ease: "expo.out" }}, 0);
{shake('#a-t2', '«grammi» - 0.05')}''', tr='N', cam=False, snd=None,
    fx=[('boom', 'start', 0.0, 0.3), ('hit', 'start', 0.0, 0.2), ('key-press', 'grammi', -0.05, 0.2)])

# 2. "Ma il tuo collo, adesso,"
S_('s02', 'ma', 'reggendo', f'''      {vid('b-v', 'sofa.mp4', T['reggendo'] - T['ma'], 1.0)}
      {tx('b-t1', 'ma il tuo collo', 260, 120)}
      {tx('b-t2', 'adesso…', 420, 150, GOLD, 't-x sh')}''', f'''{zoom('#b-v-w', 1.3, 1.15)}{slam('#b-t1', 0.0)}{up('#b-t2', '«adesso» - 0.05')}''', tr='P',
    fx=[('pop', 'adesso', -0.05, 0.2)])

# 3. "...sta reggendo ventisette chili."
S_('s03', 'reggendo', 'resta', f'''      {tx('c-t0', 'sta reggendo', 420, 110, PAPER, 't-x')}
      {tx('c-t1', '27 kg', 640, 330, PAPER, 't-x')}''', f'''{slam('#c-t0', 0.0)}{slam('#c-t1', '«ventisette» - 0.05', 3.0)}{shake('#c-t1', '«ventisette» + 0.2')}''', ink=True, tr='P',
    css=f'    #s03-st {{ background: {CUORE} !important; }}\n', fx=[('boom', 'ventisette', -0.05, 0.3), ('impact-bass-1', 'ventisette', -0.05, 0.2)])

# 4. "Resta fino alla fine,"
S_('s04', 'resta', 'perche', f'''      {vid('d-v', 'tram.mp4', T['perche'] - T['resta'], 0.5)}
      {tx('d-t1', 'resta', 260, 190)}
      {tx('d-t2', 'fino alla fine', 450, 120, GOLD, 't-x sh')}''', f'''{zoom('#d-v-w')}{slam('#d-t1', 0.0)}{up('#d-t2', '«fine» - 0.3')}''', tr='L',
    fx=[('pop', 'fine', -0.3, 0.2)])

# 5. "...perché ti dico come toglierteli di dosso."
S_('s05', 'perche', 'nel', f'''      {tx('e-t1', 'ti dico come', 560, 130, PAPER, 't-x')}
      {tx('e-t2', 'toglierli', 720, 190, GOLD, 't-x')}
      {tx('e-t3', 'di dosso', 910, 150, PAPER, 't-x')}''', f'''{slam('#e-t1', 0.0)}{slam('#e-t2', '«dosso» - 0.5')}{up('#e-t3', '«dosso» - 0.1')}''', ink=True, tr='P',
    fx=[('ding', 'dosso', -0.5, 0.18)])

# 6. "Nel duemilaquattordici,"
S_('s06', 'nel', 'chirurgo', f'''      {tx('f-t0', 'nel', 520, 120, GOLD, 't-x')}
      {tx('f-t1', '2014', 680, 300, PAPER, 't-x')}''', f'''{up('#f-t0', 0.0)}{slam('#f-t1', 0.15)}''', ink=True, tr='U', css=f'    #s06-st {{ background: {BOSCO} !important; }}\n',
    fx=[('key-press', 'nel', 0.15, 0.2)])

# 7. "...un chirurgo della colonna americano"
S_('s07', 'chirurgo', 'calcolo', f'''      {tx('g-t1', 'un chirurgo', 480, 140, PAPER, 't-x')}
      {tx('g-t2', 'della colonna', 640, 130, GOLD, 't-x')}
      {tx('g-t3', 'USA', 860, 180, PAPER, 't-x')}''', f'''{slam('#g-t1', 0.0)}{up('#g-t2', '«colonna» - 0.1')}{slam('#g-t3', '«americano» - 0.05')}''', ink=True, tr='L',
    fx=[('pop', 'colonna', -0.1, 0.2), ('hit', 'americano', -0.05, 0.16)])

# 8. "...ha fatto un calcolo semplice:"
S_('s08', 'calcolo', 'quanto', f'''      {tx('h-t1', 'un calcolo', 560, 160, PAPER, 't-x')}
      {tx('h-t2', 'semplice', 760, 190, GOLD, 't-di', 'font-size:190px')}''', f'''{slam('#h-t1', 0.0)}{up('#h-t2', '«semplice» - 0.05')}''', ink=True, tr='P',
    fx=[('typing', 'calcolo', 0.0, 0.14)])

# 9. "quanto pesa la testa sul collo,"
S_('s09', 'quanto', 'man', f'''      {tx('i-t1', 'quanto pesa', 230, 140, PAPER, 't-x')}
      {tx('i-t2', 'la testa?', 380, 170, GOLD, 't-x')}
      {neck('i-n', 600)}''', f'''{slam('#i-t1', 0.0)}{slam('#i-t2', '«pesa» + 0.1')}{tilt('i-n', 0, 0, 0.0, 0.01)}
    tl.fromTo("#i-n", {{ y: 300, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.4, ease: "expo.out" }}, 0.1);''', ink=True, tr='P',
    fx=[('swoosh', 'quanto', 0.1, 0.18)])

# 10. "...man mano che la pieghi in avanti."
S_('s10', 'man', 'testa', f'''      {tx('j-t1', 'più la pieghi', 230, 140, PAPER, 't-x')}
      {tx('j-t2', 'in avanti…', 380, 150, GOLD, 't-x')}
      {neck('j-n', 600)}''', f'''{slam('#j-t1', 0.0)}{up('#j-t2', '«avanti» - 0.1')}{tilt('j-n', 0, 35, 0.1, 0.8)}''', ink=True, tr='N',
    fx=[('whoosh', 'avanti', -0.2, 0.18)])

# 11-15. The weight, angle by angle.
angle('s11', 'testa', 'pieghi', 35, 0, 'testa dritta', '5 kg', extra=f'''
      {tx('s11-c', 'circa', 350, 80, GOLD, 't-x')}''', xjs=up('#s11-c', 0.15))
angle('s12', 'pieghi', 'trenta', 0, 15, '15°', '12 kg')
angle('s13', 'trenta', 'quarantacinque', 15, 30, '30°', '18 kg')
angle('s14', 'quarantacinque', 'sessanta', 30, 45, '45°', '22 kg')
angle('s15', 'sessanta', 'piu', 45, 60, '60°', '27 kg', red=True, extra=f'''
      {tx('s15-p', 'posizione da telefono', 360, 70, GOLD, 't-x')}''',
      xjs=up('#s15-p', '«classica»') + shake('#s15-kg', '«ventisette2» + 0.1'), fx=[('boom', 'ventisette2', -0.05, 0.28)])

# 16. "Più di una valigia da stiva."
S_('s16', 'piu', 'ma2', f'''      {vid('p-v', 'suitcase.mp4', T['ma2'] - T['piu'], 0.6)}
      {tx('p-t1', 'più di una', 260, 120)}
      {tx('p-t2', 'valigia', 420, 220, GOLD, 't-x sh')}''', f'''{zoom('#p-v-w', 1.25, 1.1)}{slam('#p-t1', 0.0)}{slam('#p-t2', '«valigia» - 0.05')}''', tr='P',
    fx=[('hit', 'valigia', -0.05, 0.2)])

# 17. "Ma il numero peggiore non è questo."
S_('s17', 'ma2', 'secondo', f'''      {tx('q-t1', 'il numero', 520, 160, PAPER, 't-x')}
      {tx('q-t2', 'peggiore', 700, 200, PAPER, 't-x')}
      {tx('q-t3', 'è un altro', 920, 130, GOLD, 't-x')}''', f'''{slam('#q-t1', 0.0)}{slam('#q-t2', '«peggiore» - 0.05')}{shake('#q-t2', '«peggiore» + 0.2')}{up('#q-t3', '«questo» - 0.2')}''', ink=True, tr='P',
    css=f'    #s17-st {{ background: {CUORE} !important; }}\n', fx=[('glitch', 'peggiore', -0.05, 0.2)])

# 18. "Secondo lo stesso studio,"
S_('s18', 'secondo', 'stiamo', f'''      {vid('r-v', 'tram.mp4', T['stiamo'] - T['secondo'], 2.6)}
      {tx('r-t1', 'secondo', 260, 150)}
      {tx('r-t2', 'lo stesso studio', 420, 110, GOLD, 't-x sh')}''', f'''{zoom('#r-v-w', 1.3, 1.15)}{slam('#r-t1', 0.0)}{up('#r-t2', '«studio» - 0.2')}''', tr='R',
    fx=[('pop', 'studio', -0.2, 0.2)])

# 19. "...stiamo così dalle due alle quattro ore al giorno."
S_('s19', 'stiamo', 'cioe', f'''      {vid('s-v', 'sofa.mp4', T['cioe'] - T['stiamo'], 2.2)}
      {tx('s-t1', 'stiamo così', 250, 110)}
      {tx('s-t2', '2–4 ore', 380, 230, GOLD, 't-x sh')}
      {tx('s-t3', 'al giorno', 640, 130, PAPER, 't-x sh')}''', f'''{zoom('#s-v-w')}{slam('#s-t1', 0.0)}{slam('#s-t2', '«due» - 0.05')}{up('#s-t3', '«giorno» - 0.15')}''', tr='P',
    fx=[('key-press', 'due', -0.05, 0.2), ('pop', 'giorno', -0.15, 0.2)])

# 20. "Cioè fino a millequattrocento ore l'anno."
S_('s20', 'cioe', 'ecco', f'''      {tx('t-t0', 'fino a', 500, 120, PAPER, 't-x')}
      {tx('t-n', '0', 660, 280, CUORE, 't-x')}
      {tx('t-t1', 'ore l’anno', 960, 150, PAPER, 't-x')}''', f'''{up('#t-t0', 0.0)}{slam('#t-n', '«mille» - 0.1')}
    count(tl, "#t-n", 0, 1400, «mille» - 0.1, 0.7);
{up('#t-t1', '«anno» - 0.2')}''', ink=True, tr='P', fx=[('typing', 'mille', -0.1, 0.2), ('boom', 'anno', -0.2, 0.2)])

# 21. "Ecco perché la sera il collo è duro come un sasso."
S_('s21', 'ecco', 'allora', f'''      {vid('u-v', 'desk.mp4', T['allora'] - T['ecco'], 0.5)}
      {tx('u-t1', 'la sera', 250, 120)}
      {tx('u-t2', 'duro come', 380, 150, PAPER, 't-x sh')}
      {tx('u-t3', 'un sasso', 540, 190, GOLD, 't-x sh')}''', f'''{zoom('#u-v-w', 1.3, 1.15)}{slam('#u-t1', 0.0)}{slam('#u-t2', '«duro» - 0.05')}{slam('#u-t3', '«sasso» - 0.1')}{shake('#u-t3', '«sasso» + 0.15')}''', tr='L',
    fx=[('hit', 'sasso', -0.1, 0.2)])

# 22. "Allora, prima cosa:"
S_('s22', 'allora', 'alza', f'''      {badge('v-b', 1, 440, 560, 200)}
      {tx('v-t1', 'prima cosa', 820, 160, PAPER, 't-x')}''', f'''{slam('#v-b', 0.0, 2.0)}{slam('#v-t1', '«prima» - 0.05')}''', ink=True, tr='P',
    fx=[('ding', 'prima', -0.05, 0.2)])

# 23. "...alza il telefono all'altezza degli occhi."
S_('s23', 'alza', 'non', f'''      {vid('w-v', 'eyelevel.mp4', T['non'] - T['alza'], 0.2)}
      {tx('w-t1', 'alza il telefono', 250, 110)}
      {tx('w-t2', 'all’altezza', 380, 150, GOLD, 't-x sh')}
      {tx('w-t3', 'degli occhi', 530, 150, GOLD, 't-x sh')}''', f'''{zoom('#w-v-w', 1.1, 1.0)}{slam('#w-t1', 0.0)}{up('#w-t2', '«altezza» - 0.05')}{up('#w-t3', '«occhi» - 0.1')}''', tr='U',
    fx=[('pop', 'altezza', -0.05, 0.2), ('pop', 'occhi', -0.1, 0.2)])

# 24. "Non abbassare la testa."
S_('s24', 'non', 'seconda', f'''      {tx('x-t1', 'non abbassare', 300, 130, PAPER, 't-x')}
      {tx('x-t2', 'la testa', 450, 170, GOLD, 't-x')}
      {neck('x-n', 640)}''', f'''{slam('#x-t1', 0.0)}{slam('#x-t2', '«abbassare» + 0.2')}{tilt('x-n', 45, 0, 0.15, 0.6)}''', ink=True, tr='P',
    fx=[('swoosh', 'non', 0.15, 0.18)])

# 25. "Seconda cosa, quella che ti avevo promesso:"
S_('s25', 'seconda', 'quando', f'''      {badge('y-b', 2, 440, 520, 200)}
      {tx('y-t1', 'quella', 780, 130, PAPER, 't-x')}
      {tx('y-t2', 'promessa', 920, 190, GOLD, 't-x')}''', f'''{slam('#y-b', 0.0, 2.0)}{up('#y-t1', '«quella» - 0.05')}{slam('#y-t2', '«promesso» - 0.1')}''', ink=True, tr='P',
    fx=[('ding', 'seconda', 0.0, 0.2), ('hit', 'promesso', -0.1, 0.18)])

# 26. "...quando il collo è già bloccato,"
S_('s26', 'quando', 'serve', f'''      {vid('z-v', 'desk.mp4', T['serve'] - T['quando'], 2.4)}
      {tx('z-t1', 'collo già', 260, 150)}
      {tx('z-t2', 'bloccato?', 430, 190, GOLD, 't-x sh')}''', f'''{zoom('#z-v-w', 1.4, 1.25)}{slam('#z-t1', 0.0)}{slam('#z-t2', '«bloccato» - 0.05')}{shake('#z-t2', '«bloccato» + 0.2')}''', tr='R',
    fx=[('impact-bass-1', 'bloccato', -0.05, 0.18)])

# 27. "...serve un massaggio."
S_('s27', 'serve', 'ad', f'''      {vid('aa-v', 'clip3.mp4', T['ad'] - T['serve'], 0.3)}
      {tx('aa-t1', 'serve un', 260, 140)}
      {tx('aa-t2', 'massaggio', 420, 190, GOLD, 't-di sh', 'font-size:190px')}''', f'''{zoom('#aa-v-w')}{slam('#aa-t1', 0.0)}{up('#aa-t2', '«massaggio» - 0.05')}''', tr='P',
    fx=[('sparkle', 'massaggio', -0.05, 0.2)])

# 28. "Ad Alessandria, da Essenza d'Oriente,"
S_('s28', 'ad', 'ce', f'''      {tx('ab-t1', 'Alessandria', 360, 150, GOLD, 't-x')}
      {lockup('ab-lk', 640, full=False)}''', f'''{slam('#ab-t1', 0.0)}
    tl.fromTo("#ab-lk", {{ scale: 0.6, opacity: 0 }}, {{ scale: 1.1, opacity: 1, duration: 0.4, ease: "back.out(1.8)" }}, «essenza» - 0.1);''', ink=True, tr='L',
    fx=[('sparkle', 'essenza', -0.1, 0.18)])

# 29. "c'è il massaggio con oli essenziali"
S_('s29', 'ce', 'per', f'''      {vid('ac-v', 'oil.mp4', T['per'] - T['ce'], 0.4)}
      {tx('ac-t1', 'oli', 260, 220)}
      {tx('ac-t2', 'essenziali', 480, 190, GOLD, 't-di sh', 'font-size:190px')}''', f'''{zoom('#ac-v-w')}{slam('#ac-t1', '«oli» - 0.05')}{up('#ac-t2', '«oli» + 0.15')}''', tr='P',
    fx=[('ding', 'oli', -0.05, 0.2)])

# 30. "...per cervicale e schiena:"
S_('s30', 'per', 'sessanta2', f'''      {vid('ad-v', 'clip1.mp4', T['sessanta2'] - T['per'], 6.0)}
      {tx('ad-t1', 'cervicale', 260, 170)}
      {tx('ad-t2', 'e schiena', 440, 170, GOLD, 't-x sh')}''', f'''{zoom('#ad-v-w')}{slam('#ad-t1', 0.1)}{slam('#ad-t2', '«schiena» - 0.1')}''', tr='U',
    fx=[('pop', 'schiena', -0.1, 0.2)])

# 31. "...sessanta minuti."
S_('s31', 'sessanta2', 'via', f'''      {vid('ae-v', 'clip3.mp4', T['via'] - T['sessanta2'], 2.5)}
      {tx('ae-t1', '60', 250, 330, GOLD, 't-x sh')}
      {tx('ae-t2', 'minuti', 580, 150)}''', f'''{zoom('#ae-v-w')}{slam('#ae-t1', 0.0)}{up('#ae-t2', '«minuti» - 0.1')}''', tr='P',
    fx=[('key-press', 'sessanta2', 0.0, 0.2)])

# 32. "Via San Lorenzo quarantasei,"
S_('s32', 'via', 'aperti', f'''      {pin('af-pin', 420, 470, 240)}
      {tx('af-t1', 'via san lorenzo 46', 860, 100, PAPER, 't-x')}
      {tx('af-t2', 'Alessandria', 990, 140, GOLD, 't-di', 'font-size:140px')}''', f'''{drop('#af-pin', 0.0)}{slam('#af-t1', '«lorenzo» - 0.2')}{up('#af-t2', '«lorenzo» + 0.3')}''', ink=True, tr='D',
    fx=[('pop', 'via', 0.2, 0.2), ('key-press', 'lorenzo', -0.2, 0.2)])

# 33. "...aperti tutti i giorni"
S_('s33', 'aperti', 'fino', f'''      {tx('ag-t1', 'aperti', 360, 200, PAPER, 't-x')}
      {tx('ag-t2', 'tutti i giorni', 580, 130, GOLD, 't-x')}
      {week('ag', 900)}''', f'''{slam('#ag-t1', 0.0)}{up('#ag-t2', '«giorni» - 0.3')}
    tl.fromTo("#ag-d0, #ag-d1, #ag-d2, #ag-d3, #ag-d4, #ag-d5, #ag-d6", {{ scale: 0, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.18, ease: "back.out(3)", stagger: 0.07 }}, 0.12);''', ink=True, tr='P',
    fx=[('click', 'aperti', 0.12 + 0.07 * k, 0.2) for k in range(0, 7, 2)])

# 34. "...fino alle dieci e mezza di sera."
S_('s34', 'fino', 'scrivici', f'''      {vid('ah-v', 'xstreet.mp4', T['scrivici'] - T['fino'], 0.4)}
      {tx('ah-t0', 'fino alle', 250, 110, GOLD, 't-x sh')}
      {tx('ah-t1', '22:30', 360, 300)}''', f'''{zoom('#ah-v-w')}{up('#ah-t0', 0.0)}{slam('#ah-t1', '«dieci» - 0.05')}''', tr='U',
    fx=[('hit', 'dieci', -0.05, 0.18)])

# 35. "Scrivici su WhatsApp."
S_('s35', 'scrivici', 'eadesso', f'''      {lockup('ai-lk', 300, full=True)}
      {wa('ai-wa', 900)}''', f'''    tl.fromTo("#ai-lk", {{ y: -80, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: "expo.out" }}, 0.0);
    pop(tl, "#ai-wa", 0.15);
    tl.to("#ai-wa", {{ scale: 1.07, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }}, «whatsapp» + 0.1);''', ink=True, tr='D',
    fx=[('notif', 'scrivici', 0.15, 0.25)])

# 36. "E adesso, alza la testa. Perché..." (back onto the opening footage, ending on its first frame)
S_('s36', 'eadesso', 'END', f'''      {vid('zz-v', 'phone.mp4', DL, round(V0 - DL, 3))}
      {tx('zz-t0', 'alza la testa', 330, 130, GOLD, 't-x sh')}
{HOOK('zz-t', True)}''', f'''    tl.fromTo("#zz-v-w", {{ scale: {1.16 + RATE * DL:.3f} }}, {{ scale: 1.16, duration: DUR, ease: "none" }}, 0);
{slam('#zz-t0', '«alza2» - 0.05')}    tl.to("#zz-t0", {{ opacity: 0, duration: 0.08 }}, DUR - 0.12);
    tl.fromTo("#zz-t1, #zz-t2", {{ opacity: 0, scale: 1.12 }}, {{ opacity: 1, scale: 1.12, duration: 0.01 }}, DUR - 0.06);''', tr='P', cam=False,
    fx=[('riser', 'eadesso', 0.0, 0.16)])
