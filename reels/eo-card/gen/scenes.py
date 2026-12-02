# Essenza d'Oriente, card fedeltà (fast loop): "Due timbri. Regalati. Prima ancora di entrare!"
# Facts from the client: new loyalty card, paper or online on the site; 12 stamps, the first 2 already stamped;
# after 5 treatments (any), the 7th stamp = Christmas gift: panettone or pandoro + a bottle of wine, valid 1-25 December;
# the 12th stamp = two gifts (not described). No prices, no other terms.
import sys
sys.path.insert(0, '../../eo-kit'); sys.path.insert(0, '.')
from fast import *
from xmas import snow
from times import T
R = Reel(T)
snow(R)
def S_(*a, **k): S(R, *a, **k)
V0 = 2.0                                     # media time of the stamp footage that opens the reel
RATE = 0.06                                  # zoom per second on that footage, so the loop scene ends on the first frame
DL = round(T['END'] - T['ricorda'], 3)

# 1. "Due timbri." (hook: real stamping + the number)
S_('s01', 'start', 'regalati', f'''      {vid('a-v', 'stamp.mp4', T['regalati'], V0)}
      {tx('a-t1', '2', 250, 420, '#EAD9A0', 't-d sh', 'font-weight:600')}
      {tx('a-t2', 'timbri', 700, 170)}''', f'''    tl.fromTo("#a-v-w", {{ scale: 1.16 }}, {{ scale: {1.16 - RATE * T['regalati']:.3f}, duration: DUR, ease: "none" }}, 0);
    tl.fromTo("#a-t1", {{ scale: 1.35 }}, {{ scale: 1, duration: 0.35, ease: "expo.out" }}, 0);
    tl.fromTo("#a-t2", {{ scale: 1.3 }}, {{ scale: 1, duration: 0.4, ease: "expo.out" }}, 0.0);''', tr='N', cam=False, snd=None,
    fx=[('boom', 'start', 0.0, 0.3), ('stamp', 'start', 0.0, 0.5), ('stamp', 'start', 0.3, 0.4)])

# 2. "Regalati." (the card: stamps 1 and 2 slam in)
S_('s02', 'regalati', 'prima', f'''      {tx('b-t1', 'regalati', 260, 190, CUORE, 't-x')}
      {lcard('b-c', 70, 700)}''', f'''{slam('#b-t1', 0.02)}{up('#b-c', 0.0)}{stamp('#b-c-s1', 0.3)}{shake('#b-c', 0.5)}{stamp('#b-c-s2', 0.55)}{shake('#b-c', 0.75)}''',
    fx=[('stamp', 'regalati', 0.42, 0.45), ('stamp', 'regalati', 0.67, 0.45)])

# 3. "Prima ancora di entrare!"
S_('s03', 'prima', 'da', f'''      {vid('c-v', 'xstreet.mp4', T['da'] - T['prima'], 0.5)}
      {tx('c-t1', 'prima ancora', 300, 130)}
      {tx('c-t2', 'di entrare', 470, 170, '#EAD9A0', 't-di sh', 'font-size:170px')}''', f'''{zoom('#c-v-w')}{slam('#c-t1', 0.02)}{up('#c-t2', 0.3)}''', tr='U',
    fx=[('pop', 'prima', 0.3, 0.2)])

# 4. "Da Essenza d'Oriente arriva la..."
S_('s04', 'da', 'card', f'''      {lockup('d-lk', 560, full=False)}
      {tx('d-t1', 'arriva la', 1000, 110, '#EAD9A0', 't-x')}''', f'''    tl.fromTo("#d-lk", {{ scale: 0.6, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.4, ease: "back.out(1.8)" }}, 0.05);
{up('#d-t1', 1.0)}''', ink=True, tr='L', fx=[('sparkle', 'da', 0.1, 0.18), ('pop', 'da', 1.0, 0.2)])

