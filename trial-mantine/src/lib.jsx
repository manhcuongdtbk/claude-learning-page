import { cloneElement, useEffect, useRef, useState } from 'react';
import { Anchor, Button, Popover, HoverCard, Text, Stack, Group, Paper, SimpleGrid, List, Box, Center, ThemeIcon, Divider } from '@mantine/core';
import { useElementSize, useMediaQuery } from '@mantine/hooks';
import { IconArrowRight, IconArrowLeft, IconArrowDown, IconArrowUp, IconArrowsLeftRight, IconArrowsUpDown, IconCircleCheck, IconCircleX, IconBook2, IconFlask, IconBulb, IconPointFilled } from '@tabler/icons-react';

/* ---------- lưu tiến độ trên máy người đọc (cùng khoá với bản 0.11.2) ---------- */
export const KEY = 'hoc-claude-v1';
export function loadSt() {
  let st = { done: {}, quiz: {}, pos: {} };
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (o && typeof o === 'object' && !Array.isArray(o)) st = { ...o, done: {}, quiz: {}, pos: {} }; // giữ trường của bản cũ (ví dụ howto)
    if (o && typeof o.done === 'object' && !Array.isArray(o.done)) st.done = o.done;
    if (o && typeof o.quiz === 'object' && !Array.isArray(o.quiz)) st.quiz = o.quiz;
    if (o && typeof o.pos === 'object' && !Array.isArray(o.pos)) st.pos = o.pos;
    if (o && typeof o.last === 'string') st.last = o.last;
    if (o && Number.isInteger(o.seen)) st.seen = o.seen;
  } catch (e) { /* trình duyệt chặn localStorage: chạy không lưu */ }
  return st;
}
export const saveSt = st => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* bỏ qua */ } };
export const sig = L => L.quiz.map(q => q.q + '|' + q.a.join('|')).join('||');
export const lessonRaw = L => [L.title, L.goal || '', L.lead, ...(L.flow || []).map((f, i) => `Bước ${i + 1} (${f.who}): ${f.text}`),
  ...L.sections.map(s => [s.h, s.s, ...(s.p || []), ...(s.list || [])].filter(Boolean).join('\n'))].join('\n');
export const termsOf = L => [...new Set((lessonRaw(L).match(/\[\[(.+?)\]\]/g) || []).map(x => x.slice(2, -2)))];

