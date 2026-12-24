import numpy as np,os,json,re
from PIL import Image,ImageFilter
from concurrent.futures import ThreadPoolExecutor
D=re.findall(r'nome: "([^"]+)", n: (\d+), id: "([^"]+)", foto: "([^"]+)", w: (\d+), cx: ([\d.]+)',open(r'C:/WEB-STUDIO/WORKSPACES/podpah-conceito/site/lib/dados.ts',encoding='utf-8').read())
def acha(n,ds,e):
    for d in ds:
        if os.path.exists(f'{d}/{n}{e}'): return f'{d}/{n}{e}'
def um(t):
    nome,num,i,f,w,cx=t;s=acha(i,('yt','yt2'),'.jpg');c=acha(i,('corte2','corte'),'.png')
    b=Image.open(f'gente/{i}.png')
    if not s or not c: return f,'SEM',s,c
    im=Image.open(s).convert('RGB');a=Image.open(c);a=(a.getchannel('A') if a.mode=='RGBA' else a.convert('L')).resize(im.size)
    A=np.asarray(a,'f4')/255
    # mantem so o que o recorte aprovado ja mantinha: acha a posicao dele na capa
    C=np.asarray(im,'f4');H,W=A.shape;m=np.asarray(Image.fromarray(((A>.5)*255).astype('u1')).resize((W//4,H//4),0))>0
    lab=np.zeros(m.shape,int);best=(0,0);k=0
    e=np.asarray(Image.fromarray((m*255).astype('u1')).filter(ImageFilter.MinFilter(3)))>0
    for y,x in zip(*np.nonzero(e)):
        if lab[y,x]: continue
        k+=1;p=[(y,x)];lab[y,x]=k;n=0
        while p:
            u,v=p.pop();n+=1
            for q,r in((u+1,v),(u-1,v),(u,v+1),(u,v-1)):
                if 0<=q<m.shape[0] and 0<=r<m.shape[1] and e[q,r] and not lab[q,r]: lab[q,r]=k;p.append((q,r))
        best=max(best,(n,k))
    q=Image.fromarray(((lab==best[1])*255).astype('u1')).resize((W,H),0).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(2))
    A=A*(np.asarray(q)/255);A[:118,1170:]=0;A=((A-.35)/.6).clip(0,1)
    O=np.dstack([C,A*255]).astype('u1');M=Image.fromarray(O);bb=Image.fromarray(((A>.4)*255).astype('u1')).getbbox();M=M.crop(bb)
    al=np.asarray(M)[:,:,3]>120;xs=np.nonzero(al[:int(M.height*.32)])[1]
    M.save(f'novo/g/{f}.png');return f,M.width,M.height,round(float((np.percentile(xs,4)+np.percentile(xs,96))/2/M.width),2),nome,int(num)
with ThreadPoolExecutor(6) as ex: R=list(ex.map(um,D))
json.dump({r[0]:r[1:] for r in R},open('novo/g.json','w',encoding='utf-8'),ensure_ascii=False)
for r in R: print(r)
