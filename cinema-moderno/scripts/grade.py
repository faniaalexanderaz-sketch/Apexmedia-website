from PIL import Image, ImageFilter
import numpy as np, sys
rng=np.random.default_rng(7)
def grade(a, grain=5.0, sat=0.86):
    a=a.astype(np.float32)/255.0
    # warm, slightly desaturated, film curve
    lum=(a*[0.299,0.587,0.114]).sum(2,keepdims=True)
    a=lum+(a-lum)*sat
    a=a*[1.02,1.0,0.95]
    a=np.clip(a,0,1)
    a=a*a*(3-2*a)*0.35+a*0.65  # soft S
    a=0.035+a*0.93               # lifted blacks (~#0B0A09), soft whites
    n=rng.normal(0,grain/255.0,a.shape[:2])[...,None]
    a=np.clip(a+n,0,1)
    return (a*255).astype(np.uint8)
def save(a,name): Image.fromarray(a).save(f'graded/{name}.png')
names=['cabina','foyer','biglietto','bobine','fascio','pubblico','p-tram','p-profilo','p-palazzo','p-mare','p-faro']
for n in names:
    a=np.asarray(Image.open(f'raw/{n}.png').convert('RGB'))
    if n=='foyer':
        # blur the posters on the walls so nothing is readable
        im=Image.fromarray(a); w,h=im.size
        for box in [(int(w*0.66),int(h*0.0),w,int(h*0.55)),(int(w*0.0),int(h*0.12),int(w*0.12),int(h*0.5))]:
            reg=im.crop(box).filter(ImageFilter.GaussianBlur(14)); im.paste(reg,box)
        a=np.asarray(im)
    save(grade(a),n)
# sala lights on + lights off with identical composition
s=np.asarray(Image.open('raw/sala.png').convert('RGB')).astype(np.float32)
h,w,_=s.shape
X0,X1,Y0,Y1=1100,1684,344,703
m=np.zeros((h,w),np.float32); m[Y0:Y1,X0:X1]=1
mi=Image.fromarray((m*255).astype(np.uint8))
near=np.asarray(mi.filter(ImageFilter.GaussianBlur(60))).astype(np.float32)/255
far=np.asarray(mi.resize((w//8,h//8)).filter(ImageFilter.GaussianBlur(70)).resize((w,h),Image.BILINEAR)).astype(np.float32)/255
spill=np.clip(near*0.55+far*2.8,0,1.2)
light=0.05+spill*0.72
off=s*light[...,None]
off=off*np.array([0.95,0.97,1.05])  # cold projector light
scr=s[Y0:Y1,X0:X1]
off[Y0:Y1,X0:X1]=scr*0.92*np.array([0.98,1.0,1.04])
off=np.clip(off,0,255).astype(np.uint8)
save(grade(s.astype(np.uint8),grain=4),'sala-accesa')
save(grade(off,grain=4,sat=0.8),'sala-spenta')
print('ok')
