# Kiểm trang học "Hướng dẫn dùng Claude" trước khi đăng (DoD ở đầu PROCESS.md).
# Cách chạy: python3 check.py <thư mục có index.html + data.json>  (trong repo: python3 check.py site)
# Cần cho phần hiển thị (D7): pip install playwright && python3 -m playwright install chromium
# Kết quả: FAIL = phải sửa trước khi đăng; WARN = Claude đọc và quyết, ghi lý do nếu bỏ qua.
# Script chỉ kiểm hình thức; D1 (bản dịch đúng repo glossary-en-vi), D3/D4 (văn), D8–D10 Claude tự soát + audit.
import json, re, sys, subprocess, time, unicodedata, asyncio, os, socket, urllib.request

SITE = sys.argv[1] if len(sys.argv) > 1 else '.'
d = json.load(open(os.path.join(SITE, 'data.json'), encoding='utf-8'))
G = {g['t']: g for g in d['glossary']}
FIGS = d.get('figs', {})
fails, warns = [], []
def F(m): fails.append(m)
def W(m): warns.append(m)

# Bản build Mantine (thư mục dist của trial-mantine: có assets/index.js) hay trang cũ (site/). Bản Mantine: chữ trong hình lấy từ
# scripts/figs-text.mjs (render từng hình phía server, đúng chữ người đọc thấy); hình chưa dựng lại vẫn đọc SVG trong data.json.
MANTINE = os.path.exists(os.path.join(SITE, 'assets', 'index.js'))
FT = {}
if MANTINE:
    src = os.path.dirname(os.path.abspath(SITE))
    try:
        r = subprocess.run(['node', 'scripts/figs-text.mjs'], cwd=src, capture_output=True, text=True, timeout=120)
        FT = json.loads(r.stdout) if r.returncode == 0 else {}
        if not FT: F(f'không lấy được chữ trong hình bản Mantine (node scripts/figs-text.mjs ở {src}): {r.stderr.strip()[-300:]}')
    except Exception as e: F(f'không chạy được scripts/figs-text.mjs: {type(e).__name__}: {e}')
CIRCLED = {chr(0x2460 + i): str(i + 1) for i in range(20)}  # ① … ⑳
def mermaid_plain(code):  # chỉ giữ chữ người đọc thấy: tên người tham gia, chữ trên mũi tên, nhãn loop, Note
    out = []
    for ln in code.split('\n'):
        ln = ln.strip()
        m = re.match(r'participant \w+ as (.+)', ln) or re.match(r'[\w]+\s*-?-?>>?\+?-?\s*[\w]+\s*:\s*(.+)', ln) or re.match(r'(?:loop|alt|else|opt)\s+(.+)', ln) or re.match(r'Note (?:over|left of|right of) [^:]+:\s*(.+)', ln)
        if m: out.append(m.group(1))
        elif re.search(r'-[->)x]|^(actor|participant|rect|par|and|critical|break)\b', ln): F(f'figs-text: dòng Mermaid không đọc được chữ (D1 sẽ bỏ sót): {ln[:60]}')
    return '\n'.join(out)
def fig_has(k): return k in FT or k in FIGS
def fig_text(k):
    if k in FT: return mermaid_plain(FT[k]['text']) if FT[k]['kind'] == 'mermaid' else FT[k]['text']
    return re.sub(r'<[^>]+>', ' ', FIGS.get(k, ''))
def fig_nums(k):  # số bước có trong hình "Xem cả N bước"
    if k in FT: return {CIRCLED[c] for c in fig_text(k) if c in CIRCLED}
    return set(re.findall(r'>\s*(\d+)\s*<', FIGS.get(k, '')))