/* ---------- thuật ngữ [[x]] → Popover ---------- */
/* Máy có chuột: rê chuột vào là hiện (HoverCard); máy cảm ứng: chạm để hiện (Popover) */
/* children có thể là hàm nhận close(): dùng khi trong thẻ có nút mở thứ khác (Popover phải tự đóng) */
function Peek({ target, children, width = 300 }) {
  const hover = useMediaQuery('(hover: hover) and (pointer: fine)', false, { getInitialValueInEffect: false });
  const [o, setO] = useState(false);
  const body = typeof children === 'function' ? children(() => setO(false)) : children;
  if (hover) return <HoverCard width={width} position="top" withArrow shadow="md" openDelay={200} closeDelay={100}><HoverCard.Target>{target}</HoverCard.Target><HoverCard.Dropdown>{body}</HoverCard.Dropdown></HoverCard>;
  const t = cloneElement(target, { onClick: e => { target.props.onClick?.(e); setO(v => !v); } });
  return <Popover opened={o} onChange={setO} width={width} position="top" withArrow shadow="md"><Popover.Target>{t}</Popover.Target><Popover.Dropdown>{body}</Popover.Dropdown></Popover>;
}
/* Máy cảm ứng (ngón tay): nút to hơn để dễ chạm */
export const useTouch = () => useMediaQuery('(pointer: coarse)', false, { getInitialValueInEffect: false });
/* Thuật ngữ là thẻ <a> (nằm cùng dòng chữ, con trỏ bàn tay, không rớt dòng tách khỏi dấu ngoặc) nhưng không chuyển trang */
const peekKey = e => { if (e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } };
/* Bấm thuật ngữ (máy có chuột) = mở ô tìm thuật ngữ điền sẵn từ đó; Shell nghe sự kiện này. Gạch chân chấm để khác link thật. */
export const openTermEvent = k => dispatchEvent(new CustomEvent('mo-thuat-ngu', { detail: k }));
const DOTTED = { textDecoration: 'underline dotted', textUnderlineOffset: 3 }; // inline: Typography của Mantine tắt gạch chân của mọi <a>
export function Term({ k, G, chip }) {
  const g = G[k]; const hover = useMediaQuery('(hover: hover) and (pointer: fine)', false, { getInitialValueInEffect: false });
  if (!g) return k;
  /* chip: nút nhỏ trong khối thuật ngữ gọn đầu bài (người dùng duyệt 05/12, CPB-102) */
  const target = chip
    ? <Button variant="default" size="compact-sm" fw={400} onClick={() => { if (hover) openTermEvent(k); }}>{k}</Button>
    : <Anchor href={'#tu-' + encodeURIComponent(k)} role="button" style={DOTTED} fz="inherit"
      onClick={e => { e.preventDefault(); if (hover) openTermEvent(k); }} onKeyDown={peekKey}>{k}</Anchor>;
  return (
    <Peek target={target}>
      {close => <>
        <Text fw={500}>{g.t}</Text><Text size="sm">{g.vi}</Text>
        {g.ex && <Text size="sm" c="dimmed">Ví dụ: {g.ex}</Text>}
        {hover ? <Text size="xs" c="dimmed" mt={6}>Bấm để mở ô tìm thuật ngữ</Text>
          : <Anchor component="button" type="button" size="sm" mt={6} onClick={() => { close(); openTermEvent(k); }}>Mở ô tìm thuật ngữ</Anchor>}
      </>}
    </Peek>
  );
}
export const T = ({ s, G }) => String(s ?? '').replace(/^[\u2460-\u2473]\s*/, '').split(/(\[\[.+?\]\])/).map((x, i) => {
  const m = x.match(/^\[\[(.+)\]\]$/); return m ? <Term key={i} k={m[1]} G={G} /> : x;
});

/* ---------- nhãn nguồn: trung tính, phân biệt bằng icon thay vì màu; bấm để xem nghĩa ---------- */
const LB_ICON = { TL: IconBook2, 'Thử': IconFlask, 'Suy ra': IconBulb };
export function Label({ k, D, sources }) {
  const l = D.labels[k] || { name: k, hint: '' }; const I = LB_ICON[k] || IconBook2; const touch = useTouch();
  return (
    <Peek target={<Button variant="default" size={touch ? 'sm' : 'compact-sm'} radius="xl" fw={500} leftSection={<I size={14} />}>{l.name}</Button>}>
      <Text size="sm">{l.hint}</Text>
      {k === 'TL' && sources && <List size="sm" spacing={4} mt="xs">{sources.map(s => <List.Item key={s.u}><Anchor size="sm" href={s.u} target="_blank" rel="noopener">{s.t}</Anchor></List.Item>)}</List>}
    </Peek>
  );
}

