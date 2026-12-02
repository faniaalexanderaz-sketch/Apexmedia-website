# Essenza d'Oriente, buoni regalo di Natale (fast loop): "Non sai cosa regalare? Regala un'ora di pace!"
# Facts from the client: gift vouchers are available now at the centre; soon they can be bought online on the site, choosing the amount.
# Treatments named as on the site (oli essenziali, Tuina Shiatsu, massaggio Spa 90 min). No prices, no voucher amounts, no expiry terms.
import sys
sys.path.insert(0, '../../eo-kit'); sys.path.insert(0, '.')
from fast import *
from xmas import snow, voucher
from times import T
R = Reel(T)
snow(R)
def S_(*a, **k): S(R, *a, **k)
V0 = 2.6
RATE = 0.06
DL = round(T['END'] - T['perche'], 3)
GOLD = '#EAD9A0'
HOOK = lambda p, hidden=False: (f'''      {tx(p + '1', 'non sai', 260, 150, PAPER, 't-x sh', 'opacity:0' if hidden else '')}
      {tx(p + '2', 'cosa regalare?', 420, 150, GOLD, 't-x sh', 'opacity:0' if hidden else '')}''')

# 1. "Non sai cosa regalare?" (hook: the gift + the question + hit)
S_('b01', 'start', 'regala', f'''      {vid('a-v', 'xbox.mp4', T['regala'], V0)}
{HOOK('a-t')}''', f'''    tl.fromTo("#a-v-w", {{ scale: 1.16 }}, {{ scale: {1.16 - RATE * T['regala']:.3f}, duration: DUR, ease: "none" }}, 0);
    tl.fromTo("#a-t1, #a-t2", {{ scale: 1.12 }}, {{ scale: 1, duration: 0.4, ease: "expo.out" }}, 0);
{shake('#a-t2', '«regalare» + 0.2')}''', tr='N', cam=False, snd=None,
    fx=[('boom', 'start', 0.0, 0.3), ('hit', 'start', 0.0, 0.2)])

# 2. "Regala un'ora di pace!"
S_('b02', 'regala', 'sono', f'''      {vid('b-v', 'clip2.mp4', T['sono'] - T['regala'], 1.0)}
      {tx('b-t1', 'regala', 240, 150)}
      {tx('b-t2', 'un’ora', 390, 200, GOLD, 't-di sh', 'font-size:200px')}
      {tx('b-t3', 'di pace', 620, 170)}''', f'''{zoom('#b-v-w')}{slam('#b-t1', 0.0)}{up('#b-t2', '«unora» - 0.05')}{slam('#b-t3', '«pace» - 0.05')}''', tr='P',
    fx=[('pop', 'unora', -0.05, 0.2), ('ping', 'pace', -0.05, 0.16)])

# 3. "Sono arrivati i buoni regalo..." (the voucher flips in)
S_('b03', 'sono', 'essenza', f'''      {tx('c-t1', 'sono arrivati', 230, 120, GOLD, 't-x')}
      {tx('c-t2', 'i buoni regalo', 380, 150, PAPER, 't-x')}
      {voucher('c-vc', 110, 800)}''', f'''{up('#c-t1', 0.0)}{slam('#c-t2', '«buoni» - 0.1')}
    tl.fromTo("#c-vc", {{ rotationY: -100, rotationX: 25, opacity: 0, transformPerspective: 1600 }}, {{ rotationY: 0, rotationX: 0, opacity: 1, duration: 0.55, ease: "back.out(1.4)" }}, 0.05);
    tl.fromTo("#c-vc", {{ rotation: -2 }}, {{ rotation: 2, duration: 0.5, yoyo: true, repeat: 2, ease: "sine.inOut", immediateRender: false }}, 0.6);''', ink=True, tr='U',
    fx=[('whoosh-cinematic', 'sono', 0.0, 0.14), ('sparkle', 'buoni', -0.1, 0.2)])

# 4. "...di Essenza d'Oriente."
S_('b04', 'essenza', 'scegli', f'''      {lockup('d-lk', 640, full=False)}''', '''    tl.fromTo("#d-lk", { scale: 0.6, opacity: 0 }, { scale: 1.15, opacity: 1, duration: 0.4, ease: "back.out(1.8)" }, 0.03);''', ink=True, tr='L',
    fx=[('sparkle', 'essenza', 0.05, 0.18)])

# 5. "Scegli tu:"
S_('b05', 'scegli', 'oli', f'''      {tx('e-t1', 'scegli', 520, 230, PAPER, 't-x')}
      {tx('e-t2', 'tu', 760, 260, GOLD, 't-di', 'font-size:260px')}''', f'''{slam('#e-t1', 0.0)}{slam('#e-t2', 0.25)}''', ink=True, tr='P',
    css=f'    #b05-st {{ background: {CUORE} !important; }}\n', fx=[('pop', 'scegli', 0.25, 0.2)])