# Chỉ tên riêng (sản phẩm, gói, định dạng file), nhãn giao diện, từ mượn phổ biến (web, file, app, chat, link, email) và từ tiếng Việt không dấu hay gặp. Tên dễ trùng từ thường (Team, Data…) để ở OK_PHRASES theo cụm. KHÔNG thêm thuật ngữ (tool, model, harness…) vào đây.
OK_WORDS = set('''Claude Anthropic Mac Android iOS Google Drive Notion Jira Settings Usage General Capabilities Help Center
Opus Sonnet Haiku Fable Code Academy USB-C claude Free Pro Ultra Low Medium High Max xhigh web file File app App chat Chat Menu menu Bạn Hạn mức
theo Khi khi Ghi ghi Xem xem Gom gom Hai hai Nghi nghi thanh Thanh nghĩ
link email Docs Slides Whiteboards Motion Sheets Design Share Export Activity Commenter ZIP Markdown PDF Word PowerPoint
Chrome Chromium Firefox Safari Cowork Windows Linux'''.split())
# Nhãn giao diện nhiều chữ: chỉ bỏ qua khi khớp cả cụm
OK_PHRASES = ['Settings > Your Claude', 'Your Claude', 'Reset memory', 'Use account memory', 'Extra high', 'nút Manage', 'mục Account', 'mục Instructions', 'Anyone with the link', 'Can view', 'Can edit', 'Only you', 'Google Docs', 'Google Slides', 'General access', 'Always share latest version', 'Team, Enterprise', 'Data:', 'Only people invited', 'Preferred browser', 'General > Tasks', 'Default for all sites', 'Chrome, Edge, Brave', 'Settings > Account', 'Settings > Privacy', 'chế độ Auto', 'Chế độ Auto', 'Always allow', 'Always ask', 'chế độ Manual', 'Needs approval', 'Plugins > Google Drive > Permissions']
VN_PLAIN = re.compile(r'^(?:[bcdghklmnpqrstvx]|ch|gh|gi|kh|ng|ngh|nh|ph|qu|th|tr)?(?:a|e|i|o|u|y|ai|ao|au|ay|eo|ia|iu|oa|oe|oi|ua|ui|uy|uoi|uoc|uong|ieu|ien|iet)(?:c|ch|m|n|ng|nh|p|t)?$', re.I)
def strip(s): return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn')

def body_text(L):
    parts = [L.get('goal', ''), L.get('lead', ''), L.get('flowTitle', '')]
    parts += [f.get('text', '') + ' ' + f.get('who', '') for f in L.get('flow', [])]
    for k in [L.get('flowFig'), L.get('flowSeq')] + [s.get('fig') for s in L.get('sections', [])]:
        if k and fig_has(k): parts.append(fig_text(k))  # chữ trong hình
    for s in L.get('sections', []):
        parts += [s.get('h', ''), s.get('s', '')] + s.get('p', []) + s.get('list', [])
        parts += [str(v) for v in (s.get('test') or {}).values()]
    return '\n'.join(parts)
def quiz_text(L):
    return '\n'.join([x.get('q', '') + '\n' + '\n'.join(x.get('a') or []) + '\n' + x.get('why', '') for x in L.get('quiz', [])])
def eng_candidates(txt, marked):
    plain = re.sub(r'\[\[.+?\]\]', '', txt); out = set()
    plain = re.sub(r'\s+', ' ', plain)
    for ph in OK_PHRASES + sorted(marked, key=len, reverse=True):  # bỏ cả cụm (nhãn giao diện, thuật ngữ đã đánh dấu), khớp nguyên từ
        plain = re.sub(r'(?<!\w)' + re.escape(ph) + r'(?!\w)', ' ', plain, flags=re.I)
    for w in re.findall(r'\b[A-Za-z][A-Za-z\-]{2,}\b', plain):
        if w in OK_WORDS or w != strip(w) or VN_PLAIN.match(w): continue
        if w.lower() in marked: continue
        out.add(w)
    return sorted(out)

ready = [L for L in d['lessons'] if L.get('status') == 'ready']
# D11 bản đồ học: ô có mã không trùng; mỗi bài sẵn sàng nằm đúng 1 ô; ô chỉ trỏ tới bài có thật; thứ tự bài = thứ tự trên bản đồ
M = d.get('map') or {}
slots = [s for t in M.get('tiers', []) for s in t.get('slots', [])]
if len(M.get('tiers', [])) != 5: F(f'bản đồ: cần 5 tầng, đang có {len(M.get("tiers", []))}')
if len(M.get('axes', [])) != 2: F(f'bản đồ: cần 2 trục, đang có {len(M.get("axes", []))}')
codes = [s.get('code') for s in slots]
if len(set(codes)) != len(codes): F('bản đồ: mã ô bị trùng')
ids = {L['id'] for L in d['lessons']}
inslot = [i for s in slots for i in s.get('lessons', [])]
for i in inslot:
    if i not in ids: F(f'bản đồ: ô trỏ tới bài không có: {i}')
for L in ready:
    if inslot.count(L['id']) != 1: F(f'{L["id"]}: bài sẵn sàng phải nằm đúng 1 ô trên bản đồ (đang {inslot.count(L["id"])})')
