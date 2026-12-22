# sc.py <scene> <outdir> [frames list|all] : photoreal Cycles renders. Poly Haven CC0 models + simple procedural objects.
import bpy,sys,math,os,time
from mathutils import Vector
N,OUT=sys.argv[1],sys.argv[2]; SEL=sys.argv[3] if len(sys.argv)>3 else 'all'
H=os.path.dirname(os.path.abspath(__file__)); os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
def lin(h): 
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
def mat(n,col,r=.5,m=0,tr=0,em=0,img=None,coat=0):
    M=bpy.data.materials.new(n); M.use_nodes=True; b=M.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(col); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m
    b.inputs['Transmission Weight'].default_value=tr; b.inputs['Coat Weight'].default_value=coat
    if img:
        t=M.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(f'{H}/{img}'); M.node_tree.links.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Base Color'].default_value=(0,0,0,1)
    elif em: b.inputs['Emission Color'].default_value=lin(col)
    b.inputs['Emission Strength'].default_value=em; M['b']=1; return M
def box(n,dim,loc,M,bev=.004,seg=3,rot=(0,0,0),par=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,0)); o=bpy.context.object; o.name=n; o.scale=dim; bpy.ops.object.transform_apply(scale=True)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'
    o.data.materials.append(M); o.location=loc; o.rotation_euler=rot; o.parent=par
    for p in o.data.polygons: p.use_smooth=True
    return o
def cyl(n,r,d,loc,M,rot=(0,0,0),par=None,bev=.0008):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,vertices=64); o=bpy.context.object; o.name=n; o.data.materials.append(M); o.location=loc; o.rotation_euler=rot; o.parent=par
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2; b.limit_method='ANGLE'
    for p in o.data.polygons: p.use_smooth=True
    return o
def plane(n,x,y,loc,M,rot=(0,0,0),par=None):
    bpy.ops.mesh.primitive_plane_add(size=1); o=bpy.context.object; o.name=n; o.scale=(x,y,1); o.data.materials.append(M); o.location=loc; o.rotation_euler=rot; o.parent=par; return o
def emp(n,loc=(0,0,0),par=None): o=bpy.data.objects.new(n,None); S.collection.objects.link(o); o.location=loc; o.parent=par; return o
def imp(n,par=None,skip=()):
    a=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{H}/ph/{n}/{n}.gltf'); r=[o for o in bpy.data.objects if o not in a]
    for o in r:
        if par and not o.parent: o.parent=par
    return r
def cove(col,r=.75,back=3.,w=30):
    M=mat('cove',col,r); me=bpy.data.meshes.new('cove'); v=[];f=[]; pts=[(-14,0)]+[(back-1.2+1.2*math.sin(a),1.2-1.2*math.cos(a)) for a in [i*math.pi/2/24 for i in range(25)]]+[(back,14)]
    for y,z in pts: v+=[(-w,y,z),(w,y,z)]
    for i in range(len(pts)-1): f.append((2*i,2*i+1,2*i+3,2*i+2))
    me.from_pydata(v,[],f); o=bpy.data.objects.new('cove',me); S.collection.objects.link(o); me.materials.append(M)
    for p in me.polygons: p.use_smooth=True
    return o
def area(loc,tgt,e,size,col='#ffffff'):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=size; l.color=lin(col)[:3]; o=bpy.data.objects.new('a',l); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def world(st,hdr=True,col=None):
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; n=w.node_tree; b=n.nodes['Background']; b.inputs[1].default_value=st
    if hdr: e=n.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(f'{H}/ph/studio.hdr'); n.links.new(e.outputs[0],b.inputs[0])
    if col: b.inputs[0].default_value=lin(col)
cam=bpy.data.cameras.new('c'); C=bpy.data.objects.new('c',cam); S.collection.objects.link(C); S.camera=C; cam.clip_start=.001
def look(loc,tgt,lens=50,fs=None,roll=0):
    C.location=loc; q=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y'); C.rotation_euler=q.to_euler(); C.rotation_euler.rotate_axis('Z',roll); cam.lens=lens
    if fs: cam.dof.use_dof=True; cam.dof.aperture_fstop=fs; cam.dof.focus_distance=(Vector(tgt)-Vector(loc)).length