# 5. "Card fedeltà. Cartacea..." (the card flips in, in 3D)
S_('s05', 'card', 'oppure', f'''      {tx('e-t1', 'card fedeltà', 250, 150, BOSCO, 't-x')}
      {lcard('e-c', 70, 600)}
      <div class="chip" id="e-ch" style="left:330px;top:1290px;background:{CUORE};color:{PAPER};font-size:60px">CARTACEA</div>''', f'''{slam('#e-t1', 0.02)}
    tl.fromTo("#e-c", {{ rotationY: -100, rotationX: 25, opacity: 0, transformPerspective: 1600 }}, {{ rotationY: 0, rotationX: 0, opacity: 1, duration: 0.55, ease: "back.out(1.4)" }}, 0.05);
    tl.fromTo("#e-c", {{ rotation: -2 }}, {{ rotation: 2, duration: 0.6, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }}, 0.6);
    pop(tl, "#e-ch", «cartacea» - 0.05);''', tr='P',
    fx=[('whoosh-cinematic', 'card', 0.0, 0.14), ('ding', 'cartacea', -0.05, 0.2)])

# 6. "...oppure online, sul nostro sito." (the card on a phone)
S_('s06', 'oppure', 'dodici', f'''      {tx('f-t1', 'oppure', 210, 90, '#EAD9A0', 't-x')}
      {tx('f-t2', 'online', 300, 200, PAPER, 't-x')}
      {phone('f-ph', 230, 620, lcard('f-c', 25, 380, 520, pre=2))}''', f'''{up('#f-t1', 0.0)}{slam('#f-t2', '«online» - 0.04')}
    tl.fromTo("#f-ph", {{ y: 900, rotation: 8 }}, {{ y: 0, rotation: 0, duration: 0.45, ease: "expo.out" }}, 0.05);
    tl.to("#f-ph", {{ y: -60, duration: DUR - 0.5, ease: "sine.inOut" }}, 0.5);''', ink=True, tr='R',
    fx=[('notif', 'online', 0.0, 0.22), ('swipe', 'oppure', 0.05, 0.14)])

# 7. "Dodici timbri in tutto" (the 12 cells pop in, the count runs to 12)
S_('s07', 'dodici', 'due2', f'''      {tx('g-n', '0', 200, 330, CUORE, 't-d', 'font-weight:600')}
      {tx('g-t1', 'timbri in tutto', 560, 110, INK, 't-x')}
      {lcard('g-c', 70, 820)}''', f'''{slam('#g-n', 0.0, 1.6)}{up('#g-t1', 0.2)}
    count(tl, "#g-n", 1, 12, 0.0, 0.8);
    tl.fromTo(".lc-c", {{ scale: 0 }}, {{ scale: 1, duration: 0.22, ease: "back.out(3)", stagger: 0.06 }}, 0.1);''', tr='U',
    fx=[('typing', 'dodici', 0.1, 0.2), ('ding', 'tutto', 0.0, 0.18)])

# 8. "...e due te li regaliamo noi"
S_('s08', 'due2', 'gia', f'''      {vid('h-v', 'stamp.mp4', T['gia'] - T['due2'], 0.2)}
      {tx('h-t1', '2', 230, 380, '#EAD9A0', 't-d sh', 'font-weight:600')}
      {tx('h-t2', 'te li regaliamo', 640, 120)}
      {tx('h-t3', 'noi', 780, 170, '#EAD9A0', 't-di sh', 'font-size:170px')}''', f'''{zoom('#h-v-w')}{slam('#h-t1', 0.0)}{up('#h-t2', '«regaliamo» - 0.1')}{slam('#h-t3', '«regaliamo» + 0.5')}''', tr='P',
    fx=[('hit', 'due2', 0.0, 0.18), ('pop', 'regaliamo', 0.45, 0.2)])

