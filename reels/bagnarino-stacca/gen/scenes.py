# STACCA: when the office is your home you never finish. Night footage, a photoreal alarm clock and a laptop that finally closes.
import sys, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(P, "..", "bagnarino-kit"))
from bag3 import *
from times import T

B = Bag3(T, words(P), dict(kw='rise', kwbg=(AVORIO, OCRA)), {0.07: 'A che ora', 1.06: 'lavorare?', 4.74: 'nove,', 5.62: 'undici.', 7.33: 'lavoro.', 11.03: 'qui.', 12.09: 'computer.'})
B.S('a01', 'start', 'casa', [B.V('a-v', '3d-alarm', 'start', 'casa', dy=-175, push=(1.0, 1.0), hook=True), B.KW('a-k', 'A CHE ORA FINISCI?', 0, hook=True)], cap=False, fx=[('tick', 'start', 0.5, 0.06), ('tick', 'start', 1.0, 0.06)])
B.S('b02', 'casa', 'mail', [B.V('b-v', 'notte', 'casa', 'mail', push=(1.0, 1.16)), B.KW('b-k', 'MAI.', '«mai» - 0.1', c=1, size=150)])
B.S('c03', 'mail', 'undici', [B.V('c-v', 'telefono', 'mail', 'undici'), B.LAB('c-l', '21:00', 0, 240, 0.15, size=64, center=True), B.KW('c-k', 'ULTIMA MAIL', 0.12)], fx=[('click-soft', 'mail', 0.12, 0.10)])
B.S('d04', 'undici', 'prob', [B.V('d-v', '3d-alarm2', 'undici', 'prob', dy=-175, push=(1.0, 1.0), ry=0), B.KW('d-k', 'UN\'ALTRA', 0.05)], fx=[('tick', 'undici', 0.1, 0.06), ('tick', 'undici', 0.35, 0.06), ('tick', 'undici', 0.6, 0.06)])
B.S('e05', 'prob', 'uff', [B.V('e-v', 'tasti', 'prob', 'uff'), B.KW('e-k', 'NON È IL LAVORO', '«prob» + 0.55')])
B.S('f06', 'uff', 'vieni', [B.V('f-v', 'mani', 'uff', 'vieni', push=(1.0, 1.14)), B.KW('f-k', 'UFFICIO = CASA', '«casatua» - 0.1', c=1)], fx=[('click-soft', 'casatua', 0, 0.10)])
B.S('g07', 'vieni', 'chiudi', [B.P3('g-p', 'sala', ry=(26, -10)), B.KW('g-k', 'LAVORA QUI', 0.25, c=1)])
B.S('h08', 'chiudi', 'torni', [B.V('h-v', '3d-close', 'chiudi', 'torni', push=(1.0, 1.0), ry=0), B.KW('h-k', 'CHIUDI', 0.1)], fx=[('click-soft', 'chiudi', 0.74, 0.14)])
B.S('i09', 'torni', 'bagnarino', [B.V('i-v', 'casa', 'torni', 'bagnarino'), B.KW('i-k', 'STACCA DAVVERO', '«davvero» - 0.5', c=1)])
B.END3('l12', 'Il lavoro resta qui. Tu torni a casa.')
BED = 0.12
