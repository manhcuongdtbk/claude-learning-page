import { useState } from 'react';
import { Anchor, Badge, Popover, Text, Stack, Group, Paper, SimpleGrid, ThemeIcon, Timeline, List } from '@mantine/core';
import { IconArrowRight, IconCheck, IconX, IconArrowDown } from '@tabler/icons-react';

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
function Term({ k, G }) {
  const g = G[k];
  if (!g) return k;
  return (
    <Popover width={300} position="top" withArrow shadow="md">
      <Popover.Target>
        <Anchor component="button" type="button" fz="inherit" underline="always" style={{ textDecorationStyle: 'dotted' }}>{k}</Anchor>
      </Popover.Target>
      <Popover.Dropdown>
        <Text fw={500}>{g.t}</Text><Text size="sm">{g.vi}</Text>
        {g.ex && <Text size="sm" c="dimmed">Ví dụ: {g.ex}</Text>}
      </Popover.Dropdown>
    </Popover>
  );
}
export const T = ({ s, G }) => String(s ?? '').split(/(\[\[.+?\]\])/).map((x, i) => {
  const m = x.match(/^\[\[(.+)\]\]$/); return m ? <Term key={i} k={m[1]} G={G} /> : x;
});

/* ---------- nhãn nguồn: bấm để xem nghĩa (chạm được trên điện thoại) ---------- */
export const LB_COLOR = { TL: 'blue', 'Thử': 'green', 'Suy ra': 'grape' };
export function Label({ k, D, sources }) {
  const l = D.labels[k] || { name: k, hint: '' };
  return (
    <Popover width={300} withArrow shadow="md">
      <Popover.Target>
        <Badge component="button" type="button" size="lg" variant="light" color={LB_COLOR[k] || 'gray'} style={{ cursor: 'pointer' }}>{l.name}</Badge>
      </Popover.Target>
      <Popover.Dropdown>
        <Text size="sm">{l.hint}</Text>
        {k === 'TL' && sources && <Stack gap={4} mt="xs">{sources.map(s => <Anchor key={s.u} size="sm" href={s.u} target="_blank" rel="noopener">{s.t}</Anchor>)}</Stack>}
      </Popover.Dropdown>
    </Popover>
  );
}

