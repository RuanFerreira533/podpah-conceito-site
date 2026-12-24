import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',args=['--allow-file-access-from-files'])
    for n in sys.argv[1:]:
        g=b.new_page(viewport={'width':1600,'height':1816});g.on('console',lambda m:print(m.text));g.on('pageerror',lambda e:print('ERRO',e));g.goto(f'file:///C:/Users/ruanf/AppData/Local/Temp/claude/s/416980325485/scratchpad/conc/{n}.html');g.wait_for_timeout(1500);g.screenshot(path=f'{n}.png')
    b.close()
