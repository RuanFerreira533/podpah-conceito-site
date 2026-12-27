# fotos da moldura (fundo liso, recorte 4:5) e o fundo gasto da abertura
from PIL import Image, ImageDraw, ImageOps
import random, os
R=os.path.dirname(os.path.abspath(__file__));P=R+'/../../site/public/'
def foto(sai,fundo,*gente):
    W,H=480,600;y=Image.linear_gradient('L').resize((W,H));b=Image.composite(Image.new('RGB',(W,H),fundo[1]),Image.new('RGB',(W,H),fundo[0]),y)
    for f,cx,alt,x,desce in gente:
        a=Image.open(R+f'/../canais/gente/{f}.png').convert('RGBA');a=a.crop(a.split()[3].point(lambda v:255*(v>60)).getbbox());s=alt*H/a.height;a=a.resize((round(a.width*s),round(a.height*s)),Image.LANCZOS)
        b.paste(a,(round(W*x-cx*a.width),round(H-a.height+desce*H)),a)
    b.save(P+f'vinheta/{sai}.webp',quality=72,method=6)
VERM,AZUL,VERDE,NOITE=('#ee3f2a','#a81b0f'),('#2f68f5','#123a9e'),('#129456','#06502d'),('#3a3742','#17151d')
# só roupa escura: no celular o letreiro amarelo passa por cima do peito
foto('igao',VERM,('igao-fone',.46,.92,.52,0));foto('mitico',VERM,('mitico-premio',.5,1.45,.5,.52))
foto('igao2',NOITE,('igao-camisa',.24,1.57,.42,.64));foto('mitico2',VERDE,('mitico-riso',.47,1.36,.56,.44))
foto('igao3',AZUL,('igao-fone',.46,1.15,.5,.24));foto('mitico3',VERM,('mitico-premio',.5,1.7,.5,.76))
foto('dupla',VERM,('ig-mesa',.5,1.22,.5,.3))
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
L=['igao','mitico','igao2','mitico2','igao3','mitico3','dupla'];S=Image.new('RGB',(7*200+400,250))
for i,f in enumerate(L):S.paste(Image.open(P+f'vinheta/{f}.webp').resize((200,250)),(i*200,0))
S.paste(Image.open(P+'vinheta/fundo.webp').resize((400,250)),(1400,0))
import sys
if len(sys.argv)>1:S.save(sys.argv[1])