# 9. "...già timbrati." (stamp, stamp)
S_('s09', 'gia', 'bastano', f'''      {tx('i-t1', 'già timbrati', 300, 150, PAPER, 't-x')}
      {lcard('i-c', 40, 680, 1000)}''', f'''{slam('#i-t1', 0.02)}{stamp('#i-c-s1', 0.12)}{shake('#i-c', 0.32)}{stamp('#i-c-s2', 0.42)}{shake('#i-c', 0.62)}
    tl.fromTo("#i-c", {{ scale: 1 }}, {{ scale: 1.06, duration: DUR, ease: "none" }}, 0);''', ink=True, tr='D',
    fx=[('stamp', 'gia', 0.24, 0.5), ('stamp', 'gia', 0.54, 0.5)])

# 10. "Ti bastano cinque trattamenti..." (real massage)
S_('s10', 'bastano', 'uno', f'''      {vid('j-v', 'clip1.mp4', T['uno'] - T['bastano'], 6.0)}
      {tx('j-t0', 'ti bastano', 220, 90, '#EAD9A0', 't-x sh')}
      {tx('j-n', '5', 300, 380, PAPER, 't-d sh', 'font-weight:600')}
      {tx('j-t1', 'trattamenti', 720, 150)}''', f'''{zoom('#j-v-w')}{up('#j-t0', 0.0)}{slam('#j-n', '«cinque» - 0.03')}{slam('#j-t1', '«cinque» + 0.25')}''', tr='P',
    fx=[('hit', 'cinque', -0.03, 0.2)])

# 11. "...uno qualsiasi"
S_('s11', 'uno', 'settimo', f'''      {vid('k-v', 'clip2.mp4', T['settimo'] - T['uno'], 4.0)}
      {tx('k-t1', 'uno', 280, 200, '#EAD9A0', 't-x sh')}
      {tx('k-t2', 'qualsiasi', 470, 170)}''', f'''{zoom('#k-v-w', 1.2, 1.08)}{slam('#k-t1', 0.0)}{slam('#k-t2', 0.22)}''', tr='L',
    fx=[('pop', 'uno', 0.22, 0.2)])

# 12. "...e al settimo timbro ti aspetta..." (stamps 3-6 rattle in, the 7th is the gift)
S_('s12', 'settimo', 'regalo', f'''      {tx('l-t1', '7° timbro', 250, 200, CUORE, 't-x')}
      {lcard('l-c', 40, 680, 1000, pre=2)}''', f'''{slam('#l-t1', 0.02)}{stamp('#l-c-s3', 0.15)}{stamp('#l-c-s4', 0.3)}{stamp('#l-c-s5', 0.45)}{stamp('#l-c-s6', 0.6)}{stamp('#l-c-s7', 0.85)}{shake('#l-c', 1.05)}
    tl.fromTo("#l-c-s7", {{ boxShadow: "0 0 0 0 rgba(185,154,69,0.9)" }}, {{ boxShadow: "0 0 0 40px rgba(185,154,69,0)", duration: 0.5, ease: "power2.out", immediateRender: false }}, 1.05);''', tr='U',
    fx=[('click', 'settimo', 0.15, 0.25), ('click', 'settimo', 0.3, 0.25), ('click', 'settimo', 0.45, 0.25), ('click', 'settimo', 0.6, 0.25), ('stamp', 'settimo', 0.97, 0.5), ('sparkle', 'settimo', 1.05, 0.2)])

# 13. "...il regalo di Natale:" (the box opens)
S_('s13', 'regalo', 'panettone', f'''      {vid('m-v', 'giftbox.mp4', T['panettone'] - T['regalo'], 1.7)}
      {tx('m-t1', 'il regalo', 250, 170)}
      {tx('m-t2', 'di Natale', 430, 170, '#EAD9A0', 't-di sh', 'font-size:170px')}''', f'''{zoom('#m-v-w', 1.2, 1.06)}{slam('#m-t1', 0.0)}{up('#m-t2', 0.5)}''', tr='P',
    fx=[('sparkle', 'regalo', 0.0, 0.22), ('pop', 'regalo', 0.5, 0.2)])