/* ---------- hình bài 2.1 dựng bằng component Mantine: nền trung tính, chỉ phần đang nói tới mới dùng màu nhấn ---------- */
export function Actor({ on, children, ...p }) {
  return <Paper withBorder p="sm" radius="md" bg={on ? 'var(--mantine-primary-color-light)' : undefined}
    bd={on ? '1px solid var(--mantine-primary-color-filled)' : undefined} {...p}>{children}</Paper>;
}
/* Mũi tên giữa 2 hộp: chiều đi sáng màu nhấn theo bước; không có bước nào thì mờ */
export function Arrow({ fwd, back, vertical }) {
  const I = fwd && back ? (vertical ? IconArrowsUpDown : IconArrowsLeftRight)
    : fwd ? (vertical ? IconArrowDown : IconArrowRight) : back ? (vertical ? IconArrowUp : IconArrowLeft) : (vertical ? IconArrowsUpDown : IconArrowsLeftRight);
  const on = fwd || back;
  return <Center><I size={22} stroke={2} color={on ? 'var(--mantine-primary-color-filled)' : 'var(--mantine-color-dimmed)'} aria-hidden /></Center>;
}
export function ActorFlow({ hl }) {
  const h = new Set(hl || []); const { ref, width } = useElementSize(); const v = width > 0 && width < 300; // dưới 300px mới xếp dọc: điện thoại dọc vẫn thấy hình ngang thấp, chữ bước nằm trong màn
  const you = <Actor on={h.has('you')} ta="center"><Text size="sm">Bạn</Text></Actor>;
  const harness = (
    <Actor on={h.has('h')}>
      <Stack gap={6}>
        <Text size="sm" ta="center">Harness</Text>
        <Arrow fwd={h.has('a2')} back={h.has('a3')} vertical />
        <Actor on={h.has('m')} ta="center"><Text size="sm">Model</Text></Actor>
      </Stack>
    </Actor>);
  const tool = <Actor on={h.has('t')} ta="center"><Text size="sm">tool sửa, tool kiểm</Text></Actor>;
  return (
    <Box ref={ref} aria-label="Sơ đồ: Bạn, Harness bọc Model, tool; mũi tên sáng theo từng bước">
      {v ? <Stack gap={6}>{you}<Arrow vertical fwd={h.has('a1')} back={h.has('a6')} />{harness}<Arrow vertical fwd={h.has('a4')} back={h.has('a5')} />{tool}</Stack>
        : <Group gap={6} wrap="nowrap" align="center" grow preventGrowOverflow={false}>
            {you}<Box flex="none"><Arrow fwd={h.has('a1')} back={h.has('a6')} /></Box>{harness}<Box flex="none"><Arrow fwd={h.has('a4')} back={h.has('a5')} /></Box>{tool}</Group>}
    </Box>
  );
}
export function Compare({ left, right, neutral }) {
  /* 2 khối cao bằng nhau (SimpleGrid kéo dãn); dòng kết quả ✗/✓ dính đáy khối nên 2 dòng cùng hàng (designer A3).
     neutral: 2 bên không có đúng/sai thì bỏ dấu ✓/✗ (biến thể người dùng duyệt 05/12, CPB-102) */
  const Side = ({ x, good }) => (
    <Paper withBorder p="sm" radius="md" h="100%">
      <Stack gap="xs" h="100%">
        <Text size="sm" c="dimmed">{x.tag}</Text>
        <Text size="sm">{x.say}</Text>
        {x.out && <Group gap={6} mt="auto" wrap="nowrap" align="flex-start">
          {!neutral && <Box flex="none" lh={0}>{good ? <IconCircleCheck size={18} color="var(--mantine-color-green-filled)" /> : <IconCircleX size={18} color="var(--mantine-color-red-filled)" />}</Box>}
          <Text size="sm">{x.out}</Text>
        </Group>}
      </Stack>
    </Paper>);
  return <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="xs"><Side x={left} /><Side x={right} good /></SimpleGrid>;
}
export function Checks() {
  /* 2 cột: các loại phép kiểm → kết quả (designer lượt sau N1); điện thoại 1 cột, mọi thứ cùng 1 mép trái (B6: dấu đầu dòng là icon, không thụt) */
  return (
    <Paper withBorder p="sm" radius="md">
      <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="sm">
        <List size="sm" spacing={4} icon={<Center w={20}><IconPointFilled size={12} color="var(--mantine-color-dimmed)" /></Center>} center>
          {['kiểm thử tự động', 'chương trình dựng báo lỗi', 'công cụ soát lỗi', 'chương trình so mẫu', 'ảnh chụp cạnh thiết kế'].map(x => <List.Item key={x}>{x}</List.Item>)}
        </List>
        <Group gap="sm" wrap="nowrap" align="center">
          <Box flex="none" lh={0} hiddenFrom="xs"><IconArrowDown size={20} color="var(--mantine-color-dimmed)" aria-hidden /></Box>
          <Box flex="none" lh={0} visibleFrom="xs"><IconArrowRight size={20} color="var(--mantine-color-dimmed)" aria-hidden /></Box>
          <div><Text size="sm" fw={500}>đạt hay chưa đạt</Text><Text size="sm" c="dimmed">ví dụ; Claude đọc được kết quả</Text></div>
        </Group>
      </SimpleGrid>
    </Paper>);
}
/* Mẫu giao việc: 1 khung 4 hàng cùng họ với các hình khác (designer A4). Ví dụ của từng dòng lấy từ "Chi tiết" của bài
   (mục bắt đầu bằng tên dòng), nên Chi tiết chỉ còn các ý chung. */
