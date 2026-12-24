import sys,glob,os
from rembg import remove,new_session
from PIL import Image
s=new_session('birefnet-portrait' if len(sys.argv)>3 else 'isnet-general-use')
for f in sorted(glob.glob(sys.argv[1]+'/*.jpg')):
    im=Image.open(f).convert('RGB');m=remove(im,session=s,only_mask=True,post_process_mask=False);m.save(sys.argv[2]+'/'+os.path.basename(f)[:-4]+'.png');print(f,flush=True)
