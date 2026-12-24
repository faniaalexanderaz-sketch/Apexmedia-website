# SCONTRINO: the price of a day printed line by line on a receipt that grows out of the printer, over what each line means.
import sys; sys.path.insert(0,'../bagnarino-kit')
from bag4 import *
F=Film(32.5); LOW='<div class="low"></div>'
F.css='''.pp{position:absolute;left:115px;width:850px;top:0;height:1330px;overflow:hidden}
.pi{position:absolute;left:0;right:0;top:1330px;background:linear-gradient(90deg,#e9e3d6,#fbf8f1 12%,#fffdf8 50%,#f6f1e6 88%,#ddd5c5);color:#1B2A3A;padding:0 50px;box-shadow:0 0 60px rgba(0,0,0,.5)}
.rh{height:230px;padding-top:36px;text-align:center;border-bottom:5px dashed #1B2A3A;font:500 32px/1.5 "IBM Plex Mono"} .rh b{display:block;font:800 66px/1.15 "Fraunces"}
.rl{height:88px;display:flex;justify-content:space-between;align-items:center;font:500 43px/1 "IBM Plex Mono";letter-spacing:-.03em} .rl b{font-weight:500} .z b{color:#B4302A;font:900 56px/1 "Hanken Grotesk"}
.rt{height:270px;border-top:5px dashed #1B2A3A;display:flex;justify-content:space-between;align-items:center} .rt span{font:900 62px/1.1 "Hanken Grotesk"} .rt i{display:block;font:500 32px/1.3 "IBM Plex Mono"} .rt b{font:800 220px/1 "Fraunces";letter-spacing:-.05em}
.pr{position:absolute;left:-30px;right:-30px;top:1322px;height:760px;border-radius:44px 44px 0 0;background:linear-gradient(#2a3b50,#17222f 22%,#0f1822);box-shadow:0 -20px 60px rgba(0,0,0,.45)} .sl{position:absolute;left:130px;right:130px;top:0;height:20px;border-radius:10px;background:#05080c}
.tk{position:absolute;left:130px;width:820px;height:400px;background:#fffdf8;color:#1B2A3A;border-radius:22px;box-shadow:0 40px 80px rgba(0,0,0,.5);text-align:center;opacity:0;padding-top:34px} .tk u{display:block;text-decoration:none;font:500 44px/1.2 "IBM Plex Mono"} .tk b{display:block;font:800 200px/1.1 "Fraunces";letter-spacing:-.04em} .tk i{display:block;font:700 42px/1.2 "Hanken Grotesk"}'''
F.clip('stampante',0,2.9,0,(1.0,1.1),'cut','<div class="hi" style="height:1050px"></div>','50% 25%')
F.el('<div class="hd" id="h0" style="top:240px;font-size:112px"><em>Quanto costa</em><br>un giorno d’ufficio<br>ad Alessandria?</div>'); F.js('tl.fromTo("#h0",{scale:1.06},{scale:1,duration:.3,ease:"back.out(2)"},0);tl.set("#h0",{opacity:0},2.9);')
L=[('Scrivania in centro','inclusa',4.35,0),('Wi-Fi in fibra','incluso',5.9,0),('Presa elettrica','inclusa',7.5,0),('Stampe e scansioni','incluse',8.8,0),('Iscrizione','€0',10.55,11.55),('Contratto','€0',12.39,13.3),('Disdetta*','€0',14.19,17.1)]
vis=[('<img id="v0" class="fill" src="assets/img/sala.jpg">',2.9,5.85),('vero',5.85,7.45),('3d-plug',7.45,8.75),('<img id="v3" class="fill" src="assets/img/stampa.jpg">',8.75,19.7)]
for q,a,b in vis:
    if q[0]=='<':
        i=F.scene(a,b,q+'<div class="low" style="opacity:.6"></div>','cut' if a<3 else 'whip'); F.js(f'tl.fromTo("#{q[9:11]}",{{scale:1.05}},{{scale:1.2,duration:{b-a:.2f},ease:"none"}},{a});')
    else:
        i=F.clip(q,a,b,0,(1.0,1.08),'whip'); F.css+=f'#{i}-p{{top:{-420 if q[0]=="3" else -230}px}}'
