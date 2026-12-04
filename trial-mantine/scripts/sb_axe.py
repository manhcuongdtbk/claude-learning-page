"""Chạy axe-core trên mọi story của Storybook đã build (sáng + tối). In story có vi phạm hoặc lỗi console.
Dùng (trong trial-mantine, sau npm run build-storybook): python3 scripts/sb_axe.py [chữ lọc id story]   — thoát 1 khi có lỗi."""
import asyncio, json, os, re, socket, subprocess, sys
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # thư mục trial-mantine
AXE = open(os.path.join(ROOT, 'node_modules/axe-core/axe.min.js'), encoding='utf-8').read()
idx = json.load(open(os.path.join(ROOT, 'sb-dist/index.json'), encoding='utf-8'))['entries']
ids = [k for k, v in idx.items() if v.get('type') == 'story' and (len(sys.argv) < 2 or sys.argv[1] in k)]
# mỗi story chạy ở cỡ màn mặc định của nó (viewport.start trong gen.mjs), không có thì 1280×800 (audit CPB-104 vòng 2)
G = open(os.path.join(ROOT, 'src/stories/gen.mjs'), encoding='utf-8').read(); V = open(os.path.join(ROOT, 'src/stories/viewports.mjs'), encoding='utf-8').read()
VIEW = dict(re.findall(r"(\w+): '([\w-]+)'", re.search(r"const VIEW = \{([^}]*)\}", G).group(1)))
SIZE = {k: (int(w), int(h)) for k, w, h in re.findall(r"'([\w-]+)': v\('[^']*', (\d+), (\d+)", V)}
def size(sid):
    key = re.sub(r'^\d+-\d+-|\.stories\.jsx$', '', idx[sid]['importPath'].split('/')[-1])
    return SIZE.get(VIEW.get(key), (1280, 800))
s = socket.socket(); s.bind(('127.0.0.1', 0)); PORT = s.getsockname()[1]; s.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1280, 'height': 800}); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('response', lambda r: errs.append(f'{r.status} {r.url}') if r.status >= 400 else None)
        bad = 0; tot = 0
        for sid in ids:
            for th in ['light', 'dark']:
                errs.clear(); w, h = size(sid); await pg.set_viewport_size({'width': w, 'height': h})
                await pg.goto(f'http://127.0.0.1:{PORT}/iframe.html?id={sid}&viewMode=story&globals=theme:{th}'); await pg.wait_for_timeout(1500)
                await pg.add_script_tag(content=AXE)
                r = await pg.evaluate("axe.run(document.querySelector('#storybook-root'),{resultTypes:['violations']}).then(r=>r.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target.join(' ')]))")
                tot += 1
                if r or errs: bad += 1; print(sid, th, r, errs[:2])
        print(f'story × sáng/tối: {tot} · có lỗi: {bad} · số story: {len(ids)}')
        await b.close()
        return bad
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'], cwd=os.path.join(ROOT, 'sb-dist'), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    import time; time.sleep(0.5)
    sys.exit(1 if asyncio.run(main()) else 0)
finally:
    srv.terminate()
