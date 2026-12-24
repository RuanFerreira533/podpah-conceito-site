"""apresentadores de cada canal, recortados de capas em que o título ou o crédito diz quem é. Fontes em fontes.md
uso: uv run --no-project -p 3.12 --with "rembg[cpu]" python gente.py   (guarda os recortes em gente/; depois monta.py)"""
import os,urllib.request,io
import numpy as np
from PIL import Image
from rembg import remove,new_session
D=os.path.dirname(os.path.abspath(__file__));s=new_session('birefnet-general-lite')
# nome: vídeo, corte, pedaços a apagar (x0,y0,x1,y1 na capa)
C=dict(jukanalha=('vFfF64CNrx8',(190,0,1000,575),[]),corpo=('fGxORf-4Tpc',(0,0,425,470),[]),corpo2=('KjPIYqjGygw',(10,0,560,415),[]),ron=('IxB-8SOD4wU',(560,215,890,560),[]),
 defante=('61Mkn93HugM',(330,0,910,550),[]),cozinha=('i1GXx5ogKqw',(0,0,840,720),[(600,0,840,470)]),veneno=('lpdkVtJpq4M',(580,0,1190,520),[]),aldeia=('ERjlAGC6sSw',(60,0,1270,585),[]),
 livia=('6N4FR-HRUnc',(740,20,1280,600),[(740,0,850,330),(1200,60,1280,390),(740,480,888,720),(1194,290,1280,370)]),falha1=('TT64S4PWDo0',(300,265,755,680),[]),falha2=('TT64S4PWDo0',(745,265,1280,690),[]),
 regaca=('i1YaK4wIQUI',(0,0,1120,510),[]),podcast=('s5KrK7auhCY',(30,0,1200,545),[]),cortes=('fEqatLG7oHo',(130,0,1280,570),[]))
for n,(v,b,fora) in C.items():
    im=Image.open(io.BytesIO(urllib.request.urlopen(f'https://i.ytimg.com/vi/{v}/maxresdefault.jpg',timeout=30).read())).convert('RGB').crop(b)
    m=np.asarray(remove(im,session=s,only_mask=True),'f4').copy()
    for x0,y0,x1,y1 in fora+[(0,0,86,84)]*(n=='corpo'): m[max(0,y0-b[1]):max(0,y1-b[1]),max(0,x0-b[0]):max(0,x1-b[0])]=0
    if n=='livia': m[300:,:125]*=np.clip((452-np.arange(m.shape[0]))/90,0,1)[300:,None]  # a mão do microfone fica embaixo do texto da capa
    if n=='livia': y,x=np.mgrid[:m.shape[0],:m.shape[1]];m*=np.where(y>370,((x-np.where(y<462,125+(y-370)*.27,150))/5).clip(0,1),1);m[230:290,455:]=0  # borda do cabelo e emoji
    m=((m/255-.35)/.55).clip(0,1);im.putalpha(Image.fromarray((m*255).astype('u1')));im.save(f'{D}/gente/{n}.png');print(n,im.size,flush=True)
