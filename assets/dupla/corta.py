"""Igão e Mítico da seção da dupla: do cabelo ao peito, a partir dos recortes de ../canais/ig.py (origem em ../canais/fontes.md)
imprime tamanho, cx (centro do rosto) e k (iguala as cabeças) para lib/dados.ts"""
import os
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))
# altura do cabelo ao queixo e centro do rosto, em px do recorte; de y0 a y1
C={'igao-fone':(358,340+76,8,614),'igao-branco':(554,523,78,1070),'mitico-premio':(530,522,32,905),'mitico-riso':(320,397,38,628)}
for n,(cab,x,y0,y1) in C.items():
    im=Image.open(f'{D}/../canais/gente/{n}.png');b=im.split()[3].point(lambda v:255*(v>60)).crop((0,y0,im.width,y1)).getbbox();im=im.crop((b[0],y0+b[1],b[2],y1))
    w=im.width;h=im.height
    if h>760: im=im.resize((round(w*760/h),760),Image.LANCZOS)
    im.save(f'{D}/../../site/public/dupla/{n}.webp',quality=86,alpha_quality=92,method=6);print(n,im.size,'cx',round((x-b[0])/w,3),'k',round(.56*h/cab,3))
