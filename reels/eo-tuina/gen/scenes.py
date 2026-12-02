# Essenza d'Oriente, "Spingere. E afferrare." (fast loop): what the word Tuina means and how the massage feels.
# Facts: 推拿 tuī ná = push + grasp, a Chinese massage practised for centuries; at the centre it is "Tuina Shiatsu, lungo i meridiani, 50 min"
# (as on the site). No medical claims, no prices.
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
DL = round(T['END'] - T['vuol'], 3)
GOLD = '#EAD9A0'
HAN = 'font-family:"EO Han";font-weight:400;letter-spacing:0.05em'
HOOK = lambda p, hidden=False: (f'''      {tx(p + '1', 'spingere', 300, 190, PAPER, 't-x sh', 'opacity:0' if hidden else '')}
      {tx(p + '2', '推', 520, 300, GOLD, 'sh', HAN + (';opacity:0' if hidden else ''))}''')

# 1. "Spingere." (hook: real pressure + the word + its character + hit)
S_('t01', 'start', 'afferrare', f'''      {vid('a-v', 'clip3.mp4', T['afferrare'], V0)}
{HOOK('a-t')}''', f'''    tl.fromTo("#a-v-w", {{ scale: 1.16 }}, {{ scale: {1.16 - RATE * T['afferrare']:.3f}, duration: DUR, ease: "none" }}, 0);
    tl.fromTo("#a-t1, #a-t2", {{ scale: 1.12 }}, {{ scale: 1, duration: 0.4, ease: "expo.out" }}, 0);''', tr='N', cam=False, snd=None,
    fx=[('boom', 'start', 0.0, 0.3), ('hit', 'start', 0.0, 0.2)])

# 2. "E afferrare."
S_('t02', 'afferrare', 'cinese', f'''      {vid('b-v', 'clip2.mp4', T['cinese'] - T['afferrare'], 3.0)}
      {tx('b-t1', 'e afferrare', 300, 170)}
      {tx('b-t2', '拿', 520, 300, GOLD, 'sh', HAN)}''', f'''{zoom('#b-v-w', 1.08, 1.2)}{slam('#b-t1', 0.0)}{slam('#b-t2', 0.25, 1.8)}''', tr='P',
    fx=[('hit', 'afferrare', 0.25, 0.2)])

# 3. "In cinese si dice:"
S_('t03', 'cinese', 'tui', f'''      {tx('c-t1', 'in cinese', 640, 190, PAPER, 't-x')}
      {tx('c-t2', 'si dice…', 860, 150, GOLD, 't-x')}''', f'''{slam('#c-t1', 0.0)}{up('#c-t2', 0.45)}''', ink=True, tr='U',
    fx=[('riser', 'cinese', 0.0, 0.14)])

# 4. "Tuina." (the two characters slam together)
S_('t04', 'tui', 'massaggio', f'''      {tx('d-h', '<span id="d-h1" style="display:inline-block">推</span><span id="d-h2" style="display:inline-block">拿</span>', 420, 340, GOLD, '', HAN)}
      {tx('d-t1', 'tuina', 860, 220, PAPER, 't-x')}
      {tx('d-t2', 'spingere · afferrare', 1130, 70, GOLD, 't-x')}''', f'''    tl.fromTo("#d-h1", {{ x: -700 }}, {{ x: 0, duration: 0.25, ease: "power4.in" }}, 0.0);
    tl.fromTo("#d-h2", {{ x: 700 }}, {{ x: 0, duration: 0.25, ease: "power4.in" }}, 0.0);
{shake('#d-h', 0.25)}{slam('#d-t1', 0.2)}{up('#d-t2', 0.35)}''', ink=True, tr='P', css=f'    #t04-st {{ background: {CUORE} !important; }}\n',
    fx=[('impact-bass-1', 'tui', 0.22, 0.24), ('boom', 'tui', 0.22, 0.2)])

# 5. "È il massaggio che in Cina..."
S_('t05', 'massaggio', 'secoli', f'''      {vid('e-v', 'clip1.mp4', T['secoli'] - T['massaggio'], 1.0)}
      {tx('e-t1', 'il massaggio', 260, 150)}
      {tx('e-t2', 'cinese', 430, 200, GOLD, 't-di sh', 'font-size:200px')}''', f'''{zoom('#e-v-w')}{slam('#e-t1', 0.0)}{up('#e-t2', '«cina» - 0.05')}''', tr='L',
    fx=[('pop', 'cina', -0.05, 0.2)])

