from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops,ImageStat
import io
A=dict(l1=.88,l2=.85,l3=.7,neon=1,prat=.7,fill=.28,lant=.18);O=dict(l1=0,l2=0,l3=0,neon=0,prat=0,fill=.13,lant=0)
E={'0-apagado':O,'1-esq':{**O,'l1':.88,'fill':.15},'2-dir':{**O,'l1':.88,'l3':.7,'fill':.2},'3-teto':{**A,'neon':0},'4-aceso':A}
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    for k,(w,h) in(('h',(1600,900)),('v',(840,1485))):
        c=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce');g=c.new_page();g.goto('http://localhost:3040/estudio');g.wait_for_timeout(5000)
        print(k,g.evaluate("""()=>{const e=document.querySelector('canvas');let f=e[Object.keys(e).find(k=>k.startsWith('__reactFiber'))];
          while(f){let h=f.memoizedState;while(h&&typeof h==='object'&&'next' in h){const v=h.memoizedState;if(v&&v.current&&v.current.luz){window.P=v.current;return Object.assign({},P.luz,P.cam)}h=h.next}f=f.return}return 'nada'}"""))
        g.add_style_tag(content='main>*:not(section){display:none!important} section>*:not(canvas){visibility:hidden!important} section>* *{visibility:hidden!important} nextjs-portal{display:none!important}')
        for n,l in E.items():
            g.evaluate("l=>Object.assign(P.luz,l)",l);g.wait_for_timeout(350);im=Image.open(io.BytesIO(g.screenshot())).convert('RGB');im.save(f'luz/{k}-{n}.png')
        f=Image.open(f'C:/WEB-STUDIO/WORKSPACES/podpah-conceito/site/public/cena/{k}/foto.webp').convert('RGB');print('diferenca para a foto atual',ImageStat.Stat(ImageChops.difference(f,im)).mean);c.close()
    b.close()
W=Image.new('RGB',(2000,620))
for i,n in enumerate(E):
    W.paste(Image.open(f'luz/h-{n}.png').resize((396,223)),(i*400,0));W.paste(Image.open(f'luz/v-{n}.png').resize((220,389)),(i*400+80,230))
W.save('luz/t.png')