# 14. "...panettone, o pandoro..."
S_('s14', 'panettone', 'una', f'''      {vid('n-v', 'panettone.mp4', T['una'] - T['panettone'], 1.2)}
      {tx('n-t1', 'panettone', 260, 170)}
      {tx('n-t2', 'o pandoro', 440, 170, '#EAD9A0', 't-x sh')}''', f'''{zoom('#n-v-w', 1.1, 1.22)}{slam('#n-t1', 0.0)}{slam('#n-t2', '«pandoro» - 0.03')}''', tr='R',
    fx=[('hit', 'panettone', 0.0, 0.16), ('hit', 'pandoro', -0.03, 0.16)])

# 15. "...e una bottiglia di vino!"
S_('s15', 'una', 'vale', f'''      {vid('o-v', 'wine.mp4', T['vale'] - T['una'], 0.3)}
      {tx('o-t0', '+', 190, 200, '#EAD9A0', 't-x sh')}
      {tx('o-t1', 'una bottiglia', 390, 140)}
      {tx('o-t2', 'di vino', 540, 170, '#EAD9A0', 't-di sh', 'font-size:170px')}''', f'''{zoom('#o-v-w')}{slam('#o-t0', 0.0)}{up('#o-t1', 0.1)}{slam('#o-t2', '«vino» - 0.05')}''', tr='U',
    fx=[('glass', 'una', 0.1, 0.3), ('cork', 'vino', -0.1, 0.25)])

# 16. "Vale dall'uno..."
S_('s16', 'vale', 'venticinque', f'''      {vid('p-v', 'xstill.mp4', T['venticinque'] - T['vale'], 0.5)}
      {tx('p-t0', 'vale', 250, 110, '#EAD9A0', 't-x sh')}
      {tx('p-t1', 'dall’1', 380, 260)}''', f'''{zoom('#p-v-w')}{up('#p-t0', 0.0)}{slam('#p-t1', '«dall» - 0.05')}''', tr='P',
    fx=[('key-press', 'dall', -0.05, 0.2)])

# 17. "...al venticinque dicembre."
S_('s17', 'venticinque', 'enon', f'''      {tx('q-t0', 'al', 300, 110, '#EAD9A0', 't-x')}
      {tx('q-n', '1', 400, 440, PAPER, 't-d', 'font-weight:600')}
      {tx('q-t1', 'dicembre', 900, 170, CUORE, 't-x', 'color:#E0584A')}''', f'''{up('#q-t0', 0.0)}{slam('#q-n', 0.0, 1.6)}
    count(tl, "#q-n", 1, 25, 0.0, 0.5);
{slam('#q-t1', '«dicembre» - 0.05')}''', ink=True, tr='D',
    fx=[('typing', 'venticinque', 0.0, 0.2), ('hit', 'dicembre', -0.05, 0.2)])

# 18. "E non finisce qui!"
S_('s18', 'enon', 'dodicesimo', f'''      {vid('r-v', 'xstreet.mp4', T['dodicesimo'] - T['enon'], 2.2)}
      {tx('r-t1', 'e non', 280, 160)}
      {tx('r-t2', 'finisce qui', 450, 160, '#EAD9A0', 't-x sh')}''', f'''{zoom('#r-v-w', 1.25, 1.05)}{slam('#r-t1', 0.0)}{slam('#r-t2', 0.25)}{shake('#r-t2', 0.5)}''', tr='P', snd='glitch',
    fx=[('riser', 'enon', 0.0, 0.14)])

# 19. "Al dodicesimo timbro..." (stamps 8-12 rattle in)
S_('s19', 'dodicesimo', 'regali', f'''      {tx('s-t1', '12° timbro', 250, 190, CUORE, 't-x')}
      {lcard('s-c', 40, 680, 1000, pre=7)}''', f'''{slam('#s-t1', 0.02)}{stamp('#s-c-s8', 0.1)}{stamp('#s-c-s9', 0.22)}{stamp('#s-c-s10', 0.34)}{stamp('#s-c-s11', 0.46)}{stamp('#s-c-s12', 0.62)}{shake('#s-c', 0.82)}''', tr='U',
    fx=[('click', 'dodicesimo', 0.1, 0.25), ('click', 'dodicesimo', 0.22, 0.25), ('click', 'dodicesimo', 0.34, 0.25), ('click', 'dodicesimo', 0.46, 0.25), ('stamp', 'dodicesimo', 0.74, 0.5)])

