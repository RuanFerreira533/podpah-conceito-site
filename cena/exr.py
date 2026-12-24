"""EXR -> npy. blender -b -P cena/exr.py -- <pasta>"""
import bpy,sys,glob,os,numpy as np
d=sys.argv[-1]
for f in glob.glob(d+'/*.exr'):
    i=bpy.data.images.load(f);i.colorspace_settings.name='Non-Color';w,h=i.size;a=np.empty(w*h*4,'f4');i.pixels.foreach_get(a)
    np.save(d+'/'+os.path.basename(f).rsplit('_',1)[0]+'.npy',a.reshape(h,w,4)[::-1].astype('f2' if '_Z_' not in f else 'f4'));bpy.data.images.remove(i)
