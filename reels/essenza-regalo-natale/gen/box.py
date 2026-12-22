# box.py <outdir> [t,t,…|all] : gift box, ribbon, voucher and stamp of "essenza_regalo_natale" (seconds 1.5-11.0). Blender Cycles, all procedural.
import sys,os
B3=os.environ['B3']; E2=os.path.dirname(os.path.abspath(__file__)); OUT=sys.argv[1]; SEL=sys.argv[2] if len(sys.argv)>2 else 'all'
src=open(f'{B3}/sc.py').read().split('# ---------------- scenes')[0]; av=sys.argv; sys.argv=['x','x',OUT]; __file__=f'{B3}/sc.py'; exec(src); sys.argv=av; SEL=av[2] if len(av)>2 else 'all'
from PIL import Image
import numpy as np
T0,T1=1.5,11.0; W=.24; HB=.15; TOP=.158
def bump(M,sc,st,kind='ShaderNodeTexNoise'):
    n=M.node_tree; t=n.nodes.new(kind); t.inputs['Scale'].default_value=sc; b=n.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=st; b.inputs['Distance'].default_value=.0006
    c=n.nodes.new('ShaderNodeTexCoord'); n.links.new(c.outputs['Object'],t.inputs['Vector']); n.links.new(t.outputs[0],b.inputs['Height']); n.links.new(b.outputs[0],n.nodes['Principled BSDF'].inputs['Normal'])
green=mat('paper','#1A3427',.85); bump(green,260,.35); inn=mat('inn','#D9C7A7',.9)
rib=mat('rib','#A9572E',.66); rib.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=.5; bump(rib,900,.3)
def tex(M,p,alpha=False):
    n=M.node_tree; t=n.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(p); b=n.nodes['Principled BSDF']; n.links.new(t.outputs[0],b.inputs['Base Color'])
    if alpha: n.links.new(t.outputs[1],b.inputs['Alpha'])
    return M
COVE=cove('#F4EDE1',.9,1.8).data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Base Color']
world(.55); area((-1.5,-.9,1.3),(0,0,.15),26,.7,'#ffdcb0'); area((1.4,-1.2,1.0),(0,0,.2),7,1.4,'#fff4e6')
w=.004
for n,d,l in(('b',(W,W,w),(0,0,w/2)),('l',(w,W,HB),(-W/2+w/2,0,HB/2)),('r',(w,W,HB),(W/2-w/2,0,HB/2)),('f',(W,w,HB),(0,-W/2+w/2,HB/2)),('k',(W,w,HB),(0,W/2-w/2,HB/2))): box(n,d,l,green,.0012,2)
box('in',(W-.01,W-.01,.002),(0,0,.09),inn,0)
LID=emp('lid',(0,0,0)); wl=W+.008; box('lt',(wl,wl,w),(0,0,TOP-w/2),green,.0012,2,par=LID); HL=.05
for x,y,a,b in((-1,0,w,wl),(1,0,w,wl),(0,-1,wl,w),(0,1,wl,w)): box('ls',(a,b,HL),(x*(wl/2-w/2),y*(wl/2-w/2),TOP-HL/2),green,.0012,2,par=LID)
# ribbon: each half band is one strip described by its bending angle along the length; untying = the angles relax from the tip down
RW=.026; NS=110
def strip(name,ax):
    me=bpy.data.meshes.new(name); me.from_pydata([(0,0,0)]*(2*NS),[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(NS-1)]); o=bpy.data.objects.new(name,me); S.collection.objects.link(o); me.materials.append(rib)
    for p in me.polygons: p.use_smooth=True
    s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.0009; s.offset=0; o['ax']=ax; return o
ST=[strip(f's{i}',i*math.pi/2) for i in range(4)]
KN=box('knot',(.030,.026,.017),(0,0,TOP+.009),rib,.007,4)
def rest(i,s):
    L1,L2=TOP+.001,wl/2
    if s<L1: a=90
    elif s<L1+L2: a=90+90*c01((s-L1)/.006)
    else:
        u=(s-L1-L2)/LX[i%2]; a=(142+256*eio(u)) if i%2==0 else mix(150,212,c01(u*1.6))
    return a
LX=[.215,.095]
def ribbon(q):
    for i,o in enumerate(ST):
        Lt=TOP+wl/2+LX[i%2]; ds=Lt/(NS-1); x,z=wl/2+.0012,.0008; ca,sa=math.cos(o['ax']),math.sin(o['ax']); off=(.004 if i in(0,1) else -.004)*(1-0); P=[]
        for k in range(NS):
            s=k*ds; u=s/Lt; a=rest(i,s); loc=eio((q*1.75-(1-u)*.75-.04*i)); tgt=4*math.sin(u*9+i*2)+(8 if u>.85 else 0)
            a=mix(a,tgt,loc); 
            if k: x+=ds*math.cos(math.radians(a)); z+=ds*math.sin(math.radians(a))
            zz=max(z,.0008+.0006*(i%2))
            if abs(x)<wl/2 and zz<TOP+.0012: zz=TOP+.0012+.0006*(i%2)
            tw=0 if i%2==0 or u<.8 else (u-.8)*.12*(1-loc)*(1 if i==1 else -1)
            for sd in(-1,1): 
                y=sd*RW/2*(1-.10*math.exp(-((s-TOP-wl/2)/.012)**2)*8*(1-loc)*.9)+tw
                P+= [x*ca-y*sa,x*sa+y*ca,zz]
        o.data.vertices.foreach_set('co',P); o.data.update()
    k=1-eio(q*3.2); KN.scale=(max(k,.001),)*3; KN.hide_render=k<.02
