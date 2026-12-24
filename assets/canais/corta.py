"""recorta das capas oficiais só as pessoas, sem o texto da capa"""
from PIL import Image
import os
D=os.path.dirname(os.path.abspath(__file__));O=os.path.join(D,'../../site/public/canais')
C=dict(tv=(380,0,1150,560),cortes=(16,16,436,390),podcast=(610,0,1130,410),quebrada=(610,75,1262,470),rango=(380,0,1080,480),visita=(480,0,1140,500),aldeia=(200,0,1240,400),paquera=(60,0,1240,500),falha=(330,30,1010,460),x1=(0,60,1280,690),cozinha=(230,40,1240,520),regaca=(200,0,1050,580))
for n,b in C.items():
    im=Image.open(f'{D}/{n}.jpg').convert('RGB').crop(b);m=1000 if n=='tv' else 640;im.thumbnail((m,m));im.save(f'{O}/{n}.webp',quality=78,method=6)
print(sum(os.path.getsize(f'{O}/{n}.webp') for n in C)//1024,'KB')
