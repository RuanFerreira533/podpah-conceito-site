"""Camadas (npy) -> webp do site + cena.json. Uso: python cena/empacotar.py <pasta render> <h|v>
Cada grupo de luz vira cor em gama 2.2 / escala. Lampadas viram 1 cor + 1 mapa de proporcao, para caber em celular."""
import numpy as np,json,sys,pathlib
from PIL import Image
src=pathlib.Path(sys.argv[1]);lay=sys.argv[2];R=pathlib.Path(__file__).resolve().parent.parent
OUT=R/'site/public/cena'/lay;OUT.mkdir(parents=True,exist_ok=True)
L=lambda n:np.nan_to_num(np.load(src/f'{n}.npy').astype('f4'),posinf=0)
cam=json.load(open(src/'cam.json'));H,W=L('FUNDO_ALPHA').shape[:2];e=W/(2400 if lay=='h' else 1240)
def _g(x,s):  # gaussiana exata por FFT num canal
    h,w=x.shape;fy=np.fft.fftfreq(2*h)[:,None];fx=np.fft.rfftfreq(2*w)[None]
    return np.fft.irfft2(np.fft.rfft2(np.pad(x,((0,h),(0,w)),mode='symmetric'))*np.exp(-2*(np.pi*s)**2*(fy**2+fx**2)),s=(2*h,2*w))[:h,:w].astype('f4')