if [i for i in inslot if i in ids] != [L['id'] for L in d['lessons'] if L['id'] in inslot]: W('thứ tự bài trong lessons khác thứ tự trên bản đồ (nút Bài trước / Bài sau sẽ nhảy lung tung)')
for L in ready:
    lid = L['id']; txt = body_text(L)
    if not L.get('goal'): F(f'{lid}: thiếu dòng Mục tiêu (goal)')
    marked = {t.lower() for t in re.findall(r'\[\[(.+?)\]\]', txt)}
    # D1 thuật ngữ (hình thức): mọi [[x]] có trong glossary; nghĩa mở đầu bằng bản dịch. Bản dịch đúng repo hay không: Claude đối chiếu.
    for t in sorted(set(re.findall(r'\[\[(.+?)\]\]', txt))):
        if t not in G: F(f'{lid}: [[{t}]] không có trong glossary'); continue
        first = G[t]['vi'].split('.')[0]
        if not ('(tạm dịch)' in first or first.startswith('Không dịch') or len(first.split()) <= 5):
            F(f'{lid}: thuật ngữ "{t}" chưa có bản dịch ở đầu nghĩa (vd. "Mô hình." / "… (tạm dịch)." / "Không dịch, giữ tiếng Anh.")')
    c = eng_candidates(txt, marked)
    if c: W(f'{lid}: từ tiếng Anh trong bài chưa đánh dấu [[…]] (đánh dấu + glossary, hoặc ghi lý do bỏ qua): {", ".join(c)}')
    # Quiz không có nút thuật ngữ → chỉ được dùng thuật ngữ đã đánh dấu trong bài
    cq = eng_candidates(quiz_text(L), marked)
    if cq: W(f'{lid}: quiz dùng từ tiếng Anh chưa có trong khối thuật ngữ của bài: {", ".join(cq)}')
    # D2 sơ đồ bước
    if L.get('flow'):
        if not fig_has(L.get('flowFig')): F(f'{lid}: có flow nhưng thiếu flowFig')
        if not fig_has(L.get('flowSeq')): F(f'{lid}: có flow nhưng thiếu flowSeq (sequence diagram cho "Xem cả N bước trong 1 hình")')
        else:
            nums = fig_nums(L['flowSeq'])
            for k in range(1, len(L['flow']) + 1):
                if str(k) not in nums: F(f'{lid}: hình "Xem cả các bước" {L["flowSeq"]} không có số bước {k}')
    else:
        W(f'{lid}: bài không có sơ đồ bấm từng bước (flow)')
    # D3 mỗi mục: 1 câu s + hình (văn "1 câu" thì audit)
    for s in L.get('sections', []):
        h = s.get('h')
        if not s.get('s'): F(f'{lid}: mục "{h}" thiếu câu tóm tắt s')
        elif len(re.findall(r'[.!?](\s|$)', s['s'])) > 1 or s['s'].count(';') >= 2: W(f'{lid}: mục "{h}" câu tóm tắt s có hơn 1 câu (hoặc từ 2 dấu ; trở lên)')
        if not s.get('fig') and s.get('label') != 'Thử': W(f'{lid}: mục "{h}" không có hình')
        if s.get('label') not in ('TL', 'Thử', 'Suy ra'): F(f'{lid}: mục "{h}" nhãn lạ {s.get("label")}')
        if s.get('fig') and not fig_has(s['fig']): F(f'{lid}: hình {s["fig"]} không có trong figs')
        # D5 hồ sơ phép thử
        if s.get('label') == 'Thử':
            t = s.get('test') or {}
            for k in ('d', 'where', 'app', 'model', 'why', 'result'):
                v = str(t.get(k, '')).strip()
                if not v: F(f'{lid}: mục Thử "{h}" thiếu ô {k}')
                elif 'chưa ghi' in v: W(f'{lid}: mục Thử "{h}" ô {k} ghi "chưa ghi"')
    # D4 quiz (hình thức; "câu tình huống" thì audit)
    q = L.get('quiz', [])
    if len(q) < 4: F(f'{lid}: quiz ít hơn 4 câu')
    for i, x in enumerate(q):
        a, ok = x.get('a') or [], x.get('ok')
        if len(a) != 4: F(f'{lid}: quiz câu {i+1} không đủ 4 lựa chọn')
        if not isinstance(ok, int) or not 0 <= ok < len(a): F(f'{lid}: quiz câu {i+1} thiếu ok hoặc ok ngoài phạm vi')
        if i and ok is not None and q[i-1].get('ok') == ok: F(f'{lid}: quiz câu {i} và {i+1} đáp án đúng cùng vị trí')
        if not x.get('why'): F(f'{lid}: quiz câu {i+1} thiếu why')
        if '[[' in (x.get('q','') + ''.join(x.get('a') or []) + x.get('why','')): F(f'{lid}: quiz câu {i+1} có [[…]] (quiz không có nút thuật ngữ, viết chữ thường)')
    # D6 nguồn
    if not L.get('sources'): F(f'{lid}: không có nguồn')
    for s in L.get('sources', []):
        if not s.get('u', '').startswith('https://') or not s.get('d'): F(f'{lid}: nguồn "{s.get("t")}" thiếu link https hoặc ngày kiểm')