const TPL = [['Mục tiêu', 'vì sao làm việc này', /^Ví dụ\. Mục tiêu:\s*/], ['Xong khi', 'điều kiểm được', /^Xong khi:\s*/], ['Không làm', 'giới hạn', /^Không làm:\s*/], ['Bằng chứng', 'muốn thấy gì', /^Bằng chứng:\s*/]];
export function Template({ items = [], G }) {
  return (
    <Paper withBorder radius="md">
      {TPL.map(([k, hint, re], i) => { const ex = items.find(x => re.test(x));
        return (
          <Box key={k}>
            {i > 0 && <Divider />}
            <Group wrap="nowrap" align="flex-start" gap="sm" p="sm">
              <ThemeIcon variant="light" radius="xl" size="md" aria-hidden>{i + 1}</ThemeIcon>
              <Stack gap={2}>
                <Text fw={600}>{k} <Text span size="sm" c="dimmed" fw={400}>· {hint}</Text></Text>
                {ex && <Text size="sm">Ví dụ: <T s={ex.replace(re, '')} G={G} /></Text>}
              </Stack>
            </Group>
          </Box>); })}
    </Paper>);
}
Template.takes = list => list.filter(x => TPL.some(([, , re]) => re.test(x)));
export const FIGS = {
  vague21: () => <Compare left={{ tag: 'giao mơ hồ', say: '“sửa lỗi đăng nhập”', out: 'Claude tự đoán thế nào là xong, thêm 1 vòng sửa' }}
    right={{ tag: 'giao có tiêu chí', say: 'lỗi sau khi phiên hết hạn; chỉ chỗ cần xem; viết phép thử tái hiện lỗi rồi mới sửa', out: 'xong khi phép thử đạt' }} />,
  check21: () => <Checks />,
  proof21: () => <Compare left={{ tag: 'chỉ có lời', say: '“xong rồi, mọi phép kiểm đạt”', out: 'bạn phải tự kiểm lại' }}
    right={{ tag: 'có bằng chứng', say: 'lệnh đã chạy + kết quả in ra; ảnh chụp trước và sau', out: 'bạn đọc, duyệt' }} />,
  why21: () => <Compare left={{ tag: 'chỉ dặn', say: '“không dùng dấu ba chấm”', out: 'tài liệu: kém hiệu quả hơn' }}
    right={{ tag: 'dặn kèm lý do', say: '“… vì bài sẽ được máy đọc thành tiếng”', out: 'hiệu quả hơn: Claude suy rộng ra từ lý do' }} />,
  tpl21: Object.assign(p => <Template {...p} />, { takes: Template.takes }),
};
/* Hình SVG của bản 0.11.2 (data.json figs) cho bài chưa dựng lại bằng component Mantine (CPB-102 đợt 1).
   Màu lấy từ biến CSS của Mantine nên tự đổi theo sáng/tối; hl = các phần sáng lên theo bước của hình luồng. */
