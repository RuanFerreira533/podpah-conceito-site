"""Contorno do logo oficial -> cena/logo.json. Uso: uv run --with opencv-python-headless --with numpy cena/tracar_logo.py"""
import cv2,json,numpy as np,pathlib
R=pathlib.Path(__file__).parent
a=cv2.imread(str(R.parent/'assets/logo-oficial.png'),cv2.IMREAD_UNCHANGED)[...,3]
a=cv2.copyMakeBorder(a,20,20,20,20,cv2.BORDER_CONSTANT)
_,b=cv2.threshold(cv2.GaussianBlur(a,(5,5),0),127,255,0)
c,h=cv2.findContours(b,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
H,W=a.shape;o=[]
for k,x in enumerate(c):
    if cv2.contourArea(x)<200: continue
    q=cv2.approxPolyDP(x,1.3,True)[:,0]
    o.append({'furo':int(h[0][k][3])>=0,'pontos':[[round((float(px)-W/2)/W,5),round((H/2-float(py))/W,5)] for px,py in q],'area':cv2.contourArea(x)})
print([(d['furo'],len(d['pontos']),d['area']) for d in o]);json.dump(o,open(R/'logo.json','w'))
