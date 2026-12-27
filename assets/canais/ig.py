"""recorta as fotos dos perfis oficiais guardadas em instagram/ (origem em fontes.md)
uso: uv run --no-project -p 3.12 --with "rembg[cpu]" python ig.py [nome ...]   (guarda em gente/; depois monta.py)"""
import os,sys
import numpy as np
from PIL import Image
from rembg import remove,new_session
D=os.path.dirname(os.path.abspath(__file__));s=new_session('birefnet-general-lite')
# recorte em fração da foto (x0,y0,x1,y1) e pedaços a apagar, em fração do recorte
C={'ig-cocielo':('cocielo',(.41,0,.84,1),[(0,.5,.135,.68)]),'ig-pedro':('pedro',(.27,.1,.88,.8),[]),'ig-corpo':('corpo',(.1,.16,.96,.82),[]),'ig-corpo2':('corpo2',(.05,.36,.8,.92),[]),'ig-dupla':('dupla',(0,.14,1,.86),[]),
 'ig-jukanalha':('jukanalha',(0,.05,.61,.62),[(.86,0,1,.52)]),'ig-livia':('livia',(.02,.02,.85,.86),[]),'ig-thaizoca':('thaizoca',(0,.12,1,1),[]),'ig-veneno':('veneno',(.18,.2,.78,.75),[]),'igao-camisa':('igao-camisa',(.15,0,.95,1),[]),'igao-fone':('igao-fone',(.1,.385,.98,.84),[]),'igao-branco':('igao-branco',(.2,.2,.98,.72),[]),'mitico-premio':('mitico-premio',(0,0,1,1),[]),'mitico-riso':('mitico-riso',(0,0,1,1),[]),'ig-mesa':('dupla-mesa',(.05,.1,.95,.62),[]),
 'ig-chef':('defante-chef',(0,0,1,1),[])}
for n in sys.argv[1:] or C:
    f,b,fora=C[n];im=Image.open(f'{D}/instagram/{f}.jpg').convert('RGB');im=im.crop([round(v*im.size[k%2]) for k,v in enumerate(b)]);im.thumbnail((1500,1400),Image.LANCZOS);w,h=im.size
    m=np.asarray(remove(im,session=s,only_mask=True),'f4').copy()
    for x0,y0,x1,y1 in fora: m[round(y0*h):round(y1*h),round(x0*w):round(x1*w)]=0
    im.putalpha(Image.fromarray((((m/255-.3)/.6).clip(0,1)*255).astype('u1')));im.save(f'{D}/gente/{n}.png');print(n,im.size,flush=True)