c01=lambda x:max(0.,min(1.,x)); eo=lambda x:1-(1-c01(x))**3; eio=lambda x:(lambda x:x*x*(3-2*x))(c01(x)); mix=lambda a,b,k:a+(b-a)*k; m3=lambda a,b,k:[mix(p,q,k) for p,q in zip(a,b)]
def back(x): x=c01(x)-1; return 1+2.2*x**3+1.2*x**2
def settle(x): # fall then two tiny bounces
    if x<=0: return 1
    if x<.55: return 1-(x/.55)**2
    if x<.8: u=(x-.55)/.25; return .05*4*u*(1-u)
    return 0
# ---------------- scenes: each gives (frames, update(t seconds, k 0..1))
def laptop(par,open_=1.85,scr=1.6):
    al=mat('al','#b9bcc0',.32,.9); dk=mat('dk','#15171a',.6); sc=mat('scr','#000000',.2,em=scr,img='lap.png'); g=emp('lap',par=par)
    box('base',(.31,.215,.012),(0,0,.007),al,.005,4,par=g)
    for r in range(5):
        for c in range(13): box('k',(.0185,.0155,.002),(-.129+c*.0215,.075-r*.0185,.0135),dk,.0012,2,par=g)
    box('sp',(.12,.0155,.002),(0,.075-5*.0185,.0135),dk,.0012,2,par=g); box('tp',(.105,.062,.0006),(0,-.063,.0132),mat('tp','#a9acb0',.25,.9),.002,3,par=g)
    h=emp('hinge',(0,.105,.013),g); box('lid',(.31,.007,.205),(0,.0,.1035),al,.003,4,par=h); box('bez',(.302,.001,.196),(0,-.0037,.1035),dk,.002,2,par=h); plane('s',.29,.182,(0,-.0044,.1045),sc,(math.pi/2,0,0),h)
    h.rotation_euler=(-(open_-math.pi/2),0,0); return g,h,sc
def hands(objs,axis,h,mi,s):pass
def clock():
    cove('#C9973B',.7,1.2); g=emp('g',(0,0,1.05)); imp('wall_clock',g); world(.55); area((-1.6,-2,2.6),(0,0,1),70,1.2); area((2,-1.2,1.2),(0,0,1),18,.8,'#ffe2b8')
    o=bpy.data.objects; hh,mm,ss=[o['wall_clock_'+x] for x in('hours_hand','minute_hand','second_hand')]
    for q in (hh,mm,ss): q.rotation_mode='XYZ'
    # rest pose of the model is read from the picture: 10:09 -> hour hand 304.5 deg, minute 54 deg (clockwise from 12)
    def up(t,k):
        hrs=9+7*eio((t-1.45)/.85); a=math.radians(hrs*30-HR); b=math.radians((hrs%1)*360-MR); hh.rotation_euler=(0,a*SG,0); mm.rotation_euler=(0,b*SG,0); ss.rotation_euler=(0,SG*math.radians(6*t),0)
        g.rotation_euler=(mix(-.10,.05,eio(k)),0,mix(-.75,.42,eio(k))); g.scale=[mix(1.12,1,eo(t/.4))]*3
        look((mix(.10,-.06,k),-1.12,mix(1.0,1.10,k)),(0,0,.99),50)
    HR,MR,SG=304.5,57,1
    return 2.5,up
def alarm():
    cove('#141d28',.55,1.0); g=emp('g',(0,0,0)); imp('alarm_clock_01',g); g.rotation_euler=(0,0,0); world(.12); area((-.5,-.35,.55),(0,0,.07),5,.25,'#ffc37a'); area((.6,.3,.4),(0,0,.07),6,.3,'#6f9bd8'); area((.1,-.8,.35),(0,0,.07),4,.3)
    o=bpy.data.objects; hh,mm,ss=o['houd_hand'],o['minute_hand'],o['second_hand']
    global AL
    def up(t,k):
        h=mix(9,11,eio((t-.1)/.5)) if N=='alarm2' else 18+3*eio(t/1.7)
        AL(hh,mm,ss,h,t)
        j=math.sin(t*95)*.0009 if (N=='alarm' and t<.5) else 0
        a=mix(-.55,.35,eio(k)) if N=='alarm' else mix(.5,-.3,eio(k)); d=mix(.42,.34,eo(k))
        g.location=(j,0,.021); look((d*math.sin(a),-d*math.cos(a),mix(.18,.12,k)),(0,0,.086),40,4)
    return (1.9 if N=='alarm' else 1.32),up
