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
        if k in FIGS: parts.append(re.sub(r'<[^>]+>', ' ', FIGS[k]))  # chữ trong hình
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
        if L.get('flowFig') not in FIGS: F(f'{lid}: có flow nhưng thiếu flowFig')
        if L.get('flowSeq') not in FIGS: F(f'{lid}: có flow nhưng thiếu flowSeq (sequence diagram cho "Xem cả N bước trong 1 hình")')
        else:
            seq = FIGS[L['flowSeq']]
            nums = set(re.findall(r'>\s*(\d+)\s*<', seq))
            for k in range(1, len(L['flow']) + 1):
                if str(k) not in nums: F(f'{lid}: sequence diagram không có số bước {k}')
    else:
        W(f'{lid}: bài không có sơ đồ bấm từng bước (flow)')
    # D3 mỗi mục: 1 câu s + hình (văn "1 câu" thì audit)
    for s in L.get('sections', []):
        h = s.get('h')
        if not s.get('s'): F(f'{lid}: mục "{h}" thiếu câu tóm tắt s')
        elif len(re.findall(r'[.!?](\s|$)', s['s'])) > 1 or s['s'].count(';') >= 2: W(f'{lid}: mục "{h}" câu tóm tắt s có hơn 1 câu (hoặc từ 2 dấu ; trở lên)')
        if not s.get('fig') and s.get('label') != 'Thử': W(f'{lid}: mục "{h}" không có hình')
        if s.get('label') not in ('TL', 'Thử', 'Suy ra'): F(f'{lid}: mục "{h}" nhãn lạ {s.get("label")}')
        if s.get('fig') and s['fig'] not in FIGS: F(f'{lid}: hình {s["fig"]} không có trong figs')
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

# Nhật ký: CHANGELOG.md (gốc repo) là nguồn chữ duy nhất; data.json phải khớp (CPB-120)
_cl = os.path.join(SITE, '..', 'CHANGELOG.md')
if os.path.exists(_cl):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import changelog
    _e = changelog.check(SITE)
    if _e: F(f'Nhật ký: {_e}')

def report(done_render):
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

done = False
port = free_port()
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=SITE, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
try:
    for _ in range(50):
        try: urllib.request.urlopen(f'http://127.0.0.1:{port}/data.json', timeout=1); break
        except Exception: time.sleep(0.1)
    else: raise RuntimeError('server thử không lên')
    asyncio.run(render(port)); done = True
except Exception as e:
    print(f'Lỗi phần hiển thị: {type(e).__name__}: {e}')
finally:
    srv.terminate()
report(done)
sys.exit(1 if fails or not done else 0)
