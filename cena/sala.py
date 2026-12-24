"""Sala do podcast, medidas pela foto da Casa e Jardim (referencia, nao publicada). blender -b --factory-startup -P cena/sala.py -- <h|v> <escala%> <amostras> <saida> [camadas]
sem 'camadas': previa unica em PNG. com: EXR por grupo de luz, fundo e frente separados."""
import bpy,sys,json,math,random,pathlib
from mathutils import Vector,Matrix
A=sys.argv[sys.argv.index('--')+1:];LAY,ESC,AM,OUT=A[0],int(A[1]),int(A[2]),A[3];CAM='camadas' in A
R=pathlib.Path(__file__).resolve().parent.parent;random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;D=bpy.data
COL={}
for n in('FUNDO','FRENTE','LUZ','AR'):
    COL[n]=D.collections.new(n);S.collection.children.link(COL[n])
def por(o,c): 
    for k in list(o.users_collection): k.objects.unlink(o)
    COL[c].objects.link(o);return o
# ---------- materiais
def mat(n,cor=(.8,.8,.8),rug=.5,met=0,**k):
    m=D.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*cor,1);b.inputs['Roughness'].default_value=rug;b.inputs['Metallic'].default_value=met
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m
def ruido(m,esc,forca,dist=.002):
    t=m.node_tree;n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=esc;n.inputs['Detail'].default_value=4
    b=t.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=forca;b.inputs['Distance'].default_value=dist
    t.links.new(n.outputs[0],b.inputs['Height']);t.links.new(b.outputs[0],t.nodes['Principled BSDF'].inputs['Normal']);return m
def tex(nome,tam,relevo=.01,cor=1,sat=1,rug=None,rot=(0,0,0)):
    m=D.materials.new(nome);m.use_nodes=True;t=m.node_tree;L=t.links.new;b=t.nodes['Principled BSDF']
    c=t.nodes.new('ShaderNodeTexCoord');p=t.nodes.new('ShaderNodeMapping');p.inputs['Scale'].default_value=(1/tam,)*3;p.inputs['Rotation'].default_value=rot;L(c.outputs['Object'],p.inputs[0])
    def im(s,dado):
        i=t.nodes.new('ShaderNodeTexImage');i.image=D.images.load(str(R/f'assets/texturas/{nome}_{s}.jpg'));i.projection='BOX';i.projection_blend=.15
        if dado: i.image.colorspace_settings.name='Non-Color'
        L(p.outputs[0],i.inputs[0]);return i
    h=t.nodes.new('ShaderNodeHueSaturation');h.inputs['Value'].default_value=cor;h.inputs['Saturation'].default_value=sat;L(im('cor',0).outputs[0],h.inputs['Color']);L(h.outputs[0],b.inputs['Base Color'])
    r=im('rugosidade',1)
    if rug: 
        q=t.nodes.new('ShaderNodeMath');q.operation='MULTIPLY';q.inputs[1].default_value=rug;L(r.outputs[0],q.inputs[0]);L(q.outputs[0],b.inputs['Roughness'])
    else: L(r.outputs[0],b.inputs['Roughness'])
    bu=t.nodes.new('ShaderNodeBump');bu.inputs['Distance'].default_value=relevo;L(im('relevo',1).outputs[0],bu.inputs['Height']);L(bu.outputs[0],b.inputs['Normal']);return m
def emis(n,cor,f):
    m=mat(n,(0,0,0));b=m.node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=(*cor,1);b.inputs['Emission Strength'].default_value=f;return m
