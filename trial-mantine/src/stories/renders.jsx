/* Cách vẽ từng thành phần trong Storybook (CPB-104). Dữ liệu thật: public/data.json (chép từ site/data.json trước khi build). */
import { useEffect, useState } from 'react';
import { spotlight } from '@mantine/spotlight';
import { Table, Box, Container, Stack, Text, Title, Typography, Paper, Accordion, Progress, Group, Button, ActionIcon, Checkbox, Alert, Card, NavLink, TableOfContents, SegmentedControl } from '@mantine/core';
import { IconChevronLeft, IconArrowRight, IconPlayerPlay, IconMap } from '@tabler/icons-react';
import D from '../../public/data.json';
import { T, Label, ActorFlow, Compare, Checks, Template, FIGS } from '../lib.jsx';
import Lesson, { Flow, Quiz, Part, slidesOf, LessonPage } from '../Lesson.jsx';
import MapView, { MapTiers, Cell, Legend } from '../MapView.jsx';
import { Shell, Ask, Help, TermCard, TabBtn } from '../App.jsx';
import Mermaid from '../Mermaid.jsx';
import { NAMES } from './names.mjs';

const G = Object.fromEntries(D.glossary.map(g => [g.t, g]));
const L = D.lessons.find(l => l.id === 'giao-viec');
const sec = i => slidesOf(L).find(s => s.k === 'sec' + i);
const ST = { done: {}, quiz: {}, pos: { 'giao-viec': 1 }, last: 'giao-viec' };
function useSt(init = ST) { const [st, set] = useState(init); return [st, f => set(p => (typeof f === 'function' ? f(p) : f))]; }
/* Toàn trang: đặt hash và kiểu đọc trước khi vẽ (Shell đọc location.hash, localStorage).
   hl = bộ chọn CSS của phần cần xem: viền đỏ đúng phần đó (chỉ trong Storybook, không có ở trang thật). */
const Page = ({ hash, hl, layout = 'cards' }) => {
  if (location.hash !== hash) history.replaceState(null, '', hash);
  try { localStorage.setItem('hoc-claude-v1', JSON.stringify({ layout })); } catch (e) { /* bỏ qua */ }
  return <>{hl && <HLStyle sel={hl} />}<Shell D={D} /></>;
};
const HLStyle = ({ sel }) => <style>{`${sel}{outline:3px solid var(--mantine-color-red-6)!important;outline-offset:-3px;}`}</style>;
/* Vẽ 1 phần của bài, viền đỏ đúng thành phần cần xem */
const InPart = ({ sl, hl }) => { const [st, setSt] = useSt(); return <Box maw={712}><HLStyle sel={hl} /><Part sl={sl} L={L} D={D} G={G} st={st} setSt={setSt} open /></Box>; };
/* Mở ô tìm ngay khi vẽ story */
const OpenSpot = () => { useEffect(() => { const t = setTimeout(() => spotlight.open(), 300); return () => clearTimeout(t); }, []); return <Page hash="#ban-do" />; };
const Wrap = ({ children, w = 680 }) => <Box maw={w}>{children}</Box>;