# 6. "...si pratica da secoli."
S_('t06', 'secoli', 'niente', f'''      {tx('f-h', '推拿', 380, 300, '#2f5a3e', '', HAN)}
      {tx('f-t1', 'da secoli', 820, 200, GOLD, 't-x')}''', f'''    tl.fromTo("#f-h", {{ scale: 1.4, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.4, ease: "expo.out" }}, 0.0);
{slam('#f-t1', 0.05)}''', ink=True, tr='D', fx=[('ping', 'secoli', 0.05, 0.16)])

# 7. "Niente carezze:" (struck through)
S_('t07', 'niente', 'pressioni', f'''      {vid('g-v', 'clip2.mp4', T['pressioni'] - T['niente'], 7.0)}
      {tx('g-t1', 'niente', 260, 150, GOLD, 't-x sh')}
      {tx('g-t2', 'carezze', 420, 200)}
      <i id="g-x" style="position:absolute;left:150px;width:780px;top:525px;height:22px;border-radius:11px;background:{CUORE};transform-origin:0 50%;transform:rotate(-6deg) scaleX(0)"></i>''', f'''{zoom('#g-v-w')}{up('#g-t1', 0.0)}{slam('#g-t2', '«carezze» - 0.1')}
    tl.fromTo("#g-x", {{ scaleX: 0, rotation: -6 }}, {{ scaleX: 1, rotation: -6, duration: 0.18, ease: "power3.out" }}, «carezze» + 0.3);''', tr='P',
    fx=[('swipe', 'carezze', 0.3, 0.2)])

# 8. "pressioni,"
S_('t08', 'pressioni', 'impastamenti', f'''      {vid('h-v', 'clip3.mp4', T['impastamenti'] - T['pressioni'], 1.5)}
      {tx('h-t1', 'pressioni', 300, 190)}''', f'''{zoom('#h-v-w', 1.3, 1.12)}{slam('#h-t1', 0.0)}{shake('#h-v-w', 0.15)}''', tr='R',
    fx=[('hit', 'pressioni', 0.0, 0.18)])

# 9. "impastamenti,"
S_('t09', 'impastamenti', 'mani', f'''      {vid('i-v', 'clip1.mp4', T['mani'] - T['impastamenti'], 3.0)}
      {tx('i-t1', 'impasta-', 280, 190)}
      {tx('i-t2', 'menti', 460, 190, GOLD, 't-x sh')}''', f'''{zoom('#i-v-w', 1.25, 1.08)}{slam('#i-t1', 0.0)}{slam('#i-t2', 0.25)}''', tr='L',
    fx=[('hit', 'impastamenti', 0.25, 0.16)])

# 10. "...e mani che lavorano davvero."
S_('t10', 'mani', 'segue', f'''      {vid('j-v', 'clip2.mp4', T['segue'] - T['mani'], 0.5)}
      {tx('j-t1', 'mani che', 250, 130)}
      {tx('j-t2', 'lavorano', 390, 170)}
      {tx('j-t3', 'davvero', 570, 200, GOLD, 't-di sh', 'font-size:200px')}''', f'''{zoom('#j-v-w')}{up('#j-t1', 0.0)}{slam('#j-t2', 0.35)}{slam('#j-t3', '«davvero» - 0.05')}''', tr='P',
    fx=[('impact-bass-1', 'davvero', -0.05, 0.18)])

# 11. "Si segue la linea dei meridiani..." (a line draws itself down the frame, points light up)
PTS = [(540, 560), (470, 760), (600, 960), (500, 1160), (560, 1360), (520, 1560)]
path = 'M' + ' L'.join(f'{x} {y}' for x, y in PTS)
S_('t11', 'segue', 'punto', f'''      {tx('k-t1', 'meridiani', 250, 190, GOLD, 't-x')}
      <svg viewBox="0 0 1080 1920" width="1080" height="1920" style="position:absolute;left:0;top:0"><path id="k-p" d="{path}" fill="none" stroke="{GOLD}" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 0"/>
      {''.join(f'<circle class="k-d" cx="{x}" cy="{y}" r="26" fill="{CUORE}" stroke="{PAPER}" stroke-width="6"/>' for x, y in PTS)}</svg>''',
    f'''{slam('#k-t1', '«meridiani» - 0.4')}
    draw(tl, "#k-p", 0.0, DUR - 0.1);
    tl.fromTo(".k-d", {{ scale: 0, transformOrigin: "50% 50%" }}, {{ scale: 1, duration: 0.2, ease: "back.out(3)", stagger: (DUR - 0.2) / 6 }}, 0.05);''', ink=True, tr='U',
    fx=[('click', 'segue', 0.05, 0.2), ('click', 'segue', 0.2, 0.2), ('click', 'segue', 0.35, 0.2), ('click', 'segue', 0.5, 0.2)])