ROT=0
TIJ=tex('brick_wall_001',1.75,.024,1.2,1.02);MADM=tex('dark_wooden_planks',1.5,.006,.95,1.15,.95,(0,0,math.pi/2 if ROT else 0));MADE=tex('dark_wooden_planks',1.4,.004,1.5,1.1);CON=tex('smooth_concrete_floor',2.5,.002,.6,.5,.7)
ACO=ruido(mat('aco',(.018,.018,.02),.42,.6),180,.12,.0006);PRETO=mat('plastico',(.012,.012,.013),.38);FOSCO=ruido(mat('fosco',(.02,.02,.022),.62,.3),900,.15,.0003)
ESPUMA=ruido(mat('espuma',(.032,.032,.035),1),520,1,.003);CROMO=mat('cromo',(.7,.7,.72),.18,1);BORR=mat('borracha',(.01,.01,.01),.8)
LOUCA=mat('louca',(.02,.02,.022),.12);CAFE=mat('cafe',(.03,.012,.005),.05);PAPEL=mat('papel',(.72,.69,.62),.9);TETO=mat('teto',(.007,.007,.0085),.9);LATAO=mat('latao',(.75,.5,.18),.25,1)
AMAR=(1,.56,.018);CIM=tex('concrete_wall_008',2.6,.006,1.7,.35,.8);CIM.name='cimento'
def arte(n,rug=.4,em=0,**k):
    m=mat('a_'+n,(.8,.8,.8),rug,0,**k);t=m.node_tree;b=t.nodes['Principled BSDF'];i=t.nodes.new('ShaderNodeTexImage');i.image=D.images.load(str(R/f'assets/arte/{n}.png'));t.links.new(i.outputs[0],b.inputs['Base Color'])
    if em: t.links.new(i.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=em
    return m
VIDRO=mat('vidro',(1,1,1),.02,0,Transmission_Weight=1,IOR=1.45);BEB=mat('bebida',(.93,.96,.97),.0,0,Transmission_Weight=1,IOR=1.33)
# ---------- formas
def malha(n,v,f,m,c,liso=False,bevel=0,seg=3,ang=.6):
    me=D.meshes.new(n);me.from_pydata(v,[],f);me.update();o=D.objects.new(n,me);COL[c].objects.link(o);me.materials.append(m)
    if liso: me.shade_smooth()
    if bevel:
        b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=ang;b.harden_normals=True;me.shade_smooth()
    return o
def caixa(n,p,t,m,c,bevel=.003,rot=(0,0,0)):
    x,y,z=[k/2 for k in t];v=[(a*x,b*y,d*z) for a in(-1,1) for b in(-1,1) for d in(-1,1)]
    o=malha(n,v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,c,bevel=bevel);o.location=p;o.rotation_euler=rot;return o
def torno(n,perfil,m,c,seg=64,loc=(0,0,0),liso=True):
    v,f=[],[];k=len(perfil)
    for i in range(seg):
        a=math.tau*i/seg;v+=[(r*math.cos(a),r*math.sin(a),z) for r,z in perfil]
    for i in range(seg):
        j=(i+1)%seg
        for q in range(k-1): f.append((i*k+q,j*k+q,j*k+q+1,i*k+q+1))
    o=malha(n,v,f,m,c,liso);o.location=loc
    if liso:
        e=o.modifiers.new('e','EDGE_SPLIT');e.split_angle=.7
    return o
def tubo(n,pts,r,m,c,suave=False,seg=6,res=12):
    cu=D.curves.new(n,'CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=seg;cu.use_fill_caps=True;cu.resolution_u=res
    if suave:
        s=cu.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
        for b,p in zip(s.bezier_points,pts): b.co=p;b.handle_left_type=b.handle_right_type='AUTO'
    else:
        s=cu.splines.new('POLY');s.points.add(len(pts)-1)
        for b,p in zip(s.points,pts): b.co=(*p,1)
    o=D.objects.new(n,cu);cu.materials.append(m);COL[c].objects.link(o);return o
def quadro(n,p,w,h,m,c,rot=(0,0,0),esp=.012,borda=None):
    """placa com arte na frente (-Y)"""
    o=malha(n,[(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[(0,1,2,3)],m,c);u=o.data.uv_layers.new()
    for k,q in zip(u.data,((0,0),(1,0),(1,1),(0,1))): k.uv=q
    o.location=p;o.rotation_euler=rot
    if borda:
        z=caixa(n+'_c',(0,esp/2+.0015,0),(w+borda[1]*2,esp,h+borda[1]*2),borda[0],c,.003);z.parent=o
    return o
def grupo(o,g): o.lightgroup=g;return o
def luz(n,tipo,p,e,cor,g,tam=.1,mira=None,**k):
    l=D.lights.new(n,tipo);l.energy=e;l.color=cor
    if tipo=='AREA': l.size=tam
    else: l.shadow_soft_size=tam
    for a,v in k.items(): setattr(l,a,v)
    o=D.objects.new(n,l);o.location=p;COL['LUZ'].objects.link(o);o.visible_camera=False
    if mira: o.rotation_euler=(Vector(mira)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    return grupo(o,g)
r=math.radians;V=LAY=='v';XE,XC=(-1.36,1.5) if V else (-2.15,2.2);PY=3.3
CIMQ=tex('scuffed_cement',2.4,.003,3.3,.42,.9);PISO=tex('laminate_floor_02',2.3,.0012,.74,.88,.75);MESA=tex('oak_veneer_01',1.0,.003,.62,.86,.85,(0,0,math.pi/2));MDF=ruido(mat('mdf',(.008,.008,.0095),.5),300,.1,.0003);PERFIL=ruido(mat('perfil',(.04,.043,.05),.42,.75),240,.12,.0004)
# ---------- sala
caixa('fundo',(0,PY+.1,1.7),(8,.2,3.8),CIMQ,'FUNDO',0);caixa('piso',(0,0,-.05),(9,11,.1),PISO,'FUNDO',0);caixa('laje',(0,0,3.62),(9,11,.1),TETO,'FUNDO',0);caixa('parede_e',(XE-.5,0,1.7),(.1,11,3.8),TETO,'FUNDO',0);caixa('parede_d',(XC+.35,0,1.7),(.1,11,3.8),TETO,'FUNDO',0)
caixa('rodape',(0,PY-.01,.05),(8,.03,.1),PRETO,'FUNDO',.004);caixa('acima',(0,PY-.02,3.36),(8,.08,.56),MDF,'FUNDO',0);caixa('sanca',(0,PY-.06,3.02),(8,.12,.16),MDF,'FUNDO')
# teto: placas pretas e estrutura metalica aparente
for i in range(-6,7): caixa('junta',(i*.62,0,3.555),(.02,11,.02),MDF,'FUNDO',0)
for i in range(-8,7): caixa('junta',(0,i*.62,3.555),(9,.02,.02),MDF,'FUNDO',0)
def trilho(a,b,z,t=.05):
    a,b=Vector((*a,z)),Vector((*b,z));d=b-a;n=int(d.length/.075);ang=math.atan2(d.y,d.x);o=caixa('trilho',(a+b)/2,(d.length,t,t),PERFIL,'FUNDO',.003,(0,0,ang));w=d.normalized().cross(Vector((0,0,1)));v=[];f=[]
    for i in range(n):  # furos do perfilado
        c_=a+d*((i+.5)/n)+Vector((0,0,-t/2-.0006));u=d.normalized()*.016;s=w*.007;k_=len(v);v+=[c_-u-s,c_+u-s,c_+u+s,c_-u+s];f.append((k_,k_+1,k_+2,k_+3))
    malha('furos',v,f,PRETO,'FUNDO')
for x in(-1.95,-1.12,-.42,.42,1.12,1.95): trilho((x*(.82 if V else 1),-4),(x*(.82 if V else 1),3.1),3.06)
for y in(-1.5,.1,1.55,2.95): trilho((-3,y),(3,y),3.13,.06)
def suja(c): g_=.3*c[0]+.6*c[1]+.1*c[2];return tuple((v*.78+g_*.22)*.72 for v in c)
# ---------- estante na parede esquerda: montada de frente e girada
antes_est=set(D.objects);EY=.17;PR=.36;ZS=[.1,.53,.96,1.39,1.82,2.25];XS=[-1.6,-1.0,-.42,.2,.74,1.34,1.9,2.5,3.1]
for z_ in ZS: caixa('tabua',(.75,PR/2,z_),(4.74,PR,.024),MDF,'FUNDO',.002)
for x in XS: caixa('divisoria',(x,PR/2,1.175),(.024,PR-.004,2.15),MDF,'FUNDO',.002)
caixa('costas',(.75,PR+.01,1.15),(4.74,.02,2.3),MDF,'FUNDO',0);caixa('base',(.75,PR/2+.03,.045),(4.7,PR-.06,.09),MDF,'FUNDO',0)
for i,(c_,l_) in enumerate(((3,3),(5,1),(6,2),(4,0),(7,3),(2,1))): caixa('forro',((XS[c_]+XS[c_+1])/2,PR-.004,ZS[l_]+.215),(XS[c_+1]-XS[c_]-.03,.006,.4),tex('oak_veneer_03',.9,.001,.75,1.1) if i==0 else D.materials['oak_veneer_03'],'FUNDO',0)
for l_ in range(5):
    for c_ in range(2,8):
        w=XS[c_+1]-XS[c_];l=luz('led','AREA',((XS[c_]+XS[c_+1])/2,.035,ZS[l_+1]-.02),(4.2,2.6,3.4)[(l_*3+c_)%3],(1,.82,.64),'PRAT',.05,((XS[c_]+XS[c_+1])/2,.2,ZS[l_]));l.data.shape='RECTANGLE';l.data.size=w-.08;l.data.size_y=.02;l.data.volume_factor=0
def obj(n,x,z,rot=0,esc=1,y=None,c='FUNDO',prat=True,incl=0):
    antes=set(D.objects);bpy.ops.import_scene.gltf(filepath=str(R/f'assets/modelos/{n}/{n}.gltf'));novos=[o for o in D.objects if o not in antes]
    bpy.context.view_layer.update();ms=[o for o in novos if o.type=='MESH'];ps=[o.matrix_world@Vector(q) for o in ms for q in o.bound_box]
    mi=Vector([min(p[i] for p in ps) for i in range(3)]);ma=Vector([max(p[i] for p in ps) for i in range(3)])
    e=D.objects.new('g_'+n,None);COL[c].objects.link(e);T=Matrix.Translation(-Vector(((mi.x+ma.x)/2,(mi.y+ma.y)/2,mi.z)))
    for o in novos:
        por(o,c)
        if o.parent is None: o.matrix_world=T@o.matrix_world;o.parent=e
    global TAM;TAM=ma-mi
    e.location=(x,EY-.03 if y is None else y,z+(.017 if prat else 0));e.rotation_euler=(incl,0,math.radians(rot));e.scale=(esc,)*3
    print('OBJ',n,[round(v,2) for v in(ma-mi)]);return e
def boneco(x,zz,cor,esc=1,rot=0,cab=None,y=None,tipo=0):
    m=ruido(mat('toy',suja(cor),.36,0,Coat_Weight=.15),260,.25,.0006);k=ruido(mat('toy2',suja(cab or (.02,.02,.022)),.4,0,Coat_Weight=.1),260,.25,.0006);e=D.objects.new('toy',None);COL['FUNDO'].objects.link(e);e.location=(x,EY-.05 if y is None else y,zz+.017);e.rotation_euler=(0,0,math.radians(rot));e.scale=(esc,)*3
    def g(o,l=(0,0,0),ro=(0,0,0),s=(1,1,1)): o.parent=e;o.location=l;o.rotation_euler=ro;o.scale=s
    bola=lambda r_,n=18:[(r_*math.sin(math.pi*i/n),-r_*math.cos(math.pi*i/n)) for i in range(n+1)]
    corpo=[(0,.0),(.03,.0),(.036,.01),(.034,.05),(.026,.085),(0,.092)]
    g(torno('t',corpo,m,'FUNDO',40),(0,0,.05));g(torno('t',bola(.047),k if tipo else m,'FUNDO',40),(0,0,.178),(0,0,0),(1,.92,.95))
    for s in(-1,1):
        g(torno('t',[(0,0),(.019,0),(.021,.006),(.016,.06),(0,.066)],k,'FUNDO',28),(s*.021,-.004,0));g(torno('t',bola(.017),m,'FUNDO',24),(s*.045,-.012,.1),(.5,s*.5,0),(.8,.8,2.1))
        g(torno('t',bola(.008),mat('olho',(.9,.9,.86) if tipo else (.01,.01,.01),.1),'FUNDO',16),(s*.017,-.041,.182))
        if tipo==2: g(torno('t',bola(.019),k,'FUNDO',24),(s*.036,0,.222))
    if tipo!=2: g(torno('t',[(.05*math.sin(math.pi/2*n/12),-.004+.04*math.cos(math.pi/2*n/12)) for n in range(13)],k,'FUNDO',40),(0,0,.198));g(torno('t',bola(.03),k,'FUNDO',28),(0,-.045,.196),(0,0,0),(1,1.1,.12))
def cx(i,x,zz,rot=0,e=1,y=0): o=quadro('cx',(x,EY-.08+y,zz+.017+.135*e),.18*e,.27*e,arte(f'caixa{i}',.18),'FUNDO',(0,0,math.radians(rot)),.07*e,(PRETO,.0));return o
RED,BLU,GRN,YEL,WHT=(.62,.02,.015),(.02,.09,.5),(.03,.3,.06),(1,.5,.015),(.75,.73,.68)
def skate(i,x,y,zz,rot,inc):
    n,k=40,8;v=[];f=[];uv=[];C,Lg=.8,.205
    for a in range(n+1):
        s=(a/n-.5)*C;lim=C/2-.1;w=Lg/2*(1 if abs(s)<lim else math.sqrt(max(0,1-((abs(s)-lim)/.1)**2)));kk=max(0,abs(s)-.27)
        for b in range(k+1):
            c_=(b/k-.5)*2;v.append((c_*w,-(kk*kk*3.2+.010*c_*c_),s));uv.append((.5+c_*w/Lg,a/n))
    f=[(a*(k+1)+b,a*(k+1)+b+1,(a+1)*(k+1)+b+1,(a+1)*(k+1)+b) for a in range(n) for b in range(k)]
    o=malha('skate',v,f,arte(f'skate{i}',.25,Coat_Weight=.4),'FUNDO',True);u=o.data.uv_layers.new()
    for q in o.data.loops: u.data[q.index].uv=uv[q.vertex_index]
    o.modifiers.new('s','SOLIDIFY').thickness=.011;o.location=(x,y,zz+C/2);o.rotation_euler=(-inc,rot,0)
OURO=mat('ouro',(.9,.55,.16),.2,1);ROX,LAR,PNK,CIA=(.2,.04,.42),(.85,.17,.01),(.8,.08,.3),(.02,.4,.5)
def toy(k,x,z_,esc=1,rot=-40,a=RED,b=WHT,y=.15):
    ma=ruido(mat('ta',suja(a),.36,0,Coat_Weight=.15),260,.25,.0006);mb=ruido(mat('tb',suja(b),.4,0,Coat_Weight=.1),260,.25,.0006);e=D.objects.new('toy',None);COL['FUNDO'].objects.link(e);e.location=(x,y,z_+.012);e.rotation_euler=(0,0,r(rot));e.scale=(esc,)*3
    def g(o,l=(0,0,0),ro=(0,0,0),s=(1,1,1)): o.parent=e;o.location=l;o.rotation_euler=ro;o.scale=s
    bola=lambda q,n=18:[(q*math.sin(math.pi*i/n),-q*math.cos(math.pi*i/n)) for i in range(n+1)]
    T=lambda p,m,s=40:torno('t',p,m,'FUNDO',s)
    if k=='robo':
        for t_,p_,m_ in(((.09,.06,.09),(0,0,.12),ma),((.07,.055,.055),(0,0,.2),mb),((.028,.03,.075),(-.025,0,.038),mb),((.028,.03,.075),(.025,0,.038),mb),((.022,.025,.085),(-.06,0,.12),mb),((.022,.025,.085),(.06,0,.12),mb),((.05,.004,.03),(0,-.031,.125),mb)): g(caixa('t',(0,0,0),t_,m_,'FUNDO',.005),p_)
        for s in(-1,1): g(T(bola(.009),mat('led',(.02,.02,.02),.1),16),(s*.016,-.028,.205))
        g(T([(0,0),(.003,0),(.003,.03),(.008,.032),(.008,.045),(0,.047)],ma,16),(0,0,.227))
    if k=='cogu':
        g(T([(0,0),(.04,0),(.046,.02),(.036,.07),(0,.072)],mb));g(T([(0,.055),(.05,.055),(.078,.068),(.08,.09),(.062,.125),(.03,.142),(0,.146)],ma))
        for i in range(6): an=i*math.tau/6;g(T(bola(.018),mb,20),(.066*math.cos(an),.066*math.sin(an),.1),(0,0,0),(.75,.75,.9))
        g(T(bola(.02),mb,20),(0,0,.134),(0,0,0),(1,1,.7))
    if k=='fant':
        g(T([(.0,0),(.05,.0),(.056,.01),(.05,.03),(.052,.1),(.045,.14),(.025,.165),(0,.172)],ma))
        for s in(-1,1): g(T(bola(.012),mb,16),(s*.02,-.043,.125),(0,0,0),(1,.5,1.5))
    if k=='foguete':
        g(T([(0,.03),(.022,.03),(.034,.07),(.036,.13),(.026,.19),(.0,.24)],mb))
        g(T([(.0365,.12),(.0375,.125),(.0375,.14),(.036,.145)],ma));g(T([(.0265,.19),(.0275,.19),(.001,.243)],ma))
        for i in range(3): an=i*math.tau/3+.5;q_=caixa('t',(0,0,0),(.045,.006,.07),ma,'FUNDO',.003);g(q_,(.045*math.cos(an),.045*math.sin(an),.035),(0,.35,an))
    if k=='capa':
        g(T(bola(.1,24),ma,56),(0,0,.1),(0,0,0),(.92,1.08,1));g(T(bola(.1,24),mat('visor',(.01,.01,.012),.05),56),(0,-.022,.108),(0,0,0),(.86,1.0,.5));g(T([(.0,.0),(.075,.0),(.08,.012),(.07,.03)],mb,48))
    if k=='trofeu':
        g(caixa('t',(0,0,0),(.09,.09,.04),PRETO,'FUNDO',.004),(0,0,.02));g(T([(0,.04),(.028,.04),(.01,.06),(.01,.09),(.03,.11),(.05,.16),(.054,.2),(.05,.2),(.045,.16),(0,.11)],OURO,56))
        for s in(-1,1): g(tubo('t',[(s*.05,0,.19),(s*.082,0,.18),(s*.076,0,.145),(s*.04,0,.125)],.004,OURO,'FUNDO',True))
    if k=='heroi':  # boneco esguio de capa
        g(T([(0,0),(.02,0),(.018,.07),(.024,.1),(0,.105)],mb),(-.02,0,0));g(T([(0,0),(.02,0),(.018,.07),(.024,.1),(0,.105)],mb),(.02,0,0));g(T([(0,.095),(.032,.095),(.03,.12),(.045,.17),(.04,.185),(.014,.193),(.014,.2),(0,.2)],ma),(0,0,0),(0,0,0),(1.05,.7,1));g(T(bola(.026),mb,32),(0,0,.224),(0,0,0),(.9,1,1.12))
        for s in(-1,1): g(T([(0,0),(.013,.0),(.012,.045),(.014,.085),(0,.09)],ma,24),(s*.052,-.004,.178),(math.pi+s*0-.35,s*.5,0))
        n=10;v_=[(((i/n)-.5)*(.07+.09*j/8),.03+.03*(j/8)+.012*math.sin(i*1.9+j*.3),.185-.17*j/8) for i in range(n+1) for j in range(9)];g(malha('t',v_,[(i*9+j,(i+1)*9+j,(i+1)*9+j+1,i*9+j+1) for i in range(n) for j in range(8)],ma,'FUNDO',True))
    if k=='abajur': grupo(T(bola(.05,20),emis('abajur',(1,.62,.3),7)),'PRAT').parent=e;e.children[0].location=(0,0,.12);g(T([(0,0),(.035,0),(.035,.01),(.008,.02),(.008,.075),(0,.075)],OURO))
    return e
def bon(x,z_,cor,esc=1.4,cab=None,tipo=0): boneco(x,z_-.005,cor,esc,-38,cab,.15,tipo)
def cai(i,x,z_,e=1.15,rot=-14,y=.2): quadro('cx',(x,y,z_+.012+.135*e),.18*e,.27*e,arte(f'caixa{i}',.18),'FUNDO',(0,0,r(rot)),.07*e,(PRETO,.0))
O=lambda n,x,z_,rot=-40,esc=1,y=.17:obj(n,x,z_-.005,rot,esc,y)
z=ZS
def m3(n,x,z_,h,rot=-32,y=.17,lmax=.42):  # modelo escaneado, escala pela altura e pela largura do nicho
    e=obj(n,x,z_-.005,rot,1,y);k=min(h/TAM[2],lmax/max(TAM[0],TAM[1]));e.scale=(k,)*3;return e
CAPA=[(.32,.03,.025),(.03,.08,.2),(.55,.5,.42),(.02,.02,.022),(.6,.32,.03),(.05,.16,.1),(.4,.4,.42),(.2,.05,.03)]
def livros(x0,x1,z_,hm=.27,deita=False):
    x=x0;zz=z_+.012
    while (x<x1 if not deita else zz<z_+hm):
        g_=random.uniform(.016,.042);h_=hm*random.uniform(.72,1);q=random.choice(CAPA);m=mat('capa_l',tuple(c*random.uniform(.8,1.15) for c in q),random.uniform(.35,.7))
        if deita: caixa('livro',((x0+x1)/2+random.uniform(-.01,.01),.17,zz+g_/2),(.2*random.uniform(.85,1),.27*random.uniform(.8,1),g_),m,'FUNDO',.002,(0,0,random.uniform(-.12,.12)));zz+=g_+.0005
        else: caixa('livro',(x+g_/2,.17+random.uniform(-.012,.012),zz+h_/2),(g_,.2*random.uniform(.8,1),h_),m,'FUNDO',.002);caixa('faixa',(x+g_/2,.17-.103,zz+h_*random.uniform(.6,.8)),(g_*.8,.002,h_*.1),random.choice((PAPEL,OURO,PRETO)),'FUNDO',0);x+=g_+.001
K=PRETO.diffuse_color[:3];K=(.015,.015,.017);z=ZS
# linha 0 (chao)
m3('boombox',-.72,z[0],.3);m3('metal_toolbox',-.12,z[0],.3);m3('treasure_chest',.44,z[0],.27);m3('Television_01',1.03,z[0],.34);toy('capa',1.55,z[0],1.3,-45,RED,K);m3('football',1.77,z[0],.2);livros(1.94,2.2,z[0],.33);m3('dirty_football',2.36,z[0],.22);cai(1,2.62,z[0],1.15);m3('ammo_box',2.82,z[0],.2);bon(2.98,z[0],GRN,1.2)
# linha 1
m3('Television_01',-.75,z[1],.34);livros(-.38,-.2,z[1],.33);m3('concrete_cat_statue',-.05,z[1],.29);m3('old_gas_mask',.33,z[1],.3,-50);bon(.6,z[1],BLU,1.3,YEL);m3('filmstrip_projector_8mm',1.02,z[1],.3,-60);m3('lion_head',1.55,z[1],.34);toy('trofeu',1.78,z[1],1.3);livros(1.95,2.12,z[1],.32);toy('heroi',2.24,z[1],1.35,-40,RED,BLU);m3('bronze_shark_statue',2.4,z[1],.26);cai(0,2.66,z[1],1.15);bon(2.88,z[1],RED,1.25)
# linha 2
m3('television_02',-.72,z[2],.34);m3('garden_gnome',-.27,z[2],.36);m3('Megaphone_01',.03,z[2],.25,-55);toy('robo',.35,z[2],1.3,-40,CIA,LAR);cai(3,.58,z[2],1.15);livros(.79,1.0,z[2],.32);m3('horse_head',1.17,z[2],.32,-60);bon(1.46,z[2],ROX,1.35,LAR,2);toy('abajur',1.75,z[2],1.15);m3('vintage_microscope',2.03,z[2],.32);toy('cogu',2.28,z[2],1.25,-40,RED,WHT);m3('retro_multimeter',2.62,z[2],.22);toy('heroi',2.88,z[2],1.4,-40,YEL,RED)
# linha 3
m3('classic_laptop',-.7,z[3],.33);livros(-.38,-.22,z[3],.33);m3('Camera_01',-.03,z[3],.15,-40);m3('marble_bust_01',.35,z[3],.36,-50);toy('foguete',.6,z[3],1.3,-40,LAR,WHT);m3('katana_stand_01',1.0,z[3],.3,-20,.17,.5);cai(5,1.48,z[3],1.2);bon(1.75,z[3],YEL,1.35,K);m3('rubber_duck_toy',2.1,z[3],.22,-50);m3('spray_paint_bottles_02',2.32,z[3],.22);toy('robo',2.62,z[3],1.3,-35,RED,WHT);livros(2.75,2.95,z[3],.3)
# linha 4
m3('gaming_console',-.7,z[4],.14);livros(-.12,.1,z[4],.2,True);m3('vintage_binocular',.0-.27,z[4],.16);m3('bronze_whale_statue',.38,z[4],.3);cai(2,.62,z[4],1.15);m3('plastic_crate_01',.98,z[4],.24);m3('spray_paint_bottles',1.23,z[4],.22);m3('mantel_clock_01',1.6,z[4],.24);toy('fant',2.03,z[4],1.4,-40,CIA,WHT);bon(2.28,z[4],WHT,1.3,RED,1);m3('ceramic_vase_01',2.62,z[4],.3);toy('trofeu',2.88,z[4],1.3)
# em cima
m3('vintage_suitcase',-.62,z[5],.33,-12,.17,.6);caixa('som',(-.08,.18,z[5]+.21),(.24,.28,.4),MDF,'FUNDO',.006);m3('Television_01',.45,z[5],.4,-20,.18,.55);livros(.86,1.2,z[5],.34);m3('calathea_orbifolia_01',1.62,z[5],.5,0,.17,.9);caixa('som',(2.15,.18,z[5]+.18),(.2,.24,.34),mat('nogueira',(.09,.03,.012),.35),'FUNDO',.004);m3('modified_thermos',2.45,z[5],.28);m3('american_football',2.75,z[5],.2)
# recheio: caixas e livros ao fundo, miudezas na frente
random.seed(11);CORES=[RED,BLU,GRN,YEL,WHT,ROX,LAR,PNK,CIA,K]
for l_ in range(5):
    for c_ in range(0,8):
        a_,b_=XS[c_]+.03,XS[c_+1]-.03;s_=random.random()
        if s_<.45: quadro('cxf',(random.uniform(a_+.12,b_-.12),.275,z[l_]+.012+.16),.215,.32,arte(f'caixa{random.randrange(6)}',.3),'FUNDO',(0,0,random.uniform(-.1,.1)),.05,(PRETO,0))
        elif s_<.8:
            h_=random.uniform(.24,.34);w_=random.uniform(.16,.26);caixa('lata',(random.uniform(a_+.13,b_-.13),.28,z[l_]+.012+h_/2),(w_,.08,h_),mat('cxl',suja(random.choice(CORES)),.4),'FUNDO',.003)
        for x_ in random.sample([a_+.055,b_-.055,(a_+b_)/2],random.choice((1,2,2))):
            e_=random.uniform(.55,.8);A1,B1=random.sample(CORES,2);q=random.randrange(6)
            if q<2: boneco(x_,z[l_]-.005,A1,e_,random.uniform(-60,-15),B1,.05,random.randrange(3))
            else: toy(('robo','cogu','fant','foguete','heroi','heroi')[q],x_,z[l_],e_,random.uniform(-60,-20),A1,B1,.055)
est=D.objects.new('estante',None);S.collection.objects.link(est)
for o in set(D.objects)-antes_est-{est}:
    if o.parent is None: o.parent=est
est.location=(XE,0,0);est.rotation_euler=(0,0,math.pi/2)
skate(3,XE+.17,PY-.12,.02,.04,.07)
# ---------- TV
LW=1.62 if V else 2.1;TVZ=1.88;tv=quadro('tv',(0,PY-.075,TVZ),LW,LW*.5625,arte('tela',.38,1.7),'FUNDO',(0,0,0),.05,(PRETO,.014));grupo(tv,'NEON')
luz('tvluz','AREA',(0,PY-.12,TVZ),13,(1,.6,.06),'NEON',1.4,(0,0,1.0),volume_factor=.5)
# ---------- cortina preta na parede direita
v=[];n=880;h=22
for i in range(n+1):
    s=i/n;y=-4.2+s*7.45;fz=.062*math.sin(y*19+1.1*math.sin(y*2.7))+.014*math.sin(y*47)
    for j in range(h+1): g_=j/h;v.append((XC+.1+fz*(.8+.2*(1-g_))+.01*math.sin(g_*7+y*5),y+.008*math.sin(y*30+g_*4),.015+g_*3.1))
malha('cortina',v,[(i*(h+1)+j,(i+1)*(h+1)+j,(i+1)*(h+1)+j+1,i*(h+1)+j+1) for i in range(n) for j in range(h)],ruido(mat('veludo',(.006,.0065,.009),.85,0,Sheen_Weight=.22,Sheen_Roughness=.4),700,.3,.0008),'FUNDO',True)
# ---------- cadeiras de escritorio com encosto de tela
def cadeira(x,y,rot):
    e=D.objects.new('cad',None);COL['FUNDO'].objects.link(e);e.location=(x,y,0);e.rotation_euler=(0,0,r(rot));P=lambda o:setattr(o,'parent',e)
    P(caixa('assento',(0,0,.47),(.48,.46,.065),ruido(mat('tecido',(.014,.014,.016),.9),900,.3,.0006),'FUNDO',.03));P(caixa('mec',(0,.03,.415),(.2,.26,.05),PRETO,'FUNDO',.012));P(torno('coluna',[(0,.09),(.03,.09),(.03,.26),(.019,.26),(.019,.41),(0,.41)],PRETO,'FUNDO',32))
    for i in range(5):
        a=math.tau*i/5+.3;d=Vector((math.cos(a),math.sin(a),0));P(tubo('perna',[d*.02+Vector((0,0,.115)),d*.17+Vector((0,0,.1)),d*.31+Vector((0,0,.072))],.017,PRETO,'FUNDO',True))
        for s in(-1,1): w=torno('roda',[(0,-.011),(.024,-.011),(.029,-.006),(.029,.006),(.024,.011),(0,.011)],PRETO,'FUNDO',28);w.rotation_euler=(math.pi/2,0,a+.6);w.location=d*.315+Vector((-s*.014*math.sin(a+.6),s*.014*math.cos(a+.6),.029));P(w)
    W=lambda t:.235-.03*t-.06*t**3;Yb=lambda u,t:.235+.075*t-.05*u*u;Zb=lambda u,t:.5+.5*t-.03*u*u*t
    pt=lambda u,t:(u*W(t),Yb(u,t),Zb(u,t))
    P(tubo('aro',[pt(-1,i/14) for i in range(15)]+[pt(-1+2*i/14,1) for i in range(1,15)]+[pt(1,1-i/14) for i in range(1,15)]+[pt(1-2*i/14,0) for i in range(1,15)],.011,PRETO,'FUNDO'))
    for i in range(1,24): t_=i/24;P(tubo('tela',[pt(-1+2*k/8,min(1,max(0,t_+.035*math.sin(math.pi*k/8)))) for k in range(9)],.0026,PRETO,'FUNDO',seg=1))
    for i in range(-9,10): P(tubo('tela',[pt(max(-1,min(1,i/9.6*(1+.0*k)+.10*math.sin(k/8*math.pi)*(1 if i%2 else -1))),k/8) for k in range(9)],.0026,PRETO,'FUNDO',seg=1))
    for s in(-1,1):
        P(tubo('haste',[(s*.07,.2,.42),(s*.1,.29,.55),(s*.17,.325,.82),(s*.15,.31,.98)],.012,PRETO,'FUNDO',True));P(tubo('braco',[(s*.2,.08,.43),(s*.275,.08,.47),(s*.285,.06,.62),(s*.28,.02,.665)],.012,PRETO,'FUNDO',True));P(caixa('apoio',(s*.28,-.03,.675),(.07,.24,.022),PRETO,'FUNDO',.01))
TX=.56 if not V else .54;TZ=.76;Y0,Y1=(-.02,2.45) if not V else (-.5,2.4)
for y,jl,jr in((.42,6,-9),(1.5,-7,5)): cadeira(-TX-.3,y,90+jl);cadeira(TX+.3,y+.05,-90+jr)
# ---------- mesa macica de borda natural, pes em quadro
def onda(s,f_): return .022*math.sin(s*2.3+f_)+.011*math.sin(s*6.1+f_*2)+.005*math.sin(s*17+f_*3)
bd=[(TX+onda(Y0+(Y1-Y0)*i/120,1),Y0+(Y1-Y0)*i/120) for i in range(121)]+[(-TX+onda(Y1-(Y1-Y0)*i/120,4),Y1-(Y1-Y0)*i/120) for i in range(121)];nb=len(bd);v=[];an=[(-.006,0),(0,-.004),(.014,-.028),(.004,-.062),(-.02,-.075)]
for e_,dz in an: v+=[(x+(e_ if x>0 else -e_),y+(-min(e_,.0) if y<Y0+.001 else 0),TZ+dz) for x,y in bd]
malha('tampo',v,[tuple(range(nb))]+[(k*nb+i,(k+1)*nb+i,(k+1)*nb+(i+1)%nb,k*nb+(i+1)%nb) for k in range(len(an)-1) for i in range(nb)],MESA,'FRENTE')
for y in(Y0+.2,Y1-.25):
    for x in(-1,1): caixa('pe',(x*(TX-.13),y,.34),(.075,.075,.69),ACO,'FRENTE',.004)
    for z_ in(.0375,.6625): caixa('travessa',(0,y,z_),((TX-.13)*2,.075,.075),ACO,'FRENTE',.004)
LG=sorted(json.load(open(R/'cena/logo.json')),key=lambda c:-c['area'])
def gravado(cs,larg,y,m):  # logo queimado na madeira
    cu=D.curves.new('gravado','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH'
    for c in cs:
        s=cu.splines.new('POLY');s.points.add(len(c['pontos'])-1);s.use_cyclic_u=True
        for b,(px,pz) in zip(s.points,c['pontos']): b.co=(px*larg,pz*larg,0,1)
    o=D.objects.new('gravado',cu);cu.materials.append(m);COL['FRENTE'].objects.link(o);o.location=(0,y,TZ+.0007)
gravado(LG,.62,Y0+.42,mat('queimado',(.018,.008,.004),.9))
# ---------- microfones
def cabeca(pos,rz,ry,c='FRENTE'):
    M=Matrix.Translation(pos)@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(ry,4,'Y');X=Matrix.Rotation(math.pi/2,4,'Y')
    def pt(p): p.matrix_world=M@X@p.matrix_world;return p
    PINT=ruido(mat('pintura',(.022,.022,.024),.44,.35),1400,.25,.0002);GR=D.materials.get('grade') or mat('grade',(.05,.05,.053),.4,.9)
    if 'fura' not in GR:
        GR['fura']=1;t_=GR.node_tree;tc=t_.nodes.new('ShaderNodeTexCoord');vo=t_.nodes.new('ShaderNodeTexVoronoi');vo.inputs['Scale'].default_value=430;vo.inputs['Randomness'].default_value=.12;rp=t_.nodes.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.32;rp.color_ramp.elements[0].color=(.002,.002,.002,1);rp.color_ramp.elements[1].position=.5;rp.color_ramp.elements[1].color=(.09,.09,.095,1)
        t_.links.new(tc.outputs['Object'],vo.inputs['Vector']);t_.links.new(vo.outputs['Distance'],rp.inputs[0]);t_.links.new(rp.outputs[0],t_.nodes['Principled BSDF'].inputs['Base Color']);bb=t_.nodes.new('ShaderNodeBump');bb.inputs['Distance'].default_value=.0012;t_.links.new(vo.outputs['Distance'],bb.inputs['Height']);t_.links.new(bb.outputs[0],t_.nodes['Principled BSDF'].inputs['Normal'])
    # cabeca: grade arredondada
    pt(torno('grade',[(0,.112),(.012,.1115),(.020,.109),(.0245,.104),(.0262,.097),(.0262,.066)],GR,c,96));pt(torno('colar',[(.0262,.066),(.0278,.0655),(.0278,.058),(.0262,.0575)],PINT,c,96))
    # corpo com ranhuras
    pf=[(.0262,.0575)];z_=.0565
    for k in range(9): pf+=[(.0276,z_),(.0276,z_-.0068),(.0222,z_-.0074),(.0222,z_-.0106)];z_-=.0112
    pf+=[(.0276,z_),(.0276,z_-.024),(.0262,z_-.026),(.0205,z_-.044),(.019,z_-.046),(.019,z_-.052),(.0,z_-.052)]
    pt(torno('corpo',pf,PINT,c,112))
    for a in range(0,360,45):
        n_=caixa('nerv',(0,0,0),(.0030,.0012*4,.104),PINT,c,.0004);n_.matrix_world=M@X@Matrix.Rotation(math.radians(a),4,'Z')@Matrix.Translation((.0258,0,.008))
    pt(torno('aneldourado',[(.0277,z_-.004),(.0281,z_-.0045),(.0281,z_-.0065),(.0277,z_-.007)],CROMO,c,96))
    fim=z_-.052;pt(torno('xlr',[(.0095,fim),(.0095,fim-.036),(.0075,fim-.04),(.006,fim-.062),(0,fim-.062)],CROMO,c,48))
    # presilha e haste
    pt(torno('presilha',[(.0283,z_-.008),(.031,z_-.008),(.031,z_-.024),(.0283,z_-.024)],PRETO,c,64));ap=M@X@Vector((.036,0,z_-.016));q=torno('pivo',[(0,.013),(.010,.013),(.0115,.011),(.0115,-.011),(.010,-.013),(0,-.013)],PRETO,c,40);q.matrix_world=Matrix.Translation(ap)@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(math.pi/2,4,'X')
    return ap,M@X@Vector((0,0,fim-.06)),((M@X@Vector((0,0,-1)))-M.to_translation())

def suporte(pos,rz,ry):
    ap,tr,dv=cabeca(pos,rz,ry);tubo('haste',[ap,(ap.x,ap.y,TZ+.01)],.0065,PRETO,'FRENTE');torno('disco',[(0,.022),(.012,.022),(.014,.014),(.066,.011),(.071,.007),(.071,0),(0,0)],ACO,'FRENTE',64,(ap.x,ap.y,TZ))
    s=1 if ap.x>0 else -1;tubo('cabo',[tr,tr+dv*.05,(tr.x*.6,tr.y+.05,TZ+.06),(ap.x-s*.1,ap.y+.16,TZ+.005),(s*.03,ap.y+.4,TZ+.005),(s*.01,ap.y+.8,TZ+.005)],.0034,BORR,'FRENTE',True)
def braco(pos,rz,ry,base):
    ap,tr,dv=cabeca(pos,rz,ry);b=Vector(base);s=1 if b.x>0 else -1;co=Vector((b.x*.92,b.y-.04,1.40));to=ap+Vector((0,0,.05))
    torno('garra',[(0,.09),(.017,.09),(.017,.0),(.032,-.004),(.032,-.012),(0,-.012)],ACO,'FRENTE',40,(b.x,b.y,TZ+.012))
    for a_,c_ in((b+Vector((0,0,.09)),co),(co,to)):
        d=(c_-a_);l=d.normalized().cross(Vector((0,1,0))).normalized()*.011
        for q_ in(-1,1): tubo('vara',[a_+l*q_,c_+l*q_],.0052,PRETO,'FRENTE')
        tubo('mola',[a_+d*(.12+.3*i/70)+l*1.9*math.cos(i*.9)*.35+Vector((0,.007*math.sin(i*.9),0))+l*1.2 for i in range(71)],.0011,CROMO,'FRENTE',seg=2)
    for p_ in(co,to): q_=torno('junta',[(0,.016),(.019,.016),(.02,.013),(.02,-.013),(.019,-.016),(0,-.016)],PRETO,'FRENTE',40,p_);q_.rotation_euler=(math.pi/2,0,0)
    tubo('desce',[to,ap],.006,PRETO,'FRENTE');tubo('cabo',[tr,tr+dv*.05,(tr+co)/2+Vector((0,.02,.09)),co+Vector((0,.02,.025)),(co+b)/2+Vector((s*.03,.03,.05)),b+Vector((s*.03,.06,.01))],.0032,BORR,'FRENTE',True)
N0=.42 if not V else .1
suporte((-.27,N0+.08,TZ+.27),r(168),r(-16));suporte((.29,N0,TZ+.26),r(10),r(-18))
braco((-.43,1.12,1.24),r(170),r(48),(-.17,1.95,TZ));braco((.45,1.18,1.26),r(8),r(46),(.17,1.97,TZ))
def fone(x,y,rot):
    M=Matrix.Translation((x,y,TZ))@Matrix.Rotation(rot,4,'Z')
    arc=[(.082*math.cos(a),.018+.10*math.sin(a),.03+.012*math.sin(a)) for a in[math.pi*i/24 for i in range(25)]]
    for w,mt,dz in((.0075,PRETO,0),(.0035,CROMO,.009)): tubo('tiara',[(p[0]*(1+dz),p[1],p[2]+dz) for p in arc],w,mt,'FRENTE').matrix_world=M
    for s in(-1,1):
        q=torno('concha',[(0,.03),(.03,.03),(.037,.026),(.039,.018),(.039,.008),(.036,0),(0,0)],FOSCO,'FRENTE',56);q.matrix_world=M@Matrix.Translation((s*.082,0,.042))@Matrix.Rotation(s*math.pi/2,4,'Y')
        t=torno('almofada',[(.018+.0,-.004)]+[(.028+.012*math.cos(a),-.008+.011*math.sin(a)) for a in[math.pi*2*i/20 for i in range(21)]],BORR,'FRENTE',56);t.matrix_world=M@Matrix.Translation((s*.082,0,.042))@Matrix.Rotation(s*math.pi/2,4,'Y')
    tubo('fio',[M@Vector(p) for p in((.09,-.03,.012),(.13,-.09,.005),(.05,-.14,.005),(.16,-.18,.005),(.3,-.1,.005))],.0022,BORR,'FRENTE',True)
def copo(x,y,nv):
    torno('copo',[(0,.0),(.031,.0),(.033,.002),(.0385,.098),(.0382,.0995),(.0368,.0995),(.0364,.098),(.0312,.012),(.029,.009),(0,.009)],VIDRO,'FRENTE',80,(x,y,TZ+.0005));torno('liq',[(0,.0095),(.0288,.0095),(.0311,.0125),(.0311+nv*.062,nv),(0,nv)],BEB,'FRENTE',80,(x,y,TZ+.0005))
fone(-.13,.78,.5);fone(.17,.9,-.6);copo(-.1,1.25,.05);copo(.42,.62,.06);copo(-.44,.7,.04)
# ---------- cameras penduradas
def camera(p,mira):
    M=Matrix.Translation(p)@(Vector(mira)-Vector(p)).to_track_quat('-Z','Y').to_matrix().to_4x4()
    for t_,l_ in(((.14,.1,.075),(0,0,0)),((.06,.03,.06),(0,.06,0)),((.03,.09,.05),(.07,-.005,-.02)),((.09,.06,.008),(0,0,.042))): o=caixa('cam',(0,0,0),t_,FOSCO,'FRENTE',.008);o.matrix_world=M@Matrix.Translation(l_)
    o=torno('lente',[(0,0),(.034,0),(.034,.03),(.037,.032),(.037,.07),(.034,.072),(.034,.1),(.041,.105),(.041,.15),(.037,.15),(.034,.125),(0,.12)],FOSCO,'FRENTE',56);o.matrix_world=M@Matrix.Translation((0,0,-.03))@Matrix.Rotation(math.pi,4,'X')
    o=torno('vidro_l',[(0,.0),(.02,.004),(.033,.0)],mat('lente',(.02,.03,.05),.03,.2),'FRENTE',40);o.matrix_world=M@Matrix.Translation((0,0,-.158))
random.seed(5)
for s,(x,y) in((-1,(-1.42,.0)),(1,(1.5,.25))) if not V else ((-1,(-.98,.9)),(1,(1.02,1.05))):
    for k,dz in((0,1.98),(1,1.78)):
        tubo('cano',[(x+s*.05*k,y+.12*k,3.05),(x+s*.05*k,y+.12*k,dz+.03)],.012,ACO,'FRENTE');camera((x-s*.02+s*.07*k,y+.12*k,dz),(-s*.5 if k else s*.1,2.2-k,1.1))
    tubo('travessa',[(x-.12,y,2.16),(x+.14,y+.05,2.16)],.011,ACO,'FRENTE')
    for k in range(6):
        a_,b_,c_=[random.uniform(-.13,.13) for _ in range(3)];tubo('fio',[(x+a_,y+b_*.5,3.05),(x+a_*1.5,y+b_,2.75),(x+c_*1.4,y+.1,2.42+c_),(x+a_*.6+s*.05,y+.05,2.15+b_),(x+s*.03*k*.4,y+.06,1.95)],random.choice((.003,.0045)),BORR if k%3 else mat('fioclaro',(.35,.36,.38),.5),'FRENTE',True)
# ---------- refletores e paineis do teto
QUENTE=(1,.965,.92);SB=(1.62,2.05,2.72) if not V else (1.0,2.0,2.66)
def refletor(s,g_,e_):
    p=Vector((s*SB[0],SB[1],SB[2]));m=Vector((s*.2,.6,.8));q_=(m-p).to_track_quat('-Z','Y');M=Matrix.Translation(p)@q_.to_matrix().to_4x4();b=caixa('difusor',(0,0,0),(.44,.44,.05),emis('difusor',QUENTE,16),'FUNDO',.05);b.matrix_world=M;grupo(b,g_)
    c_=caixa('casca',(0,0,0),(.47,.47,.1),FOSCO,'FUNDO',.04);c_.matrix_world=M@Matrix.Translation((0,0,.07));c2=caixa('corpo',(0,0,0),(.14,.14,.16),PRETO,'FUNDO',.01);c2.matrix_world=M@Matrix.Translation((0,0,.18));tubo('hasteR',[p-q_@Vector((0,0,-1))*.2,(p.x,p.y+.1,3.08)],.012,ACO,'FUNDO')
    l=luz('ref'+g_,'AREA',p+q_@Vector((0,0,-.06)),e_,QUENTE,g_,.42,m);l.data.spread=r(140);l.data.volume_factor=1.6
    luz('lava'+g_,'SPOT',(s*SB[0]*.86,2.25,3.0),70,QUENTE,g_,.05,(s*SB[0]*.62,PY,1.35),spot_size=r(78),spot_blend=.7,volume_factor=.5)
refletor(-1,'L1',95);refletor(1,'L3',95)
for s in(-1,1):
    for y in(.35,.8): grupo(caixa('painel',(s*(1.0 if not V else .78),y,3.0),(.62,.075,.02),emis('painel',(1,.95,.88),14),'FUNDO',.004),'L2')
    luz('teto','AREA',(s*.8,.55,2.96),60,(1,.97,.93),'L2',.7,(s*.5,.7,0),volume_factor=.4)
luz('tetoM','AREA',(0,-1.2,2.9),34,(1,.97,.93),'L2',.8,(0,.2,.5),volume_factor=0)
# ---------- fitas na parede do fundo
def fita(a,b,y0,y1,larg=.085,c='FUNDO',u0=0):
    a,b=Vector(a),Vector(b);n=60;v=[];f=[];d=(b-a);up=Vector((-d.z,0,d.x)).normalized()*larg/2;uv=[]
    for i in range(n+1):
        t=i/n;p=a+d*t;p.y=y0+(y1-y0)*t+.004*math.sin(t*37+u0)+.003*math.sin(t*90);s=Vector((0,0,-.02*math.sin(math.pi*t)))
        v+=[p-up+s,p+up+s];uv+=[(t*d.length/(larg*16)+u0,0),(t*d.length/(larg*16)+u0,1)]
    f=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)];o=malha('fita',v,f,FITA,c,True);l=o.data.uv_layers.new()
    for q in o.data.loops: l.data[q.index].uv=uv[q.vertex_index]
    o.modifiers.new('s','SOLIDIFY').thickness=.0006
def mfita(k):
    m=arte(f'fita{k}',.34,Coat_Weight=.25);t=m.node_tree;_n=t.nodes.new('ShaderNodeTexNoise');_n.inputs['Scale'].default_value=11;_n.inputs['Detail'].default_value=5;_b=t.nodes.new('ShaderNodeBump');_b.inputs['Strength'].default_value=.55;_b.inputs['Distance'].default_value=.012;t.links.new(_n.outputs[0],_b.inputs['Height']);t.links.new(_b.outputs[0],t.nodes['Principled BSDF'].inputs['Normal']);return m
FT=[mfita(k) for k in(1,2,3)]
for k,(za,zb,ti) in enumerate(((1.52,1.12,0),(1.36,1.42,1),(1.2,1.62,0),(1.12,.98,1),(1.0,1.2,2),(.86,1.06,1),(.96,.7,0),(.66,.86,2),(.72,.6,1),(.5,.68,0),(.44,.46,1))):
    FITA=FT[ti];fita((XE-.1,0,za),(XC+.1,0,zb),PY-.004-k*.0012,PY-.004-k*.0012,.074,u0=k*.37)
# ---------- apoio e ar
luz('fill','AREA',(0,-4.0,2.7),70,(.55,.7,1),'FILL',2.4,(0,1.5,1.3),volume_factor=0);luz('fillteto','AREA',(0,-.5,1.9),16,(.5,.66,1),'FILL',2.5,(0,.8,3.5),volume_factor=0)
ar=caixa('ar',(0,-.45,1.7),(8,7.4,3.3),D.materials.new('ar'),'AR',0);m=ar.data.materials[0];m.use_nodes=True;t=m.node_tree;t.nodes.clear();v_=t.nodes.new('ShaderNodeVolumeScatter');v_.inputs['Density'].default_value=.007;v_.inputs['Anisotropy'].default_value=.35;o_=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(v_.outputs[0],o_.inputs['Volume'])
w=D.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(0,0,0,1)
# ---------- camera
c=D.cameras.new('cam');cam=D.objects.new('cam',c);S.collection.objects.link(cam);S.camera=cam
if not V: cam.location=(0,-3.55,1.58);alvo=(0,3,1.3);c.lens=25.5;S.render.resolution_x,S.render.resolution_y=2400,1350
else: cam.location=(0,-3.35,1.62);alvo=(0,3,1.12);c.lens=31;c.sensor_fit='VERTICAL';c.sensor_height=36;S.render.resolution_x,S.render.resolution_y=1240,2200
cam.rotation_euler=(Vector(alvo)-cam.location).to_track_quat('-Z','Y').to_euler();c.dof.use_dof=True;c.dof.focus_distance=4.6;c.dof.aperture_fstop=2.8;c.dof.aperture_blades=7
if 'est' in A: cam.location=(.2,-.2,1.5);cam.rotation_euler=(Vector((-2.2,1.6,1.25))-cam.location).to_track_quat('-Z','Y').to_euler();c.lens=30;c.dof.use_dof=False
if 'mic' in A: cam.location=(.05,-1.0,1.3);cam.rotation_euler=(Vector((0,1.2,1.05))-cam.location).to_track_quat('-Z','Y').to_euler();c.lens=38;c.dof.focus_distance=1.5;c.dof.aperture_fstop=5
# ---------- render
S.render.engine='CYCLES';cy=S.cycles;p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
for d in p.devices: d.use=d.type=='OPTIX'
cy.device='GPU';cy.samples=AM;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.02 if AM>150 else .05;cy.use_denoising=not CAM;cy.denoiser='OPENIMAGEDENOISE';cy.max_bounces=6;cy.volume_bounces=0;cy.sample_clamp_indirect=6;cy.volume_step_rate=4;cy.use_auto_tile=True;cy.tile_size=1024
S.render.resolution_percentage=ESC;S.render.use_persistent_data=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
VL=S.view_layers[0]
G=['L1','L2','L3','NEON','PRAT','FILL']
if not CAM:
    S.render.filepath=OUT;S.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
else:
    S.render.film_transparent=True;VL.name='FUNDO';V2=S.view_layers.new('FRENTE');S.use_nodes=True;T=S.node_tree;T.nodes.clear()
    for vl in(VL,V2):
        lc=vl.layer_collection.children
        if vl.name=='FUNDO': lc['FRENTE'].indirect_only=True
        else: lc['FUNDO'].holdout=True;lc['AR'].exclude=True
        vl.use_pass_z=True;vl.cycles.denoising_store_passes=True
        for g in G: vl.lightgroups.add(name=g)
        n=T.nodes.new('CompositorNodeRLayers');n.layer=vl.name;f=T.nodes.new('CompositorNodeOutputFile');f.base_path=OUT;f.format.file_format='OPEN_EXR';f.format.color_depth='16';f.format.color_mode='RGBA';f.format.exr_codec='ZIP';f.file_slots.clear()
        for g in G:
            d=T.nodes.new('CompositorNodeDenoise');T.links.new(n.outputs['Combined_'+g],d.inputs['Image']);T.links.new(n.outputs['Denoising Normal'],d.inputs['Normal']);T.links.new(n.outputs['Denoising Albedo'],d.inputs['Albedo'])
            f.file_slots.new(f'{vl.name}_{g}_');T.links.new(d.outputs[0],f.inputs[-1])
        for s,q in(('Alpha','ALPHA'),('Depth','Z'),('Denoising Normal','NORMAL'),('Denoising Albedo','ALBEDO')): f.file_slots.new(f'{vl.name}_{q}_');T.links.new(n.outputs[s],f.inputs[-1])
    bpy.ops.render.render()
    m=cam.matrix_world;json.dump({'loc':list(cam.location),'mat':[list(x) for x in m],'lens':c.lens,'sensor':36,'fit':c.sensor_fit,'res':[S.render.resolution_x,S.render.resolution_y],'lampadas':[[-SB[0],SB[1],SB[2]],[0,.55,3.0],[SB[0],SB[1],SB[2]]],'tv':[0,PY-.075,TVZ,LW/2,LW*.28125]},open(OUT+'/cam.json','w'))