/* ---------- hình bài 2.1 dựng bằng component Mantine (thay SVG vẽ tay) ---------- */
const ARROW = { a1: 'Bạn → Harness', a2: 'Harness → Model', a3: 'Model → Harness: xin chạy tool', a4: 'Harness → tool', a5: 'tool → Harness: kết quả', a6: 'Harness → Bạn: báo cáo' };
function Actor({ on, color, children, ...p }) {
  return <Paper withBorder p="xs" radius="md" bg={color ? `var(--mantine-color-${color}-light)` : undefined}
    bd={on ? '2px solid var(--mantine-primary-color-filled)' : undefined} {...p}>{children}</Paper>;
}
export function ActorFlow({ hl }) {
  const h = new Set(hl || []);
  return (
    <Stack gap="xs" aria-label="Sơ đồ: Bạn ở ngoài, Harness bọc Model, tool ở ngoài; sáng theo từng bước">
      <SimpleGrid cols={3} spacing="xs">
        <Actor on={h.has('you')}><Text size="sm" ta="center">Bạn</Text></Actor>
        <Actor on={h.has('h')} color="green">
          <Text size="sm" ta="center" mb={4}>Harness</Text>
          <Actor on={h.has('m')} color="pink"><Text size="sm" ta="center">Model</Text></Actor>
        </Actor>
        <Actor on={h.has('t')}><Text size="sm" ta="center">tool sửa, tool kiểm</Text></Actor>
      </SimpleGrid>
      <Group gap={6} justify="center" mih={26}>
        {(hl || []).filter(k => ARROW[k]).map(k => <Badge key={k} size="lg" variant="light" leftSection={<IconArrowRight size={14} />} tt="none">{ARROW[k]}</Badge>)}
      </Group>
    </Stack>
  );
}
function Compare({ left, right }) {
  const Side = ({ x, good }) => (
    <Paper withBorder p="sm" radius="md">
      <Badge size="lg" variant="light" color={good ? 'blue' : 'gray'} tt="none" mb={6}>{x.tag}</Badge>
      <Text size="sm">{x.say}</Text>
      <Group gap={6} mt="sm" wrap="nowrap" align="flex-start">
        <ThemeIcon size="sm" radius="xl" variant="light" color={good ? 'green' : 'red'}>{good ? <IconCheck size={14} /> : <IconX size={14} />}</ThemeIcon>
        <Text size="sm" c="dimmed">{x.out}</Text>
      </Group>
    </Paper>);
  return <SimpleGrid cols={2} spacing="xs"><Side x={left} /><Side x={right} good /></SimpleGrid>;
}
function Checks() {
  return (
    <Stack gap="xs" align="center">
      <Group gap={6} justify="center">
        {['kiểm thử tự động', 'chương trình dựng báo lỗi', 'công cụ soát lỗi', 'chương trình so mẫu', 'ảnh chụp cạnh thiết kế'].map(x => <Badge key={x} size="lg" variant="outline" color="gray" tt="none">{x}</Badge>)}
      </Group>
      <IconArrowDown size={18} color="var(--mantine-color-dimmed)" />
      <Group gap={6}><Badge size="lg" color="green" variant="light" tt="none">đạt</Badge><Text size="sm">hay</Text><Badge size="lg" color="red" variant="light" tt="none">chưa đạt</Badge></Group>
      <Text size="sm" c="dimmed">ví dụ; Claude đọc được kết quả</Text>
    </Stack>);
}
function Template() {
  return (
    <Timeline active={3} bulletSize={22} lineWidth={2}>
      {[['mục tiêu', 'vì sao làm việc này'], ['xong khi', 'điều kiểm được'], ['không làm', 'giới hạn'], ['bằng chứng', 'muốn thấy gì']].map(([a, b], i) =>
        <Timeline.Item key={a} bullet={<Text size="xs">{i + 1}</Text>} title={a}><Text size="sm" c="dimmed">{b}</Text></Timeline.Item>)}
    </Timeline>);
}
export const FIGS = {
  vague21: () => <Compare left={{ tag: 'giao mơ hồ', say: '“sửa lỗi đăng nhập”', out: 'Claude tự đoán thế nào là xong → thêm 1 vòng sửa' }}
    right={{ tag: 'giao có tiêu chí', say: 'lỗi sau khi phiên hết hạn; chỉ chỗ cần xem; viết phép thử tái hiện lỗi rồi mới sửa', out: 'xong khi phép thử đạt' }} />,
  check21: () => <Checks />,
  proof21: () => <Compare left={{ tag: 'chỉ có lời', say: '“xong rồi, mọi phép kiểm đạt”', out: 'bạn phải tự kiểm lại' }}
    right={{ tag: 'có bằng chứng', say: 'lệnh đã chạy + kết quả in ra; ảnh chụp trước và sau', out: 'bạn đọc, duyệt' }} />,
  why21: () => <Compare left={{ tag: 'chỉ dặn', say: '“không dùng dấu ba chấm”', out: 'tài liệu: kém hiệu quả hơn' }}
    right={{ tag: 'dặn kèm lý do', say: '“… vì bài sẽ được máy đọc thành tiếng”', out: 'hiệu quả hơn: Claude suy rộng ra từ lý do' }} />,
  tpl21: () => <Template />,
};
export const Bullets = ({ items, G }) => <List spacing={6} size="sm">{items.map((x, i) => <List.Item key={i}><T s={x} G={G} /></List.Item>)}</List>;
export function usePersist() {
  const [st, setRaw] = useState(loadSt);
  const setSt = f => setRaw(prev => { const n = typeof f === 'function' ? f(prev) : f; saveSt(n); return n; });
  return [st, setSt];
}
