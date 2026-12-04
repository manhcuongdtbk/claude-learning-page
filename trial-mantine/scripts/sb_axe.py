"""Chạy axe-core trên mọi story của Storybook (sáng + tối). In story có vi phạm."""
import asyncio, json, sys
from playwright.async_api import async_playwright
AXE=open('/home/claude/clp/trial-mantine/node_modules/axe-core/axe.min.js').read()
idx=json.load(open('/home/claude/clp/trial-mantine/sb-dist/index.json'))['entries']
ids=[k for k,v in idx.items() if v.get('type')=='story']
# mỗi story chạy ở cỡ màn mặc định của nó (viewport.start trong gen.mjs), không có thì 1280×800 (audit CPB-104 vòng 2)
import re
G=open('/home/claude/clp/trial-mantine/src/stories/gen.mjs').read(); V=open('/home/claude/clp/trial-mantine/src/stories/viewports.mjs').read()
VIEW=dict(re.findall(r"(\w+): '([\w-]+)'", re.search(r"const VIEW = \{([^}]*)\}",G).group(1)))
SIZE={k:(int(w),int(h)) for k,w,h in re.findall(r"'([\w-]+)': v\('[^']*', (\d+), (\d+)",V)}
def size(sid):
  key=re.sub(r'^\d+-\d+-|\.stories\.jsx$','',idx[sid]['importPath'].split('/')[-1])
  return SIZE.get(VIEW.get(key),(1280,800))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':1280,'height':800}); errs=[]
    pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.on('response',lambda r: errs.append(f'{r.status} {r.url}') if r.status>=400 else None)
    bad=0; tot=0
    for sid in ids:
      for th in ['light','dark']:
        errs.clear(); w,h=size(sid); await pg.set_viewport_size({'width':w,'height':h})
        await pg.goto(f'http://localhost:8812/iframe.html?id={sid}&viewMode=story&globals=theme:{th}'); await pg.wait_for_timeout(1500)
        await pg.add_script_tag(content=AXE)
        r=await pg.evaluate("axe.run(document.querySelector('#storybook-root'),{resultTypes:['violations']}).then(r=>r.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target.join(' ')]))")
        tot+=1
        if r or errs: bad+=1; print(sid,th,r,errs[:2])
    print('stories×theme',tot,'có lỗi',bad)
    await b.close()
asyncio.run(main())
