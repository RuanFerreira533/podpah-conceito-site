import numpy as np
from PIL import Image,ImageFilter,ImageDraw
D='dupla/m/';OUT=r'C:/WEB-STUDIO/WORKSPACES/podpah-conceito/site/public/dupla/'
def liso(o,z):
    """preenche com a cor do tecido em volta"""
    B=lambda a:np.asarray(Image.fromarray(a.clip(0,255).astype('u1')).filter(ImageFilter.BoxBlur(40)),'f4');p=B((~z)*255.)/255+1e-3
    return (np.dstack([B(o[:,:,c]*(~z)*1.)/p for c in range(3)])+np.random.default_rng(1).normal(0,1.5,o.shape)).clip(0,255)
def abre(n): return np.asarray(Image.open(D+n+'_o.png').convert('RGB')).copy(),np.asarray(Image.open(D+n+'.png').convert('L'),'f4')/255
def miolo(m):
    """fecha furos: o que está cercado de pessoa é pessoa"""
    h,w=m.shape;q=Image.new('L',(w+2,h+1),0);q.paste(Image.fromarray(((m>.3)*255).astype('u1')),(1,1));ImageDraw.floodfill(q,(0,0),128);s=(np.asarray(q)[1:h+1,1:w+1]!=128)
    d=np.asarray(Image.fromarray((s*255).astype('u1')).filter(ImageFilter.MinFilter(15)))>0;m=m.copy();m[d]=1;return m
def maior(m):
    h,w=m.shape;a=np.asarray(Image.fromarray(((m>.5)*255).astype('u1')).filter(ImageFilter.MinFilter(9)).resize((w//5,h//5),0))
    # a pessoa toca o meio da borda de baixo: enche a partir dali
    c=Image.new('L',(w//5,h//5));c.paste(Image.fromarray(a));xs=np.nonzero(a[-3]==255)[0];print('base',len(xs),a[-3,int(np.median(xs))]);ImageDraw.floodfill(c,(int(np.median(xs)),h//5-3),100);b=np.asarray(c)==100
    return m*(np.asarray(Image.fromarray((b*255).astype('u1')).resize((w,h),0).filter(ImageFilter.MaxFilter(23)).filter(ImageFilter.GaussianBlur(2)))/255)
def redondo(m,alt=30):
    """a capa corta o topo do cabelo reto: arredonda"""
    r=np.nonzero(m[2]>.5)[0]
    if len(r)<20: return m
    c,meio=(r[0]+r[-1])/2,(r[-1]-r[0])/2+6;x=np.arange(m.shape[1]);g=np.random.default_rng(3);d=alt*((x-c)/meio)**2+sum(np.interp(x,np.arange(0,len(x)+q,q),g.uniform(0,a,len(np.arange(0,len(x)+q,q)))) for q,a in((34,9),(11,6),(4,4)));y=np.arange(m.shape[0])[:,None];k=(y-np.minimum(d,75)+1).clip(0,1);return m*k
def salva(o,m,nome,fade=(0,0),fora=None):
    m=maior(miolo(m))
    if fora is not None: m=m*(1-fora)
    m=m;m=((m-.5)/.45).clip(0,1);m=redondo(m);h,w=m.shape;x=np.arange(w)
    if fade[0]: m=m*(x/fade[0]).clip(0,1)
    if fade[1]: m=m*((w-x)/fade[1]).clip(0,1)
    im=Image.fromarray(np.dstack([o,m*255]).astype('u1'));bb=Image.fromarray(((m>.4)*255).astype('u1')).getbbox();im=im.crop((bb[0],bb[1],bb[2],h));a=np.asarray(im)[:,:,3]>120;xs=np.nonzero(a[int(im.height*.1):int(im.height*.35)])[1]
    im.save(OUT+nome+'.webp',quality=86,alpha_quality=92,method=5);im.save(f'dupla/{nome}.png');print(nome,im.size,round(float((np.percentile(xs,3)+np.percentile(xs,97))/2/im.width),3))
for n,nome in(('FA8IU9OJHCo','igao'),('d-mnf0xBHu0','mitico')):
    o,m=abre(n);h,w=m.shape;y,x=np.mgrid[0:h,0:w];z=(x>w-90)&(y>h-100)&(o[:,:,0].astype(int)-o[:,:,2]>28);z=np.asarray(Image.fromarray((z*255).astype('u1')).filter(ImageFilter.MaxFilter(7)))>0;o[z]=liso(o,z|(m<.9))[z];salva(o,m,nome)
o,m=abre('DrHsDnPqhKo');a=o[:545,:690]
def buraco(w,x0,y0,e,pts):
    f=Image.new('L',(w*4,545*4),0);ImageDraw.Draw(f).polygon([((x0+a/e)*4,(y0+b/e)*4) for a,b in pts],fill=255);return np.asarray(f.resize((w,545),1))/255
z=buraco(690,150,270,8,((330,478),(350,452),(470,456),(530,442),(600,456),(655,430),(684,450),(680,500),(655,590),(640,680),(560,684),(455,716),(400,795),(332,802)));salva(a,m[:545,:690],'igao-oculos',(70,90),z)
o,m=o[:545,660:],m[:545,660:].copy();yy,xx=np.mgrid[0:545,0:m.shape[1]];fora=buraco(m.shape[1],330,250,5,((575,300),(500,475),(428,590),(414,690),(340,705),(247,890),(330,940),(460,995),(490,930),(545,888),(610,885),(610,300)));salva(o,m,'mitico-oculos',(130,0),fora)
W=Image.new('RGB',(2700,720),(31,86,224));x=0
for n in('igao','mitico','igao-oculos','mitico-oculos'): i=Image.open(f'dupla/{n}.png');W.paste(i,(x,0),i);x+=i.width+10
W.resize((1800,480)).save('dupla/r.png')
