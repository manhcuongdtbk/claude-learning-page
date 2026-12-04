"""Chụp trang thử ở 6 cỡ màn × sáng/tối. Dùng: python3 shots.py <thư mục ra> [nhãn]"""
import asyncio, sys, json, os
from playwright.async_api import async_playwright
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
SIZES=[('s23u',384,671,True),('s23u-ngang',790,235,True),('y700',640,841,True),('y700-ngang',1024,457,True),('mac14',1512,727,False),('lg27',2560,1187,False)]
MEASURE="""(()=>{const mm=document.querySelector('.mantine-AppShell-main');const m=mm.getBoundingClientRect();const cs=getComputedStyle(mm);
const L0=m.left+parseFloat(cs.paddingLeft),R0=m.right-parseFloat(cs.paddingRight);const r={content:[Math.round(L0),Math.round(R0)]};
const col=[...document.querySelectorAll('main [data-col]')].map(e=>e.getBoundingClientRect()).filter(b=>b.width>0&&b.right>0&&b.left<innerWidth)[0];
if(col){const pad=16;r.col=[Math.round(col.left),Math.round(col.right)];r.gapL=Math.round(col.left-L0);r.gapR=Math.round(R0-col.right);}
const tt=[...document.querySelectorAll('main h1, main h2')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&b.left>=0&&b.left<innerWidth})[0];
if(tt){const b=tt.getBoundingClientRect();r.title=[Math.round(b.left),Math.round(b.right)];}
const nx=[...document.querySelectorAll('main button, main a')].find(e=>/Ý tiếp/.test(e.textContent)&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().left<innerWidth);
if(nx){const b=nx.getBoundingClientRect();r.next=[Math.round(b.left),Math.round(b.right)];}
r.hscroll=document.scrollingElement.scrollWidth>innerWidth;
return r;})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    res={}
    for name,w,h,touch in SIZES:
      for sch in ['light','dark']:
        ctx=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=1 if w>2000 else 2 if w<800 else 1.5,color_scheme=sch,has_touch=touch,is_mobile=touch)
        pg=await ctx.new_page(); errs=[]; pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('http://localhost:8811/#ban-do'); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=f'{OUT}/{name}-{sch}-ban-do.png',full_page=True)
        await pg.goto('http://localhost:8811/#bai-giao-viec'); await pg.wait_for_timeout(1200)
        key=f'{name}-{sch}'
        if not touch:
          # Trang dài
          await pg.evaluate("localStorage.setItem('hoc-claude-v1', JSON.stringify({...JSON.parse(localStorage.getItem('hoc-claude-v1')||'{}'),layout:'page'}))"); await pg.reload(); await pg.wait_for_timeout(1500)
          res[key+'-page']=await pg.evaluate(MEASURE)
          await pg.screenshot(path=f'{OUT}/{name}-{sch}-trang-dai.png',full_page=True)
          await pg.evaluate("localStorage.setItem('hoc-claude-v1', JSON.stringify({...JSON.parse(localStorage.getItem('hoc-claude-v1')||'{}'),layout:'cards'}))"); await pg.reload(); await pg.wait_for_timeout(1500)
        # Thẻ: chụp thẻ 1, 2 (luồng), và mọi thẻ còn lại
        for i in range(9):
          await pg.screenshot(path=f'{OUT}/{name}-{sch}-the{i+1}.png',full_page=True)
          if i==0: res[key+'-cards']=await pg.evaluate(MEASURE)
          await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(500)
        res[key+'-errors']=errs
        await ctx.close()
    json.dump(res,open(f'{OUT}/measure.json','w'),ensure_ascii=False,indent=1)
    await b.close()
asyncio.run(main())
