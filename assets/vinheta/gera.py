# fotos da moldura (fundo liso, recorte 4:5) e o fundo gasto da abertura
from PIL import Image, ImageDraw, ImageOps
import random, os
R=os.path.dirname(os.path.abspath(__file__));P=R+'/../../site/public/'
def foto(f,sai,cx,alt,topo,fundo):
    a=Image.open(P+f).convert('RGBA');W,H=480,600;s=alt*H/a.height;a=a.resize((round(a.width*s),round(a.height*s)),Image.LANCZOS)
    y=Image.linear_gradient('L').resize((W,H));b=Image.composite(Image.new('RGB',(W,H),fundo[1]),Image.new('RGB',(W,H),fundo[0]),y)
    b.paste(a,(round(W/2-cx*a.width),round(H-a.height+topo*H)),a);b.save(P+f'vinheta/{sai}.webp',quality=72,method=6)
CLARO=('#d3d4d8','#7d7e88');VERM=('#ee3f2a','#a81b0f')
for f,cx,alt in(('zico',.5,.86),('leao',.62,.9),('erika',.55,.92),('neto',.55,.9),('deborah',.5,.92)): foto(f'gente/{f}.webp',f,cx,alt,.0,CLARO)
foto('dupla/igao-oculos.webp','igao',.6,.92,0,VERM);foto('dupla/mitico-oculos.webp','mitico',.44,.92,0,VERM)
random.seed(807);W,H=1400,875
t=Image.open(R+'/../texturas/scuffed_cement_cor.jpg').convert('L').resize((W,W)).crop((0,0,W,H));t=ImageOps.autocontrast(t,cutoff=1)
b=Image.composite(Image.new('RGB',(W,H),'#2c2a31'),Image.new('RGB',(W,H),'#0c0b10'),t.point(lambda v:v*.75));b.save(P+'vinheta/fundo.webp',quality=55,method=6)
p=Image.new('RGBA',(900,900),(0,0,0,0));d=ImageDraw.Draw(p)
for _ in range(150):
    x,y=random.random()*900,random.random()*900;r=random.choice((.6,.8,1,1.6));d.ellipse((x-r,y-r,x+r,y+r),fill=(255,250,235,random.randint(60,190)))
for _ in range(9):
    x,y=random.random()*900,random.random()*900;d.line((x,y,x+random.uniform(-6,6),y+random.uniform(20,90)),fill=(255,250,235,45),width=1)
p.save(P+'vinheta/poeira.webp',quality=50,method=6)
print({f:os.path.getsize(P+'vinheta/'+f)//1024 for f in os.listdir(P+'vinheta')})
L=['zico','leao','erika','neto','deborah','igao','mitico'];S=Image.new('RGB',(7*200+400,250))
for i,f in enumerate(L):S.paste(Image.open(P+f'vinheta/{f}.webp').resize((200,250)),(i*200,0))
S.paste(Image.open(P+'vinheta/fundo.webp').resize((400,250)),(1400,0))
import sys
if len(sys.argv)>1:S.save(sys.argv[1])
