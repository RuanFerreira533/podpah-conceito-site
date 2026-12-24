from rembg import remove,new_session
from PIL import Image
s=new_session('isnet-general-use')
for n in('FA8IU9OJHCo','d-mnf0xBHu0','DrHsDnPqhKo'):
    im=Image.open(f'dupla/c/{n}.jpg').convert('RGB')
    if n[0]!='D': im=im.crop((420 if n[0]=='F' else 500,0,1280,720))
    remove(im,session=s,only_mask=True).save(f'dupla/m/{n}.png');im.save(f'dupla/m/{n}_o.png')
