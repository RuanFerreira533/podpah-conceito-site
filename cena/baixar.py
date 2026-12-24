"""Baixa do Poly Haven (CC0) os modelos e texturas da cena. Uso: python cena/baixar.py"""
import json,urllib.request as u,pathlib,sys
from concurrent.futures import ThreadPoolExecutor as P
R=pathlib.Path(__file__).parent.parent/'assets'
M='boombox spray_paint_bottles spray_paint_bottles_02 dirty_football gamepad television_02 vintage_video_camera Camera_01 cassette_player Megaphone_01 marble_bust_01 book_encyclopedia_set_01 decorative_book_set_01 potted_plant_02 potted_plant_04 garden_gnome alarm_clock_01 lion_head Ukulele_01 brass_goblets plastic_crate_01 rubber_duck_toy WetFloorSign_01 vintage_suitcase modified_thermos gaming_console horse_statue_01 round_spectacles football portable_cassette_player concrete_cat_statue bull_head chess_set potted_plant_01 Television_01 mantel_clock_01 bronze_shark_statue bronze_whale_statue carved_wooden_elephant horse_head gothic_statue american_football baseball_01 ClassicConsole_01 classic_laptop vintage_telephone_wall_clock metal_toolbox treasure_chest old_gas_mask filmstrip_projector_8mm katana_stand_01 retro_multimeter vintage_microscope standing_picture_frame_01 standing_picture_frame_02 calathea_orbifolia_01 vintage_binocular dartboard ammo_box ceramic_vase_01'.split()
T='brick_wall_001 red_brick wood_table_worn dark_wooden_planks smooth_concrete_floor concrete_wall_008 beige_wall_001 oak_veneer_01 laminate_floor_02 plank_flooring_02 grey_plaster_02 scuffed_cement oak_veneer_03 wood_table_001'.split()
def g(x):
    return u.urlopen(u.Request(x,headers={'User-Agent':'studio-assets'}),timeout=60).read()
def s(p,url,n):
    if p.exists() and p.stat().st_size==n: return
    p.parent.mkdir(parents=True,exist_ok=True);b=g(url);assert len(b)==n,p;p.write_bytes(b)
def m(n):
    f=json.loads(g(f'https://api.polyhaven.com/files/{n}'))
    if 'gltf' not in f: print('sem gltf:',n);return
    f=f['gltf']['1k']['gltf'];d=R/'modelos'/n
    s(d/f'{n}.gltf',f['url'],f['size'])
    for k,v in f['include'].items():
        q=(d/k).resolve();assert d.resolve() in q.parents;s(q,v['url'],v['size'])
def t(n):
    print(n)
    f=json.loads(g(f'https://api.polyhaven.com/files/{n}'))
    for k,o in(('Diffuse','cor'),('nor_gl','normal'),('Rough','rugosidade'),('Displacement','relevo')):
        e=f[k]['2k']['jpg'];s(R/'texturas'/f'{n}_{o}.jpg',e['url'],e['size'])
with P(8) as p: list(p.map(m,M));list(p.map(t,T))
print('ok',sum(x.stat().st_size for x in R.rglob('*') if x.is_file())//2**20,'MB')