# 20. "...i regali diventano due."
S_('s20', 'regali', 'chiedi', f'''      {vid('t-v', 'xbox.mp4', T['chiedi'] - T['regali'], 0.4)}
      {tx('t-t1', 'i regali', 230, 140)}
      {tx('t-t2', 'diventano', 380, 140)}
      {tx('t-n', '2', 560, 420, '#EAD9A0', 't-d sh', 'font-weight:600')}''', f'''{zoom('#t-v-w')}{slam('#t-t1', 0.0)}{up('#t-t2', '«diventano» - 0.05')}{slam('#t-n', '«diventano» + 0.38', 2.6)}''', tr='L',
    fx=[('pop', 'diventano', -0.05, 0.2), ('boom', 'diventano', 0.38, 0.22), ('sparkle', 'diventano', 0.45, 0.2)])

# 21. "Chiedi la tua card al prossimo trattamento..." (handed over at the desk)
S_('s21', 'chiedi', 'scrivici', f'''      {vid('u-v', 'voucherdesk.mp4', T['scrivici'] - T['chiedi'], 1.0)}
      {tx('u-t1', 'chiedi la tua', 230, 120)}
      {tx('u-t2', 'card', 360, 230, '#EAD9A0', 't-x sh')}
      {tx('u-t3', 'al prossimo trattamento', 1500, 70, PAPER, 't-x sh')}''', f'''{zoom('#u-v-w')}{slam('#u-t1', 0.0)}{slam('#u-t2', 0.3)}{up('#u-t3', '«prossimo» - 0.1')}''', tr='P',
    fx=[('pop', 'chiedi', 0.3, 0.22), ('key-press', 'prossimo', -0.1, 0.2)])

# 22. "...o scrivici subito su WhatsApp."
S_('s22', 'scrivici', 'ricorda', f'''      {lockup('v-lk', 300, full=True)}
      {tx('v-t1', 'scrivici subito', 900, 110, '#EAD9A0', 't-x')}
      {wa('v-wa', 1080)}''', f'''    tl.fromTo("#v-lk", {{ y: -80, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: "expo.out" }}, 0.0);
{slam('#v-t1', 0.1)}    pop(tl, "#v-wa", 0.3);
    tl.to("#v-wa", {{ scale: 1.07, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }}, «whatsapp» + 0.35);''', ink=True, tr='D',
    fx=[('notif', 'scrivici', 0.3, 0.25)])

# 23. "E ricorda: due timbri..." (back onto the opening stamp footage, ending on its first frame)
S_('s23', 'ricorda', 'END', f'''      {vid('w-v', 'stamp.mp4', DL, round(V0 - DL, 3))}
      {tx('w-t0', 'e ricorda', 330, 120, '#EAD9A0', 't-x sh')}
      {tx('w-t1', '2', 250, 420, '#EAD9A0', 't-d sh', 'font-weight:600;opacity:0')}
      {tx('w-t2', 'timbri', 700, 170, PAPER, 't-x sh', 'opacity:0')}''', f'''    tl.fromTo("#w-v-w", {{ scale: {1.16 + RATE * DL:.3f} }}, {{ scale: 1.16, duration: DUR, ease: "none" }}, 0);
{up('#w-t0', 0.0)}    tl.to("#w-t0", {{ opacity: 0, duration: 0.12 }}, «due3» - 0.12);
    tl.fromTo("#w-t1", {{ opacity: 0, scale: 1.35 }}, {{ opacity: 1, scale: 1.35, duration: 0.01 }}, «due3» - 0.02);
    tl.fromTo("#w-t2", {{ opacity: 0, scale: 1.3 }}, {{ opacity: 1, scale: 1.3, duration: 0.01 }}, «due3» + 0.1);''', tr='P', cam=False,
    fx=[('riser', 'ricorda', 0.0, 0.16)])