CW,CH=.13,.13*1900/1200; CARD=emp('card'); core=mat('core','#F4EDE1',.8); box('cc',(CW,.0011,CH),(0,0,0),core,.0004,2,par=CARD)
pf=tex(mat('cf','#ffffff',.72),f'{E2}/front.png'); pb=tex(mat('cb','#ffffff',.72),f'{E2}/back.png')
plane('pf',CW,CH,(0,-.0007,0),pf,(math.pi/2,0,0),CARD); plane('pb',CW,CH,(0,.0007,0),pb,(math.pi/2,0,math.pi),CARD)
for M in (pf,green): M.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.12
SX,SZ=-(920-600)/1200*CW,(950-560)/1900*CH; sm=tex(mat('st','#ffffff',.6),f'{E2}/stamp.png',True); R3=224/1200*CW; STP=plane('st',R3,R3,(SX,.0012,SZ),sm,(math.pi/2,0,math.pi),CARD)
rad=math.radians
def up(t):
    q=c01((t-2.95)/1.0); ribbon(q); lq=eio((t-3.75)/.95); LID.location=(.05*lq,.10*lq,.62*lq**1.3); LID.rotation_euler=(.35*lq,.12*lq,.25*lq); LID.hide_render=t>4.9
    for o in LID.children: o.hide_render=t>4.9
    r=eo((t-4.45)/1.25); on=t>4.3; cz=mix(.03,.375,r); CARD.location=(0,0,cz)
    y=mix(-38,20,eio((t-4.5)/4.2)) if t<8.5 else mix(20*1.0,180,eio((t-8.45)/.85)); y0=mix(-38,20,eio(4.0/4.2)); y=y if t<8.5 else mix(y0,180,eio((t-8.5)/.85)); y+=2.5*math.sin((t-9.3)*1.1) if t>9.3 else 0
    CARD.rotation_euler=(0,0,rad(y))
    for o in CARD.children: o.hide_render=not on
    kc=eio((t-8.45)/.75); COVE.default_value=m3(lin('#F4EDE1'),lin('#8FA58C'),kc)[:3]+[1]; S.view_settings.exposure=mix(-.05,-.30,kc)
    s=t-9.34; STP.hide_render=s<0; k=settle(s/.42) if s>=0 else 1; STP.location=(SX,.0012+.10*k,SZ); STP.scale=(R3*(1+.55*k),)*2+(1,); STP.rotation_euler=(math.pi/2,rad(14*k-7),math.pi)
    # camera: ribbon close-up -> 40 deg orbit round the box -> front push on the card -> through the stamped circle
    a=mix(rad(-24),rad(17),eio((t-1.5)/3.1)); p=eo((t-1.5)/.7); d=mix(.30,1.12,p); el=mix(rad(62),rad(29),eio((t-1.5)/1.3)); tg=m3((-.06,0,TOP),(0,0,.125),p)
    A=(tg[0]+d*math.cos(el)*math.sin(a),tg[1]-d*math.cos(el)*math.cos(a),tg[2]+d*math.sin(el))
    c=eio((t-4.3)/1.3); z4=eio((t-8.4)/1.0); d2=mix(.90,.66,eio((t-4.6)/3.9)); d2=mix(d2,.535,z4); ox=mix(.045,.004,z4); T2=(ox,0,mix(.345,.391,z4)); B=(ox,-d2,T2[2]+.05*(1-z4))
    loc,tgt=m3(A,B,c),m3(tg,T2,c); e=c01((t-10.45)/.55)**2.6
    if e>0: 
        ya=rad(y); cx=SX*math.cos(ya); tq=(cx,-.001,cz+SZ-.0); tgt=m3(tgt,tq,eio((t-10.4)/.5)); loc=m3(loc,(cx,-.016,cz+SZ),e)
    look(loc,tgt,50)
S.render.engine='CYCLES'; cy=S.cycles; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=4; cy.caustics_reflective=cy.caustics_refractive=False; cy.use_adaptive_sampling=False; cy.seed=1; SPP=int(os.environ.get('SPP','16'))
S.render.use_persistent_data=True; S.render.resolution_x,S.render.resolution_y=(int(x) for x in os.environ.get('RES','540x960').split('x')); S.render.threads_mode='FIXED'; S.render.threads=int(os.environ.get('TH','1')); S.view_settings.view_transform='Standard'; S.view_settings.exposure=float(os.environ.get('EXP','0'))
S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGB'; MB=int(os.environ.get('MB','3'))
FAST=[(1.5,2.1),(3.75,4.75),(8.6,9.25),(10.55,11.0)]   # real motion blur here: several shutter positions averaged
n=round((T1-T0)*30); md,mr=(int(x) for x in os.environ.get('PART','1,0').split(','))
fr=[f for f in range(n) if f%md==mr] if SEL=='all' else [round((float(x)-T0)*30) for x in SEL.split(',')]
for f in fr:
    p=f'{OUT}/{f:04d}.jpg'
    if SEL=='all' and os.path.exists(p): continue
    t=T0+f/30; t0=time.time(); m=MB if any(a<=t<b for a,b in FAST) else 1; acc=0
    for j in range(m):
        up(t+(j/m-.5+.5/m)*.5/30*(m>1)); cy.samples=max(4,SPP//m); q=f'{OUT}/_{f}.png'; S.render.filepath=q; bpy.ops.render.render(write_still=True); acc=acc+np.asarray(Image.open(q).convert('RGB'),float); os.remove(q)
    Image.fromarray((acc/m+.5).astype('uint8')).save(p,quality=95); print('##',f,round(time.time()-t0,1),flush=True)
