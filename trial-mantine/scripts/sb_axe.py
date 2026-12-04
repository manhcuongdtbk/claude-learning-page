"""Chạy axe-core trên mọi story của Storybook (sáng + tối). In story có vi phạm."""
import asyncio, json, sys
from playwright.async_api import async_playwright
AXE=open('/home/claude/clp/trial-mantine/node_modules/axe-core/axe.min.js').read()
idx=json.load(open('/home/claude/clp/trial-mantine/sb-dist/index.json'))['entries']
ids=[k for k,v in idx.items() if v.get('type')=='story']
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':1280,'height':800}); errs=[]
    pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    bad=0; tot=0
    for sid in ids:
      for th in ['light','dark']:
        errs.clear()
        await pg.goto(f'http://localhost:8812/iframe.html?id={sid}&viewMode=story&globals=theme:{th}'); await pg.wait_for_timeout(1500)
        await pg.add_script_tag(content=AXE)
        r=await pg.evaluate("axe.run(document.querySelector('#storybook-root'),{resultTypes:['violations']}).then(r=>r.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target.join(' ')]))")
        tot+=1
        if r or errs: bad+=1; print(sid,th,r,errs[:2])
    print('stories×theme',tot,'có lỗi',bad)
    await b.close()
asyncio.run(main())
