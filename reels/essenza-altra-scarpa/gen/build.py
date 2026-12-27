# ALTRA SCARPA: the follow-up of PIEDE, three new points, faster and closer
import sys, json; sys.path.insert(0, '../essenza-kit')
from real import Film
B = lambda k: round(.39 + 60 / 104 * k, 3); P = json.load(open('../essenza-kit/points.json')); F = Film(27.9); TOP = '<div class="top"></div>'; W = 'font-weight:600;letter-spacing:0;white-space:nowrap'
F.clip('dita', 0, B(2), 0, (1.2, 1.32), '18% 36%', TOP); F.clip('dita', B(2), B(3.5), 3.2, (1.55, 1.42), '18% 36%', TOP)
F.text(0, B(3.5), 235, 168, 'Togli l’altra<br>scarpa.', pop=False); F.text(B(1.5), B(3.5), 590, 84, '<em>Sì, anche quella.</em>')
F.clip('caviglia', B(3.5), B(6), 0, (1.18, 1.05), '80% 48%', TOP); F.text(B(3.5), B(6), 235, 132, '3 punti nuovi.<br><em>3, 2, 1, via.</em>'); F.text(B(4.5), B(6), 520, 66, 'Falli mentre guardi')
S = [(B(6), B(14)), (B(14), B(22)), (B(22), B(30))]; F.bars(3, B(6), B(30), S)
for n, (key, act, ask, what, sub, two, mv) in enumerate([('occhi', 'Pizzica il<br>secondo dito', 'Che zona è?', 'Gli occhi', 'Quante ore di schermo, oggi?', 0, None), ('spalla', 'Premi sotto<br>il mignolo', 'E questa?', 'La spalla', 'Quella della borsa pesante.', 0, None),
                                                  ('colonna', 'Scorri il<br>bordo interno', 'Dall’alluce al tallone', 'La colonna<br>vertebrale', 'Tutta, dal collo in giù.', 1, (-330, 235))]):
    a, b = S[n]; r0 = a + .45; r1 = B(6 + 8 * n + 4.5); F.point(n, P[key], a, b, r0, r1, mv)
    F.text(a + .02, r1, 250, 122, act); F.text(r0 + .5, r1, 515, 60, ask, x=W); F.text(r1, b, 245, 56, 'Secondo la riflessologia:', x=W)
    F.text(r1, b, 312, 128 if two else 160, f'<em>{what}</em>'); F.text(r1 + .5, b, 580 if two else 490, 58, sub, x=W); F.fx('ding', r1, .035)
F.clip('poltrona', B(30), B(33), .2, (1.0, 1.06), '50% 50%', TOP); F.clip('arco2', B(33), B(36.5), .3, (1.15, 1.05), '40% 40%', TOP)
F.text(B(30), B(36.5), 225, 92, 'Tu: 3 punti,<br>15 secondi.'); F.text(B(32), B(36.5), 445, 118, '<em>Noi: 40 minuti.</em>'); F.text(B(34), B(36.5), 600, 66, 'Tutti e due i piedi.')
F.clip('dita', B(36.5), B(42), 0, (1.12, 1.22), '20% 38%', TOP); F.text(B(36.5), B(42), 235, 104, 'Tu ti togli solo<br>le scarpe.'); F.text(B(38), B(42), 900, 300, '<em>35 €</em>'); F.text(B(39), B(42), 1230, 62, 'Riflessologia plantare · 40 min', x='white-space:nowrap')
F.clip('tallone', B(42), F.end, 3.4, (1.12, 1.04), '50% 40%', TOP); F.text(B(42), F.end, 235, 150, 'Prenota<br><em>il tuo posto</em>'); F.text(B(43), F.end, 560, 64, 'Prenoti online, paghi in sede'); F.footer(B(43.3), 1160); F.build()
