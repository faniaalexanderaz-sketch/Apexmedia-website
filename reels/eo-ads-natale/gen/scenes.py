# Essenza d'Oriente, Christmas ad (24.5 s, female voiceover): the gift voucher, with new generated Christmas footage (n*.mp4) and the centre's real massage clip.
# Facts from earlier client briefs: gift vouchers available at the centre; treatments oli essenziali, Tuina Shiatsu, massaggio Spa 90 min;
# "noi lo incartiamo", "chi lo riceve prenota il suo momento", WhatsApp 331 715 3533, Via San Lorenzo 46 Alessandria.
# No prices, no voucher amounts, no expiry, no holiday opening hours.
import sys
sys.path.insert(0, '../../eo-kit'); sys.path.insert(0, '.')
from fast import *
from xmas import snow, voucher
from times import T
R = Reel(T)
snow(R)
def S_(*a, **k): S(R, *a, **k)
GOLD = '#EAD9A0'
def d(a, b): return T[b] - T[a]

# 1. hook: last-minute shopper in a Christmas street
S_('a01', 'start', 'regala', f'''      {vid('a-v', 'n0street.mp4', d('start', 'regala'), 1.2)}
      {tx('a-t1', 'non sai ancora', 250, 120, PAPER, 't-x sh')}
      {tx('a-t2', 'cosa regalare?', 390, 150, GOLD, 't-x sh')}''', f'''    tl.fromTo("#a-v-w", {{ scale: 1.22 }}, {{ scale: 1.06, duration: DUR, ease: "none" }}, 0);
    tl.fromTo("#a-t1", {{ scale: 1.3, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.3, ease: "expo.out" }}, 0);
{slam('#a-t2', '«cosa»')}{shake('#a-t2', '«cosa» + 0.3')}''', tr='N', cam=False, snd=None,
    fx=[('boom', 'start', 0.0, 0.3), ('hit', 'cosa', 0.0, 0.2)])

# 2. "regala un'ora di pace"
S_('a02', 'regala', 'ilbuono', f'''      {vid('b-v', 'n4massage.mp4', d('regala', 'ilbuono'), 0.8)}
      {tx('b-t1', 'regala', 250, 150)}
      {tx('b-t2', 'un’ora', 400, 200, GOLD, 't-di sh', 'font-size:200px')}
      {tx('b-t3', 'di pace', 630, 170)}''', f'''{zoom('#b-v-w')}{slam('#b-t1', 0.0)}{up('#b-t2', 0.45)}{slam('#b-t3', '«pace» - 0.05')}''', tr='Z',
    fx=[('pop', 'regala', 0.45, 0.18), ('ping', 'pace', -0.05, 0.16)])

# 3. "il buono regalo" over the envelope under the tree
S_('a03', 'ilbuono', 'essenza', f'''      {vid('c-v', 'n1envelope.mp4', d('ilbuono', 'essenza'), 0.6)}
      {tx('c-t1', 'il buono', 250, 170)}
      {tx('c-t2', 'regalo', 420, 200, GOLD, 't-di sh', 'font-size:200px')}''', f'''{zoom('#c-v-w', 1.2, 1.06)}{slam('#c-t1', 0.0)}{up('#c-t2', 0.2)}''', tr='P',
    fx=[('sparkle', 'ilbuono', 0.1, 0.2)])

# 4. "...di Essenza d'Oriente" (the voucher flips in)
S_('a04', 'essenza', 'massaggio', f'''      {lockup('d-lk', 250, full=False)}
      {voucher('d-vc', 110, 760)}''', f'''    tl.fromTo("#d-lk", {{ y: -60, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: "expo.out" }}, 0.0);
    tl.fromTo("#d-vc", {{ rotationY: -100, rotationX: 25, opacity: 0, transformPerspective: 1600 }}, {{ rotationY: 0, rotationX: 0, opacity: 1, duration: 0.6, ease: "back.out(1.4)" }}, 0.1);
    tl.fromTo("#d-vc", {{ rotation: -2 }}, {{ rotation: 2, duration: 0.45, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }}, 0.75);''', ink=True, tr='U',
    fx=[('whoosh-cinematic', 'essenza', 0.0, 0.14), ('sparkle', 'essenza', 0.5, 0.18)])

# 5. "massaggio con oli essenziali"
S_('a05', 'massaggio', 'tuina', f'''      {vid('e-v', 'n3oil.mp4', d('massaggio', 'tuina'), 0.3)}
      {tx('e-t1', 'oli', 280, 190)}
      {tx('e-t2', 'essenziali', 460, 190, GOLD, 't-di sh', 'font-size:190px')}''', f'''{zoom('#e-v-w')}{slam('#e-t1', '«oli» - 0.1')}{up('#e-t2', '«oli» + 0.15')}''', tr='L',
    fx=[('pop', 'oli', -0.1, 0.18)])

# 6. "Tuina Shiatsu" (the centre's real footage)
S_('a06', 'tuina', 'spa', f'''      {vid('f-v', 'clip2.mp4', d('tuina', 'spa'), 6.0)}
      {tx('f-t1', 'tuina', 280, 190)}
      {tx('f-t2', 'shiatsu', 460, 190, GOLD, 't-di sh', 'font-size:190px')}''', f'''{zoom('#f-v-w', 1.18, 1.06)}{slam('#f-t1', 0.0)}{up('#f-t2', 0.25)}''', tr='R',
    fx=[('pop', 'tuina', 0.25, 0.18)])