export const R = {
  table: [{ name: 'Tất cả', render: () => (
    <Stack maw={1100}><Title order={1}>Bảng tên thành phần</Title>
      <Text c="dimmed">Tên tiếng Việt là tạm dịch (repo glossary-en-vi chưa có các từ giao diện này). Gọi theo tên tiếng Việt hoặc tên Mantine đều được.</Text>
      <Table striped withTableBorder><Table.Thead><Table.Tr><Table.Th>Tên tiếng Việt</Table.Th><Table.Th>Tên Mantine</Table.Th><Table.Th>Chỗ xuất hiện</Table.Th></Table.Tr></Table.Thead>
        <Table.Tbody>{Object.entries(NAMES).filter(([k]) => k !== 'table').map(([k, [m, vi, where]]) => <Table.Tr key={k}><Table.Td>{vi}</Table.Td><Table.Td>{m}</Table.Td><Table.Td>{where}</Table.Td></Table.Tr>)}</Table.Tbody></Table>
    </Stack>) }],
  appshell: [{ name: 'Bản đồ học', render: () => <Page hash="#ban-do" /> }, { name: 'Bài 2.1, kiểu Từng thẻ', render: () => <Page hash="#bai-giao-viec" /> }],
  header: [{ name: 'Viền đỏ là thanh trên cùng', render: () => <Page hash="#bai-giao-viec" hl=".mantine-AppShell-header" /> }],
  navbar: [{ name: 'Viền đỏ là cột trái (máy tính)', render: () => <Page hash="#bai-giao-viec" hl=".mantine-AppShell-navbar" /> }],
  rail: [{ name: 'Viền đỏ là thanh dọc (điện thoại xoay ngang)', render: () => <Page hash="#bai-giao-viec" hl=".mantine-AppShell-navbar" /> }],
  aside: [{ name: 'Viền đỏ là cột phải (máy tính)', render: () => <Page hash="#bai-giao-viec" hl=".mantine-AppShell-aside" /> }],
  footer: [{ name: 'Viền đỏ là thanh tab dưới đáy (điện thoại dọc)', render: () => <Page hash="#bai-giao-viec" hl=".mantine-AppShell-footer" /> }],
  navlink: [{ name: 'Tầng và bài', render: () => <Box w={280}><NavLink component="button" label="Tầng 2 · Điều khiển AI" description="0/2 bài đã học" defaultOpened childrenOffset={12}><NavLink href="#" label="2.1 Giao việc: mục tiêu + tiêu chí xong" active /><NavLink href="#" label="2.5 Chọn model, effort" description="chưa chuyển" /></NavLink></Box> }],
  toc: [{ name: 'Viền đỏ là mục lục (kiểu Trang dài, máy tính)', render: () => <Page hash="#bai-giao-viec" layout="page" hl=".mantine-TableOfContents-root" /> }],
  segmented: [{ name: 'Kiểu đọc', render: () => <SegmentedControl data={['Trang dài', 'Từng thẻ']} /> }],
  title: [{ name: 'Viền đỏ là tiêu đề', render: () => <InPart sl={slidesOf(L)[0]} hl="main h1, main h2, #storybook-root h1, #storybook-root h2" /> }],
  typography: [{ name: 'Viền đỏ là đoạn chữ bài', render: () => <InPart sl={slidesOf(L)[0]} hl=".mantine-Typography-root" /> }],
  goal: [{ name: 'Viền đỏ là khung Mục tiêu', render: () => <InPart sl={slidesOf(L)[0]} hl=".mantine-Typography-root > .mantine-Paper-root" /> }],
  datalist: [{ name: 'Viền đỏ là bảng Thuật ngữ mới', render: () => <InPart sl={slidesOf(L)[0]} hl=".mantine-DataList-root" /> }],
  term: [{ name: 'Trong câu', render: () => <Wrap><Typography><p><T s="Claude đọc lời giao việc ([[prompt]]) rồi [[harness]] gọi [[tool]] để kiểm." G={G} /></p></Typography></Wrap> }],
  label: [{ name: '3 nhãn', render: () => <Group>{Object.keys(D.labels).map(k => <Label key={k} k={k} D={D} sources={L.sources} />)}</Group> }],
  accordion: [{ name: 'Viền đỏ là mục gập Chi tiết', render: () => <InPart sl={sec(0)} hl=".mantine-Accordion-root" /> }],
  progress: [{ name: 'Đầu thẻ', render: () => <Group w={600} gap="sm" wrap="nowrap"><Progress value={22} size="sm" flex={1} aria-label="Thẻ 2 trên 9" /><Text size="sm" c="dimmed">2/9</Text></Group> }],
  carousel: [{ name: 'Kiểu Từng thẻ', render: () => { const [st, setSt] = useSt(); const [i, setI] = useState(0); return <Lesson L={L} D={D} G={G} st={st} setSt={setSt} idx={i} setIdx={setI} twoCol />; } }],
  cardnav: [{ name: 'Máy tính', render: () => <Group w={680} justify="space-between"><Button variant="default" leftSection={<IconChevronLeft size={16} />}>Ý trước</Button><Button rightSection={<IconArrowRight size={16} />}>Ý tiếp</Button></Group> },
    { name: 'Điện thoại', render: () => <Group w={360} wrap="nowrap" gap="sm"><ActionIcon variant="default" size="xl" aria-label="Ý trước"><IconChevronLeft size={20} /></ActionIcon><Button size="lg" flex={1} rightSection={<IconArrowRight size={16} />}>Ý tiếp</Button></Group> }],
  flow: [{ name: 'Hình luồng 6 bước', render: () => <Wrap><Flow L={L} G={G} /></Wrap> }],
  actorflow: [{ name: 'Bước 1 (Bạn → Harness)', render: () => <Wrap><ActorFlow hl={['you', 'a1']} /></Wrap> }, { name: 'Bước 4 (Harness → tool)', render: () => <Wrap><ActorFlow hl={['h', 'a4', 't']} /></Wrap> }],
  mermaid: [{ name: 'Sequence diagram', render: () => <Wrap><Mermaid /></Wrap> }],
  compare: [{ name: 'Giao mơ hồ / có tiêu chí', render: () => <Wrap><FIGS.vague21 /></Wrap> }, { name: 'Chỉ có lời / có bằng chứng', render: () => <Wrap><FIGS.proof21 /></Wrap> }],
  checks: [{ name: 'Phép kiểm', render: () => <Wrap w={340}><Checks /></Wrap> }],
  template: [{ name: 'Mẫu giao việc', render: () => <Wrap><FIGS.tpl21 items={L.sections.find(x => x.fig === 'tpl21').list} G={G} /></Wrap> }],
  quiz: [{ name: 'Chưa làm', render: () => { const [st, setSt] = useSt(); return <Wrap><Quiz L={L} st={st} setSt={setSt} /></Wrap>; } }],
  alert: [{ name: 'Đúng / sai / chưa chọn', render: () => <Wrap><Stack><Alert variant="light" color="green" title="Đúng">Lý do đúng.</Alert><Alert variant="light" color="red" title="Chưa đúng. Đáp án: …">Lý do.</Alert><Alert variant="light" color="yellow" title="Còn 2 câu chưa chọn">Chọn đủ rồi bấm Chấm điểm.</Alert></Stack></Wrap> }],
  checkbox: [{ name: 'Đã học', render: () => <Paper withBorder p="md" radius="md" maw={680}><Checkbox size="md" label="Tôi đã học bài này" /></Paper> }],
  continue: [{ name: 'Viền đỏ là thẻ Học tiếp', render: () => <><HLStyle sel=".mantine-Card-root" /><MapView D={D} st={ST} setSt={() => {}} /></> }],
  maptiers: [{ name: 'Mẫu B', render: () => <MapTiers D={D} st={ST} cur="giao-viec" /> }],
  cell: [{ name: '4 trạng thái', render: () => <Stack><Legend /><Group>{[['done', '1.1'], ['here', '2.1'], ['ready', '2.5'], ['soon', '2.2']].map(([s, c]) => <Box w={130} key={s}><Cell c={{ key: c, code: c, title: 'Tên bài', state: s }} /></Box>)}</Group></Stack> }],
  drawerhelp: [{ name: 'Nội dung ngăn', render: () => <Wrap w={440}><Help D={D} G={G} /></Wrap> }],
  drawerask: [{ name: 'Nội dung ngăn', render: () => <Wrap w={440}><Ask L={L} sample={null} /></Wrap> }],
  spotlight: [{ name: 'Ô tìm tự mở', render: () => <OpenSpot /> }],
  termcard: [{ name: 'Thuật ngữ model', render: () => <TermCard k="model" D={D} G={G} onClose={() => {}} /> }],
};
