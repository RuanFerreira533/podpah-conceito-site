import numpy as np
from PIL import Image,ImageFilter
O=r'C:/WEB-STUDIO/WORKSPACES/podpah-conceito/site/public/muro/'
P={'tokiodk':'Q4q11d1xwPY','iza':'eoU2pPQkyWg','deborah':'2CalvcMT0KE','jean':'JOmKC70iFR8','paulo':'HT_GHvmJhf0','gabigol':'XCLQL60NSOI','fontinnele':'udy33WnpYp4'}
for n,i in P.items():
    for s,q in(('',84),('_ht',70)):
        im=Image.open(f'gente/{i}{s}.png');im.save(O+n+s+'.webp',quality=q,alpha_quality=90,method=5);print(n+s,im.size)
for a,b,w in(('mic_ht','mic',420),('boombox_ht','boombox',760),('Megaphone_01_c','megafone',620)):
    im=Image.open(f'conc/rec/{a}.png').convert('RGBA');im=im.crop(im.getbbox());im.thumbnail((w,w*2));im.save(O+b+'.webp',quality=78,method=5);print(b,im.size)
# papel amassado: dobras retas somadas viram facetas, como papel de verdade
W,H=1600,1200;r=np.random.default_rng(7);y,x=np.mgrid[0:H,0:W].astype('f4');h=np.zeros((H,W),'f4')
wx=x+26*np.sin(y/170+1)+14*np.sin(y/61);wy=y+26*np.sin(x/190+2)+12*np.sin(x/73)
for k in range(46):
    a=r.uniform(0,np.pi);cx,cy=r.uniform(0,W),r.uniform(0,H);d=(wx-cx)*np.cos(a)+(wy-cy)*np.sin(a);R=r.uniform(160,620);fade=np.exp(-(((x-cx)**2+(y-cy)**2)/(R*R)));h+=np.abs(d)*fade*r.uniform(-.09,.09)
gy,gx=np.gradient(h);s=(-gx*.75-gy*1.0);s=s/np.percentile(np.abs(s),98)
s=np.asarray(Image.fromarray((128+s.clip(-1.4,1.4)*62).clip(0,255).astype('u1')).filter(ImageFilter.GaussianBlur(1.1)),'f4')
g=r.normal(0,1,(H,W)).astype('f4');g=np.asarray(Image.fromarray(g).filter(ImageFilter.GaussianBlur(.8)),'f4');s+=g*7
Image.fromarray(s.clip(0,255).astype('u1')).save(O+'papel.webp',quality=70,method=5)
f=Image.open(O+'../cena/h/foto.webp');print('foto',f.size)
L=Image.new('RGB',(1600,520));L.paste(Image.open(O+'papel.webp').convert('RGB').resize((690,518)),(0,0));L.paste(f.convert('RGB').resize((900,int(900*f.height/f.width))),(700,0));L.save('prep.png')
