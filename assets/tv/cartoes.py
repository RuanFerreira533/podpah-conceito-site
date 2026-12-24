# desenha os cartoes dos canais e o destaque da dupla (navegador -> webp)
import base64, io, os, sys
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.abspath(__file__));P=R+'/../../site/public/'
G=base64.b64encode(open(R+'/../texturas/scuffed_cement_cor.jpg','rb').read()).decode()
CO='<path d="M4 34 0 8l14 13L24 0l9 20L50 6l-5 28Z" fill="none"/>'
# nome, fundo, letra, detalhe, tamanho, desenho (100x100)
C=[
 ('tv','Podpah','#ffca22','#100e15','#100e15',150,'<circle cx="50" cy="50" r="46" fill="none"/><circle cx="50" cy="50" r="37" fill="none"/><path d="M50 18a13 13 0 0 1 13 13v18a13 13 0 0 1-26 0V31a13 13 0 0 1 13-13Z" fill="currentColor"/><path d="M29 46a21 21 0 0 0 42 0M50 67v14M36 82h28" fill="none"/>'),
 ('cortes','Cortes','#2a282d','#f4efe4','#f4efe4',150,'<circle cx="20" cy="24" r="13" fill="none"/><circle cx="20" cy="76" r="13" fill="none"/><path d="M31 32 92 78M31 68 92 22" fill="none"/>'),
 ('quebrada','Quebrada<br>F.C.','#5b21a8','#f4efe4','#ffca22',112,'<path d="M2 92V60h16V44h20v16h8V30h22v24h12V42h18v50" fill="none"/><path d="M26 54v0M56 42v0M56 56v0M88 56v0M10 74v0M34 74v0M70 74v0" fill="none" stroke-width="7"/>'),
 ('rango','Rango<br>Brabo','#b3200f','#ffa51f','#ffca22',124,'<path d="M10 42C12 14 88 14 90 42ZM8 54q10 9 21 0t21 0 21 0 21 0M12 66h76M12 74h76q0 14-14 14H26q-14 0-14-14Z" fill="none"/><path d="M34 30v0M50 25v0M66 30v0" fill="none" stroke-width="6"/>'),
 ('podcast','Podpah<br>Podcast','#17151b','#ffca22','#f4efe4',108,'<path d="M10 62V50a40 40 0 0 1 80 0v12" fill="none"/><path d="M10 56h13v32H10ZM77 56h13v32H77Z" fill="currentColor"/>'),
 ('visita','Podpah<br>Visita','#0b6b3f','#f4efe4','#ffca22',116,'<path d="M6 50 50 12l44 38M18 42v48h64V42M42 90V62h18v28" fill="none"/>'),
 ('aldeia','Batalha<br>da Aldeia','#d98a00','#100e15','#100e15',104,'<path d="M20 90 58 40M12 82l14 14M52 30a18 18 0 0 1 26 26L60 58 50 46Z" fill="none"/><path d="M84 14l8-8M90 26h9M72 10V1" fill="none"/>'),
 ('paquera','Podpaquera','#c41c4c','#f4efe4','#f4efe4',98,'<path d="M50 88C4 56 4 20 28 16c12-2 20 8 22 16 2-8 10-18 22-16 24 4 24 40-22 72Z" fill="none"/>'),
 ('falha','Falha de<br>Cobertura','#23344a','#f4efe4','#ffca22',100,'<path d="M6 20h88v58H6ZM30 92h40" fill="none"/><path d="M30 34l40 30M70 34 30 64" fill="none"/>'),
 ('x1','Liga X1','#1546c9','#ffca22','#f4efe4',140,'<circle cx="50" cy="50" r="42" fill="none"/><path d="M50 32l17 12-6 20H39l-6-20ZM50 32V8M67 44l23-8M61 64l14 20M39 64 25 84M33 44l-23-8" fill="none"/>'),
 ('cozinha','O Brabo<br>da Cozinha','#17151b','#ff7a2e','#f4efe4',98,'<path d="M26 60C4 58 4 30 26 32 30 8 70 8 74 32c22-2 22 26 0 28v28H26Z" fill="none"/><path d="M26 76h48" fill="none"/>'),
 ('regaca','Bate ou<br>Regaça','#d43d0a','#f4efe4','#100e15',114,'<path d="M30 74C10 60 14 18 46 16c34-2 46 28 32 50l-6 10ZM30 74h42v16H30ZM34 44c10-8 24-4 22 8" fill="none"/>'),
]
def html(i,c,W=720,H=500):
    f,n,bg,le,de,t,d=c
    return f'''<style>@import url('https://fonts.googleapis.com/css2?family={FONTE.replace(" ","+")}&display=block');
    *{{margin:0}}body{{width:{W}px;height:{H}px;overflow:hidden;position:relative}}.b{{position:absolute;inset:0;background:{bg}}}
    .g{{position:absolute;inset:0;background:url(data:image/jpeg;base64,{G}) {i*137%600}px {i*211%500}px/900px;mix-blend-mode:multiply;opacity:{.42 if le=='#100e15' else .8};filter:grayscale(1) contrast(2.4) brightness(1.5)}}
    .s{{position:absolute;inset:0;background:radial-gradient(75% 85% at 50% 45%,transparent 40%,{'#7a4a0066' if le=='#100e15' else '#0009'})}}
    .c{{position:absolute;inset:-14px 0 58px;scale:.9;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;filter:url(#r)}}
    svg.d{{width:{150 if '<br>' in n else 200}px;height:{150 if '<br>' in n else 200}px;stroke:{de};color:{de};stroke-width:6;stroke-linecap:round;stroke-linejoin:round;overflow:visible;rotate:{(-6,5,0,-4,0,3,0,-7,2,8,-4,6)[i]}deg}}
    b{{font:400 {t}px/.92 '{FONTE}';text-transform:uppercase;text-align:center;color:{le};rotate:-5deg;letter-spacing:.01em}}
    svg.k{{position:absolute;right:44px;top:40px;width:74px;stroke:{de};stroke-width:4;opacity:.75;rotate:9deg;stroke-linejoin:round;overflow:visible}}
    svg.u{{width:250px;height:26px;stroke:{de};stroke-width:8;fill:none;stroke-linecap:round;rotate:-4deg;margin-top:2px}}</style>
    <svg width=0 height=0 style="position:absolute"><filter id=r><feTurbulence type=fractalNoise baseFrequency=".055" numOctaves=3 seed={i+3} /><feDisplacementMap in=SourceGraphic scale=6 result=a /><feTurbulence type=fractalNoise baseFrequency='.006 .22' numOctaves=2 seed={i+9} /><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -11 8.1' result=m /><feComposite in=a in2=m operator=in /></filter></svg>
    <div class=b></div><div class=g></div><div class=s></div><div class=c><svg class=d viewBox="0 0 100 100">{d}</svg><b>{n}</b><svg class=u viewBox="0 0 250 26"><path d="M4 12C80 2 170 2 246 6M60 22c50-8 100-9 150-8"/></svg></div>{'' if i%3 else f'<svg class=k viewBox="0 0 50 34">{CO}</svg>'}'''
