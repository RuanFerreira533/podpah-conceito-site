"""Textura da fita (Archivo OFL + bola). Uso: python cena/fita.py"""
from PIL import Image,ImageDraw,ImageFont
import pathlib,urllib.request as u,re,random,json
R=pathlib.Path(__file__).parent.parent
L=json.load(open(R/'cena/logo.json'))
W,H=4096,256;im=Image.new('RGB',(W,H),(255,196,20));d=ImageDraw.Draw(im)
d.rectangle((0,0,W,9),fill=(16,14,21));d.rectangle((0,H-10,W,H),fill=(16,14,21))
letras=sorted(L,key=lambda c:-c['area'])[2:];n=4;passo=W/n
for i in range(n):
    x0=passo*i+passo*.43;esc=passo*1.02
    for c in sorted(letras,key=lambda c:c['furo']):
        d.polygon([(x0+x*esc,H/2-y*esc) for x,y in c['pontos']],fill=(255,196,20) if c['furo'] else (16,14,21))
    cx,cy,r=passo*(i+.9),H/2,46  # bola entre as palavras
    d.ellipse((cx-r,cy-r,cx+r,cy+r),outline=(16,14,21),width=9)
    d.regular_polygon((cx,cy,19),5,fill=(16,14,21))
    import math
    for k in range(5):
        a=-math.pi/2+k*math.tau/5;d.line((cx+math.cos(a)*17,cy+math.sin(a)*17,cx+math.cos(a)*r,cy+math.sin(a)*r),fill=(16,14,21),width=8)
im.save(R/'assets/fita.png')
