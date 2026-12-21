# Essenza d'Oriente, Christmas ad (15 s, no voice, works muted): last-minute gift voucher.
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

# 1. hook: the gift box + "regalo di Natale? ancora niente?"
S_('a01', 'start', 'regala', f'''      {vid('a-v', 'xbox.mp4', T['regala'], 0.4)}
      {tx('a-t1', 'il regalo', 250, 150, PAPER, 't-x sh')}
      {tx('a-t2', 'di natale?', 400, 150, GOLD, 't-x sh')}
      {tx('a-t3', 'ancora niente?', 1180, 120, '#E0584A', 't-x sh')}''', f'''    tl.fromTo("#a-v-w", {{ scale: 1.2 }}, {{ scale: 1.08, duration: DUR, ease: "none" }}, 0);
    tl.fromTo("#a-t1, #a-t2", {{ scale: 1.25, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.3, ease: "expo.out" }}, 0);
{slam('#a-t3', '«ancora»')}{shake('#a-t3', '«ancora» + 0.25')}''', tr='N', cam=False, snd=None,
    fx=[('boom', 'start', 0.0, 0.32), ('hit', 'start', 0.0, 0.22), ('impact-bass-1', 'ancora', 0.0, 0.2)])

# 2. "regala un'ora di pace"
S_('a02', 'regala', 'buono', f'''      {vid('b-v', 'clip2.mp4', T['buono'] - T['regala'], 1.0)}
      {tx('b-t1', 'regala', 250, 150)}
      {tx('b-t2', 'un’ora', 400, 200, GOLD, 't-di sh', 'font-size:200px')}
      {tx('b-t3', 'di pace', 630, 170)}''', f'''{zoom('#b-v-w')}{slam('#b-t1', 0.0)}{up('#b-t2', 0.2)}{slam('#b-t3', '«pace»')}''', tr='P',
    fx=[('pop', 'regala', 0.2, 0.2), ('ping', 'pace', 0.0, 0.16)])

# 3. the voucher flips in
S_('a03', 'buono', 'oli', f'''      {tx('c-t1', 'il buono regalo', 260, 130, GOLD, 't-x')}
      {voucher('c-vc', 110, 700)}''', f'''{slam('#c-t1', 0.0)}
    tl.fromTo("#c-vc", {{ rotationY: -100, rotationX: 25, opacity: 0, transformPerspective: 1600 }}, {{ rotationY: 0, rotationX: 0, opacity: 1, duration: 0.55, ease: "back.out(1.4)" }}, 0.08);
    tl.fromTo("#c-vc", {{ rotation: -2 }}, {{ rotation: 2, duration: 0.45, yoyo: true, repeat: 2, ease: "sine.inOut", immediateRender: false }}, 0.65);''', ink=True, tr='U',
    fx=[('whoosh-cinematic', 'buono', 0.0, 0.14), ('sparkle', 'essenza', -0.3, 0.2)])

# 4-6. the treatments, one per cut
for sid, k0, k1, clip, ms, a, b, tr in [('a04', 'oli', 'tuina', 'clip1.mp4', 1.0, 'oli', 'essenziali', 'L'),
                                         ('a05', 'tuina', 'spa', 'clip2.mp4', 6.0, 'tuina', 'shiatsu', 'R'),
                                         ('a06', 'spa', 'incarto', 'clip1.mp4', 10.0, 'massaggio', 'spa', 'U')]:
    extra = f'''\n      <div class="chip" id="{sid}-ch" style="left:380px;top:760px;background:{GOLD};font-size:64px">90 MIN</div>''' if sid == 'a06' else ''
    js = f'''{zoom('#' + sid + '-v-w')}{slam('#' + sid + '-t1', 0.0)}{up('#' + sid + '-t2', 0.2)}'''
    if sid == 'a06': js += '    pop(tl, "#a06-ch", «min»);\n'
    S_(sid, k0, k1, f'''      {vid(sid + '-v', clip, T[k1] - T[k0], ms)}
      {tx(sid + '-t1', a, 280, 170)}
      {tx(sid + '-t2', b, 450, 190, GOLD, 't-di sh', 'font-size:190px')}''' + extra, js, tr=tr,
       fx=[('pop', k0, 0.2, 0.18)] + ([('ding', 'min', 0.0, 0.2)] if sid == 'a06' else []))

# 7. "lo incartiamo noi"
S_('a07', 'incarto', 'riceve', f'''      {vid('g-v', 'giftbox.mp4', T['riceve'] - T['incarto'], 0.3)}
      {tx('g-t1', 'lo incartiamo', 260, 140)}
      {tx('g-t2', 'noi', 420, 220, GOLD, 't-di sh', 'font-size:220px')}''', f'''{zoom('#g-v-w')}{slam('#g-t1', 0.0)}{up('#g-t2', 0.3)}''', tr='P',
    fx=[('swipe', 'incarto', 0.1, 0.14), ('pop', 'incarto', 0.3, 0.18)])

# 8. "chi lo riceve sceglie il suo momento"
S_('a08', 'riceve', 'natale', f'''      {vid('h-v', 'voucherdesk.mp4', T['natale'] - T['riceve'], 0.8)}
      {tx('h-t1', 'chi lo riceve', 240, 120)}
      {tx('h-t2', 'prenota il suo', 1260, 100, PAPER, 't-x sh')}
      {tx('h-t3', 'momento', 1370, 190, GOLD, 't-di sh', 'font-size:190px')}''', f'''{zoom('#h-v-w')}{slam('#h-t1', 0.0)}{up('#h-t2', '«quando» - 0.1')}{slam('#h-t3', '«quando» + 0.15')}''', tr='L',
    fx=[('pop', 'quando', -0.1, 0.16), ('sparkle', 'quando', 0.15, 0.18)])

# 9. "Natale è tra pochi giorni. Scrivici oggi."
S_('a09', 'natale', 'wa', f'''      {tx('i-t1', 'natale', 520, 220, PAPER, 't-x')}
      {tx('i-t2', 'è tra pochi giorni', 760, 100, GOLD, 't-x')}
      {tx('i-t3', 'scrivici oggi', 1000, 130, GOLD, 't-x', 'opacity:0')}''', f'''{slam('#i-t1', 0.0)}{up('#i-t2', 0.2)}{slam('#i-t3', '«oggi»')}{shake('#i-t3', '«oggi» + 0.25')}''', ink=True, tr='P',
    css=f'    #a09-st {{ background: {CUORE} !important; }}\n', fx=[('hit', 'natale', 0.0, 0.18), ('impact-bass-1', 'oggi', 0.0, 0.18)])

# 10. brand + WhatsApp, held long enough to read
S_('a10', 'wa', 'END', f'''      {lockup('j-lk', 300, full=True)}
      {tx('j-t1', 'il buono regalo', 880, 100, GOLD, 't-x')}
      {tx('j-t2', 'lo prepariamo noi', 990, 100, PAPER, 't-x')}
      {wa('j-wa', 1170)}''', f'''    tl.fromTo("#j-lk", {{ y: -80, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: "expo.out" }}, 0.0);
{up('#j-t1', 0.25)}{up('#j-t2', 0.4)}    pop(tl, "#j-wa", 0.6);
    tl.to("#j-wa", {{ scale: 1.07, duration: 0.25, yoyo: true, repeat: 5, ease: "sine.inOut" }}, 1.1);''', ink=True, tr='D',
    fx=[('notif', 'wa', 0.6, 0.25), ('sparkle', 'wa', 0.05, 0.16)])
