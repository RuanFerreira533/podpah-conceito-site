import re
P='C:/WEB-STUDIO/WORKSPACES/podpah-conceito/cena/sala.py';src=open(P,encoding='utf-8').read()
src=src.replace("pathlib.Path(__file__)","pathlib.Path(%r)"%P)
exec(src[:src.index("r=math.radians;V=")]);r=math.radians;TZ=.76
i=src.index("def cabeca");j=src.index("def suporte");exec(src[i:j]);
i=src.index("def obj(");j=src.index("def boneco");EY=0;exec(src[i:j].split('\nz=ZS')[0])
OUT_=sys.argv[-1]
S.render.engine='CYCLES';cy=S.cycles;p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
for d in p.devices: d.use=d.type=='OPTIX'
cy.device='GPU';cy.samples=48;cy.use_denoising=True;S.render.film_transparent=True;S.render.resolution_x=S.render.resolution_y=1000;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - High Contrast'
w=D.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.35,.38,1)
c=D.cameras.new('c');cam=D.objects.new('c',c);S.collection.objects.link(cam);S.camera=cam;c.lens=70
L1=luz('k','AREA',(0,0,0),1,(1,.96,.9),'',1);L2=luz('r','AREA',(0,0,0),1,(1,1,1),'',.6)
def foto(nome,az=-28,el=14):
    bpy.context.view_layer.update();ps=[o.matrix_world@Vector(q) for o in D.objects if o.type in('MESH','CURVE') for q in o.bound_box]
    mi=Vector([min(q[i] for q in ps) for i in range(3)]);ma=Vector([max(q[i] for q in ps) for i in range(3)]);ce=(mi+ma)/2;R_=(ma-mi).length/2
    d=Vector((math.sin(r(az))*math.cos(r(el)),-math.cos(r(az))*math.cos(r(el)),math.sin(r(el))));cam.location=ce+d*R_/math.sin(math.atan(18/70))*1.0;cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
    for l,v,e in((L1,Vector((-1.2,-1.2,1.6)),260),(L2,Vector((1.8,.6,.8)),160)): l.location=ce+v*R_*2.2;l.data.energy=e*R_*R_;l.data.size=R_*1.6;l.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler()
    S.render.filepath=f'{OUT_}/{nome}.png';S.render.image_settings.color_mode='RGBA';bpy.ops.render.render(write_still=True)
    for o in list(D.objects):
        if o not in(cam,L1,L2): D.objects.remove(o,do_unlink=True)
for n,rot,az in(('boombox',0,-24),('Megaphone_01',-90,-20),('football',0,0),('marble_bust_01',0,-25),('portable_cassette_player',0,-15),('Television_01',0,-25),('spray_paint_bottles_02',0,-10),('lion_head',0,-20),('american_football',0,0),('brass_goblets',0,0)): obj(n,0,0,rot,1,0);foto(n,az)
cabeca((0,0,1),r(200),r(-60),'FRENTE');foto('mic',0,5)