# 6-8. the treatments, one per cut
for sid, k0, k1, clip, ms, a, b, tr in [('b06', 'oli', 'tuina', 'clip1.mp4', 1.0, 'oli', 'essenziali', 'L'),
                                         ('b07', 'tuina', 'massaggio', 'clip2.mp4', 6.0, 'tuina', 'shiatsu', 'R'),
                                         ('b08', 'massaggio', 'noi', 'clip1.mp4', 10.0, 'massaggio', 'spa', 'U')]:
    extra = f'''\n      <div class="chip" id="{sid}-ch" style="left:380px;top:760px;background:{GOLD};font-size:64px">90 MIN</div>''' if sid == 'b08' else ''
    js = f'''{zoom('#' + sid + '-v-w')}{slam('#' + sid + '-t1', 0.0)}{up('#' + sid + '-t2', 0.22)}'''
    if sid == 'b08': js += '    pop(tl, "#b08-ch", «unora2» - 0.05);\n'
    S_(sid, k0, k1, f'''      {vid(sid + '-v', clip, T[k1] - T[k0], ms)}
      {tx(sid + '-t1', a, 280, 170)}
      {tx(sid + '-t2', b, 450, 190, GOLD, 't-di sh', 'font-size:190px')}''' + extra, js, tr=tr,
       fx=[('pop', k0, 0.22, 0.18)] + ([('ding', 'unora2', -0.05, 0.2)] if sid == 'b08' else []))

# 9. "Noi lo incartiamo,"
S_('b09', 'noi', 'chi', f'''      {vid('i-v', 'xbox.mp4', T['chi'] - T['noi'], 0.0)}
      {tx('i-t1', 'noi lo', 260, 150)}
      {tx('i-t2', 'incartiamo', 420, 170, GOLD, 't-x sh')}''', f'''{zoom('#i-v-w', 1.08, 1.2)}{slam('#i-t1', 0.0)}{slam('#i-t2', '«incartiamo» - 0.05')}''', tr='P',
    fx=[('swipe', 'incartiamo', -0.1, 0.14)])

# 10. "...e chi lo riceve prenota il suo momento."
S_('b10', 'chi', 'per1', f'''      {vid('j-v', 'voucherdesk.mp4', T['per1'] - T['chi'], 0.8)}
      {tx('j-t1', 'chi lo riceve', 240, 130)}
      {tx('j-t2', 'prenota il suo', 1300, 100, PAPER, 't-x sh')}
      {tx('j-t3', 'momento', 1410, 190, GOLD, 't-di sh', 'font-size:190px')}''', f'''{zoom('#j-v-w')}{slam('#j-t1', 0.0)}{up('#j-t2', '«prenota» - 0.05')}{slam('#j-t3', '«momento» - 0.05')}''', tr='D',
    fx=[('pop', 'prenota', -0.05, 0.2), ('ping', 'momento', -0.05, 0.16)])

# 11. "Per la mamma."
S_('b11', 'per1', 'per2', f'''      {tx('k-t0', 'per la', 560, 130, GOLD, 't-x')}
      {tx('k-t1', 'mamma', 720, 240, PAPER, 't-x')}''', f'''{up('#k-t0', 0.0)}{slam('#k-t1', '«mamma» - 0.05')}''', ink=True, tr='P',
    css=f'    #b11-st {{ background: {CUORE} !important; }}\n', fx=[('hit', 'mamma', -0.05, 0.16)])

# 12. "Per il papà con la schiena a pezzi."
S_('b12', 'per2', 'per3', f'''      {vid('l-v', 'desk.mp4', T['per3'] - T['per2'], 0.6)}
      {tx('l-t0', 'per il', 220, 110, GOLD, 't-x sh')}
      {tx('l-t1', 'papà', 330, 220)}
      {tx('l-t2', 'schiena a pezzi', 620, 120, '#E0584A', 't-x sh')}''', f'''{zoom('#l-v-w', 1.25, 1.08)}{up('#l-t0', 0.0)}{slam('#l-t1', '«papa» - 0.05')}{slam('#l-t2', '«schiena» - 0.05')}{shake('#l-t2', '«schiena» + 0.25')}''', tr='L',
    fx=[('hit', 'papa', -0.05, 0.16), ('impact-bass-1', 'schiena', -0.05, 0.16)])

# 13. "Per l'amica che non si ferma mai."
S_('b13', 'per3', 'presto', f'''      {vid('m-v', 'phone.mp4', T['presto'] - T['per3'], 0.5)}
      {tx('m-t0', 'per l’', 220, 110, GOLD, 't-x sh')}
      {tx('m-t1', 'amica', 330, 220)}
      {tx('m-t2', 'che non si ferma mai', 620, 100, GOLD, 't-x sh')}''', f'''{zoom('#m-v-w')}{up('#m-t0', 0.0)}{slam('#m-t1', '«amica» - 0.05')}{slam('#m-t2', '«ferma» - 0.2')}''', tr='R',
    fx=[('hit', 'amica', -0.05, 0.16), ('pop', 'ferma', -0.2, 0.2)])

