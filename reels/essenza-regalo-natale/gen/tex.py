from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as iv
from PIL import Image,ImageDraw,ImageFont
import math
for a,w,o in(('cormorant-garamond',600,'cg.ttf'),('manrope',600,'mr.ttf')):
    f=iv(TTFont(f'/home/user/Apexmedia-website/reels/essenza-regalo-natale/assets/fonts/{a}-latin-wght-normal.woff2'),{'wght':w}); f.flavor=None; f.save(o)
G,S,C,SA,T=(31,59,45),(143,165,140),(244,237,225),(217,199,167),(181,101,58)
W,H=1200,1900
cg=lambda s:ImageFont.truetype('cg.ttf',s); mr=lambda s:ImageFont.truetype('mr.ttf',s)
im=Image.new('RGB',(W,H),G); d=ImageDraw.Draw(im); d.rounded_rectangle((56,56,W-56,H-56),30,outline=(110,132,112),width=3)
l=Image.open('/home/user/Apexmedia-website/reels/essenza-regalo-natale/assets/img/logo.png').convert('RGBA').resize((520,520),Image.LANCZOS); im.paste(l,(340,300),l)
d.text((600,960),"Essenza d'Oriente",font=cg(104),fill=C,anchor='mm'); d.line((540,1060,660,1060),fill=T,width=5)
d.text((600,1220),'Buono regalo',font=cg(176),fill=C,anchor='mm')
d.text((270,1610),'Valore',font=mr(50),fill=SA,anchor='lm'); d.line((460,1632,930,1632),fill=SA,width=3)
im.save('front.png'); im.save('/home/user/Apexmedia-website/reels/essenza-regalo-natale/assets/img/buono-fronte.png')
im=Image.new('RGB',(W,H),C); d=ImageDraw.Draw(im); d.rounded_rectangle((56,56,W-56,H-56),30,outline=SA,width=4)
d.text((600,240),'La tua raccolta',font=cg(128),fill=G,anchor='mm'); d.line((540,350,660,350),fill=T,width=5)
def pos(i): return 280+(i%3)*320, 560+(i//3)*320
def gift(x,y,s):
    d.rounded_rectangle((x-s,y-s*.35,x+s,y+s),8,outline=T,width=7); d.rectangle((x-s*1.15,y-s*.7,x+s*1.15,y-s*.35),outline=T,width=7); d.line((x,y-s*.7,x,y+s),fill=T,width=7)
    for k in(-1,1): d.ellipse((x+k*s*.38-s*.36,y-s*1.25,x+k*s*.38+s*.36,y-s*.72),outline=T,width=7)
R=122
for i in range(12):
    x,y=pos(i); g=i in(6,11); d.ellipse((x-R,y-R,x+R,y+R),outline=T if g else S,width=6)
    if g: gift(x,y+12,50)
    elif i>1: d.text((x,y),str(i+1),font=cg(96),fill=S,anchor='mm')
st=Image.new('RGBA',(520,520),(0,0,0,0)); q=ImageDraw.Draw(st); q.ellipse((10,10,510,510),fill=G+(255,)); q.ellipse((36,36,484,484),outline=C+(255,),width=6)
for a,ln in((0,190),(-32,180),(32,180),(-62,170),(62,170)):   # lotus petals, same mark family as the seal
    p=[]
    for t in [k/20 for k in range(21)]: p.append((math.sin(t*math.pi)*30,t*ln))
    p+= [(-x,y) for x,y in p[::-1]]; r=math.radians(a); q.polygon([(260+x*math.cos(r)+y*math.sin(r),350+x*math.sin(r)-y*math.cos(r)) for x,y in p],fill=C+(255,))
st.save('stamp.png')
for i in(0,1):
    x,y=pos(i); s=st.resize((224,224),Image.LANCZOS).rotate((-9,6)[i],Image.BICUBIC); im.paste(s,(x-112,y-112),s)
im.save('back.png'); print(pos(2))
