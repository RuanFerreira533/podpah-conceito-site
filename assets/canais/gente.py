"""apresentadores de cada canal, recortados de capas em que o título ou o crédito diz quem é. Fontes em fontes.md
uso: uv run --no-project -p 3.12 --with "rembg[cpu]" python gente.py   (guarda os recortes em gente/; as fotos do Instagram são do ig.py; depois monta.py)"""
import os,urllib.request,io
import numpy as np
from PIL import Image
from rembg import remove,new_session
D=os.path.dirname(os.path.abspath(__file__));s=new_session('birefnet-general-lite')
# nome: vídeo, corte, pedaços a apagar (x0,y0,x1,y1 na capa)
C=dict(defante=('61Mkn93HugM',(330,0,910,550),[]),aldeia=('ERjlAGC6sSw',(60,0,1270,585),[]),falha1=('TT64S4PWDo0',(300,265,755,680),[]),falha2=('TT64S4PWDo0',(745,265,1280,690),[]),podcast=('s5KrK7auhCY',(30,0,1200,545),[]))
for n,(v,b,fora) in C.items():
    im=Image.open(io.BytesIO(urllib.request.urlopen(f'https://i.ytimg.com/vi/{v}/maxresdefault.jpg',timeout=30).read())).convert('RGB').crop(b)
    m=np.asarray(remove(im,session=s,only_mask=True),'f4').copy()
    for x0,y0,x1,y1 in fora: m[max(0,y0-b[1]):max(0,y1-b[1]),max(0,x0-b[0]):max(0,x1-b[0])]=0
    m=((m/255-.35)/.55).clip(0,1);im.putalpha(Image.fromarray((m*255).astype('u1')));im.save(f'{D}/gente/{n}.png');print(n,im.size,flush=True)
