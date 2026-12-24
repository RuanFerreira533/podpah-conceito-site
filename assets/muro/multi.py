import json,re,numpy as np
from PIL import Image
O=r'C:/WEB-STUDIO/WORKSPACES/podpah-conceito/site/public/muro/gente/'
N={'Q4q11d1xwPY':('TOKIODK','tokiodk'),'eoU2pPQkyWg':('IZA','iza'),'2CalvcMT0KE':('Deborah Secco','deborah'),'JOmKC70iFR8':('Jean Lord Silva','jean'),'HT_GHvmJhf0':('Paulo Vieira','paulo'),'XCLQL60NSOI':('Gabigol','gabigol'),'udy33WnpYp4':('Fontinnele','fontinnele'),
'wMPFkOIn4SA':('Muricy Ramalho','muricy'),'l5advc9N6nA':('Craque Neto','neto'),'7jkX_TfkmFU':('MC Jacaré','jacare'),'Wzq96BIEDSE':('Panda','panda'),'J_jHVwAp0Uk':('MC G15','g15'),'IOTvd2wwwdU':('Rafael Leão','leao'),'UrZHvpT37jo':('Kosky','kosky'),'GJ5q6fyeWUY':('Vini Maga','maga'),'fedpL8CbfWE':('Yuri Redicopa','yuri'),'pkx6fXupkaM':('Kevin','kevin'),'jjDsSHr3uLo':('Antony','antony'),'_eiURkGoy9o':('Nattan','nattan'),'Kiji7WSIsaE':('Gui Santos','gui'),'FGCJvRmWzjc':('Erika Hilton','erika'),'_S9up3mOpnY':('Zico','zico'),'ns0xkrA8TJo':('MC Livinho','livinho')}
ordem='zico erika leao fontinnele neto kosky nattan antony  gui maga panda deborah kevin muricy yuri  gabigol jacare tokiodk iza livinho jean g15 paulo'.split()
num={i:re.search(r'#(\d+)',t)[1] for i,t,_ in json.load(open('yt2/s.json',encoding='utf-8'))}
B={v[1]:(k,v[0]) for k,v in N.items()};L=[];tot=0
for f in ordem:
    i,nome=B[f]
    for s,q in(('',80),('_ht',62)):
        im=Image.open(f'gente/{i}{s}.png');im=im.resize((round(im.width*460/im.height),460),1);im.save(O+f+s+'.webp',quality=q,alpha_quality=85,method=5)
    a=np.asarray(im)[:,:,3]>120;t=a[:int(460*.32)];xs=np.nonzero(t)[1];fx=(np.percentile(xs,4)+np.percentile(xs,96))/2/im.width
    L.append(f'  {{ nome: "{nome}", n: {num[i]}, id: "{i}", foto: "{f}", w: {im.width}, cx: {fx:.2f} }},')
print('\n'.join(L))
open('conv.ts','w',encoding='utf-8').write('\n/** Todos sozinhos na capa. `w` para 460 de altura; `cx` é onde fica o rosto, para alinhar a fileira. */\nexport const CONVIDADOS = [\n'+'\n'.join(L)+'\n];\n')