# 12. "...punto per punto."
S_('t12', 'punto', 'da', f'''      {vid('l-v', 'clip3.mp4', T['da'] - T['punto'], 3.5)}
      {tx('l-t1', 'punto', 260, 190)}
      {tx('l-t2', 'per punto', 450, 170, GOLD, 't-x sh')}''', f'''{zoom('#l-v-w', 1.35, 1.2)}{slam('#l-t1', 0.0)}{slam('#l-t2', 0.4)}''', tr='P',
    fx=[('click', 'punto', 0.0, 0.25), ('click', 'punto', 0.4, 0.25)])

# 13. "Da Essenza d'Oriente lo trovi..."
S_('t13', 'da', 'tui2', f'''      {lockup('m-lk', 600, full=False)}
      {tx('m-t1', 'lo trovi come', 1000, 100, GOLD, 't-x')}''', '''    tl.fromTo("#m-lk", { scale: 0.6, opacity: 0 }, { scale: 1.15, opacity: 1, duration: 0.4, ease: "back.out(1.8)" }, 0.03);
''' + up('#m-t1', '«trovi» - 0.05'), ink=True, tr='L',
    fx=[('sparkle', 'da', 0.05, 0.18)])

# 14. "Tuina Shiatsu:"
S_('t14', 'tui2', 'cinquanta', f'''      {vid('n-v', 'clip1.mp4', T['cinquanta'] - T['tui2'], 7.5)}
      {tx('n-t1', 'tuina', 260, 220)}
      {tx('n-t2', 'shiatsu', 480, 200, GOLD, 't-di sh', 'font-size:200px')}''', f'''{zoom('#n-v-w')}{slam('#n-t1', 0.0)}{up('#n-t2', 0.25)}''', tr='P',
    fx=[('ding', 'tui2', 0.25, 0.2)])

# 15. "cinquanta minuti, solo per te."
S_('t15', 'cinquanta', 'scrivici', f'''      {tx('o-n', '0', 360, 420, GOLD, 't-d', 'font-weight:600')}
      {tx('o-t1', 'minuti', 840, 170, PAPER, 't-x')}
      {tx('o-t2', 'solo per te', 1060, 150, GOLD, 't-di', 'font-size:150px')}''', f'''{slam('#o-n', 0.0, 1.6)}
    count(tl, "#o-n", 0, 50, 0.0, 0.5);
{up('#o-t1', 0.3)}{up('#o-t2', '«solo» - 0.05')}''', ink=True, tr='D',
    fx=[('typing', 'cinquanta', 0.0, 0.2), ('ping', 'solo', -0.05, 0.16)])

# 16. "Scrivici su WhatsApp..."
S_('t16', 'scrivici', 'prova', f'''      {lockup('p-lk', 300, full=True)}
      {tx('p-t1', 'scrivici', 900, 130, GOLD, 't-x')}
      {wa('p-wa', 1080)}''', f'''    tl.fromTo("#p-lk", {{ y: -80, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: "expo.out" }}, 0.0);
{slam('#p-t1', 0.05)}    pop(tl, "#p-wa", 0.2);
    tl.to("#p-wa", {{ scale: 1.07, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }}, «whatsapp» + 0.1);''', ink=True, tr='P',
    fx=[('notif', 'scrivici', 0.2, 0.25)])

# 17. "...e prova anche tu cosa vuol dire..."
S_('t17', 'prova', 'vuol', f'''      {vid('q-v', 'oil.mp4', T['vuol'] - T['prova'], 1.5)}
      {tx('q-t1', 'prova', 280, 200)}
      {tx('q-t2', 'anche tu', 480, 170, GOLD, 't-di sh', 'font-size:170px')}''', f'''{zoom('#q-v-w')}{slam('#q-t1', 0.0)}{up('#q-t2', 0.35)}''', tr='U',
    fx=[('pop', 'prova', 0.35, 0.2)])

# 18. "...(vuol dire)" (back onto the opening footage, ending on its first frame: "Spingere.")
S_('t18', 'vuol', 'END', f'''      {vid('w-v', 'clip3.mp4', DL, round(V0 - DL, 3))}
      {tx('w-t0', 'vuol dire…', 330, 130, GOLD, 't-x sh')}
{HOOK('w-t', True)}''', f'''    tl.fromTo("#w-v-w", {{ scale: {1.16 + RATE * DL:.3f} }}, {{ scale: 1.16, duration: DUR, ease: "none" }}, 0);
{up('#w-t0', 0.0)}    tl.to("#w-t0", {{ opacity: 0, duration: 0.08 }}, DUR - 0.12);
    tl.fromTo("#w-t1, #w-t2", {{ opacity: 0, scale: 1.12 }}, {{ opacity: 1, scale: 1.12, duration: 0.01 }}, DUR - 0.06);''', tr='P', cam=False,
    fx=[('riser', 'vuol', 0.0, 0.16)])
