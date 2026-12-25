"""junta os recortes de gente.py e ig.py numa imagem por canal, 1080x720 sem fundo: rostos em cima, peito sumindo embaixo, onde entra o nome"""
import os,sys
import numpy as np
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));P=D+'/../../site/public/';W,H=1200,800
# canal: (recorte, altura em px, centro x, quanto passa da borda de baixo, faixa da largura), de trás para a frente
C=dict(tv=[('mitico-oculos',650,880,0),('igao-oculos',720,365,0)],cortes=[('ig-dupla',1230,600,450)],podcast=[('podcast',740,860,0,.53,1),('podcast',740,400,0,0,.56)],
 quebrada=[('ig-jukanalha',880,340,130),('ig-corpo2',1130,850,400)],rango=[('defante',780,600,0)],visita=[('ig-veneno',1080,600,300)],aldeia=[('aldeia',700,290,0,0,.47),('aldeia',700,840,0,.44,1)],paquera=[('ig-livia',1130,600,350)],
 falha=[('falha2',860,850,130),('falha1',880,390,150)],x1=[('ig-corpo',980,620,190)],cozinha=[('ig-chef',1500,900,780),('ig-thaizoca',760,310,40)],regaca=[('ig-pedro',1150,830,400),('ig-cocielo',1300,360,520)])
CORTADO=('podcast',)  # a capa corta o topo do cabelo reto
def redondo(a,n):
    """arredonda o topo reto do cabelo, com fios irregulares"""
    r=np.nonzero(a[3]>128)[0]
    if len(r)<20: return a
    c,m=(r[0]+r[-1])/2,(r[-1]-r[0])/2+8;x=np.arange(a.shape[1]);g=np.random.default_rng(n);d=m*.3*((x-c)/m)**2+sum(np.interp(x,np.arange(0,len(x)+q,q),g.uniform(0,k,len(np.arange(0,len(x)+q,q)))) for q,k in((30,9),(11,6),(4,4)))
    return a*((np.arange(a.shape[0])[:,None]-np.minimum(d,m*.62)+1)/2).clip(0,1)
def maior(a):
    """apaga pedaços soltos do recorte: espalha a partir do centro de massa, em escala 1/6"""
    p=np.asarray(Image.fromarray(a.astype('u1')).resize((a.shape[1]//6,a.shape[0]//6),Image.BOX))>20;y=int(p.shape[0]*.75);v=np.zeros_like(p);x=np.nonzero(p[y])[0];v[y,x[len(x)//2]]=1
    while 1:
        g=np.pad(v,1);n=p&(g[1:-1,1:-1]|g[:-2,1:-1]|g[2:,1:-1]|g[1:-1,:-2]|g[1:-1,2:])
        if (n==v).all(): break
        v=n
    g=np.pad(v,1);v=g[1:-1,1:-1]|g[:-2,1:-1]|g[2:,1:-1]|g[1:-1,:-2]|g[1:-1,2:]
    return a*(np.asarray(Image.fromarray((v*255).astype('u1')).resize(a.shape[::-1],Image.NEAREST))>0)
def some(a,lado,n):
    r=np.clip(np.arange(a.shape[lado])/n,0,1);r=r*r*(3-2*r);return a*(r[:,None] if lado==0 else r[None,:])
def peca(n,alt,x0=0,x1=1):
    f=f'{D}/gente/{n}.png';im=Image.open(f if os.path.exists(f) else P+f'dupla/{n}.webp').convert('RGBA');im=im.crop(im.split()[3].point(lambda v:255*(v>60)).getbbox())
    h=im.height;im=im.crop((round(x0*im.width),0,round(x1*im.width),h));im=im.resize((round(im.width*alt/h),alt),Image.LANCZOS);a=np.asarray(im.split()[3],'f4')
    if n.startswith('ig-'): a=maior(a)
    if n in CORTADO: a=redondo(a,alt)
    # corte reto na lateral vira degradê
    if (a[:,3]>128).mean()>.06: a=some(a,1,60)
    if (a[:,-4]>128).mean()>.06: a=some(a[:,::-1],1,60)[:,::-1]
    im.putalpha(Image.fromarray(a.clip(0,255).astype('u1')));return im
T=0;F=[]
for c,g in C.items():
    e=Image.new('RGBA',(W,H))
    for n,alt,x,b,*f in g: i=peca(n,alt,*f);k=Image.new('RGBA',(W,H));k.paste(i,(round(x-i.width/2),H-alt+b));e=Image.alpha_composite(e,k)
    a=np.asarray(e.split()[3],'f4');e.putalpha(Image.fromarray(some(a[::-1],0,150)[::-1].astype('u1')))
    s=f'{P}canais/{c}.webp';e.resize((1080,720),Image.LANCZOS).save(s,quality=70,alpha_quality=75,method=6);T+=os.path.getsize(s);F.append(e)
S=Image.new('RGB',(4*484,3*324))
for k,(e,cor) in enumerate(zip(F,('#1d1a22','#45454d','#ffca22','#5b21a8','#a81c0c','#0b6b3f','#e08e00','#b81645','#22456e','#1546c9','#5c230c','#b8340a'))): b=Image.new('RGB',(480,320),cor);i=e.resize((480,320));b.paste(i,(0,0),i);S.paste(b,(k%4*484,k//4*324))
S.save(sys.argv[1]);print(T//1024,'KB')