def AL(hh,mm,ss,h,t):
    # model hands lie at rest in the y-z plane, turning about x. rest: hour 5:23 (~161 deg), minute ~305 deg
    for q in(hh,mm,ss): q.rotation_mode='XYZ'
def close():
    cove('#1B2A3A',.5,2.2); g=emp('g'); L,h,sc=laptop(g); world(.22); area((-.7,-.3,.8),(0,0,.05),12,.4,'#ffd9a6'); area((.8,.6,.5),(0,0,.1),10,.4,'#8fb4e6')
    E=sc.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    def up(t,k):
        q=eio((t-.28)/.5); h.rotation_euler=(-mix(1.9-math.pi/2,-math.pi/2+.012,q),0,0); E.default_value=1.8*(1-c01((q-.75)/.25))
        a=mix(-.5,.22,eo(k)); d=mix(.98,.92,eo(k)); look((d*math.sin(a),-d*math.cos(a),mix(.46,.42,k)),(0,.02,.05),42)
    return 1.12,up
def phone():
    wood=imp('WoodenTable_01'); T=[o for o in wood if o.type=='MESH']; top=max((o.matrix_world@Vector(c)).z for o in T for c in o.bound_box)
    world(.35); area((-.5,.1,top+.7),(0,0,top),7,.35,'#ffce92'); area((.6,-.3,top+.4),(0,0,top),2.5,.3,'#a8c4ee'); g=emp('g',(0,0,top+.0045)); gl=mat('gl','#050607',.08,coat=1)
    box('body',(.0745,.155,.0085),(0,0,0),mat('fr','#3b3f45',.25,.95),.0042,5,par=g); 
    for v in g.children: pass
    box('front',(.0715,.152,.0012),(0,0,.0041),gl,.0006,2,par=g); plane('s',.0665,.1355,(0,0,.00485),mat('s','#000000',.1,em=1.5,img='phone.png'),par=g)
    # cable that reaches nothing
    cu=bpy.data.curves.new('cv','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0017; sp=cu.splines.new('BEZIER'); P=[(.0,-.098,.0),(.05,-.15,-.0025),(.13,-.09,-.0025),(.12,.06,-.0025),(.22,.14,-.0025)]; sp.bezier_points.add(4)
    for p,c in zip(sp.bezier_points,P): p.co=c; p.handle_left_type=p.handle_right_type='AUTO'
    ob=bpy.data.objects.new('cv',cu); S.collection.objects.link(ob); wh=mat('wh','#e9e6df',.45); cu.materials.append(wh); ob.parent=g; box('usb',(.0105,.02,.0062),(0,-.0885,0),wh,.002,3,par=g)
    def up(t,k):
        g.rotation_euler=(0,0,mix(.42,.08,eo(k))); a=mix(-.6,.1,eo(k)); d=mix(.36,.235,eo(k)); look((d*math.sin(a)*.7,-d*math.cos(a)*.72,top+mix(.17,.235,eo(k))),(0,.002,top),38,5)
    return 1.45,up
def plug():
    world(.5); wall=mat('wall','#e4d9c5',.85); w=plane('wall',8,8,(0,0,0),wall,(math.pi/2,0,0)); area((-.5,-.6,.6),(0,0,0),7,.35,'#ffe6c4'); area((.6,-.5,-.1),(0,0,0),2,.3)
    wh=mat('wh','#f6f4ee',.28,coat=.4); dk=mat('dk','#1d1f22',.45); bk=mat('hole','#040404',.9); br=mat('br','#c9cdd2',.18,1)
    box('plate',(.128,.009,.084),(0,-.0045,0),wh,.004,5); 
    for x in(-.0245,.0245):
        box('mod',(.0455,.004,.05),(x,-.0095,0),wh,.0015,3)
        for z in(-.0145,0,.0145): cyl('h',.0026,.0012,(x,-.0114,z),bk,(math.pi/2,0,0),bev=.0001)
    g=emp('g'); cyl('b',.0125,.036,(0,-.024,0),dk,(math.pi/2,0,0),g,.003); box('b2',(.019,.03,.042),(0,-.016,0),dk,.007,5,par=g)
    for z in(-.0145,0,.0145): cyl('pin',.0022,.021,(0,.0085,z),br,(math.pi/2,0,0),g,.0006)
    cu=bpy.data.curves.new('cv','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0034; sp=cu.splines.new('BEZIER'); P=[(0,-.04,0),(.004,-.085,-.012),(.03,-.10,-.11),(.05,-.05,-.3)]; sp.bezier_points.add(3)
    for p,c in zip(sp.bezier_points,P): p.co=c; p.handle_left_type=p.handle_right_type='AUTO'
    o=bpy.data.objects.new('cv',cu); S.collection.objects.link(o); cu.materials.append(dk); o.parent=g
    def up(t,k):
        q=c01((t-.1)/.34)**2.2; g.location=(-.0245,mix(-.12,-.0125,q),0); g.rotation_euler=(0,0,mix(.22,0,c01(q*1.4))); a=mix(.95,.42,eo(k)); d=mix(.44,.40,eo(k)); look((-.005+d*math.sin(a),-d*math.cos(a),mix(.12,.07,k)),(-.002,-.015,-.012),46)
    return 1.1,up
def price(txt,face,ground):
    cove(ground,.6,2.2); cu=bpy.data.curves.new('t','FONT'); cu.font=bpy.data.fonts.load(f'{H}/fr.ttf'); cu.body=txt; cu.extrude=.075; cu.bevel_depth=.014; cu.bevel_resolution=4; cu.align_x='CENTER'; cu.align_y='BOTTOM_BASELINE'; cu.size=1; cu.space_character=.94
    o=bpy.data.objects.new('t',cu); S.collection.objects.link(o); cu.materials.append(mat('m',face,.24,1 if face!='#F1EBE0' else 0,coat=.5)); g=emp('g'); o.parent=g; o.rotation_euler=(math.pi/2,0,0); o.location=(0,0,.02)
    world(.75); area((-2,-2.4,3),(0,0,.4),130,1.6); area((2.4,-1,1.4),(0,0,.4),45,1,'#ffdca8')
    def up(t,k):
        g.rotation_euler=(0,0,mix(-1.35,.0,back(t/.55))+.22*eio((t-.4)/1.6)); g.location=(0,0,.9*settle(t/.42)); a=mix(-.12,.12,k); look((4.7*math.sin(a),-4.7*math.cos(a),mix(.95,1.35,k)),(0,0,.3),46)
    return {'p_bar':1.86,'p_mezzo':.85,'p_due':2.27}[N],up
def desks():
    cove('#d9cbb2',.7,3.4); world(.6); area((-3,-3,4.5),(0,0,.5),330,2,'#fff0d8'); area((3.5,-1.5,2.5),(0,0,.5),80,1.5,'#cfe0ff')
    oak=mat('oak','#c8a677',.5); leg=mat('leg','#17191c',.4,.6); gl=mat('gl','#eef6f6',.04,tr=1); U=[]; POS=[(-.72,0,-.42),(.72,0,-.42),(-.72,0,.42),(.72,0,.42)]
    # wood grain
    nt=oak.node_tree; b=nt.nodes['Principled BSDF']; wv=nt.nodes.new('ShaderNodeTexNoise'); mp=nt.nodes.new('ShaderNodeMapping'); tc=nt.nodes.new('ShaderNodeTexCoord'); cr=nt.nodes.new('ShaderNodeValToRGB'); mp.inputs['Scale'].default_value=(1.2,26,1); wv.inputs['Scale'].default_value=2.2; wv.inputs['Detail'].default_value=8
    cr.color_ramp.elements[0].color=lin('#b48d5c'); cr.color_ramp.elements[1].color=lin('#dcc096'); cr.color_ramp.elements[0].position=.35; cr.color_ramp.elements[1].position=.65
    nt.links.new(tc.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],wv.inputs[0]); nt.links.new(wv.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],b.inputs['Base Color'])
    chair=imp('SchoolChair_01')[0]; plant=imp('potted_plant_04')
    for i,(x,_,y) in enumerate(POS):
        s=-1 if y<0 else 1; g=emp(f'u{i}'); box('top',(1.38,.78,.032),(0,0,.735),oak,.004,3,par=g)
        for a in(-.62,.62):
            for c in(-1,1): box('l',(.045,.045,.74),(a,c*.27,.36),leg,.004,2,(c*.13,0,0),g)
        box('pan',(1.2,.008,.34),(0,-s*.375,.92),gl,.002,2,par=g); L,h,sc=laptop(g,scr=1.3); L.location=(-.1,s*.12,.752); L.scale=(1.15,)*3; L.rotation_euler=(0,0,0 if s<0 else math.pi)
        ch=chair.copy(); S.collection.objects.link(ch); ch.parent=g; ch.location=(-.05,s*.66,0); ch.rotation_euler=(0,0,.12+(math.pi if s<0 else 0)); ch.rotation_mode='XYZ'
        U.append(g)
    e=emp('pl',(.45,-.1,.752),U[1]); 
    for o in plant: o.parent=e
    chair.hide_render=True
    LAND=[.05,1.02,2.10,2.50]  # first desk, 'vicine', 'tre', 'quattro' (scene starts at 7.14)
    if N=='desks': LAND=[-.3,1.60,2.07,2.42]
    def up(t,k):
        near=eio((t-.95)/.4)
        for i,(g,(x,_,y)) in enumerate(zip(U,POS)):
            q=settle((t-LAND[i]+.25)/.45); g.location=(x*mix(1.0,1.0,near),y*1.0,3.6*q if q>0.06 else 3.6*q*.3); g.rotation_euler=(0,0,.35*q if q>.1 else 0)
            hid=t<LAND[i]-.25
            for o in [g]+list(g.children_recursive): o.hide_render=hid
        w=eio((t-1.2)/1.3); a=mix(-.95,.55,eio(k)); d=mix(4.3,7.0,w); tg=m3((-.72,-.42,.6),(0,0,.45),w); look((tg[0]+d*math.sin(a),tg[1]-d*math.cos(a),mix(2.0,3.9,w)),tg,45)
    return 3.6,up