# 7. "o il massaggio Spa da novanta minuti"
S_('a07', 'spa', 'lo', f'''      {vid('g-v', 'n2room.mp4', d('spa', 'lo'), 0.4)}
      {tx('g-t1', 'massaggio', 280, 170)}
      {tx('g-t2', 'spa', 450, 200, GOLD, 't-di sh', 'font-size:200px')}
      <div class="chip" id="g-ch" style="left:380px;top:730px;background:{GOLD};font-size:64px">90 MIN</div>''', f'''{zoom('#g-v-w', 1.08, 1.2)}{slam('#g-t1', 0.0)}{up('#g-t2', 0.3)}    pop(tl, "#g-ch", «min»);
''', tr='P', fx=[('pop', 'spa', 0.3, 0.16), ('ding', 'min', 0.0, 0.2)])

# 8. "lo incartiamo noi"
S_('a08', 'lo', 'chi', f'''      {vid('h-v', 'n5wrap.mp4', d('lo', 'chi'), 0.5)}
      {tx('h-t1', 'lo incartiamo', 260, 140)}
      {tx('h-t2', 'noi', 420, 220, GOLD, 't-di sh', 'font-size:220px')}''', f'''{zoom('#h-v-w')}{slam('#h-t1', 0.0)}{up('#h-t2', '«noi» - 0.05')}''', tr='D',
    fx=[('swipe', 'lo', 0.05, 0.14), ('pop', 'noi', -0.05, 0.18)])

# 9. "e chi lo riceve sceglie quando venire"
S_('a09', 'chi', 'natale', f'''      {vid('i-v', 'n6open.mp4', d('chi', 'natale'), 1.5)}
      {tx('i-t1', 'chi lo riceve', 240, 120)}
      {tx('i-t2', 'sceglie', 1240, 110, PAPER, 't-x sh')}
      {tx('i-t3', 'quando venire', 1360, 150, GOLD, 't-di sh', 'font-size:150px')}''', f'''{zoom('#i-v-w', 1.2, 1.06)}{slam('#i-t1', 0.0)}{up('#i-t2', '«quando» - 0.4')}{slam('#i-t3', '«quando»')}''', tr='Z',
    fx=[('pop', 'quando', -0.4, 0.16), ('sparkle', 'quando', 0.0, 0.18)])

# 10. "Natale è tra pochi giorni"
S_('a10', 'natale', 'scrivici', f'''      {tx('j-t1', 'natale', 560, 220, PAPER, 't-x')}
      {tx('j-t2', 'è tra pochi giorni', 800, 100, GOLD, 't-x')}''', f'''{slam('#j-t1', 0.0)}{up('#j-t2', '«giorni» - 0.6')}{shake('#j-t1', '«giorni»')}''', ink=True, tr='P',
    css=f'    #a10-st {{ background: {CUORE} !important; }}\n', fx=[('hit', 'natale', 0.0, 0.18), ('impact-bass-1', 'giorni', 0.0, 0.16)])

# 11. "scrivici su WhatsApp, e lo prepariamo per te"
S_('a11', 'scrivici', 'essenza2', f'''      {vid('k-v', 'n7tea.mp4', d('scrivici', 'essenza2'), 0.6)}
      {tx('k-t1', 'scrivici', 250, 170)}
      {wa('k-wa', 1120)}
      {tx('k-t2', 'lo prepariamo', 1300, 110, PAPER, 't-x sh')}
      {tx('k-t3', 'per te', 1410, 190, GOLD, 't-di sh', 'font-size:190px')}''', f'''{zoom('#k-v-w')}{slam('#k-t1', 0.0)}    pop(tl, "#k-wa", «whatsapp» - 0.05);
{up('#k-t2', '«per» - 0.7')}{slam('#k-t3', '«per»')}''', tr='L',
    fx=[('notif', 'whatsapp', -0.05, 0.25), ('sparkle', 'per', 0.0, 0.18)])

# 12. brand + WhatsApp, held long enough to read
S_('a12', 'essenza2', 'END', f'''      {lockup('l-lk', 300, full=True)}
      {tx('l-t1', 'il buono regalo', 880, 100, GOLD, 't-x')}
      {tx('l-t2', 'lo prepariamo noi', 990, 100, PAPER, 't-x')}
      {wa('l-wa', 1170)}''', f'''    tl.fromTo("#l-lk", {{ y: -80, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: "expo.out" }}, 0.0);
{up('#l-t1', 0.3)}{up('#l-t2', 0.45)}    pop(tl, "#l-wa", 0.7);
    tl.to("#l-wa", {{ scale: 1.07, duration: 0.25, yoyo: true, repeat: 7, ease: "sine.inOut" }}, 1.2);''', ink=True, tr='D',
    fx=[('notif', 'essenza2', 0.7, 0.22), ('sparkle', 'essenza2', 0.05, 0.16)])
