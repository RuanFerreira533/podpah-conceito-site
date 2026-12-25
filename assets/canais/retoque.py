# tira o reflexo colorido da grade no cabelo de gente/ig-corpo.png; rodar depois do ig.py
import numpy as np
from PIL import Image,ImageFilter,ImageDraw
D=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/'
im=Image.open(D+'instagram/corpo.jpg').convert('RGB');im=im.crop([round(v*im.size[k%2]) for k,v in enumerate((.1,.16,.96,.82))]);im.thumbnail((1500,1400),Image.LANCZOS)
f=D+'gente/ig-corpo.png';A=Image.open(f).split()[3];print(im.size,A.size)
a=np.asarray(im,'f4');h=a[173:234,119:177]
sat=h.max(2)-h.min(2);yy,xx=np.nonzero((sat>70)&(h.max(2)>110));print(len(yy),(xx.min()+119,xx.max()+119,yy.min()+173,yy.max()+173) if len(yy) else '')
cx,cy=xx.mean()+119,yy.mean()+173;rx,ry=(xx.max()-xx.min())/2+7,(yy.max()-yy.min())/2+7
m=Image.new('L',im.size);ImageDraw.Draw(m).ellipse((cx-rx,cy-ry,cx+rx,cy+ry),fill=255);m=m.filter(ImageFilter.GaussianBlur(3))
dx,dy=round(rx*1.3),-round(ry*2.1);o=Image.new('RGB',im.size);o.paste(im,(-dx,-dy));im.paste(o,(0,0),m)
im.putalpha(A);im.save(f)
