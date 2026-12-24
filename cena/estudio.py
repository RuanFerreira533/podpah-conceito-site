"""Cena do estudio. blender -b --factory-startup -P cena/estudio.py -- <h|v> <escala%> <amostras> <saida> [camadas]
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
LOUCA=mat('louca',(.02,.02,.022),.12);CAFE=mat('cafe',(.03,.012,.005),.05);PAPEL=mat('papel',(.72,.69,.62),.9);TETO=mat('teto',(.012,.012,.014),.85);LATAO=mat('latao',(.75,.5,.18),.25,1)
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
# ---------- sala
PY=3.3
caixa('parede',(0,PY+.1,1.8),(14,.2,3.8),TIJ,'FUNDO',0);caixa('cim_e',(-3.4,PY-.02,1.8),(3.2,.06,3.8),CIM,'FUNDO',0);XD=1.92;PD=2.72;caixa('cim_d',(XD+2,PD+.3,1.8),(4,.6,3.8),CIM,'FUNDO',.006);caixa('chao',(0,0,-.05),(14,10,.1),CON,'FUNDO',0);caixa('teto',(0,0,3.75),(14,10,.1),TETO,'FUNDO',0)
for x in(-5.2,5.2): caixa('lado',(x,0,1.8),(.2,10,3.8),TETO,'FUNDO',0)
for y in(-.4,1.4,2.8): caixa('viga',(0,y,3.55),(12,.1,.2),TETO,'FUNDO')
tubo('duto',[(-5,2.2,3.35),(5,2.2,3.35)],.13,ACO,'FUNDO')
tubo('eletroduto',[(-2.05,PY-.03,3.7),(-2.05,PY-.03,2.95),(2.05,PY-.03,2.95),(2.05,PY-.03,3.7)],.012,ACO,'FUNDO')
# ---------- estante
EY=PY-.27;PR=.42;ZS=[.12,.78,1.36,1.94,2.52]
def estante(x0,x1,n,zs):
    for i in range(n+1):
        x=x0+(x1-x0)*i/n
        for y in(EY-PR/2,EY+PR/2): caixa('poste',(x,y,1.33 if len(zs)>2 else zs[-1]/2),(.032,.032,2.66 if len(zs)>2 else zs[-1]),ACO,'FUNDO')
    for z in zs:
        caixa('prat',((x0+x1)/2,EY,z),(x1-x0+.03,PR,.034),MADE,'FUNDO',.004)
        if z>.5:
            caixa('aba',((x0+x1)/2,EY-PR/2-.004,z-.012),(x1-x0+.03,.012,.06),ACO,'FUNDO',.002)
            for i in range(n):
                w=(x1-x0)/n;l=luz('led','AREA',(x0+w*(i+.5),EY-PR/2+.03,z-.03),13,(1,.66,.4),'PRAT',.05,(x0+w*(i+.5),EY+.12,z-.55));l.data.shape='RECTANGLE';l.data.size=w-.12;l.data.size_y=.02;l.data.volume_factor=0
estante(-4.35,-1.9,2,ZS);estante(-1.87,1.88,3,ZS[:2])
def obj(n,x,z,rot=0,esc=1,y=None,c='FUNDO',prat=True,incl=0):
    antes=set(D.objects);bpy.ops.import_scene.gltf(filepath=str(R/f'assets/modelos/{n}/{n}.gltf'));novos=[o for o in D.objects if o not in antes]
    bpy.context.view_layer.update();ms=[o for o in novos if o.type=='MESH'];ps=[o.matrix_world@Vector(q) for o in ms for q in o.bound_box]
    mi=Vector([min(p[i] for p in ps) for i in range(3)]);ma=Vector([max(p[i] for p in ps) for i in range(3)])
    e=D.objects.new('g_'+n,None);COL[c].objects.link(e);T=Matrix.Translation(-Vector(((mi.x+ma.x)/2,(mi.y+ma.y)/2,mi.z)))
    for o in novos:
        por(o,c)
        if o.parent is None: o.matrix_world=T@o.matrix_world;o.parent=e
    e.location=(x,EY-.03 if y is None else y,z+(.017 if prat else 0));e.rotation_euler=(incl,0,math.radians(rot));e.scale=(esc,)*3
    print('OBJ',n,[round(v,2) for v in(ma-mi)]);return e
z=ZS
def boneco(x,zz,cor,esc=1,rot=0,cab=None,y=None,tipo=0):
    m=mat('toy',cor,.22,0,Coat_Weight=.5);k=mat('toy2',cab or (.02,.02,.022),.25,0,Coat_Weight=.5);e=D.objects.new('toy',None);COL['FUNDO'].objects.link(e);e.location=(x,EY-.05 if y is None else y,zz+.017);e.rotation_euler=(0,0,math.radians(rot));e.scale=(esc,)*3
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
# topo
obj('Ukulele_01',-4.12,z[4],10,1,incl=-.1);obj('vintage_suitcase',-3.5,z[4],4,.5);obj('garden_gnome',-3.02,z[4],-12,.75);obj('plastic_crate_01',-2.66,z[4],8,.95);obj('dirty_football',-2.66,z[4]+.19,30,1);obj('potted_plant_02',-2.13,z[4],0,.9)
# 4a
obj('boombox',-2.42,z[3],6,.95);obj('horse_statue_01',-2.02,z[3],-30,1.2);boneco(-3.02,z[3],RED,1.5,12);obj('book_encyclopedia_set_01',-3.5,z[3],0,.8);obj('alarm_clock_01',-3.83,z[3],15,1.3);obj('Camera_01',-4.1,z[3],-20,1.5);cx(0,-3.22,z[3],8,.95,.06)
# 3a
obj('television_02',-3.92,z[2],10,.98);obj('rubber_duck_toy',-3.47,z[2],-22,.95);cx(3,-3.24,z[2],-6,1.1,.07);obj('football',-2.92,z[2],0,.8);boneco(-2.62,z[2],GRN,1.3,-12,WHT,tipo=2);cx(1,-2.4,z[2],5,1.05,.05);obj('Megaphone_01',-2.1,z[2],-35,.85)
# 2a
obj('lion_head',-3.95,z[1],18,.95);obj('chess_set',-3.45,z[1],15,.62);obj('spray_paint_bottles_02',-3.02,z[1],20,1.35);obj('Television_01',-2.62,z[1],-8,.74);boneco(-2.17,z[1],BLU,1.45,-14,YEL)
# embaixo do letreiro
obj('book_encyclopedia_set_01',-1.5,z[1],0,.72);obj('marble_bust_01',-1.02,z[1],30,.82);obj('portable_cassette_player',-.62,z[1],0,1.3);obj('cassette_player',-.22,z[1],-12,1.3);obj('gaming_console',.12,z[1],-14,.95);obj('spray_paint_bottles',.45,z[1],0,1.25);obj('vintage_video_camera',.72,z[1],25,1.4);obj('alarm_clock_01',.95,z[1],-12,1.35);obj('potted_plant_04',1.2,z[1],0,1.1);obj('brass_goblets',1.55,z[1],-20,.95)
OURO=mat('ouro',(.9,.55,.16),.2,1)
for i,(x,mt) in enumerate(((-.05,OURO),(.34,CROMO))):
    q=quadro('placa',(x+.62,EY+.1,z[1]+.017+.15),.36,.27,mt,'FUNDO',(-.12,0,0),.02,(PRETO,.03));u=malha('play',[(-.035,-.006,-.045),(-.035,-.006,.045),(.05,-.006,0)],[(0,2,1)],PRETO,'FUNDO');u.parent=q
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
skate(0,-1.62,PY-.12,z[1]+.02,.03,.08)
nar=quadro('noar',(-1.45,PY-.07,2.78),.5,.178,arte('noar',.4,2.6),'FUNDO',(0,0,0),.06,(ACO,.018));grupo(nar,'PRAT')
# TV amarela na parede de cimento
TVX,TVZ=2.86,1.88;tv=quadro('tv',(TVX,PD-.07,TVZ),1.36,.765,arte('tela',.12,1.5),'FUNDO',(0,0,0),.045,(PRETO,.012));grupo(tv,'PRAT')
# cortina preta plissada
v=[];n=420;h=26
for i in range(n+1):
    s=i/n;x=3.82+s*1.9;fz=.075*math.sin(s*62+1.3*math.sin(s*9))+.02*math.sin(s*147)
    for j in range(h+1): g_=j/h;v.append((x+.012*math.sin(s*40+g_*5),1.72+s*.1+fz*(.72+.28*(1-g_))+.012*math.sin(g_*9+s*20),.02+g_*3.5))
co=malha('cortina',v,[(i*(h+1)+j,(i+1)*(h+1)+j,(i+1)*(h+1)+j+1,i*(h+1)+j+1) for i in range(n) for j in range(h)],ruido(mat('veludo',(.012,.012,.014),.85,0,Sheen_Weight=.35),700,.3,.0008),'FUNDO',True)
# cadeiras de tela atras da mesa
def cadeira(x,y,rot):
    e=D.objects.new('cad',None);COL['FUNDO'].objects.link(e);e.location=(x,y,0);e.rotation_euler=(0,0,rot);w,hh=.23,.3
    pr=[(w*(abs(math.cos(a))**.45)*(1 if math.cos(a)>0 else -1),.05*math.cos(a)**2*-1,.78+hh*(abs(math.sin(a))**.5)*(1 if math.sin(a)>0 else -1)) for a in[math.tau*i/64 for i in range(65)]]
    tubo('aro',pr,.013,PRETO,'FUNDO').parent=e
    for i in range(-10,11):
        x_=i*w/10.6;L_=hh*(1-abs(x_/w)**4)**.25;tubo('fio',[(x_,-.05*(x_/w)**2,.78-L_),(x_,-.05*(x_/w)**2-.012,.78),(x_,-.05*(x_/w)**2,.78+L_)],.0028,PRETO,'FUNDO',seg=2).parent=e
    for i in range(-9,10):
        z_=i*hh/9.6;L_=w*(1-abs(z_/hh)**4)**.25;tubo('fio',[(-L_,-.05,.78+z_),(0,0,.78+z_),(L_,-.05,.78+z_)],.002,PRETO,'FUNDO',True,seg=1).parent=e
caixa('perfil',(XD-.012,PD+.29,1.8),(.02,.6,3.8),ACO,'FUNDO',.003)
cadeira(-1.0 if LAY!='v' else -.62,.32,.25);cadeira(1.02 if LAY!='v' else .66,.36,-.3)
# ---------- letreiro
LG=json.load(open(R/'cena/logo.json'));LARG=3.05;LX,LZ=0,2.0;LY=PY-.13
def chapa(cs,esp,m,nome,y,recuo=0):
    cu=D.curves.new(nome,'CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=esp;cu.offset=recuo
    for c in cs:
        s=cu.splines.new('POLY');s.points.add(len(c['pontos'])-1);s.use_cyclic_u=True
        for b,(px,pz) in zip(s.points,c['pontos']): b.co=(px*LARG,pz*LARG,0,1)
    o=D.objects.new(nome,cu);cu.materials.append(m);COL['FUNDO'].objects.link(o);o.location=(LX,y,LZ);o.rotation_euler=(math.pi/2,0,0);return o
ord_=sorted(LG,key=lambda c:-c['area']);let=ord_[2:]
chapa(let,.03,ACO,'letra_caixa',LY,.004);NEO=emis('neon',AMAR,5.2);grupo(chapa(let,.004,NEO,'letra_face',LY-.031,-.004),'NEON')
grupo(chapa(let,.002,emis('halo',AMAR,9),'letra_halo',PY-.05,-.012),'NEON')
el=ord_[0];ra=(max(p[0] for p in el['pontos'])-.006)*LARG;rb=(max(p[1] for p in el['pontos'])-.006)*LARG;cz=sum((max(q),min(q))[0]+min(q) for q in [[p[1] for p in el['pontos']]])/2*LARG
eli=lambda e=0,y=LY-.03:[(LX+(ra+e)*math.cos(a),y,LZ+cz+(rb+e)*math.sin(a)) for a in[math.tau*i/160 for i in range(161)]]
grupo(tubo('neon_elipse',eli(),.0125,emis('tubo',(1,.6,.06),17),'FUNDO'),'NEON')
for i in range(8):
    a=math.tau*(i+.5)/8;p=(LX+ra*math.cos(a),LY-.03,LZ+cz+rb*math.sin(a));tubo('presilha',[p,(p[0],PY,p[2])],.007,CROMO,'FUNDO')
# ---------- mesa
TY,TZ=(-1.5 if LAY=='v' else -.95),.76
pr=2.7 if LAY=='v' else 1.5;bd=[]
def onda(s,f_): return .028*math.sin(s*3.1+f_)+.014*math.sin(s*8.3+f_*2)+.006*math.sin(s*21+f_*3)
for i in range(121): s=-1.87+3.74*i/120;bd.append((s,TY+pr/2+onda(s,1),0))
for i in range(121): s=1.87-3.74*i/120;bd.append((s,TY-pr/2+onda(s,4),0))
nb=len(bd);an=[(0,0),(.012,-.008),(.02,-.028),(.008,-.05),(-.02,-.062)];v=[]
for e_,dz in an:
    for x,y,_ in bd: v.append((x+(e_ if x>1.86 else -e_ if x<-1.86 else 0),y+(e_ if y>TY else -e_),TZ+dz))
f=[tuple(range(nb))[::-1]]+[(k*nb+i,k*nb+(i+1)%nb,(k+1)*nb+(i+1)%nb,(k+1)*nb+i) for k in range(len(an)-1) for i in range(nb)]
tp=malha('tampo',v,f,MADM,'FRENTE');MADM.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=.16;MADM.node_tree.nodes['Principled BSDF'].inputs['Coat Roughness'].default_value=.34
caixa('saia',(0,TY,TZ-.09),(3.3,pr-.4,.05),ACO,'FRENTE')
for x in(-1.5,1.5):
    for y in(-.42,.42): caixa('pe',(x,TY+y,.34),(.07,.07,.68),ACO,'FRENTE')
# ---------- microfone dinamico em braco articulado (eixo local +X = frente)
def microfone(pos,rz,ry,base,cot,c='FRENTE'):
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
    b=Vector(base);co=Vector(cot);pe=Vector((ap.x,ap.y,TZ+.085));tubo('haste',[ap,pe+Vector((0,0,.01))],.006,CROMO,c)
    co.z=pe.z+.0
    def barra(a,e_,dz):
        d=e_-a;o=caixa('barra',(0,0,0),(d.length+.03,.036,.022),ACO,c,.005);o.matrix_world=Matrix.Translation((a+e_)/2+Vector((0,0,dz)))@Matrix.Rotation(math.atan2(d.y,d.x),4,'Z');k=caixa('canaleta',(0,0,0),(d.length*.72,.014,.0018),BORR,c,.0005);k.matrix_world=Matrix.Translation((a+e_)/2+Vector((0,0,dz+.0115)))@Matrix.Rotation(math.atan2(d.y,d.x),4,'Z')
    barra(Vector((b.x,b.y,pe.z)),co,-.026);barra(co,pe,0)
    for p_,h0,h1 in((pe,-.016,.02),(co,-.045,.018),(Vector((b.x,b.y,pe.z)),-.045,-.008)): torno('junta',[(0,h1),(.0215,h1),(.0235,h1-.002),(.0235,h0+.002),(.0215,h0),(0,h0)],PRETO,c,56,p_)
    torno('base',[(0,.05),(.0155,.05),(.0155,.012),(.034,.010),(.036,.007),(.036,0),(0,0)],ACO,c,56,b)
    tr=M@X@Vector((0,0,fim-.06));dv=(M@X@Vector((0,0,-1)).to_4d()).to_3d()-M.to_translation();tubo('cabo',[tr,tr+dv*.03,(tr+dv*.05+pe)/2+Vector((.01,.02,-.015)),pe+(co-pe)*.12+Vector((0,0,.022)),pe+(co-pe)*.5+Vector((0,0,.0145)),co+Vector((0,0,.024)),(co+Vector((b.x,b.y,pe.z)))/2+Vector((0,.02,.0)),b+Vector((.02,.05,.03)),b+Vector((.1,.2,.004))],.0032,BORR,c,True)
r=math.radians
V=LAY=='v'
if not V:
    microfone((-.60,-1.42,1.06),r(28),r(-52),(-1.45,-.75,TZ),(-1.12,-1.2,0));microfone((.70,-1.28,1.04),r(152),r(-50),(1.5,-.62,TZ),(1.18,-1.02,0))
else:
    microfone((-.25,-2.1,1.07),r(28),r(-52),(-.95,-1.35,TZ),(-.62,-1.8,0));microfone((.29,-1.85,1.04),r(152),r(-50),(1.0,-1.1,TZ),(.7,-1.55,0))
# ---------- em cima da mesa
def caneca(x,y,a):
    torno('caneca',[(0,.006),(.034,.006),(.038,.012),(.038,.092),(.0395,.094),(.041,.092),(.041,.008),(.038,0),(0,0)],LOUCA,'FRENTE',72,(x,y,TZ));torno('cafe',[(0,.078),(.038,.078)],CAFE,'FRENTE',48,(x,y,TZ))
    tubo('alca',[(x+math.cos(a)*(.04+.026*math.sin(t)),y+math.sin(a)*(.04+.026*math.sin(t)),TZ+.05+.03*math.cos(t)) for t in[math.pi*i/12 for i in range(13)]],.0052,LOUCA,'FRENTE')
def fone(x,y,rot):
    M=Matrix.Translation((x,y,TZ))@Matrix.Rotation(rot,4,'Z')
    arc=[(.082*math.cos(a),.018+.10*math.sin(a),.03+.012*math.sin(a)) for a in[math.pi*i/24 for i in range(25)]]
    for w,mt,dz in((.0075,PRETO,0),(.0035,CROMO,.009)): tubo('tiara',[(p[0]*(1+dz),p[1],p[2]+dz) for p in arc],w,mt,'FRENTE').matrix_world=M
    for s in(-1,1):
        q=torno('concha',[(0,.03),(.03,.03),(.037,.026),(.039,.018),(.039,.008),(.036,0),(0,0)],FOSCO,'FRENTE',56);q.matrix_world=M@Matrix.Translation((s*.082,0,.042))@Matrix.Rotation(s*math.pi/2,4,'Y')
        t=torno('almofada',[(.018+.0,-.004)]+[(.028+.012*math.cos(a),-.008+.011*math.sin(a)) for a in[math.pi*2*i/20 for i in range(21)]],BORR,'FRENTE',56);t.matrix_world=M@Matrix.Translation((s*.082,0,.042))@Matrix.Rotation(s*math.pi/2,4,'Y')
    tubo('fio',[M@Vector(p) for p in((.09,-.03,.012),(.13,-.09,.005),(.05,-.14,.005),(.16,-.18,.005),(.3,-.1,.005))],.0022,BORR,'FRENTE',True)
q=.42 if V else 1
ky=.5 if V else 0
def copo(x,y,nv):
    torno('copo',[(0,.0),(.031,.0),(.033,.002),(.0385,.098),(.0382,.0995),(.0368,.0995),(.0364,.098),(.0312,.012),(.029,.009),(0,.009)],VIDRO,'FRENTE',80,(x,y,TZ+.0005));torno('liq',[(0,.0095),(.0288,.0095),(.0311,.0125),(.0311+nv*.062,nv),(0,nv)],BEB,'FRENTE',80,(x,y,TZ+.0005))
copo(-.34*q,TY+.4+ky,.062);copo(.52*q+.04,TY+.5+ky,.045);copo(-.52*q,TY+.56+ky,.03);fone(.6*q,TY+.1+ky,.5)
torno('rolo',[(.038,0),(.038,.048),(.041,.048),(.041,.0475),(.062,.0475),(.0625,.047),(.0625,.001),(.062,0),(.038,0)],mat('rolo',AMAR,.32,Coat_Weight=.4),'FRENTE',96,(.16*q-.02,TY+.38+ky,TZ))
for i,(x,y,a) in enumerate(() if LAY=='v' else ((.27*q,TY+.06+ky,-.25),(.285*q,TY+.07+ky,-.12))): quadro('papel',(x,y,TZ+.0025+i*.001),.21,.297,arte('pauta',.85),'FRENTE',(-math.pi/2,0,a))
tubo('caneta',[(.25*q,TY+ky,TZ+.008),(.34*q,TY+.1+ky,TZ+.008)],.0045,LATAO,'FRENTE')
# ---------- luminarias
LX_=[-1.36,.05,1.42] if not V else [-.5,.06,.6];LY_=[-.25,.95,-.05] if not V else [-1.0,.7,-.6];LZ_=[2.02,2.62,2.06] if not V else [2.08,2.82,2.2]
for i,(x,y,zz) in enumerate(zip(LX_,LY_,LZ_)):
    g=f'L{i+1}';ex=[(.017,.135),(.03,.13),(.034,.105),(.06,.095),(.115,.06),(.158,.005),(.17,-.05),(.174,-.055)]
    torno('cupula',ex+[(.171,-.057),(.166,-.05),(.154,.003),(.112,.055),(.058,.089),(.03,.095)],FOSCO,'FRENTE',96,(x,y,zz))
    torno('dentro',[(.1655,-.0495),(.1535,.0025),(.1115,.0545),(.0575,.0885),(.0,.09)],mat('esmalte',(.8,.72,.58),.35),'FRENTE',96,(x,y,zz))
    tubo('fiolamp',[(x,y,zz+.13),(x,y,3.7)],.004,BORR,'FRENTE');torno('soquete',[(0,.09),(.018,.09),(.018,.045),(0,.045)],LATAO,'FRENTE',32,(x,y,zz))
    grupo(torno('bulbo',[(0,-.052)]+[(.031*math.sin(a),-.021-.031*math.cos(a)) for a in[math.pi*k/16 for k in range(1,13)]]+[(.014,.03),(.014,.046)],emis('bulbo',(1,.62,.28),60),'FRENTE',40,(x,y,zz)),g)
    luz('spot'+g,'SPOT',(x,y,zz-.06),330 if i!=1 else 260,(1,.66,.36),g,.03,(x+(0,0,0)[i],y+.02,0),spot_size=r(112),spot_blend=.55,volume_factor=2.6)
# ---------- fitas presas no cenario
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
FT=[mfita(k) for k in(1,2,3)];fr=EY-PR/2-.035
x0,x1=XD+.0,4.7
for k,(za,zb,ti) in enumerate(((2.86,2.62,0),(2.52,2.74,1),(2.36,2.30,2),(1.52,1.30,1),(1.30,1.46,0),(1.12,1.02,2),(.86,1.10,1),(.72,.62,0))):
    FITA=FT[ti];fita((x0,0,za),(x1,0,zb),PD-.006-k*.0012,PD-.006-k*.0012,.115,u0=k*.37)
FITA=FT[1];fita((-4.5,0,2.02),(-1.88,0,2.62),fr,fr,.1,u0=.1);FITA=FT[0];fita((-4.5,0,1.62),(-1.86,0,.98),fr-.012,fr-.012,.1,u0=.4)
# ---------- luz de apoio e ar
luz('lavaD','AREA',(3.0,1.6,3.3),26,(1,.72,.45),'L3',.6,(3.0,2.8,1.4),volume_factor=0);luz('lavaE','AREA',(-3.0,1.6,3.3),20,(1,.72,.45),'L1',.6,(-3.0,3,1.4),volume_factor=0)
luz('fill','AREA',(-2.4,-3.2,3.1),85,(.6,.72,1),'FILL',2.2,(0,1,1),volume_factor=0);kx=.72 if V else 1;my=-1.9 if V else -1.25
luz('contra','AREA',(2.3*kx,my+1.5,2.2),48,(1,.74,.48),'L3',.35,(.5*kx,my,1.1),volume_factor=0);luz('contra1','AREA',(-2.3*kx,my+1.5,2.2),48,(1,.74,.48),'L1',.35,(-.5*kx,my,1.1),volume_factor=0)
ar=caixa('ar',(0,0,1.85),(10,6.5,3.6),D.materials.new('ar'),'AR',0);m=ar.data.materials[0];m.use_nodes=True;t=m.node_tree;t.nodes.clear();v_=t.nodes.new('ShaderNodeVolumeScatter');v_.inputs['Density'].default_value=.016;v_.inputs['Anisotropy'].default_value=.35;o_=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(v_.outputs[0],o_.inputs['Volume'])
w=D.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(0,0,0,1)
# ---------- camera
c=D.cameras.new('cam');cam=D.objects.new('cam',c);S.collection.objects.link(cam);S.camera=cam
if not V: cam.location=(0,-3.0,1.2);alvo=(0,3,1.6);c.lens=27;S.render.resolution_x,S.render.resolution_y=2400,1350
else: cam.location=(0,-3.6,1.26);alvo=(0,3,1.5);c.lens=30;c.sensor_fit='VERTICAL';c.sensor_height=36;S.render.resolution_x,S.render.resolution_y=1240,2200
cam.rotation_euler=(Vector(alvo)-cam.location).to_track_quat('-Z','Y').to_euler();c.dof.use_dof=True;c.dof.focus_distance=4.6;c.dof.aperture_fstop=1.7;c.dof.aperture_blades=7
if 'busto' in A: cam.location=(-2.9,.4,1.85);cam.rotation_euler=(Vector((-3.1,3,1.72))-cam.location).to_track_quat('-Z','Y').to_euler();c.lens=38;c.dof.use_dof=False
if 'mic' in A: cam.location=(.35,-2.2,1.2);cam.rotation_euler=(Vector((.74,-1.24,1.0))-cam.location).to_track_quat('-Z','Y').to_euler();c.lens=60;c.dof.focus_distance=1.3;c.dof.aperture_fstop=4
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
    m=cam.matrix_world;json.dump({'loc':list(cam.location),'mat':[list(x) for x in m],'lens':c.lens,'sensor':36,'fit':c.sensor_fit,'res':[S.render.resolution_x,S.render.resolution_y],'lampadas':list(zip(LX_,LY_,LZ_)),'logo':[LX,LY,LZ+cz,ra,rb]},open(OUT+'/cam.json','w'))
