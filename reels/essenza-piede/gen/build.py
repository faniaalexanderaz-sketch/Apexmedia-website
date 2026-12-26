# PIEDE: "Togli una scarpa". The viewer tries three points on their own foot while the marker follows the real foot on screen.
import sys, json; sys.path.insert(0, '../essenza-kit')
from real import Film
B = lambda k: round(.39 + 60 / 104 * k, 3)          # music beats
F = Film(27.6); T = json.load(open('gen/track.json')); TOP = '<div class="top"></div>'
F.css = '''.pr{position:absolute;z-index:4;left:64px;top:206px;display:flex;gap:14px;opacity:0} .pr i{width:150px;height:12px;border-radius:6px;background:rgba(255,255,255,.35);overflow:hidden} .pr b{display:block;height:100%;width:0;background:#F7DF7E}
 .mk{position:absolute;left:-90px;top:-90px;width:180px;height:180px;opacity:0} .mk svg{position:absolute;inset:0} .mk s{position:absolute;left:70px;top:70px;width:40px;height:40px;border-radius:50%;background:#F7DF7E;box-shadow:0 0 24px rgba(247,223,126,.9)}
 .mk u{position:absolute;left:190px;top:48px;text-decoration:none;font-weight:800;font-size:84px;line-height:1;text-shadow:0 3px 14px rgba(0,0,0,.8)}'''
F.clip('sole', 0, B(3), 0, (1.12, 1.2), '55% 42%', TOP)
F.text(0, B(3), 235, 168, 'Togli una<br>scarpa.', pop=False); F.text(1.0, B(3), 590, 84, '<em>Sì, adesso.</em>')
F.clip('toe0', B(3), B(6), 0, (1.1, 1.2), '35% 38%', TOP)
F.text(B(3), B(6), 235, 132, 'Prova questi<br><em>3 punti</em>'); F.text(B(4.5), B(6), 520, 66, 'sul tuo piede, mentre guardi')
F.el('<div class="pr" id="pr"><i><b id="p1"></b></i><i><b id="p2"></b></i><i><b id="p3"></b></i></div>'); F.js(f'tl.set("#pr",{{opacity:1}},{B(6)});tl.set("#pr",{{opacity:0}},{B(30)});')
def point(n, clip, a, b, act, what, sub, two=1):
    t = T[clip]; F.clip(clip, a, b, t['t0'], (1, 1), extra=TOP); r0 = a + .55; r1 = r0 + 2.25
    F.text(a + .02, r1, 250, 122, act)
    F.text(r0 + .45, r1, 515, 60, 'Che zona è?', x='font-weight:600;letter-spacing:0')
    F.text(r1, b, 245, 56, 'Secondo la riflessologia:', x='font-weight:600;letter-spacing:0;white-space:nowrap')
    F.text(r1, b, 312, 150 if not two else 128, f'<em>{what}</em>'); F.text(r1 + .5, b, 580 if two else 478, 58, sub, x='font-weight:600;letter-spacing:0')
    F.el(f'<div class="mk" id="m{n}"><svg viewBox="0 0 180 180"><circle cx="90" cy="90" r="66" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="12"/><circle id="r{n}" cx="90" cy="90" r="66" fill="none" stroke="#F7DF7E" stroke-width="16" stroke-linecap="round" stroke-dasharray="415" stroke-dashoffset="415" transform="rotate(-90 90 90)"/></svg><s id="d{n}"></s><u id="u{n}3">3</u><u id="u{n}2" style="opacity:0">2</u><u id="u{n}1" style="opacity:0">1</u></div>')
    xy = [p for i, p in enumerate(t['xy']) if a + i * .1 <= b]
    F.js(f'tl.set("#m{n}",{{x:{xy[0][0]},y:{xy[0][1]}}},{a:.2f});' + ''.join(f'tl.to("#m{n}",{{x:{x},y:{y},duration:.1,ease:"none"}},{a + i * .1:.2f});' for i, (x, y) in enumerate(xy[1:])))
    F.js(f'tl.fromTo("#m{n}",{{opacity:0,scale:2}},{{opacity:1,scale:1,duration:.25,ease:"power3.out"}},{a + .25:.2f});tl.set("#m{n}",{{opacity:0}},{b:.2f});tl.to("#r{n}",{{strokeDashoffset:0,duration:2.25,ease:"none"}},{r0:.2f});tl.to("#p{n}",{{width:"100%",duration:{b - a - .1:.2f},ease:"none"}},{a:.2f});')
    F.js(f'tl.fromTo("#d{n}",{{scale:1}},{{scale:1.7,duration:.375,yoyo:true,repeat:5,ease:"sine.inOut"}},{r0:.2f});')
    F.js(f'tl.set("#u{n}3",{{opacity:0}},{r0 + .75:.2f});tl.set("#u{n}2",{{opacity:1}},{r0 + .75:.2f});tl.set("#u{n}2",{{opacity:0}},{r0 + 1.5:.2f});tl.set("#u{n}1",{{opacity:1}},{r0 + 1.5:.2f});tl.set("#u{n}1",{{opacity:0}},{r1:.2f});'); F.fx('ding', r1, .035)
point(1, 'toe', B(6), B(14), 'Premi<br>l’alluce', 'La testa', 'Resta lì ancora un attimo.', 0)
point(2, 'sole', B(14), B(22), 'Scendi sotto<br>i cuscinetti', 'Il plesso<br>solare', 'Premi e respira piano.')
point(3, 'heel', B(22), B(30), 'Stringi<br>il tallone', 'La zona<br>lombare', 'Il fondo della schiena.')
F.clip('wide', B(30), B(36.5), .6, (1.0, 1.08), '40% 55%', TOP)
F.text(B(30), B(36.5), 225, 92, 'Tu: 3 punti,<br>15 secondi.'); F.text(B(32.5), B(36.5), 445, 118, '<em>Noi: 40 minuti.</em>'); F.text(B(34), B(36.5), 600, 66, 'E tu non devi fare niente.')
F.clip('toe', B(36.5), B(42.5), .6, (1.16, 1.24), '40% 40%', '<div class="dim" style="background:rgba(6,12,9,.42)"></div>' + TOP)
F.text(B(36.5), B(42.5), 235, 104, 'Ti togli solo<br>le scarpe.'); F.text(B(38.5), B(42.5), 500, 300, '<em>35 €</em>'); F.text(B(39.5), B(42.5), 830, 62, 'Riflessologia plantare · 40 min', x='white-space:nowrap')
F.clip('sole', B(42.5), F.end, 3.6, (1.14, 1.08), '55% 42%', TOP)
F.text(B(42.5), F.end, 235, 150, 'Prenota<br><em>il tuo posto</em>'); F.text(B(43.2), F.end, 560, 64, 'Prenoti online, paghi in sede'); F.footer(B(43.5), 1160); F.build()
