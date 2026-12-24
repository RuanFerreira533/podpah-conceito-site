import numpy as np,glob,os
from PIL import Image,ImageFilter,ImageOps
ims=[]
for f in sorted(glob.glob('corte2/*.png')):
    n=os.path.basename(f)[:-4];im=Image.open(f'yt/{n}.jpg').convert('RGB');m=np.asarray(Image.open(f).convert('L')).astype('f4')/255;H,W=m.shape
    # so a maior mancha: tira o texto e o selo
    b=Image.fromarray(((m>.5)*255).astype('u1')).filter(ImageFilter.MinFilter(9));b=np.asarray(b.resize((W//4,H//4),0))>0;lab=np.zeros(b.shape,int);best=(0,0);k=0
    for y,x in zip(*np.nonzero(b)):
        if lab[y,x]: continue
        k+=1;p=[(y,x)];lab[y,x]=k;c=0
        while p:
            i,j=p.pop();c+=1
            for a,d in((i+1,j),(i-1,j),(i,j+1),(i,j-1)):
                if 0<=a<b.shape[0] and 0<=d<b.shape[1] and b[a,d] and not lab[a,d]: lab[a,d]=k;p.append((a,d))
        best=max(best,(c,k))
    q=Image.fromarray(((lab==best[1])*255).astype('u1')).resize((W,H),0).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(2));m=m*(np.asarray(q)/255);m[:118,1170:]=0
    M=Image.fromarray((m.clip(0,1)*255).astype('u1'));x0,y0,x1,y1=M.point(lambda v:255 if v>90 else 0).getbbox();P=22;cw,ch=x1-x0+2*P,y1-y0+P
    A=Image.new('L',(cw,ch),0);A.paste(M.crop((x0,y0,x1,y1)),(P,P));C=Image.new('RGB',(cw,ch));C.paste(im.crop((x0,y0,x1,y1)),(P,P))
    borda=A.point(lambda v:255 if v>120 else 0).filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(3)).point(lambda v:255 if v>120 else 0).filter(ImageFilter.GaussianBlur(.8))
    out=Image.new('RGB',(cw,ch),(244,239,228));out.paste(C,(0,0),A);out.putalpha(borda);out.save(f'gente/{n}.png')
    x=np.asarray(C.convert('L').filter(ImageFilter.UnsharpMask(6,90,2)),'f4');z=x[np.asarray(A)>200];lo,hi=np.percentile(z,2),np.percentile(z,96);x=((x-lo)/(hi-lo)).clip(0,1)**.78
    yy,xx=np.mgrid[0:ch,0:cw];p=5.6;t=.785;u=(xx*np.cos(t)+yy*np.sin(t))*2*np.pi/p;v=(-xx*np.sin(t)+yy*np.cos(t))*2*np.pi/p;s=(np.cos(u)*np.cos(v)+1)/2
    h=1/(1+np.exp(-(x-(.12+.72*s))*9));a=np.asarray(A,'f4')/255;h=h*a+1-a;R=np.dstack([18+h*226,17+h*222,20+h*208,np.asarray(borda,'f4')]).astype('u1');Image.fromarray(R).save(f'gente/{n}_ht.png');ims.append((n,cw,ch))
W=Image.new('RGB',(2000,1100),(255,202,34));x=y=0
for i,(n,w,h) in enumerate(ims):
    g=Image.open(f'gente/{n}{"_ht" if i%2 else ""}.png');g.thumbnail((330,330));W.paste(g,(i%6*333,i//6*340),g)
W.crop((0,0,2000,1100)).save('gente.png');print(ims)
