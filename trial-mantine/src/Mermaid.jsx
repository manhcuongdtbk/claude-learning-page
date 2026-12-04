import { useEffect, useState } from 'react';
import { Box, Skeleton, Text, useComputedColorScheme, useMantineTheme } from '@mantine/core';
import { useElementSize } from '@mantine/hooks';

// Hình "Xem cả N bước" viết bằng chữ Mermaid (seq21 ở đây, 6 bài còn lại ở figs.jsx SEQS). Mermaid cài bằng npm, đóng gói vào bản build, chỉ tải khi hình được mở.
export const SEQ21 = `sequenceDiagram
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
export default function Mermaid({ code = SEQ21, label = 'Sequence diagram bài 2.1 vẽ bằng Mermaid' }) {
  const np = (code.match(/participant /g) || []).length || 4; // 5 người tham gia (bài 3.1b) thì thu hẹp cột cho vừa 358px
  const scheme = useComputedColorScheme('light'); const t = useMantineTheme(); const c = t.colors; const [svg, setSvg] = useState(''); const [err, setErr] = useState('');
  const { ref, width } = useElementSize(); const wide = width >= (np > 4 ? 680 : 790); // khung đủ rộng cho cột giãn (np × cột + khoảng cách) thì giãn; ngưỡng cũ 560px làm hình co, chữ còn 11,7px ở tablet 640px (check.py, CPB-102 đợt 2)
  useEffect(() => {
    if (!width) return undefined;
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
            ? { darkMode: true, background: c.dark[7], primaryColor: c.dark[6], primaryTextColor: c.dark[0], primaryBorderColor: c.dark[3], lineColor: c.dark[2], textColor: c.dark[0], labelBoxBkgColor: c.blue[9], labelBoxBorderColor: c.blue[4], labelTextColor: c.blue[1], loopTextColor: c.blue[4], noteBkgColor: c.dark[6], noteBorderColor: c.dark[3], noteTextColor: c.dark[0], fontSize: '15px' }
            : { primaryColor: t.white, primaryTextColor: c.dark[7], primaryBorderColor: c.gray[5], lineColor: c.gray[7], textColor: c.dark[7], labelBoxBkgColor: c.blue[0], labelBoxBorderColor: c.blue[6], labelTextColor: c.blue[9], loopTextColor: c.blue[7], noteBkgColor: c.gray[0], noteBorderColor: c.gray[5], noteTextColor: c.dark[7], fontSize: '15px' },
          sequence: { mirrorActors: false, width: wide ? (np > 4 ? 110 : 150) : (np > 4 ? 64 : 76), height: 44, actorMargin: wide ? (np > 4 ? 30 : 60) : (np > 4 ? 8 : 14), boxMargin: 6, messageMargin: 34, diagramMarginX: 4, diagramMarginY: 4, wrap: true, messageFontSize: 15, noteFontSize: 15, actorFontSize: 16, useMaxWidth: true },
        });
        const r = await mermaid.render('mmd-seq-' + (++n), code);
        if (live) setSvg(r.svg);
      } catch (e) { if (live) setErr(String(e && e.message || e)); }
    })();
    return () => { live = false; };
  }, [scheme, wide, width > 0, code]);
  return (
    <Box ref={ref}>
      {err ? <Text c="red" size="sm">Mermaid lỗi: {err}</Text>
        : !svg ? <Skeleton h={420} radius="md" />
        : <div role="img" aria-label={label} dangerouslySetInnerHTML={{ __html: svg }} />}
    </Box>);
}