def report(done_render):
    used = {k for L in ready for k in [L.get('flowFig'), L.get('flowSeq')] + [x.get('fig') for x in L.get('sections', [])] if k}
    kinds = [FT[k]['kind'] if k in FT else 'SVG cũ' for k in used]
    print(f'Chế độ: {"bản build Mantine" if MANTINE else "trang cũ"} ({SITE}) · quét chữ {len(used)} hình: ' + ', '.join(f'{kinds.count(x)} {x}' for x in ('mantine', 'mermaid', 'SVG cũ') if kinds.count(x)))
    print(f'FAIL {len(fails)}'); [print('  -', m) for m in fails]
    print(f'WARN {len(warns)}'); [print('  -', m) for m in warns]
    if not done_render: print('D7 (hiển thị) CHƯA KIỂM ĐƯỢC: xem lỗi ở trên.')
    print('Claude tự soát + audit: D1 bản dịch đúng repo glossary-en-vi; D3 "1 câu"; D4 "câu tình huống"; D8 hình cùng kiểu bài 1; D9 TL đúng nguồn; D10 vẽ lại cả hình.')

# Lỗi phần hiển thị (vd. thiếu Playwright, server không lên) được bắt lại: kết quả kiểm tĩnh vẫn in ra

def free_port():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p

async def render(port):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for L in ready:
            for w in (1200, 390):
                for sch in ('light', 'dark'):
                    pg = await b.new_page(viewport={'width': w, 'height': 900}, color_scheme=sch)
                    errs = []
                    pg.on('pageerror', lambda e: errs.append(str(e)))
                    def onc(m):
                        t = m.text
                        if m.type == 'error' and not ('Failed to load resource' in t and re.search(r'font|woff', t, re.I)): errs.append(t)
                    pg.on('console', onc)
                    await pg.goto(f'http://127.0.0.1:{port}/index.html#bai-{L["id"]}')
                    await pg.wait_for_timeout(700)
                    tag = f'{L["id"]} {w}px {sch}'
                    if errs: F(f'{tag}: lỗi console {errs[:2]}')
                    over = await pg.evaluate("[...document.querySelectorAll('.lbody *')].filter(e=>{if(e.closest('.sr')||(e.checkVisibility&&!e.checkVisibility()))return false;const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1}).slice(0,3).map(e=>e.tagName+'.'+e.className)")
                    if over: F(f'{tag}: phần tử tràn ngang {over}')
                    mf = await pg.evaluate("""Math.min(99,...[...document.querySelectorAll('.fig svg')].filter(s=>s.getBoundingClientRect().width>0&&s.viewBox.baseVal).flatMap(s=>{const r=s.getBoundingClientRect().width/s.viewBox.baseVal.width;return [...s.querySelectorAll('text')].map(t=>parseFloat(getComputedStyle(t).fontSize)*r)}))""")
                    if mf < 12: F(f'{tag}: chữ trong hình nhỏ nhất {mf:.1f}px (< 12)')
                    # D12 chữ đậm ≤ 10% chữ đọc được, tối đa 4 cỡ chữ (không tính chữ trong hình)
                    ty = await pg.evaluate("""(()=>{const w=document.createTreeWalker(document.querySelector('#view'),NodeFilter.SHOW_TEXT);let all=0,bold=0;const sz=new Set();
                      while(w.nextNode()){const n=w.currentNode,t=n.textContent.trim();if(!t)continue;const e=n.parentElement;if(e.closest('svg')||(e.checkVisibility&&!e.checkVisibility()))continue;
                      const cs=getComputedStyle(e);all+=t.length;if(+cs.fontWeight>=600)bold+=t.length;sz.add(Math.round(parseFloat(cs.fontSize)))}
                      return {pct:all?Math.round(bold*100/all):0,sizes:[...sz].sort((a,b)=>a-b)}})()""")
                    if ty['pct'] > 10: F(f'{tag}: chữ đậm {ty["pct"]}% (> 10%)')
                    if len(ty['sizes']) > 4: F(f'{tag}: {len(ty["sizes"])} cỡ chữ {ty["sizes"]} (> 4)')
                    first = await pg.evaluate("(document.querySelector('.lbody > .sec h3')||{}).innerText||''")
                    if not first.startswith('Thuật ngữ'): F(f'{tag}: khối đầu bài không phải "Thuật ngữ cần biết trước"')
                    await pg.close()
        # Màn Bản đồ học (mặc định khi mở trang không có #): lỗi console, tràn ngang, đủ ô
        for w in (1200, 390):
            for sch in ('light', 'dark'):
                pg = await b.new_page(viewport={'width': w, 'height': 900}, color_scheme=sch)
                errs = []
                pg.on('pageerror', lambda e: errs.append(str(e)))
                pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and not ('Failed to load resource' in m.text and re.search(r'font|woff', m.text, re.I)) else None)
                await pg.goto(f'http://127.0.0.1:{port}/index.html')
                await pg.wait_for_timeout(700)
                tag = f'bản đồ {w}px {sch}'
                if errs: F(f'{tag}: lỗi console {errs[:2]}')
                n = await pg.evaluate("document.querySelectorAll('#view .slot').length")
                if n != len(slots): F(f'{tag}: hiện {n} ô, dữ liệu có {len(slots)} ô')
                over = await pg.evaluate("[...document.querySelectorAll('#view *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1}).slice(0,3).map(e=>e.tagName+'.'+e.className)")
                if over: F(f'{tag}: phần tử tràn ngang {over}')
                spill = await pg.evaluate("[...document.querySelectorAll('#view .slot')].filter(c=>c.scrollWidth>c.clientWidth+1).map(c=>c.querySelector('.code').textContent)")
                if spill: F(f'{tag}: chữ tràn ra ngoài ô {spill}')
                ty = await pg.evaluate("""(()=>{const w=document.createTreeWalker(document.querySelector('#view'),NodeFilter.SHOW_TEXT);let all=0,bold=0;const sz=new Set();
                  while(w.nextNode()){const n=w.currentNode,t=n.textContent.trim();if(!t)continue;const e=n.parentElement;if(e.closest('svg')||(e.checkVisibility&&!e.checkVisibility()))continue;
                  const cs=getComputedStyle(e);all+=t.length;if(+cs.fontWeight>=600)bold+=t.length;sz.add(Math.round(parseFloat(cs.fontSize)))}
                  return {pct:all?Math.round(bold*100/all):0,sizes:[...sz].sort((a,b)=>a-b)}})()""")
                if ty['pct'] > 10: F(f'{tag}: chữ đậm {ty["pct"]}% (> 10%)')
                if len(ty['sizes']) > 4: F(f'{tag}: {len(ty["sizes"])} cỡ chữ {ty["sizes"]} (> 4)')
                await pg.close()
        await b.close()

