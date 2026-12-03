import { useEffect, useState } from 'react';
import { Loader, Text, useComputedColorScheme } from '@mantine/core';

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
  const scheme = useComputedColorScheme('light'); const [svg, setSvg] = useState(''); const [err, setErr] = useState('');
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const { default: mermaid } = await import('mermaid');
        const dark = scheme === 'dark';
        mermaid.initialize({
          startOnLoad: false, securityLevel: 'strict', theme: 'base',
          fontFamily: 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif',
          themeVariables: dark
            ? { darkMode: true, background: '#242424', primaryColor: '#2e2e2e', primaryTextColor: '#c9c9c9', primaryBorderColor: '#a6a7ab', lineColor: '#a6a7ab', textColor: '#c9c9c9', noteBkgColor: '#1f4365', labelBoxBkgColor: '#1f4365', labelBoxBorderColor: '#74c0fc', labelTextColor: '#d0ebff', loopTextColor: '#74c0fc', fontSize: '15px' }
            : { primaryColor: '#ffffff', primaryTextColor: '#212529', primaryBorderColor: '#495057', lineColor: '#495057', textColor: '#212529', noteBkgColor: '#e7f5ff', labelBoxBkgColor: '#d0ebff', labelBoxBorderColor: '#1971c2', labelTextColor: '#0b3a66', loopTextColor: '#1971c2', fontSize: '15px' },
          // Giữ màu riêng: Harness xanh lá nhạt, Model hồng (như hình vẽ tay)
          themeCSS: dark
            ? 'rect.actor[name="H"]{fill:#1d3324!important}rect.actor[name="M"]{fill:#4a2a33!important}'
            : 'rect.actor[name="H"]{fill:#ebfbee!important}rect.actor[name="M"]{fill:#ffdeeb!important}',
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
  return <div className="mmd" role="img" aria-label="Sequence diagram bài 2.1 vẽ bằng Mermaid" dangerouslySetInnerHTML={{ __html: svg }} />;
}
