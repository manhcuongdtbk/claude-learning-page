// Chữ trong hình của bản Mantine, đúng như người đọc thấy: render từng hình ra HTML phía server rồi bỏ thẻ (CPB-102 đợt 2).
// check.py gọi script này khi kiểm bản build Mantine (D1 từ tiếng Anh trong hình, D2 đủ số bước). Chạy tay: node scripts/figs-text.mjs
// In ra JSON: { "<khoá hình>": { "kind": "mantine" | "mermaid", "text": "..." } }.
// Hình không có ở đây = trang vẫn vẽ bằng SVG cũ trong data.json (LegacyFig) → check.py đọc SVG đó như trang cũ.
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MantineProvider } from '@mantine/core';

const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
try {
  const lib = await vite.ssrLoadModule('/src/lib.jsx');
  const figs = await vite.ssrLoadModule('/src/figs.jsx');
  const mer = await vite.ssrLoadModule('/src/Mermaid.jsx');
  const h = React.createElement;
  const text = el => renderToStaticMarkup(h(MantineProvider, null, el))
    .replace(/<style[^>]*>[\s\S]*?<\/style>/g, '')
    .replace(/<(br|\/p|\/div|\/li)[^>]*>/g, '\n').replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'")
    .replace(/[ \t]+/g, ' ').replace(/ *\n[\s]*/g, '\n').trim();
  const out = {};
  // Hình mục: bài 2.1 (lib.jsx FIGS) + 6 bài (figs.jsx FIGS6). tpl21 nhận ví dụ từ Chi tiết của bài; ở đây chỉ lấy khung 4 hàng.
  for (const [k, F] of Object.entries({ ...lib.FIGS, ...figs.FIGS6 })) out[k] = { kind: 'mantine', text: text(h(F, { items: [], G: {} })) };
  // Hình luồng bấm từng bước: 2.1 dùng ActorFlow (loop21), 6 bài dùng FlowFig. hl rỗng: chữ không đổi theo bước.
  out.loop21 = { kind: 'mantine', text: text(h(lib.ActorFlow, { hl: [] })) };
  for (const k of Object.keys(figs.FLOWS)) out[k] = { kind: 'mantine', text: text(h(figs.FlowFig, { name: k, hl: [] })) };
  // "Xem cả N bước": chữ Mermaid
  out.seq21 = { kind: 'mermaid', text: mer.SEQ21 };
  for (const [k, s] of Object.entries(figs.SEQS)) out[k] = { kind: 'mermaid', text: s };
  process.stdout.write(JSON.stringify(out, null, 1));
} finally {
  await vite.close();
}