F.el('<div class="sc" id="dim" style="background:rgba(10,16,24,.62)"></div>'); F.js('tl.to("#dim",{opacity:1,duration:.5},10.2);tl.set("#dim",{opacity:0},19.95);')
rows=''.join(f'<div class="rl{" z" if z else ""}"><span>{n}</span><b{f" id=z{int(z)}" if z else ""}>{v}</b></div>' for n,v,_,z in L)
F.el(f'<div class="sc" id="rc" style="transform-origin:50% 62%"><div class="pp"><div class="pi" id="pi"><div class="rh"><b>Bagnarino Coworking</b>Corso Lamarmora 46 · Alessandria</div>{rows}<div class="rt"><span>TOTALE<i>al giorno</i></span><b id="tot">€20</b></div></div></div><div class="pr"><div class="sl"></div><img id="pl" src="assets/img/logo-chiaro.svg" style="position:absolute;left:345px;top:90px;width:450px;opacity:.9"></div></div>')
F.js('tl.set("#rc",{opacity:1},2.9);tl.fromTo("#rc",{y:700},{y:0,duration:.45,ease:"expo.out"},2.9);tl.fromTo("#pi",{y:0},{y:-230,duration:.7,ease:"steps(9)"},3.4);')
y=230
for n,v,t,z in L:
    y0=y; y+=88; F.js(f'tl.fromTo("#pi",{{y:{-y0}}},{{y:{-y},duration:.3,ease:"steps(5)",immediateRender:false}},{t-.05:.2f});'); F.fx('tick',t,.09,.2)
    if z: F.js(f'tl.set("#z{int(z)}",{{opacity:0}},0);tl.fromTo("#z{int(z)}",{{opacity:0,scale:2}},{{opacity:1,scale:1,duration:.2,ease:"power4.in"}},{z-.08:.2f});'); F.fx('click-soft',z+.05,.09)
F.js(f'tl.fromTo("#pi",{{y:{-y}}},{{y:{-y-270},duration:.5,ease:"steps(8)",immediateRender:false}},17.85);tl.fromTo("#rc",{{scale:1}},{{scale:1.13,duration:.5,ease:"expo.out",immediateRender:false}},18.5);tl.fromTo("#tot",{{scale:.6,color:"#1B2A3A"}},{{scale:1,color:"#B4302A",duration:.4,ease:"back.out(3)"}},18.5);tl.set("#rc",{{opacity:0}},19.95);')
F.fx('ding',18.5,.04,.9)
F.js('tl.to("#pl",{opacity:0,duration:.15},14.1);tl.to("#pl",{opacity:.9,duration:.2},17.9);')
F.cap(14.2,17.85,'*gratis fino alle 20:00<br>del giorno prima',1400)
F.scene(19.7,25.5,F.blur('sala')+LOW,'up')
F.el('<div class="tk" id="t1" style="top:300px"><u>MEZZA GIORNATA</u><b>€10</b><i>mattina o pomeriggio</i></div><div class="tk" id="t2" style="top:780px"><u>10 INGRESSI</u><b>€180</b><i>€18 al giorno, validi 3 mesi</i></div>')
F.pop('t1',20.3,25.5,-3,'y:500'); F.pop('t2',23.1,25.5,2,'y:700'); F.fx('click-soft',20.3,.1); F.fx('click-soft',23.1,.1)
F.cap(19.8,22.0,'Ti basta <em>mezza giornata</em>?',1280); F.cap(22.05,25.5,'Vieni <em>spesso</em>?',1280)
F.scene(25.5,27.6,F.blur('esterno')+LOW+F.photo('p1','esterno',250,800,25.5,2.1),'whip'); F.cap(25.55,27.6,'Paghi in sede,<br><em>quando arrivi</em>.',1160)
F.phone(27.6,30.6,29.85); F.cap(27.65,29.25,'Bagnarino Coworking',1380); F.cap(29.25,30.6,'Prenota dal <em>link in bio</em>',1380)
F.close(30.6,'Un giorno d’ufficio: €20. Tutto qui.')
F.build('.')