# ---------- D7 + D12 cho bản build Mantine (CPB-102 đợt 2; gộp scripts/verify.py cũ) ----------
# Đo trên phần người đọc thấy: chữ nhỏ nhất (gồm chữ hình Mermaid đã co theo khung), cuộn ngang, chữ nút bị cắt,
# nút < 24px, lỗi console, axe (Trang dài trên máy tính). Điện thoại: lần lượt từng thẻ, mở hết "Chi tiết" và "Xem cả N bước".
MQ_TEXT = """(root)=>{const out={min:99,minAt:'',bold:0,all:0,sizes:new Set()};const vis=e=>!(e.checkVisibility&&!e.checkVisibility({visibilityProperty:true,opacityProperty:false}))&&!e.closest('[inert],[aria-hidden=true],.mantine-VisuallyHidden-root');
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(w.nextNode()){const n=w.currentNode,t=n.textContent.trim();if(!t)continue;const e=n.parentElement;if(!e||!vis(e))continue;
    let fs=parseFloat(getComputedStyle(e).fontSize);const svg=e.closest('svg');if(svg){const m=e.getScreenCTM&&e.getScreenCTM();if(m)fs*=m.a;}
    const r=e.getBoundingClientRect();if(!r.width)continue; if(fs<out.min){out.min=fs;out.minAt=t.slice(0,30);}
    if(!svg){const cs=getComputedStyle(e);out.all+=t.length;if(+cs.fontWeight>=600&&!e.closest('.mantine-Title-root,.mantine-InputWrapper-label'))out.bold+=t.length;out.sizes.add(Math.round(fs));}}
  return {min:out.min,minAt:out.minAt,pct:out.all?out.bold*100/out.all:0,sizes:[...out.sizes].sort((a,b)=>a-b)}}"""
MQ_CLIP = """(root)=>[...root.querySelectorAll('button,a.mantine-Button-root,[role=button],[role=tab],[role=radio]')].filter(b=>!b.closest('[inert],[aria-hidden=true]')&&b.getBoundingClientRect().width>0)
  .flatMap(b=>[b,...b.querySelectorAll('*')].filter(e=>{const cs=getComputedStyle(e);return !e.closest('.mantine-VisuallyHidden-root')&&e.clientWidth>1&&((e.scrollWidth>e.clientWidth+1&&(cs.overflowX!=='visible'||cs.textOverflow==='ellipsis'))||(e.clientHeight>1&&e.scrollHeight>e.clientHeight+1&&cs.overflowY!=='visible'))}).slice(0,1)
  .map(e=>{const v=e.scrollHeight>e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1;return `"${(b.getAttribute('aria-label')||b.textContent).trim().slice(0,24)}" (${v?'cắt dọc: chữ cao '+e.scrollHeight+'px, chỗ '+e.clientHeight+'px':'chữ '+e.scrollWidth+'px, chỗ '+e.clientWidth+'px'})`}))"""