if N in('alarm','alarm2'): D,up=alarm()
elif N.startswith('p_'): D,up=price(*{'p_bar':('€10','#C9973B','#1B2A3A'),'p_mezzo':('€10','#F1EBE0','#B98A34'),'p_due':('€20','#C9973B','#F1EBE0')}[N])
else: D,up=globals()[N]()
if N in('alarm','alarm2'):
    from mathutils import Quaternion
    o=bpy.data.objects; BQ={q:(o[q].rotation_quaternion.copy()) for q in('houd_hand','minute_hand','second_hand')}
    HA,MA=(float(x) for x in os.environ.get('HM','161,300').split(','))
    def AL(hh,mm,ss,h,t):
        for q,a in((hh,h*30-HA),(mm,(h%1)*360-MA),(ss,6*t)):
            q.rotation_mode='QUATERNION'; q.rotation_quaternion=Quaternion((0,1,0),math.radians(a))@BQ[q.name]
    M=bpy.data.materials['alarm_clock_01_Glass']; b=M.node_tree.nodes['Principled BSDF']
    for k,v in(('Alpha',.10),('Roughness',.05),('Metallic',0)):
        for l in list(b.inputs[k].links): M.node_tree.links.remove(l)
        b.inputs[k].default_value=v
S.render.engine='CYCLES'; cy=S.cycles; cy.samples=int(os.environ.get('SPP','20')); cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=6; cy.transmission_bounces=6; cy.caustics_reflective=cy.caustics_refractive=False; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.05; cy.seed=1
S.render.use_persistent_data=True; S.render.resolution_x,S.render.resolution_y=(int(x) for x in os.environ.get('RES','720x1280').split('x')); S.render.threads_mode='FIXED'; S.render.threads=int(os.environ.get('TH','4')); S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'
S.render.image_settings.file_format='JPEG'; S.render.image_settings.quality=95
n=int(D*30); fr=range(n) if SEL=='all' else [int(float(x)*(n-1)) for x in SEL.split(',')]
if os.environ.get('REV'): fr=reversed(fr)
for f in fr:
    p=f'{OUT}/{f:04d}.jpg'
    if SEL=='all' and os.path.exists(p): continue
    t0=time.time(); up(f/30,f/(n-1)); S.render.filepath=p; bpy.ops.render.render(write_still=True); print('##',N,f,n,round(time.time()-t0,1),flush=True)
