"""Kiểm 12 tổ hợp (6 cỡ × sáng/tối): lỗi console, cuộn ngang, nút < 24px, axe (Bản đồ 3 kiểu + Bài 2.1 mọi thẻ / Trang dài).
Thêm: s23u đo đáy chữ bước ở cả 6 bước (phải ≤ đỉnh thanh tab đáy); Compare: dòng ✗/✓ cùng hàng."""
import asyncio, json
from playwright.async_api import async_playwright
AXE=open('/home/claude/clp/trial-mantine/node_modules/axe-core/axe.min.js').read()
SIZES=[('s23u',384,671,True),('s23u-ngang',790,235,True),('y700',640,841,True),('y700-ngang',1024,457,True),('mac14',1512,727,False),('lg27',2560,1187,False)]
SMALL="""[...document.querySelectorAll('button,[role=button],a[href],input,[role=radio],[role=tab]')].filter(e=>{const b=e.getBoundingClientRect();if(!b.width||!b.height)return false;
 if(e.closest('[inert],[aria-hidden=true]'))return false; if(e.tagName==='A'&&e.closest('p,li,.mantine-Text-root'))return false; if(e.type==='radio'||e.type==='checkbox')return false;
 return Math.min(b.width,b.height)<24}).map(e=>(e.getAttribute('aria-label')||e.textContent||e.tagName).slice(0,30))"""
async def axe(pg):
  await pg.add_script_tag(content=AXE)
  return await pg.evaluate("axe.run(document,{resultTypes:['violations']}).then(r=>r.violations.map(v=>v.id+':'+v.nodes.length))")
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    tot={'errors':0,'hscroll':0,'small':0,'axe':0}
    for name,w,h,touch in SIZES:
      for sch in ['light','dark']:
        ctx=await b.new_context(viewport={'width':w,'height':h},color_scheme=sch,has_touch=touch,is_mobile=touch); pg=await ctx.new_page(); errs=[]
        pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: errs.append('pageerror: '+str(e)))
        probs=[]
        for ms in ['now','a','b']:
          await pg.goto('http://localhost:8811/#ban-do'); await pg.evaluate(f"localStorage.setItem('hoc-claude-v1',JSON.stringify({{...JSON.parse(localStorage.getItem('hoc-claude-v1')||'{{}}'),mapStyle:'{ms}',layout:'cards'}}))"); await pg.reload(); await pg.wait_for_timeout(900)
          a=await axe(pg); s=await pg.evaluate(SMALL); hs=await pg.evaluate('document.scrollingElement.scrollWidth>innerWidth')
          if a: probs.append(('axe map '+ms,a))
          if s: probs.append(('small map '+ms,s))
          if hs: probs.append(('hscroll map '+ms,))
        await pg.goto('http://localhost:8811/#bai-giao-viec'); await pg.wait_for_timeout(900)
        for i in range(9):
          for c in await pg.query_selector_all('.mantine-Carousel-slide:not([inert]) .mantine-Accordion-control[aria-expanded=false]'): await c.click(); await pg.wait_for_timeout(150)
          a=await axe(pg); s=await pg.evaluate(SMALL); hs=await pg.evaluate('document.scrollingElement.scrollWidth>innerWidth')
          if a: probs.append((f'axe the{i+1}',a))
          if s: probs.append((f'small the{i+1}',s))
          if hs: probs.append((f'hscroll the{i+1}',))
          if i==1 and name in ('s23u','y700'):
            foot=await pg.evaluate("document.querySelector('.mantine-AppShell-footer').getBoundingClientRect().top")
            bot=[]; await pg.evaluate('scrollTo(0,0)'); await pg.wait_for_timeout(300)
            for k in range(6):
              bot.append(round(await pg.evaluate("document.querySelector('.mantine-Carousel-slide:not([inert]) [aria-live=polite]').getBoundingClientRect().bottom+scrollY")))
              nb=pg.locator('.mantine-Carousel-slide:not([inert]) button:has-text("Bước sau")')
              if await nb.count(): await nb.click(); await pg.wait_for_timeout(200)
            print(name,sch,'đáy chữ bước 6 bước',bot,'đỉnh thanh đáy',round(foot))
          if i in (2,5) and w>=640:
            d=await pg.evaluate("(()=>{const g=[...document.querySelectorAll('.mantine-Carousel-slide:not([inert]) .mantine-SimpleGrid-root')].find(x=>x.querySelector('.tabler-icon-circle-x'));if(!g)return null;const ps=[...g.children].map(c=>[c.getBoundingClientRect(),c.querySelector('.mantine-Group-root').getBoundingClientRect()]);return ps.map(([p,r])=>[Math.round(p.height),Math.round(p.bottom-r.bottom)])})()")
            print(name,sch,f'thẻ {i+1} Compare [cao khối, đáy dòng ✗/✓ tới đáy khối]',d)
          if i==8:
            # chấm điểm quiz (chọn đáp án đầu mỗi câu) để axe thấy cả hộp Đúng/Chưa đúng
            sl='.mantine-Carousel-slide:not([inert])'
            for g in await pg.query_selector_all(sl+' [role=radiogroup]'):
              c=await g.query_selector('[role=radio]')
              if c: await c.click()
            await pg.click(sl+' button:has-text("Chấm điểm")'); await pg.wait_for_timeout(500)
            a=await axe(pg)
            if a: probs.append(('axe quiz graded',a))
          await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(450)
        if not touch:
          await pg.evaluate("localStorage.setItem('hoc-claude-v1',JSON.stringify({...JSON.parse(localStorage.getItem('hoc-claude-v1')||'{}'),layout:'page'}))"); await pg.reload(); await pg.wait_for_timeout(1200)
          a=await axe(pg); s=await pg.evaluate(SMALL); hs=await pg.evaluate('document.scrollingElement.scrollWidth>innerWidth')
          if hs: probs.append(('hscroll page',))
          if a: probs.append(('axe page',a))
          if s: probs.append(('small page',s))
        if errs: probs.append(('console',errs[:3]))
        tot['errors']+=len(errs); tot['axe']+=sum(1 for x in probs if x[0].startswith('axe')); tot['small']+=sum(1 for x in probs if x[0].startswith('small')); tot['hscroll']+=sum(1 for x in probs if x[0].startswith('hscroll'))
        print(name,sch,'OK' if not probs else probs)
        await ctx.close()
    print('TỔNG',tot)
    await b.close()
asyncio.run(main())