def bl(x,s):  # desfoque largo nao precisa de resolucao cheia: reduz, desfoca, amplia
    s=s*e;q=max(1,int(s/2.2));o=[]
    for c in range(x.shape[2]):
        i=Image.fromarray(x[...,c].astype('f4'));y=np.asarray(i.resize((max(2,W//q),max(2,H//q)),Image.BOX)) if q>1 else np.asarray(i)
        o.append(np.asarray(Image.fromarray(_g(y,s/q)).resize((W,H),Image.BICUBIC)) if q>1 else _g(y,s))
    return np.stack(o,2).clip(0)
def brilho(x): 
    a=(x-.9).clip(0,24);return .05*bl(a,7)+.035*bl(a,26)+.022*bl(a,85)
def salva(n,x,esc=1,q=66,**k):
    im=Image.fromarray((x.clip(0,1)*255+.5).astype('u1'));
    if esc!=1: im=im.resize((round(W*esc),round(H*esc)),Image.LANCZOS)
    im.save(OUT/f'{n}.avif',quality=q,subsampling='4:4:4',speed=5,**k)
def enche(x,p):  # estende a cor alem da borda do objeto, para o filtro nao misturar com vazio
    y=x*p[...,None];o=None
    for s in(40,12,4,1.5):
        b=bl(y,s);w=bl(p[...,None],s);v=b/np.maximum(w,1e-6);k=(w/.08).clip(0,1);o=v if o is None else o*(1-k)+v*k
    k=((p-.75)/.25).clip(0,1)[...,None];return o*(1-k)+x*k
K=cam['lens'];sx=36/K/2 if lay=='h' else 36/K/2*cam['res'][0]/cam['res'][1];M=np.array(cam['mat'])
def proj(p):
    q=np.linalg.inv(M)@np.array([*p,1]);return [round(float(.5+q[0]/-q[2]/sx/2),4),round(float(.5-q[1]/-q[2]/(sx*H/W)/2),4),round(float(-q[2]),3)]
lx,ly,lz,ra,rb=cam['tv'];TV=[proj((lx-ra,ly,lz+rb)),proj((lx+ra,ly,lz-rb))]
tela=np.zeros((H,W,1),'f4');tela[round(TV[0][1]*H):round(TV[1][1]*H),round(TV[0][0]*W):round(TV[1][0]*W)]=1;tela=bl(tela,1.2)  # vidro da TV: reflete pouco e some no escuro
A=L('FRENTE_ALPHA')[...,0].clip(0,1)
G={};escala={}
def cod(n,x,s,**k): escala[n]=round(float(s),4);x=x/s;m=x.max(2,keepdims=True);w=((m-2.2)/9).clip(0,1)*.75;x=x/np.maximum(1,m)*(1-w)+w;salva(n,x.clip(0,1)**(1/2.2),**k)
for cam_ in('FUNDO','FRENTE'):
    p=cam_.lower();g={k:L(f'{cam_}_{k}')[...,:3] for k in('L1','L2','L3','NEON','PRAT','FILL')}
    g={k:v+brilho(v) for k,v in g.items()};G[p]=g
    if p=='fundo':
        for k in('L1','L2','L3','FILL','PRAT'): g[k]=g[k]*(1-.88*tela)
    lam=[g['L1'],g['L2'],g['L3']];C=sum(lam);lu=[x@np.array([.3,.6,.1],'f4') for x in lam];t=sum(lu)+1e-5
    cod(p+'_lamp',C*np.array([.94,1,1.1],'f4'),2.2);pr=np.stack([x/t for x in lu],2);salva(p+'_prop',enche(pr,A*(t>2e-4)) if p=='frente' else pr,.5,85)
    cod(p+'_neon',g['NEON'],3.0 if p=='fundo' else .5);cod(p+'_prat',g['PRAT'],2.2 if p=='fundo' else .5);cod(p+'_fill',g['FILL'],.35,esc=.5)
def prof(n,a=None):
    z=np.load(src/f'{n}_Z.npy')[...,0].astype('f4')
    if a is None: return z.clip(0,12)
    ok=((a>.6)&(z<50)).astype('f4');z=np.where(ok>0,z,0)  # espalha a profundidade alem da borda desfocada
    for s in(3,8,24,70): 
        b=bl((z*ok)[...,None],s)[...,0];w=bl(ok[...,None],s)[...,0];n_=(ok==0)&(w>.02);z=np.where(n_,b/np.maximum(w,1e-6),z);ok=np.where(n_,1,ok)
    return np.where(ok>0,z,np.median(z[ok>0]))
from PIL import ImageFilter
def firma(z,r,s):  # o objeto da frente avanca um pouco sobre o fundo e a borda fica suave: sem rasgo no movimento
    k=max(3,int(r*e)|1);i=Image.fromarray(z.astype('f4'));q=max(1,round(k/9));w=i.resize((W//q,H//q),Image.NEAREST);a=np.asarray(w);n=max(1,k//q//2);b=a
    for ax in(0,1):
        b=np.min([np.roll(b,d,ax) for d in range(-n,n+1)],0)
    return bl(np.asarray(Image.fromarray(b).resize((W,H),Image.BILINEAR))[...,None],s)[...,0]
zf,zp=firma(prof('FUNDO'),17,9),firma(prof('FRENTE',A),27,11);lim={}
for n,z in(('fundo',zf),('frente',zp)):
    a,b=np.percentile(z,.2),np.percentile(z,99.8);lim[n]=[float(a),float(b)];d=((1/z.clip(a,b))-1/b)/(1/a-1/b);N=L(n.upper()+'_NORMAL')[...,:3]
    if n=='frente': N=N/np.maximum(A,.05)[...,None]
    N=enche(N,A) if n=='frente' else N;m=np.linalg.norm(N,axis=2,keepdims=True);N=np.where(m>.05,N/np.maximum(m,1e-4),[0,0,1])
    salva(n+'_geo',np.dstack([N[...,0]*.5+.5,N[...,1]*.5+.5,d]),.5,88);al=L(n.upper()+'_ALBEDO')[...,:3];al=enche(al/np.maximum(A,.05)[...,None],A) if n=='frente' else al*(1-.97*tela)
    salva(n+'_alb',al.clip(0,1)**(1/2.2),.5,62)
salva('frente_alfa',A,1,82)
print('normal parede',L('FUNDO_NORMAL')[H//3,W//2,:3])
J={'w':cam['res'][0],'h':cam['res'][1],'tan':[sx,sx*cam['res'][1]/cam['res'][0]],'lim':lim,'escala':escala,'lampadas':[proj(p) for p in cam['lampadas']],'tv':TV}
json.dump(J,open(OUT/'cena.json','w'));print(J)
import os;T=sum(f.stat().st_size for f in OUT.glob('*.avif'));print({f.name:f.stat().st_size//1024 for f in OUT.glob('*.avif')},T//1024,'KB')
