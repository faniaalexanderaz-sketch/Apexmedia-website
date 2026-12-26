# PRESSIONE: "1, 2 o 3?". Three real pressures at once; each opens to full screen, then the question comes back and the loop closes.
import sys; sys.path.insert(0, '../essenza-kit')
from real import Film
B = lambda k: round(.49 + .627 * k, 3)
F = Film(28.0); TOP = '<div class="top"></div>'
F.css = '''.bd{position:absolute;left:0;width:1080px;height:640px;overflow:hidden;border-bottom:6px solid #0d1511} .bd video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
 .nb{position:absolute;left:48px;bottom:24px;display:flex;align-items:center;gap:26px;font-weight:800;font-size:76px;letter-spacing:-.02em;text-shadow:0 4px 20px rgba(0,0,0,.7)} .nb b{width:132px;height:132px;border-radius:50%;background:#F7DF7E;color:#14251b;display:flex;align-items:center;justify-content:center;font-size:92px;text-shadow:none}
 .q{position:absolute;left:0;right:0;top:0;height:640px;background:linear-gradient(to bottom,rgba(6,12,9,.8) 30%,rgba(6,12,9,0))}
 .gg{position:absolute;left:64px;top:450px;display:flex;gap:12px;opacity:0} .gg i{width:66px;height:30px;border-radius:8px;background:rgba(255,255,255,.3)} .gg i.on{background:#F7DF7E}'''
Q = '<div class="q"></div>'
def split(a, b, tag, ms, box=((0, 640), (640, 640), (1280, 640)), css=''):
    v = ''.join(f'<div class="bd" id="{tag}{k}" style="top:{box[k-1][0]}px;height:{box[k-1][1]}px"><video id="{tag}v{k}" class="clip" src="assets/video/s{k}.mp4" data-start="{a:.2f}" data-duration="{b-a:.2f}" data-media-start="{ms[k-1]}" data-track-index="{k+3}" muted playsinline></video>{Q if k == 1 else ""}<div class="nb" style="{css if k > 1 else ""}"><b>{k}</b>{n}</div></div>' for k, n in ((1, 'Leggera'), (2, 'Media'), (3, 'Decisa')))
    F.el(f'<div class="sc" id="{tag}">{v}</div>'); F.js(f'tl.set("#{tag}",{{opacity:1}},{a:.2f});' + (f'tl.set("#{tag}",{{opacity:0}},{b:.2f});' if b < F.end else ''))
    F.js(''.join(f'tl.fromTo("#{tag}{k} b",{{scale:1}},{{scale:1.28,duration:.16,yoyo:true,repeat:1,ease:"power2.out"}},{a + .45 + (k-1) * .6:.2f});' for k in (1, 2, 3)))
split(0, B(4) + .5, 'x', (1.6, .6, 0))
F.text(0, B(4), 225, 122, 'Che pressione<br><em>vuoi?</em>', pop=False)
def level(k, a, b, name, cuts, lines):
    ins = {1: '0% 0% 66.6% 0%', 2: '33.3% 0% 33.3% 0%', 3: '66.6% 0% 0% 0%'}[k]
    for j, (src, c0, c1, ms, push) in enumerate(cuts):
        i = F.clip(src, c0, c1, ms, push, extra=TOP, over=.45 if c1 == b else .1)
        if j == 0: F.js(f'tl.fromTo("#{i}",{{clipPath:"inset({ins})"}},{{clipPath:"inset(0% 0% 0% 0%)",duration:.45,ease:"expo.inOut"}},{a:.2f});')
    F.text(a + .15, b, 235, 180, f'<em>{k}</em> {name}', x='white-space:nowrap'); on = (3, 6, 10)[k - 1]
    F.el(f'<div class="gg" id="g{k}">' + ''.join(f'<i{" class=on" if q < on else ""}></i>' for q in range(10)) + '</div>')
    F.js(f'tl.set("#g{k}",{{opacity:1}},{a+.3:.2f});tl.set("#g{k}",{{opacity:0}},{b:.2f});tl.from("#g{k} i.on",{{scale:0,duration:.18,stagger:.05,ease:"back.out(2)"}},{a+.3:.2f});')
    for (t0, t1, x) in lines: F.text(t0, t1, 540, 74, x, x='line-height:1.12')
level(1, B(4), B(11), 'Leggera', [('l1', B(4), B(11), 1.0, (1, 1.05))], [(B(5), B(8), 'Mani piatte, olio,<br>movimenti lenti.'), (B(8), B(11), 'Chiudi gli occhi<br>e basta.')])
level(2, B(11), B(20), 'Media', [('l2', B(11), B(16), .3, (1, 1.05)), ('l2b', B(16), B(20), 1.2, (1.08, 1.0))], [(B(12), B(16), 'I pollici scendono<br>lungo la schiena.'), (B(16), B(20), 'Piano.<br>Fino in fondo.')])
level(3, B(20), B(29), 'Decisa', [('l3', B(20), B(25), 0, (1.0, 1.08)), ('l3b', B(25), B(29), 0, (1.08, 1.0))], [(B(21), B(25), 'Il pugno lavora<br>tra collo e spalla.'), (B(25), B(29), 'Dove pesa la giornata<br>alla scrivania.')])
F.clip('l4', B(29), B(34), .4, (1.0, 1.06), extra=TOP)
F.text(B(29), B(34), 235, 116, 'Non ce n’è<br>una giusta.'); F.text(B(31), B(34), 510, 92, '<em>C’è la tua:</em><br>ce la dici<br>quando arrivi.')
F.clip('l1', B(34), B(38), 4.4, (1.06, 1.0), extra='<div class="dim" style="background:rgba(6,12,9,.4)"></div>' + TOP)
F.text(B(34), B(38), 235, 88, 'Cervicale e schiena<br>con oli essenziali'); F.text(B(35), B(38), 440, 290, '<em>60 €</em>'); F.text(B(36), B(38), 760, 74, '60 minuti · paghi in sede')
split(B(38), F.end, 'y', (2.4, 1.5, 1.6), ((0, 640), (640, 270), (910, 1010)), 'bottom:auto;top:60px')
F.text(B(38), F.end, 225, 122, 'Allora:<br><em>1, 2 o 3?</em>')
F.footer(B(39.5), 1180); F.build()