const LF_CSS = `.lf svg{display:block;width:100%;height:auto}
.lf{--lf-card:var(--mantine-color-body);--lf-ink:var(--mantine-color-text);--lf-mute:var(--mantine-color-dimmed);--lf-stroke:var(--mantine-color-gray-7);--lf-ac:var(--mantine-color-blue-filled);--lf-ack:var(--mantine-color-blue-7);--lf-ac1:var(--mantine-color-blue-1);--lf-acT:var(--mantine-color-blue-9);--lf-soft:var(--mantine-color-green-0);--lf-pk:var(--mantine-color-pink-1);--lf-pkk:var(--mantine-color-pink-9)}
[data-mantine-color-scheme=dark] .lf{--lf-stroke:var(--mantine-color-dark-2);--lf-ack:var(--mantine-color-blue-4);--lf-ac1:var(--mantine-color-blue-9);--lf-acT:var(--mantine-color-blue-1);--lf-soft:var(--mantine-color-green-9);--lf-pk:var(--mantine-color-pink-9);--lf-pkk:var(--mantine-color-pink-1)}
.lf .f-box{fill:var(--lf-card);stroke:var(--lf-stroke);stroke-width:1.5}.lf .f-soft{fill:var(--lf-soft);stroke:var(--lf-stroke);stroke-width:1.5}
.lf .f-pk{fill:var(--lf-pk);stroke:var(--lf-stroke);stroke-width:1.5}.lf .f-em{fill:var(--lf-ac1);stroke:var(--lf-ack);stroke-width:1.5}
.lf .f-wh{fill:#1a1b1e;stroke:var(--lf-ink);stroke-width:1.5}.lf .f-dash{stroke-dasharray:6 5;opacity:.6}
.lf .f-ar{fill:none;stroke:var(--lf-stroke);stroke-width:2;marker-end:url(#lf-ah)}
.lf text{fill:var(--lf-ink);font:500 16px var(--mantine-font-family);text-anchor:middle;dominant-baseline:middle}
.lf text.f-s{font-size:13px}.lf text.f-l{text-anchor:start}.lf text.f-dk{fill:var(--lf-acT)}.lf text.f-pkt{fill:var(--lf-pkk)}
.lf-flow svg.h{display:none}.lf-flow .n{transition:opacity .3s,stroke-width .3s}.lf-flow path.n{opacity:.5;stroke:var(--lf-mute)}
.lf-flow rect.n.on{stroke:var(--lf-ac);stroke-width:4}.lf-flow path.n.on{opacity:1;stroke:var(--lf-ac);stroke-width:3;marker-end:url(#lf-ahe)}
.lf svg.v{max-width:360px;margin:0 auto}
@media (min-width:721px){.lf-flow svg.h{display:block}.lf-flow svg.v:has(+svg.h){display:none}}`;
const LF_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><marker id="lf-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--lf-stroke)"/></marker><marker id="lf-ahe" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--lf-ac)"/></marker></defs></svg>`;
if (typeof document !== 'undefined' && !document.getElementById('lf-style')) { const el = document.createElement('style'); el.id = 'lf-style'; el.textContent = LF_CSS; document.head.appendChild(el);
  const d = document.createElement('div'); d.innerHTML = LF_DEFS; document.body.appendChild(d.firstChild); }
export const legacyHtml = svg => String(svg || '').replace(/url\(#ah\)/g, 'url(#lf-ah)').replace(/url\(#ahe\)/g, 'url(#lf-ahe)');
export function LegacyFig({ svg, hl, flow }) {
  const ref = useRef(null);
  useEffect(() => { if (!ref.current || !hl) return; const h = new Set(hl); ref.current.querySelectorAll('[data-k]').forEach(el => el.classList.toggle('on', h.has(el.dataset.k))); }, [svg, (hl || []).join(',')]);
  return (<Box ref={ref} className={flow ? 'lf lf-flow' : 'lf'} maw={flow ? undefined : 480} mx={flow ? undefined : 'auto'} w="100%">
    <div dangerouslySetInnerHTML={{ __html: legacyHtml(svg) }} />
  </Box>);
}
/* ActorFlow (Mantine) vẽ riêng cho bài 2.1: ô tool ghi "tool sửa, tool kiểm"; bài khác có nhãn tool riêng (tool tìm web, trình duyệt…) nên dùng hình SVG cũ (audit CPB-102) */
export const actorFlowFits = L => L.flowFig === 'loop21';
export const Bullets = ({ items, G }) => <List spacing={6} size="sm">{items.map((x, i) => <List.Item key={i}><T s={x} G={G} /></List.Item>)}</List>;
export function usePersist() {
  const [st, setRaw] = useState(loadSt);
  const setSt = f => setRaw(prev => { const n = typeof f === 'function' ? f(prev) : f; saveSt(n); return n; });
  return [st, setSt];
}
