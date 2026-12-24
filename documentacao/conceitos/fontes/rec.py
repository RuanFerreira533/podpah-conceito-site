import numpy as np,glob,os
from PIL import Image,ImageFilter,ImageOps
for f in glob.glob('obj/*.png'):
    im=Image.open(f).convert('RGBA');im=im.crop(im.getbbox());im=ImageOps.expand(im,30,(0,0,0,0));n=os.path.basename(f)[:-4];W,H=im.size
    a=im.split()[3]
    x=np.asarray(im.convert('L'),'f4');q=x[np.asarray(a)>200];lo,hi=np.percentile(q,3),np.percentile(q,97);x=np.clip((x-lo)/(hi-lo),0,1)**.8
    y_,x_=np.mgrid[0:H,0:W];p=7.;t=.785;u=(x_*np.cos(t)+y_*np.sin(t))*2*np.pi/p;v=(-x_*np.sin(t)+y_*np.cos(t))*2*np.pi/p
    s=(np.cos(u)*np.cos(v)+1)/2;ht=1/(1+np.exp(-(x-(.18+.64*s))*18));al=np.asarray(a,'f4')/255
    m=a.point(lambda v:255 if v>100 else 0).filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.GaussianBlur(3)).point(lambda v:255 if v>110 else 0).filter(ImageFilter.GaussianBlur(.8))
    c=ht*al+(1-al)*1;rgb=np.dstack([18+c*(236-18),17+c*(230-17),20+c*(216-20)]);Image.fromarray(np.dstack([rgb,np.asarray(m,'f4')]).astype('u1')).save(f'rec/{n}_ht.png')
    base=Image.new('RGBA',im.size,(248,245,238,255));base.alpha_composite(Image.merge('RGBA',(*[c_.point(lambda v:min(255,int(255*(v/255)**.78))) for c_ in im.split()[:3]],a)));base.putalpha(m);base.save(f'rec/{n}_c.png')
# papel amassado e cartaz velho
rng=np.random.default_rng(3);N=1000
def ru(k): return np.asarray(Image.fromarray(rng.random((k,k)).astype('f4')).resize((N,N),3))
h=sum((1-abs(ru(k)*2-1))**3*w for k,w in((5,1),(9,.8),(17,.5),(34,.25),(70,.12)));gx=np.gradient(h,axis=1)+.6*np.gradient(h,axis=0);g=gx/gx.std()
d=np.clip(.5+g*.085+(ru(400)-.5)*.10+(ru(1000)-.5)*.06,0,1);Image.fromarray((d*255).astype('u1')).save('papel.png')
