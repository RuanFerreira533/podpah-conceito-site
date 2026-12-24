"""Artes proprias do cenario: tres fitas, tela, caixas, skates. Uso: python cena/arte.py"""
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import json,math,random,pathlib,numpy as np
R=pathlib.Path(__file__).resolve().parent.parent;A=R/'assets/arte';A.mkdir(exist_ok=True);random.seed(3)
Y=(255,190,28);K=(17,15,18)
def F(t,wd=100,wg=900,it=False):
    f=ImageFont.truetype(str(R/f"assets/Archivo{'-Italic' if it else ''}.ttf"),t);f.set_variation_by_axes([wg,wd] if f.get_variation_axes()[0]['name'] in(b'Weight','Weight') else [wd,wg]);return f
def gasto(im,q=.10):  # tinta falhada e poeira, para nao parecer vetor
    a=np.asarray(im).astype('f4');h,w=a.shape[:2];rng=np.random.default_rng(5)
    n=np.asarray(Image.fromarray((rng.random((h//24+2,w//24+2))*255).astype('u1')).resize((w,h),3)).astype('f4')/255;m=np.asarray(Image.fromarray((rng.random((h//3+1,w//3+1))*255).astype('u1')).resize((w,h),2)).astype('f4')/255
    a*=(1-q*n)[...,None];a[(m>.965)&(n>.5)]*=1.18;return Image.fromarray(a.clip(0,255).astype('u1'))
W,H=4096,256
# 1 palavra com tracos nas bordas
im=Image.new('RGB',(W,H),Y);d=ImageDraw.Draw(im);f=F(118,78,800)
for i in range(8):
    x=i*W/8;d.text((x+W/16,H/2+2),'PODPAH',font=f,fill=K,anchor='mm')
    for k in range(2): 
        for y in(0,H-34): d.rectangle((x+k*W/16+40+(70 if y else 0),y,x+k*W/16+150+(70 if y else 0),y+34),fill=K)
gasto(im).save(A/'fita1.png')
# 2 zebrada
im=Image.new('RGB',(W,H),Y);d=ImageDraw.Draw(im)
for i in range(-2,34): x=i*128;d.polygon([(x,22),(x+62,22),(x+62+58,H/2),(x+62,H-22),(x,H-22),(x+58,H/2)],fill=K)
gasto(im).save(A/'fita2.png')
# 3 nomes com linhas finas
im=Image.new('RGB',(W,H),Y);d=ImageDraw.Draw(im);f=F(104,86,750)
d.rectangle((0,26,W,34),fill=K);d.rectangle((0,H-34,W,H-26),fill=K)
for i in range(4): d.text((i*1024+440,H/2+2),'IGÃO & MITICO',font=f,fill=K,anchor='mm');d.ellipse((i*1024+930,H/2-13,i*1024+956,H/2+13),fill=K)
gasto(im).save(A/'fita3.png')
# tela da TV: amarelo com o logo em preto
L=json.load(open(R/'cena/logo.json'));T=Image.new('RGB',(1920,1080),(255,202,34));d=ImageDraw.Draw(T)
for c in sorted(L,key=lambda c:-c['area']): d.polygon([(960+x*1500,540-y*1500) for x,y in c['pontos']],fill=(255,202,34) if c['furo'] else K)
T.save(A/'tela.png')
# caixas de colecionavel
C=[((214,38,32),(255,196,20)),((26,82,190),(240,240,235)),((40,140,80),(255,214,60)),((235,120,20),(30,28,40)),((120,50,150),(250,210,70)),((20,20,24),(230,40,40))]
for i,(a,b) in enumerate(C):
    im=Image.new('RGB',(384,576),a);d=ImageDraw.Draw(im)
    for k in range(14): t=k*math.tau/14;d.polygon([(192,330),(192+600*math.cos(t),330+600*math.sin(t)),(192+600*math.cos(t+.2),330+600*math.sin(t+.2))],fill=tuple(int(v*.82) for v in a))
    d.rounded_rectangle((54,150,330,520),18,fill=(205,215,222));d.ellipse((130,210,254,334),fill=b);d.rounded_rectangle((118,320,266,500),30,fill=tuple(int(v*.7) for v in b))
    d.text((192,82),random.choice(['RESENHA','ZIKA','BRABO','QUEBRADA']),font=F(62,85,900,True),fill=b,anchor='mm');im.save(A/f'caixa{i}.png')
# skates
for i,(a,b) in enumerate((((255,196,20),K),((190,30,30),(245,240,230)),((22,24,30),(255,196,20)))):
    im=Image.new('RGB',(300,1200),a);d=ImageDraw.Draw(im)
    if i==0:
        for k in range(-3,12): d.polygon([(0,k*120),(300,k*120+170),(300,k*120+230),(0,k*120+60)],fill=b)
    t=Image.new('L',(1100,250),0);ImageDraw.Draw(t).text((550,125),['PAH!','SÓ RESENHA','NO AR'][i],font=F([240,150,230][i],100,900,True),fill=255,anchor='mm');t=t.rotate(90,expand=True)
    if i==0: d.rectangle((20,300,280,900),fill=a)
    im.paste(Image.new('RGB',t.size,b),(25,50),t);im.save(A/f'skate{i}.png')
# posteres
for i,(a,b,s) in enumerate((((240,234,220),K,['O CANAL','MAIS ZIKA','DA','INTERNET']),((255,196,20),K,['POD','PAH']))):
    im=Image.new('RGB',(600,840),a);d=ImageDraw.Draw(im);n=len(s)
    for k,w in enumerate(s):
        z=300
        while F(z,100,900,True).getlength(w)>520 or z>620/n: z-=4
        d.text((300,110+(620/n)*(k+.5)),w,font=F(z,100,900,True),fill=b,anchor='mm')
    im.save(A/f'poster{i}.png')
im=Image.new('RGB',(900,320),(190,14,8));ImageDraw.Draw(im).text((450,166),'NO AR',font=F(215,105,850),fill=(255,226,205),anchor='mm');im.save(A/'noar.png')
im=Image.new('RGB',(840,1188),(238,233,222));d=ImageDraw.Draw(im);d.text((70,60),'PAUTA',font=F(92,100,900,True),fill=K)
for i in range(17):
    y=230+i*50;d.rectangle((70,y,70+random.randint(330,690),y+(11 if i%5 else 20)),fill=(92,88,86) if i%5 else K)
d.ellipse((560,690,800,800),outline=(200,40,30),width=7);im.save(A/'pauta.png')

im=Image.new('RGB',(300,1200),(26,150,140));d=ImageDraw.Draw(im)
for i in range(9):
    x,y=random.randint(0,300),i*140+random.randint(0,60);r=random.randint(50,110);d.ellipse((x-r,y-r,x+r,y+r),fill=random.choice([(236,72,150),(250,196,40),(80,60,170),(20,24,30)]))
t=Image.new('L',(1100,250),0);ImageDraw.Draw(t).text((550,125),'ZIKA',font=F(250,100,900,True),fill=255,anchor='mm');t=t.rotate(90,expand=True);im.paste(Image.new('RGB',t.size,(245,240,230)),(25,50),t);im.save(A/'skate3.png')