MQ_SMALL = """(root)=>[...root.querySelectorAll('button,[role=button],a[href],input,[role=radio],[role=tab]')].filter(e=>{const b=e.getBoundingClientRect();if(!b.width||!b.height)return false;
  if(e.closest('[inert],[aria-hidden=true]'))return false; if(e.tagName==='A'&&e.closest('p,li,.mantine-Text-root'))return false; if(e.type==='radio'||e.type==='checkbox')return false;
  return Math.min(b.width,b.height)<24}).map(e=>(e.getAttribute('aria-label')||e.textContent||e.tagName).trim().slice(0,30))"""
SLIDE = '.mantine-Carousel-slide:not([inert])'
# D12 bản Mantine (PROCESS.md): chữ đậm ngoài tiêu đề (Title) và nhãn câu hỏi quiz ≤ 3%; ≤ 5 cỡ chữ (h1, h2, h3, chữ thường, chữ sm)
MAX_BOLD, MAX_SIZES = 3, 5

async def render_mantine(port):
    from playwright.async_api import async_playwright
    axe_js = open(os.path.join(os.path.dirname(os.path.abspath(SITE)), 'node_modules', 'axe-core', 'axe.min.js'), encoding='utf-8').read()
    base = f'http://127.0.0.1:{port}/index.html'
    async with async_playwright() as p:
        b = await p.chromium.launch()
        async def page(w, h, sch, touch):
            ctx = await b.new_context(viewport={'width': w, 'height': h}, color_scheme=sch, has_touch=touch, is_mobile=touch)
            pg = await ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and not ('Failed to load resource' in m.text and re.search(r'font|woff', m.text, re.I)) else None)
            return ctx, pg, errs
        def judge(tag, m, clip, small, hs, typo=True, lesson=True):
            if hs: F(f'{tag}: cuộn ngang (trang rộng hơn màn)')
            if m['min'] < 12: (F if lesson else W)(f'{tag}: chữ nhỏ nhất {m["min"]:.1f}px (< 12) ở "{m["minAt"]}"')  # D7 chỉ chốt cho bài học; màn khác báo WARN
            if clip: F(f'{tag}: chữ nút bị cắt {clip[:3]}')
            if small: F(f'{tag}: nút nhỏ hơn 24px {small[:3]}')
            if typo and m['pct'] > MAX_BOLD: F(f'{tag}: chữ đậm ngoài tiêu đề, câu hỏi quiz {m["pct"]:.1f}% (> {MAX_BOLD}%)')
            if typo and len(m['sizes']) > MAX_SIZES: F(f'{tag}: {len(m["sizes"])} cỡ chữ {m["sizes"]} (> {MAX_SIZES})')
        async def go(pg, url, ready='main h1, main h2'):  # chờ DOM, chờ tới khi thấy tiêu đề (bài/màn đã vẽ); không thấy trong 15 giây → FAIL
            await pg.goto(url, wait_until='domcontentloaded')
            try: await pg.wait_for_selector(ready, state='attached', timeout=15000)
            except Exception: F(f'{url.split("#")[-1]}: trang không vẽ xong trong 15 giây (không thấy {ready}) — phần đo của trạng thái này không tin được')
            await pg.wait_for_timeout(600)
        async def flow_axe(pg, tag, L):  # axe trên hình luồng ở từng bước: phần sáng đổi màu nền nên tương phản đổi theo bước
            if L.get('flow') and not await pg.query_selector('main [aria-label^="Sơ đồ"]'): F(f'{tag}: bài có flow mà không thấy hình luồng'); return
            for k in range(12):
                bad = await pg.evaluate("(async()=>{const f=document.querySelector('[aria-label^=\"Sơ đồ\"]');if(!f)return [];const r=await axe.run(f.closest('.mantine-Paper-root')||f,{runOnly:['color-contrast']});return r.violations.flatMap(v=>v.nodes.map(n=>n.target.join(' ').slice(-40)))})()")
                if bad: F(f'{tag} hình luồng bước {k + 1}: axe color-contrast {bad[:2]}')
                nb = pg.locator('main button:has-text("Bước sau")')
                if not await nb.count(): break
                await nb.first.evaluate('b=>b.click()'); await pg.wait_for_timeout(250)
        async def measure(pg, sel):
            root = await pg.query_selector(sel)
            m = await root.evaluate(MQ_TEXT); clip = await root.evaluate(MQ_CLIP); small = await root.evaluate(MQ_SMALL)
            hs = await pg.evaluate('document.scrollingElement.scrollWidth>innerWidth+1')
            return m, clip, small, hs
        async def open_all(pg, scope):
            for _ in range(3):  # bấm bằng JS: header, navbar cố định che nút khi Playwright cuộn tới
                n = await pg.evaluate(f"(()=>{{const cs=[...document.querySelectorAll('{scope} .mantine-Accordion-control[aria-expanded=false]')];cs.forEach(c=>c.click());return cs.length}})()")
                if not n: break
                await pg.wait_for_timeout(300)
            if await pg.query_selector(scope + ' .mermaid-box, ' + scope + ' svg[id^=mermaid]') is not None: await pg.wait_for_timeout(500)
        stats = {'trạng thái': 0, 'min': 99, 'nút cắt': 0, 'thẻ thiếu': 0}
        async def desktop(L, w, h, sch):  # máy tính, kiểu Trang dài: mở hết, đo cả trang + axe (+ axe sau khi chấm quiz) + axe từng bước hình luồng
            ctx, pg, errs = await page(w, h, sch, False)
            await go(pg, f'{base}#bai-{L["id"]}')
            await open_all(pg, 'main'); await pg.wait_for_timeout(600)
            tag = f'{L["id"]} {w}px {sch}'
            m, clip, small, hs = await measure(pg, 'main'); judge(tag, m, clip, small, hs)
            stats['trạng thái'] += 1; stats['min'] = min(stats['min'], m['min']); stats['nút cắt'] += len(clip)
            await pg.add_script_tag(content=axe_js)
            ax = await pg.evaluate("axe.run(document,{resultTypes:['violations']}).then(r=>r.violations.map(v=>v.id+' ×'+v.nodes.length))")
            if ax: F(f'{tag}: axe {ax[:4]}')
            # chấm quiz (chọn lựa chọn đầu mỗi câu) để axe thấy cả hộp Đúng / Chưa đúng (từ verify.py cũ)
            await pg.evaluate("document.querySelectorAll('main [role=radiogroup]').forEach(g=>{const r=g.querySelector('[role=radio], input[type=radio]');r&&r.click()})")
            nb = pg.locator('main button:has-text("Chấm điểm")')
            if await nb.count():
                await nb.first.evaluate('b=>b.click()'); await pg.wait_for_timeout(500)
                ax = await pg.evaluate("axe.run(document,{resultTypes:['violations']}).then(r=>r.violations.map(v=>v.id+' ×'+v.nodes.length))")
                if ax: F(f'{tag} quiz đã chấm: axe {ax[:4]}')
            else: F(f'{tag}: không thấy nút Chấm điểm')
            await flow_axe(pg, tag, L)
            if errs: F(f'{tag}: lỗi console {errs[:2]}')
            await ctx.close()
        async def cards(L, w, h, sch, foot=False):  # máy cảm ứng, kiểu Từng thẻ: đo từng thẻ; đếm thẻ đã đo = tổng thẻ
            ctx, pg, errs = await page(w, h, sch, True)
            await go(pg, f'{base}#bai-{L["id"]}')
            seen, total, last = 0, None, None
            for i in range(40):
                await open_all(pg, SLIDE)
                tag = f'{L["id"]} {w}x{h} {sch} thẻ {i + 1}'
                m, clip, small, hs = await measure(pg, SLIDE)
                judge(tag, m, clip, small, hs, typo=False)  # D12 đo ở Trang dài (cùng chữ); thẻ có thêm nút điều hướng
                stats['trạng thái'] += 1; stats['min'] = min(stats['min'], m['min']); stats['nút cắt'] += len(clip); seen += 1
                if foot and i == 1:  # thẻ hình luồng: chữ bước nằm trên thanh tab đáy ngay ở màn đầu (không phải cuộn), ở mọi bước (verify.py cũ chỉ in số, nay chấm PASS/FAIL)
                    for k in range(8):
                        ov = await pg.evaluate("(()=>{const f=document.querySelector('.mantine-AppShell-footer'),t=document.querySelector('"+SLIDE+" [aria-live=polite]');if(!f||!t)return null;scrollTo(0,0);const r=document.createRange();r.selectNodeContents(t);const b=Math.max(...[...r.getClientRects()].map(x=>x.bottom));return Math.round(b-f.getBoundingClientRect().top)})()")
                        if ov is not None and ov > 0: W(f'{tag} bước {k + 1}: đáy chữ bước thấp hơn đỉnh thanh tab đáy {ov}px ở màn đầu (phải cuộn mới đọc hết) — tạm WARN, sửa ở CPB-127 rồi đổi lại FAIL')
                        nb = pg.locator(SLIDE + ' button:has-text("Bước sau")')
                        if not await nb.count(): break
                        await nb.first.evaluate('b=>b.click()'); await pg.wait_for_timeout(200)
                prog = await pg.evaluate("(document.querySelector('[aria-label^=\"Thẻ \"]')||{getAttribute:()=>''}).getAttribute('aria-label')")
                mm = re.match(r'Thẻ (\d+) trên (\d+)', prog or '')
                if not mm: F(f'{tag}: không đọc được thanh tiến độ "Thẻ x trên y"'); break
                total = int(mm.group(2))
                if mm.group(1) == last: F(f'{tag}: bấm sang thẻ sau mà thẻ không đổi'); break
                last = mm.group(1)
                if mm.group(1) == mm.group(2): break
                await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(450)
            if total and seen != total: F(f'{L["id"]} {w}x{h} {sch}: đo {seen}/{total} thẻ'); stats['thẻ thiếu'] += total - seen
            if errs: F(f'{L["id"]} {w}x{h} {sch}: lỗi console {errs[:2]}')
            await ctx.close()
        for L in ready:
            for sch in ('light', 'dark'): await desktop(L, 1200, 900, sch)
            # điện thoại: 360 (máy nhỏ), 384 (S23 Ultra), 390 sáng; 390 tối
            for w, sch in ((360, 'light'), (384, 'light'), (390, 'light'), (390, 'dark')): await cards(L, w, 800, sch, foot=(w == 384))
        # Các cỡ màn còn lại của thiết bị thật (như scripts/verify.py cũ): chỉ bài 2.1 (bài mẫu), sáng + tối
        L21 = next((x for x in ready if x['id'] == 'giao-viec'), ready[0])
        for sch in ('light', 'dark'):
            for w, h in ((640, 841), (790, 235), (1024, 457)): await cards(L21, w, h, sch, foot=(w == 640))
            for w, h in ((1512, 727), (2560, 1187)): await desktop(L21, w, h, sch)
        # Bản đồ học (1 kiểu theo tầng từ CPB-104; verify.py cũ còn đo 3 kiểu now/a/b đã bỏ) + Nhật ký: lỗi console, cuộn ngang, nút cắt chữ; chữ < 12px chỉ WARN
        for hsh in ('ban-do', 'nhat-ky'):
            for w, h, touch in ((1200, 800, False), (2560, 1187, False), (360, 800, True), (390, 800, True), (790, 235, True)):
                for sch in ('light', 'dark'):
                    ctx, pg, errs = await page(w, h, sch, touch)
                    await go(pg, f'{base}#{hsh}')
                    tag = f'#{hsh} {w}x{h} {sch}'
                    m, clip, small, hs = await measure(pg, 'main'); judge(tag, m, clip, small, hs, typo=False, lesson=False)
                    stats['trạng thái'] += 1; stats['nút cắt'] += len(clip)
                    if hsh == 'ban-do' and w == 1200:
                        await pg.add_script_tag(content=axe_js)
                        ax = await pg.evaluate("axe.run(document,{resultTypes:['violations']}).then(r=>r.violations.map(v=>v.id+' ×'+v.nodes.length))")
                        if ax: F(f'{tag}: axe {ax[:4]}')
                    if errs: F(f'{tag}: lỗi console {errs[:2]}')
                    await ctx.close()
        await b.close()
        print(f'D7 bản Mantine: đo {stats["trạng thái"]} trạng thái (7 bài × 1200px sáng/tối + 360/384/390px từng thẻ; bài 2.1 thêm 640, 790×235, 1024×457, 1512, 2560px; Bản đồ + Nhật ký) · thẻ chưa đo {stats["thẻ thiếu"]} · chữ nhỏ nhất trong bài {stats["min"]:.1f}px · chữ nút bị cắt {stats["nút cắt"]}')

done = False
port = free_port()
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=SITE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)  # không để PIPE: không ai đọc, đầy bộ đệm thì server treo (bản Mantine nhiều request, CPB-102 đợt 2)
try:
    for _ in range(50):
        try: urllib.request.urlopen(f'http://127.0.0.1:{port}/data.json', timeout=1); break
        except Exception: time.sleep(0.1)
    else: raise RuntimeError('server thử không lên')
    asyncio.run(render_mantine(port) if MANTINE else render(port)); done = True
except Exception as e:
    print(f'Lỗi phần hiển thị: {type(e).__name__}: {e}')
finally:
    srv.terminate()
report(done)
sys.exit(1 if fails or not done else 0)
