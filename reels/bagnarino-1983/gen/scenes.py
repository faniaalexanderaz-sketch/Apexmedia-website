# 1983: sepia paper, typewriter keywords. The shop that has sold office machines since 1983 now also gives you the office.
import sys, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(P, "..", "bagnarino-kit"))
from bag import *
from times import T

BR = '#4A3524'
def bg(B, sid, k0, k1):
    r = random.Random(ord(sid[0])); fl = ''.join(f'<i style="position:absolute;left:{r.uniform(0, 1080):.0f}px;top:{r.uniform(0, 1920):.0f}px;width:{r.choice([3, 4, 6])}px;height:{r.choice([3, 4, 9])}px;border-radius:3px;background:rgba(74,53,36,{r.uniform(0.12, 0.4):.2f})"></i>' for _ in range(70))
    feed = ''.join(f'<i style="position:absolute;left:{x}px;top:{y}px;width:26px;height:26px;border-radius:50%;background:rgba(74,53,36,0.32)"></i>' for x in (20, 1034) for y in range(-80, 2000, 90))
    return (f'<div id="{sid}-fd" style="position:absolute;inset:0">{feed}</div><div style="position:absolute;left:64px;right:64px;top:0;bottom:0;border-left:3px dashed rgba(74,53,36,0.3);border-right:3px dashed rgba(74,53,36,0.3)"></div>{fl}'
            '<div style="position:absolute;inset:0;background:radial-gradient(100% 75% at 50% 45%, rgba(0,0,0,0) 55%, rgba(74,45,15,0.38) 100%)"></div>',
            f'    tl.fromTo("#{sid}-fd", {{ y: 90 }}, {{ y: 0, duration: 0.4, ease: "steps(5)" }}, 0);\n')
st = dict(ground='#DCC7A0', root='#DCC7A0', text='#2E2118', sub='#2E2118', osh=0.36, gsh=0.32, string='rgba(46,33,24,0.6)', logo='logo', frame='#F7EEDC', kwbg=('#2E2118', '#F7EEDC'), kwfg=('#F7EEDC', '#2E2118'), bg=bg, obj='drop', kw='type', cta=(INK, AVORIO),
          css='\n    .frm img.sep { filter: sepia(0.55) contrast(1.02); }\n')
B = Bag(T, words(P), st, {7.11: 'scrivanie,', 8.87: 'E se'})
B.S('a01', 'start', 'vendiamo', [B.OBJ('a-o', 'typewriter', 540, 1225, 700, hook=True, rot=(-1, 1), dy=0), ('<div class="big" id="a-b" style="top:165px;font-size:330px">1983</div>', '    tl.fromTo("#a-b", { scale: 1.08 }, { scale: 1, duration: 0.4, ease: "back.out(2)" }, 0);\n'), B.KW('a-k', 'AD ALESSANDRIA', '«adal» - 0.05', c=0)], fx=[('key-press', 'adal', 0.0, 0.10)])
B.S('b02', 'vendiamo', 'adesso', [B.OBJ('b-o', 'adding', 540, 1170, 780, 0.0, rot=(-1.5, 1.5), dy=-6), B.LAB('b-l', 'DAL 1983', 90, 300, 0.2, c=1, rot=-4, size=44), B.KW('b-k', "MACCHINE PER L'UFFICIO", '«macchine» - 0.05', c=0)], fx=[('key-press', 'macchine', 0.0, 0.10)])
def YEARS(i):
    return (f'<div class="big" style="top:210px;font-size:250px;color:#2E2118"><span id="{i}">1983</span></div>', f'    count(tl, "#{i}", 1983, 2026, 0.05, 0.9, (v) => String(Math.round(v)), "power2.inOut");\n')
B.S('c03', 'adesso', 'quattro', [YEARS('c-y'), B.OBJ('c-o', 'deskfix', 540, 1200, 700, 0.15, rot=(-1.5, 1.5)), B.KW('c-k', "ANCHE L'UFFICIO", '«anche» - 0.05', c=1)], fx=[('key-press', 'anche', 0.0, 0.10)])
B.S('d04', 'quattro', 'ese', [B.PHOTO('d-p', 'sala', 90, 350, 900, 780, 0.0, push=(1.0, 1.1), rot=-2), B.LAB('d-l', 'DENTRO AL NEGOZIO', 0, 235, '«negozio» - 0.5', c=0, center=True, size=38), B.KW('d-k', '4 SCRIVANIE', 0.15, c=0, size=110)], fx=[('click-soft', 'quattro', 0.15, 0.12)])
B.S('e05', 'ese', 'venti', [B.OBJ('e-o', 'toolbox', 540, 1150, 780, 0.0, rot=(-2, 2)), B.LAB('e-l', 'SERVE UNA MANO?', 90, 330, 0.25, c=1, rot=-4, size=42), B.KW('e-k', 'IL TECNICO È QUI', '«tecnico» - 0.05', c=1)], fx=[('key-press', 'tecnico', 0.0, 0.10)])
B.S('f06', 'venti', 'bagnarino', [B.TAG('f-t', '€20', 'AL GIORNO', 110, 480, 0.0, rot=-6), B.OBJ('f-o', 'desk', 620, 1220, 600, 0.05), B.LAB('f-l', 'ENTRO LE 20:00 DEL GIORNO PRIMA', 0, 330, '«gratis» - 0.2', c=1, center=True, size=34), B.KW('f-k', 'DISDICI GRATIS', '«disdici» - 0.05', c=0)], fx=[('ding', 'venti', 0.05, 0.06), ('key-press', 'disdici', 0.0, 0.10)])
B.OUTRO('g07', [B.PHOTO('g-p', 'esterno', 90, 370, 900, 720, 0.0, push=(1.0, 1.08), pos='50% 3%', rot=2), B.LAB('g-l', 'DAL 1983', 640, 1010, 0.4, c=0, rot=-6, size=52)])
B.CLOSE('h08', "Macchine per ufficio, dal 1983.")
BED = 0.13