FONTE=sys.argv[2] if len(sys.argv)>2 else 'Knewave'
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge');g=b.new_page(viewport={'width':720,'height':500});F=[]
    for i,c in enumerate(C):
        g.set_content(html(i,c),wait_until='networkidle');g.evaluate('document.fonts.ready');im=Image.open(io.BytesIO(g.screenshot())).convert('RGB');im.save(P+f'tv/{c[0]}.webp',quality=74,method=6);F.append(im)
    b.close()
# parede clara, que multiplica com a cor do canal, e os riscos do canal
from PIL import ImageOps
w=ImageOps.autocontrast(Image.open(P+'vinheta/fundo.webp').convert('L'),cutoff=1).resize((1600,900));w.point(lambda v:round(112+v*.56)).save(P+'tv/parede.webp',quality=60,method=6)
os.makedirs(P+'tv/riscos',exist_ok=True)
for c in C: open(P+f'tv/riscos/{c[0]}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112" width="200" height="200" color="#000" stroke="#000" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">{c[6]}</svg>')
# destaque: a dupla no estudio, deitado e em pé
def cena(sai,W,H,corte,gente):
    e=Image.open(P+'cena/h/foto.webp').convert('RGB').crop(corte).resize((W,H),Image.LANCZOS).filter(ImageFilter.GaussianBlur(7));e=ImageEnhance.Brightness(e).enhance(.5)
    for f,x,alt,y in gente:
        a=Image.open(P+f'dupla/{f}.webp').convert('RGBA');s=alt*H/a.height;a=a.resize((round(a.width*s),round(a.height*s)),Image.LANCZOS);z=a.split()[3];o=(x,round(y*H)-a.height)
        som=Image.new('L',(W,H),0);som.paste(z,(o[0]-14,o[1]+10));e=Image.composite(Image.new('RGB',(W,H),0),e,som.filter(ImageFilter.GaussianBlur(26)).point(lambda v:v*.6));e.paste(ImageEnhance.Brightness(a.convert('RGB')).enhance(.94),o,z)
    e.save(P+f'tv/{sai}.webp',quality=78,method=6);return e
cena('dupla-v',900,900,(60,300,420,660),(('igao-oculos',-40,.74,.96),('mitico-oculos',340,.64,1)))
e=cena('dupla',1400,760,(130,330,640,607),(('mitico-oculos',210,.86,1),('igao-oculos',680,.92,1)))
import numpy as np
rng=np.random.default_rng(4);n=np.asarray(Image.fromarray((rng.random((130,5))*255).astype('uint8')).resize((900,260),Image.BICUBIC),float)+rng.normal(0,34,(260,900))
m=Image.new('RGBA',(900,260),(0,0,0,255));m.putalpha(Image.fromarray(np.clip((n-22)*7,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6)));m.rotate(5,Image.BICUBIC).crop((40,45,860,215)).save(P+'tv/pincel.webp',quality=40,method=6)
S=Image.new('RGB',(1880,930));[S.paste(im.resize((310,215)),(k%6*313,k//6*218)) for k,im in enumerate(F)];S.paste(e.resize((790,429)),(0,440));S.paste(Image.open(P+'tv/dupla-v.webp').resize((380,477)),(800,440));S.save(sys.argv[1]);print(sum(os.path.getsize(P+'tv/'+f) for f in os.listdir(P+'tv'))//1024,'KB')
