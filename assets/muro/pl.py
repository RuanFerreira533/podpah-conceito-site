import re,json,subprocess
from concurrent.futures import ThreadPoolExecutor
h=open('yt2/pl.html',encoding='utf-8').read();d=json.loads(re.search(r'var ytInitialData = (\{.*?\});</script>',h)[1]);L=[]
def an(o):
    if isinstance(o,dict):
        if 'playlistVideoRenderer' in o: v=o['playlistVideoRenderer'];L.append((v['videoId'],v['title']['runs'][0]['text'],v.get('lengthText',{}).get('simpleText')))
        elif 'lockupViewModel' in o: v=o['lockupViewModel'];L.append((v.get('contentId'),v['metadata']['lockupMetadataViewModel']['title']['content'],(re.findall(r'"text": "(\d+:[\d:]+)"',json.dumps(v))+[''])[0]))
        else: [an(x) for x in o.values()]
    elif isinstance(o,list): [an(x) for x in o]
an(d);print(len(L));json.dump(L,open('yt2/l.json','w',encoding='utf-8'),ensure_ascii=False)
S=[x for x in L if re.search(r'#\d+',x[1]) and not re.search(r' & | E |,|\+',x[1])];print(len(S))
def bx(x): subprocess.run(['curl','-sfL','-m','20','-o',f'yt2/{x[0]}.jpg',f'https://i.ytimg.com/vi/{x[0]}/maxresdefault.jpg'])
S=S[:48]
with ThreadPoolExecutor(8) as p: list(p.map(bx,S))
from PIL import Image,ImageDraw
import os
W=Image.new('RGB',(2000,1140))
for i,x in enumerate(S):
    print(i,x[0],x[1],x[2])
    if os.path.exists(f'yt2/{x[0]}.jpg'): W.paste(Image.open(f'yt2/{x[0]}.jpg').convert('RGB').resize((250,141)),(i%8*250,i//8*190));ImageDraw.Draw(W).text((i%8*250+6,i//8*190+145),str(i),fill='white',font_size=30)
json.dump(S,open('yt2/s.json','w',encoding='utf-8'),ensure_ascii=False);W.save('yt2/folha.png')
