import { useEffect, useState } from 'react';
import { Loader, Text, useComputedColorScheme, useMantineTheme } from '@mantine/core';

// Hình seq21 viết bằng chữ Mermaid. Mermaid cài bằng npm, đóng gói vào bản build, chỉ tải khi hình được mở.
const SEQ21 = `sequenceDiagram
  participant B as Bạn
  participant H as Harness
  participant M as Model
  participant T as tool
  B->>H: ① việc + tiêu chí
  H->>M: ② việc + tool
  loop chưa đạt thì lặp
    M->>H: ③ xin chạy: sửa, rồi kiểm
    H->>T: ④ chạy tool
    T-->>H: đạt / chưa đạt
    H->>M: ⑤ kết quả kiểm
  end
  H-->>B: ⑥ báo cáo + bằng chứng`;

let n = 0;
export default function Mermaid() {
  const scheme = useComputedColorScheme('light'); const t = useMantineTheme(); const c = t.colors; const [svg, setSvg] = useState(''); const [err, setErr] = useState('');
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const { default: mermaid } = await import('mermaid');
        const dark = scheme === 'dark';
        mermaid.initialize({
          startOnLoad: false, securityLevel: 'strict', theme: 'base',
          fontFamily: 'var(--mantine-font-family)',
          // Màu lấy từ theme Mantine mặc định (useMantineTheme); khối Harness/Model dùng biến màu của Mantine
          themeVariables: dark
            ? { darkMode: true, background: c.dark[7], primaryColor: c.dark[6], primaryTextColor: c.dark[0], primaryBorderColor: c.dark[3], lineColor: c.dark[2], textColor: c.dark[0], labelBoxBkgColor: c.blue[9], labelBoxBorderColor: c.blue[4], labelTextColor: c.blue[1], loopTextColor: c.blue[4], fontSize: '15px' }
            : { primaryColor: t.white, primaryTextColor: c.dark[7], primaryBorderColor: c.gray[5], lineColor: c.gray[7], textColor: c.dark[7], labelBoxBkgColor: c.blue[0], labelBoxBorderColor: c.blue[6], labelTextColor: c.blue[9], loopTextColor: c.blue[7], fontSize: '15px' },
          themeCSS: 'rect.actor[name="H"]{fill:var(--mantine-color-green-light)!important}rect.actor[name="M"]{fill:var(--mantine-color-pink-light)!important}',
          sequence: { mirrorActors: false, width: 76, height: 44, actorMargin: 14, boxMargin: 6, messageMargin: 34, diagramMarginX: 4, diagramMarginY: 4, wrap: true, messageFontSize: 15, noteFontSize: 15, actorFontSize: 16, useMaxWidth: true },
        });
        const r = await mermaid.render('mmd-seq21-' + (++n), SEQ21);
        if (live) setSvg(r.svg);
      } catch (e) { if (live) setErr(String(e && e.message || e)); }
    })();
    return () => { live = false; };
  }, [scheme]);
  if (err) return <Text c="red" size="sm">Mermaid lỗi: {err}</Text>;
  if (!svg) return <Loader size="sm" />;
  return <div role="img" aria-label="Sequence diagram bài 2.1 vẽ bằng Mermaid" dangerouslySetInnerHTML={{ __html: svg }} />;
}
