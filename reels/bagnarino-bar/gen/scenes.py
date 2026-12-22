# BAR: working from a cafe, told with real footage; photoreal 3D for the dying battery, the price and the socket that is finally yours.
import sys, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(P, "..", "bagnarino-kit"))
from bag3 import *
from times import T

B = Bag3(T, words(P), dict(kw='slam', kwbg=(OCRA, AVORIO)), {0.57: 'bar?', 5.32: '9%', 7.98: 'dieci'})
B.S('a01', 'start', 'primo', [B.V('a-v', 'entra', 'start', 'primo', push=(1.22, 1.04), hook=True), B.KW('a-k', 'LAVORI AL BAR?', 0, hook=True)], cap=False)
B.S('b02', 'primo', 'secondo', [B.V('b-v', 'beve', 'primo', 'secondo', dy=-290), B.KW('b-k', 'CAFFÈ N. 1', 0.12, c=1)], fx=[('click-soft', 'primo', 0.1, 0.10)])
B.S('c03', 'secondo', 'cosi', [B.V('c-v', 'zucchero', 'secondo', 'cosi'), B.KW('c-k', 'CAFFÈ N. 2', 0.12, c=1)], fx=[('click-soft', 'secondo', 0.1, 0.10)])
B.S('d04', 'cosi', 'batteria', [B.V('d-v', 'guarda', 'cosi', 'batteria', push=(1.0, 1.14))])
B.S('e05', 'batteria', 'presa', [B.V('e-v', '3d-phone', 'batteria', 'presa', push=(1.0, 1.0), ry=0), B.KW('e-k', 'BATTERIA AL 9%', 0.75, c=1)])
B.S('f06', 'presa', 'dieci', [B.V('f-v', 'prese', 'presa', 'dieci', push=(1.0, 1.12), dy=-290), B.KW('f-k', 'PRESA OCCUPATA', '«occupata» - 0.1')], fx=[('click-soft', 'occupata', 0.02, 0.10)])
B.S('g07', 'dieci', 'tua', [B.V('g-v', '3d-p_bar', 'dieci', 'tua', push=(1.0, 1.0), ry=0), B.KW('g-k', 'MEZZA GIORNATA', '«mezza» - 0.12', c=1)], fx=[('ding', 'dieci', 0.3, 0.05)])
B.S('h08', 'tua', 'latua', [B.P3('h-p', 'sala', ry=(-26, 10)), B.KW('h-k', 'LA TUA SCRIVANIA', 0.2)])
B.S('i09', 'latua', 'wifi', [B.V('i-v', '3d-plug', 'latua', 'wifi', push=(1.0, 1.0), ry=0), B.KW('i-k', 'LA PRESA È TUA', '«etua» - 0.15')], fx=[('click-soft', 'latua', 0.42, 0.13)])
B.S('j10', 'wifi', 'caffe', [B.P3('j-p', 'stampa', ry=(26, -10)), B.KW('j-k', 'WI-FI IN FIBRA', 0.2)])
B.S('k11', 'caffe', 'bagnarino', [B.V('k-v', 'caffe', 'caffe', 'bagnarino'), B.KW('k-k', 'CAFFÈ COMPRESO', 0.6)])
B.END3('l12', 'Il tuo prossimo tavolo non è al bar.')
BED = 0.11
