# IN DUE: a small team without an office. Real footage of how people meet, then four photoreal desks landing next to each other in one 3D shot.
import sys, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(P, "..", "bagnarino-kit"))
from bag3 import *
from times import T

B = Bag3(T, words(P), dict(kw='pop', kwbg=(OCRA, INK), kwfg=(INK, AVORIO)), {0.99: 'insieme.', 1.66: 'Ma', 4.11: 'cucina.', 4.66: 'O', 4.96: 'videochiamata.', 6.05: 'O', 8.28: 'vicine:', 10.72: 'Venti', 12.30: 'giorno.', 12.95: 'Nessun'})
B.S('a01', 'start', 'manon', [B.V('a-v', 'insieme', 'start', 'manon', push=(1.2, 1.03), hook=True), B.KW('a-k', 'PROGETTO INSIEME?', 0, hook=True)], cap=False)
B.S('b02', 'manon', 'cucina', [B.V('b-v', 'fuori', 'manon', 'cucina'), B.KW('b-k', 'SENZA UFFICIO', '«ufficio» - 0.15')], fx=[('click-soft', 'ufficio', -0.05, 0.10)])
B.S('c03', 'cucina', 'video', [B.V('c-v', 'cucina', 'cucina', 'video'), B.KW('c-k', 'IN CUCINA', '«incucina» - 0.12', c=1)])
B.S('d04', 'video', 'ono', [B.V('d-v', 'video', 'video', 'ono'), B.KW('d-k', 'IN VIDEOCHIAMATA', 0.3, c=1)])
B.S('e05', 'ono', 'qui', [B.V('e-v', 'solo', 'ono', 'qui', push=(1.0, 1.14)), B.KW('e-k', 'NON VI VEDETE', 0.3)])
B.S('f06', 'qui', 'venti', [B.V('f-v', '3d-desks', 'qui', 'venti', push=(1.0, 1.0), ry=0, low=False, dy=-36), ('<style>[data-composition-id="f06"] .cap { color: #1B2A3A; text-shadow: none; font-weight: 500; }</style>', ''), B.KW('f-k', 'SCRIVANIE VICINE', 1.05, c=1)], fx=[('click-soft', 'due', -0.05, 0.12), ('click-soft', 'due', 0.42, 0.12), ('click-soft', 'quattro', -0.04, 0.12)])
B.S('g07', 'venti', 'nessun', [B.V('g-v', '3d-p_due', 'venti', 'nessun', push=(1.0, 1.0), ry=0, low=False), B.KW('g-k', 'A TESTA, AL GIORNO', '«testa» - 0.12', c=1)], cap=False, fx=[('ding', 'venti', 0.3, 0.05)])
B.S('h08', 'nessun', 'bagnarino', [B.P3('h-p', 'sala', ry=(-26, 10)), B.KW('h-k', 'NESSUN AFFITTO', '«affitto» - 0.2')])
B.END3('l12', 'Il vostro ufficio, solo quando serve.')
BED = 0.11
