# QUIZ: five points of the real foot, two answers each, three seconds; the viewer keeps the score
import sys, json; sys.path.insert(0, '../essenza-kit')
from real import Film
B = lambda k: round(.28 + 60 / 104 * k, 3); P = json.load(open('../essenza-kit/points.json')); F = Film(30.6); TOP = '<div class="top"></div>'
F.css = '.an{position:absolute;z-index:3;top:1250px;width:462px;height:170px;border-radius:44px;background:rgba(14,26,19,.9);border:5px solid rgba(255,255,255,.85);display:flex;align-items:center;justify-content:center;font-size:66px;font-weight:800;letter-spacing:-.02em;opacity:0}.an i{position:absolute;inset:-5px;border-radius:44px;background:#F7DF7E;color:#14251b;display:flex;align-items:center;justify-content:center;font-style:normal;opacity:0}'
F.clip('tallone', 0, B(2), 3.1, (1.0, 1.14), '55% 32%', TOP); F.clip('poltrona', B(2), B(4), 0, (1.2, 1.08), '70% 55%', TOP)
F.text(0, B(4), 235, 168, 'Conosci il<br>tuo piede?', pop=False); F.text(B(1.2), B(4), 590, 84, '<em>5 punti, 3 secondi.</em>')
Q = [('testa', 'L’alluce', 'Testa', 'Pancia', 0), ('occhi', 'Il secondo dito', 'Orecchie', 'Occhi', 1), ('lombare', 'Il tallone', 'Zona lombare', 'Spalla', 0), ('pancia', 'L’arco', 'Collo', 'Pancia', 1), ('spalla', 'Sotto il mignolo', 'Ginocchio', 'Spalla', 1)]
S = [(B(4 + 7 * n), B(11 + 7 * n)) for n in range(5)]; F.bars(5, B(4), B(39), S)
for n, (key, name, x, y, ok) in enumerate(Q):
    a, b = S[n]; r0 = a + .3; r1 = a + 60 / 104 * 5; F.point(n, P[key], a, b, r0, r1)
    F.text(a + .02, b, 245, 60, ['Nella riflessologia, che zona è?', 'A che zona corrisponde?', 'E questo?', 'Questo lo sai?', 'Ultima. Che zona è?'][n], x='font-weight:600;letter-spacing:0;white-space:nowrap'); F.text(a + .02, b, 325, 124, f'<em>{name}</em>', x='white-space:nowrap')
    for k, w in enumerate((x, y)):
        z = 62 if len(w) < 10 else 56; F.el(f'<div class="an" id="a{n}{k}" style="left:{64 + k * 490}px;font-size:{z + 6}px">{w}' + (f'<i id="k{n}">{w}</i>' if k == ok else '') + '</div>')
        F.js(f'tl.fromTo("#a{n}{k}",{{opacity:0,y:70}},{{opacity:1,y:0,duration:.28,ease:"back.out(1.6)"}},{a + .08 + k * .08:.2f});' + (f'tl.set("#k{n}",{{opacity:1}},{r1:.2f});tl.to("#a{n}{k}",{{scale:1.09,duration:.25,ease:"back.out(3)"}},{r1:.2f});' if k == ok else f'tl.to("#a{n}{k}",{{opacity:.28,duration:.12}},{r1:.2f});') + f'tl.set("#a{n}{k}",{{opacity:0}},{b:.2f});')
    F.fx('ding', r1, .035)
F.clip('dita', B(39), B(42.5), 0, (1.25, 1.12), '20% 38%', TOP); F.text(B(39), B(42.5), 235, 168, 'Quante<br><em>su 5?</em>'); F.text(B(40.5), B(42.5), 590, 66, 'Le nostre mani le sanno tutte.', x='white-space:nowrap')
F.clip('sole', B(42.5), B(47.5), 2, (1.0, 1.08), '50% 40%', TOP); F.text(B(42.5), B(47.5), 235, 104, 'Tutto il piede,<br>40 minuti.'); F.text(B(43.8), B(47.5), 900, 300, '<em>35 €</em>', x='text-shadow:0 6px 40px rgba(0,0,0,.8)'); F.text(B(44.6), B(47.5), 500, 66, 'Ti togli solo le scarpe.')
F.clip('tallone', B(47.5), F.end, 0, (1.12, 1.04), '50% 40%', TOP); F.text(B(47.5), F.end, 235, 150, 'Prenota<br><em>il tuo posto</em>'); F.text(B(48.3), F.end, 560, 64, 'Prenoti online, paghi in sede'); F.footer(B(48.6), 1160); F.build()