# 14. "E presto li compri anche..."
S_('b14', 'presto', 'online', f'''      {vid('n-v', 'xstreet.mp4', T['online'] - T['presto'], 1.5)}
      {tx('n-t1', 'e presto', 280, 170)}
      {tx('n-t2', 'li compri anche', 460, 110, GOLD, 't-x sh')}''', f'''{zoom('#n-v-w')}{slam('#n-t1', 0.0)}{up('#n-t2', 0.35)}''', tr='P',
    fx=[('riser', 'presto', 0.0, 0.12)])

# 15. "...online, sul nostro sito," (the voucher on a phone)
S_('b15', 'online', 'scegliendo', f'''      {tx('o-t1', 'online', 220, 200, PAPER, 't-x')}
      {phone('o-ph', 230, 560, '<div style="position:absolute;left:28px;top:380px;width:860px;transform:scale(0.605);transform-origin:0 0">' + voucher('o-vc', 0, 0) + '</div>', title='I nostri<br><i style="color:#C0392B">buoni regalo</i>')}''', f'''{slam('#o-t1', 0.0)}
    tl.fromTo("#o-ph", {{ y: 900, rotation: 8 }}, {{ y: 0, rotation: 0, duration: 0.45, ease: "expo.out" }}, 0.05);
    tl.to("#o-ph", {{ y: -60, duration: DUR - 0.5, ease: "sine.inOut" }}, 0.5);''', ink=True, tr='U',
    fx=[('notif', 'online', 0.05, 0.22), ('swipe', 'online', 0.05, 0.12)])

# 16. "...scegliendo tu l'importo."
S_('b16', 'scegliendo', 'intanto', f'''      {tx('p-t0', 'scegli tu', 420, 130, GOLD, 't-x')}
      {tx('p-t1', 'l’importo', 580, 170, PAPER, 't-x')}
      <div id="p-box" style="position:absolute;left:240px;top:900px;width:600px;height:200px;border-radius:40px;border:5px solid {GOLD};display:flex;align-items:center;padding-left:50px;gap:20px;font:600 130px/1 Fraunces;color:{GOLD}">€<i id="p-cur" style="display:block;width:8px;height:120px;background:{PAPER}"></i></div>''', f'''{up('#p-t0', 0.0)}{slam('#p-t1', '«importo» - 0.05')}{up('#p-box', 0.15)}
    tl.fromTo("#p-cur", {{ opacity: 1 }}, {{ opacity: 0, duration: 0.25, repeat: 5, yoyo: true, ease: "steps(1)" }}, 0.3);''', ink=True, tr='P',
    fx=[('key-press', 'importo', -0.05, 0.2), ('typing', 'scegliendo', 0.3, 0.14)])

# 17. "Intanto scrivici su WhatsApp..."
S_('b17', 'intanto', 'prepariamo', f'''      {lockup('q-lk', 300, full=True)}
      {tx('q-t1', 'intanto scrivici', 900, 110, GOLD, 't-x')}
      {wa('q-wa', 1080)}''', f'''    tl.fromTo("#q-lk", {{ y: -80, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: "expo.out" }}, 0.0);
{slam('#q-t1', 0.1)}    pop(tl, "#q-wa", 0.3);
    tl.to("#q-wa", {{ scale: 1.07, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }}, «whatsapp» + 0.1);''', ink=True, tr='D',
    fx=[('notif', 'intanto', 0.3, 0.25)])

# 18. "...e lo prepariamo per te."
S_('b18', 'prepariamo', 'perche', f'''      {vid('r-v', 'giftbox.mp4', T['perche'] - T['prepariamo'], 0.2)}
      {tx('r-t1', 'lo prepariamo', 260, 130)}
      {tx('r-t2', 'per te', 410, 200, GOLD, 't-di sh', 'font-size:200px')}''', f'''{zoom('#r-v-w')}{slam('#r-t1', 0.0)}{up('#r-t2', '«te» - 0.1')}''', tr='P',
    fx=[('sparkle', 'te', -0.1, 0.2)])

# 19. "Perché quest'anno..." (back onto the opening footage, ending on its first frame)
S_('b19', 'perche', 'END', f'''      {vid('w-v', 'xbox.mp4', DL, round(V0 - DL, 3))}
      {tx('w-t0', 'perché quest’anno…', 330, 110, GOLD, 't-x sh')}
{HOOK('w-t', True)}''', f'''    tl.fromTo("#w-v-w", {{ scale: {1.16 + RATE * DL:.3f} }}, {{ scale: 1.16, duration: DUR, ease: "none" }}, 0);
{up('#w-t0', 0.0)}    tl.to("#w-t0", {{ opacity: 0, duration: 0.08 }}, DUR - 0.12);
    tl.fromTo("#w-t1, #w-t2", {{ opacity: 0, scale: 1.12 }}, {{ opacity: 1, scale: 1.12, duration: 0.01 }}, DUR - 0.06);''', tr='P', cam=False,
    fx=[('riser', 'perche', 0.0, 0.16)])
