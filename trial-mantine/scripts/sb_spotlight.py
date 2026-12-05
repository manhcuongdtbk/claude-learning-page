"""Kiểm Storybook: mở ô tìm thuật ngữ ở 1 story rồi đổi story trong cùng khung xem (như bấm thanh bên) → ô tìm phải đóng (lỗi người dùng báo 05/12, CPB-102).
Dùng (trong trial-mantine, sau npm run build-storybook): python3 scripts/sb_spotlight.py — thoát 1 khi sai."""
import asyncio, os, subprocess, sys, socket
from playwright.async_api import async_playwright
D = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'sb-dist')
s = socket.socket(); s.bind(('127.0.0.1', 0)); P = s.getsockname()[1]; s.close()
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(P), '--bind', '127.0.0.1'], cwd=D, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
SPOT = 'ngăn-và-ô-tìm-ô-tìm-thuật-ngữ-·-spotlight--s-0'; A = 'khung-trang-khung-trang-·-appshell--s-0'; B = 'khung-trang-thanh-trên-cùng-·-appshell-header--s-0'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1512, 'height': 900})
        async def go(sid):  # đổi story không tải lại trang, như thanh bên Storybook
            await pg.evaluate("id=>window.__STORYBOOK_PREVIEW__.channel.emit('setCurrentStory',{storyId:id,viewMode:'story'})", sid); await pg.wait_for_timeout(2500)
        async def opened(): return await pg.locator('.mantine-Spotlight-content:visible').count() > 0
        await pg.goto(f'http://127.0.0.1:{P}/iframe.html?id={SPOT}&viewMode=story'); await pg.wait_for_timeout(3000)
        r = [('story Ô tìm tự mở', await opened())]
        await go(A); r.append(('chuyển sang Khung trang', await opened()))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
        await pg.mouse.click(700, 400); await pg.keyboard.press('Control+K'); await pg.wait_for_timeout(800); r.append(('Ctrl+K ở Khung trang', await opened()))
        await go(B); r.append(('chuyển sang Thanh trên cùng', await opened()))
        for n, v in r: print(f'{n}: ô tìm mở = {v}')
        await b.close()
        return [x[1] for x in r] == [True, False, True, False]
try: ok = asyncio.run(main()); print('PASS' if ok else 'FAIL: ô tìm mở ở story này còn hiện ở story khác'); sys.exit(0 if ok else 1)
finally: srv.terminate()
