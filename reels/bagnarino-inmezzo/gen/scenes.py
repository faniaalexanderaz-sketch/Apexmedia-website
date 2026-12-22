# IN MEZZO: two appointments and a hole between them. A wall clock that runs from 9 to 4, the car, then half a day at a desk in the centre.
import sys, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(P, "..", "bagnarino-kit"))
from bag3 import *
from times import T

B = Bag3(T, words(P), dict(kw='slide', kwbg=(INK, OCRA), kwfg=(AVORIO, INK)), {1.42: 'nove.', 2.32: 'quattro.', 2.79: 'mezzo?', 7.66: 'migliore.', 11.53: 'Dieci', 11.89: 'euro.', 12.29: 'Prenoti'})
B.S('a01', 'start', 'inmezzo', [B.V('a-v', '3d-clock', 'start', 'inmezzo', push=(1.0, 1.0), hook=True, low=False), B.KW('a-k', 'CLIENTE ALLE 9', 0, hook=True), B.KW('a-k2', 'CLIENTE ALLE 4', '«quattro» - 0.45', c=1), ('', '    tl.set("#a-k", { opacity: 0 }, «quattro» - 0.35);\n')], cap=False, fx=[('tick', 'start', 1.5, 0.06), ('tick', 'start', 1.7, 0.06), ('tick', 'start', 1.9, 0.06)])
B.S('b02', 'inmezzo', 'auto', [B.V('b-v', 'guarda', 'inmezzo', 'auto', push=(1.0, 1.14)), B.KW('b-k', 'E IN MEZZO?', 0.1, c=1)])
B.S('c03', 'auto', 'ginocchia', [B.V('c-v', 'auto', 'auto', 'ginocchia'), B.KW('c-k', 'IN MACCHINA', 0.1, c=1)], fx=[('click-soft', 'auto', 0.1, 0.10)])
B.S('d04', 'ginocchia', 'posto', [B.V('d-v', 'ginocchia', 'ginocchia', 'posto'), B.KW('d-k', 'SULLE GINOCCHIA', 0.65, c=1)])
B.S('e05', 'posto', 'scriv', [B.P3('e-p', 'esterno', ry=(-26, 12), pos='50% 20%'), B.KW('e-k', 'UN POSTO MIGLIORE', '«migliore» - 0.1', c=1)], fx=[('click-soft', 'migliore', 0, 0.10)])
B.S('f06', 'scriv', 'mezza', [B.P3('f-p', 'sala', ry=(26, -12)), B.KW('f-k', 'IN CENTRO', '«centro» - 0.12', c=1)])
B.S('g07', 'mezza', 'dieci', [B.P3('g-p', 'stampa', ry=(-26, 12)), B.KW('g-k', 'MEZZA GIORNATA', 0.3, c=1)])
B.S('h08', 'dieci', 'oggi', [B.V('h-v', '3d-p_mezzo', 'dieci', 'oggi', push=(1.0, 1.06), ry=0, low=False), B.KW('h-k', 'MEZZA GIORNATA', 0.0, hook=True)], cap=False, fx=[('ding', 'dieci', 0.3, 0.05)])
B.S('i09', 'oggi', 'bagnarino', [('<div class="blur" style="background-image:url(assets/img/sala.jpg)"></div><div class="low" style="opacity:.7"></div>', ''), B.FLIP('i-f', '«domani» - 0.1')], fx=[('click-soft', 'domani', 0.05, 0.12)])
B.END3('l12', 'Tra un cliente e l\'altro, siediti qui.')
BED = 0.10
