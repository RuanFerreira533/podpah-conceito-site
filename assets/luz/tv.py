"""apaga a TV nas fotos com menos luz: vidro preto, sem logo; os microfones na frente ficam"""
from PIL import Image,ImageFilter
import numpy as np,os
S='C:/Users/ruanf/AppData/Local/Temp/claude/s/416980325485/scratchpad/luz/';O='C:/WEB-STUDIO/WORKSPACES/podpah-conceito/site/public/cena/'
for k,(x0,x1,y0,y1,corte) in dict(h=(607,993,232,452,400),v=(246,595,476,676,640)).items():
    for n,o,f in(('0-apagado','luz0',.35),('1-esq','luz1',.8),('2-dir','luz2',.9),('3-teto','luz3',1)):
        a=np.asarray(Image.open(S+f'{k}-{n}.png').convert('RGB')).astype('f4')
        if o=='luz0': a=np.minimum(255,a*2.1)
        t=a[y0:y1,x0:x1];h,w=t.shape[:2];y,x=np.mgrid[0:h,0:w]
        # reflexo leve dos refletores no vidro
        r=np.exp(-(((x/w-.13-.25*y/h)/.09)**2))*.8+np.exp(-(((x/w-.32-.25*y/h)/.03)**2))*.5
        v=(np.array([13,14,17])+(r*(1-y/h)*17)[...,None])*(.45+.55*f)
        m=np.ones((h,w));b=t[corte-y0:];sat=(b[:,:,0]-b[:,:,2])/(b.max(2)+1);m[corte-y0:]=((sat-.18)/.22).clip(0,1)
        if o=='luz0': m[:]=1
        m=m[...,None];a[y0:y1,x0:x1]=v*m+t*(1-m)
        im=Image.fromarray(a.clip(0,255).astype('u1'));im.save(O+f'{k}/{o}.webp',quality=76,method=6);im.save(S+f'{k}-{o}.png');print(k,o,os.path.getsize(O+f'{k}/{o}.webp')//1024,'KB')
W=Image.new('RGB',(2000,800))
for i in range(4): W.paste(Image.open(S+f'h-luz{i}.png').resize((498,280)),(i*500,0))
W.paste(Image.open(S+'h-luz3.png').crop((560,190,1040,500)).resize((760,490)),(0,300));W.paste(Image.open(S+'v-luz3.png').crop((180,420,660,730)).resize((760,490)),(800,300));W.save(S+'t.png')
