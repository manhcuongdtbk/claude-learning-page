import { useMediaQuery } from '@mantine/hooks';
/* Cách vẽ từng thành phần trong Storybook (CPB-104). Dữ liệu thật: public/data.json (chép từ site/data.json trước khi build). */
import { useEffect, useState } from 'react';
import { spotlight } from '@mantine/spotlight';
import { Table, Box, Container, Stack, Text, Title, Typography, Paper, Accordion, Progress, Group, Button, ActionIcon, Checkbox, Alert, Card, NavLink, TableOfContents, SegmentedControl } from '@mantine/core';
import { IconChevronLeft, IconArrowRight, IconPlayerPlay, IconMap } from '@tabler/icons-react';
import D from '../../public/data.json';
import { T, Label, ActorFlow, Compare, Checks, Template, FIGS } from '../lib.jsx';
import Lesson, { Flow, Quiz, Part, slidesOf, LessonPage } from '../Lesson.jsx';
import MapView, { MapTiers, Cell, Legend, TRIAL } from '../MapView.jsx';
// TRIAL do App điền khi tải data.json; story vẽ MapView không qua App nên tự điền (mở thẳng story Thẻ Học tiếp bị lỗi đọc "id" từ đợt 1, sb_axe bắt 05/12)
if (!TRIAL.length) TRIAL.push(...D.lessons.filter(l => l.status === 'ready').map(l => l.id));
import { Shell, Ask, Help, TermCard, TabBtn } from '../App.jsx';
import Mermaid from '../Mermaid.jsx';
import { FIGS6, FlowFig } from '../figs.jsx';
import { NAMES, TERMS } from './names.mjs';

const G = Object.fromEntries(D.glossary.map(g => [g.t, g]));
const L = D.lessons.find(l => l.id === 'giao-viec');
const sec = i => slidesOf(L).find(s => s.k === 'sec' + i);
const ST = { done: {}, quiz: {}, pos: { 'giao-viec': 1 }, last: 'giao-viec' };
function useSt(init = ST) { const [st, set] = useState(init); return [st, f => set(p => (typeof f === 'function' ? f(p) : f))]; }
/* Toàn trang: đặt hash và kiểu đọc trước khi vẽ (Shell đọc location.hash, localStorage).
   hl = bộ chọn CSS của phần cần xem: viền đỏ đúng phần đó (chỉ trong Storybook, không có ở trang thật). */
const Page = ({ hash, hl, layout = 'cards' }) => {
  useState(() => { history.replaceState(null, '', hash); return true; }); // chỉ đặt hash 1 lần khi mở story
  /* Trong khung artifact, bấm link "#..." trong iframe lồng của Storybook không đổi được hash (Đã thử 04/12):
     tự đổi hash rồi báo hashchange cho Shell */
  useEffect(() => { const f = e => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    e.preventDefault(); history.pushState(null, '', a.getAttribute('href')); dispatchEvent(new HashChangeEvent('hashchange')); };
    document.addEventListener('click', f, true); return () => document.removeEventListener('click', f, true); }, []);
  try { localStorage.setItem('hoc-claude-v1', JSON.stringify({ layout })); } catch (e) { /* bỏ qua */ }
  return <>{hl && <HLStyle sel={hl} />}<Shell D={D} /></>;
};
const HLStyle = ({ sel }) => <style>{`${sel}{outline:3px solid var(--mantine-color-red-6)!important;outline-offset:-3px;}`}</style>;
/* Vẽ 1 phần của bài, viền đỏ đúng thành phần cần xem */
const InPart = ({ sl, hl }) => { const [st, setSt] = useSt(); return <Box maw={712}><HLStyle sel={hl} /><Part sl={sl} L={L} D={D} G={G} st={st} setSt={setSt} open /></Box>; };
/* Mở ô tìm ngay khi vẽ story */
const OpenSpot = () => { useEffect(() => { const t = setTimeout(() => spotlight.open(), 300); return () => clearTimeout(t); }, []); return <Page hash="#ban-do" />; };
const Wrap = ({ children, w = 680 }) => <Box maw={w}>{children}</Box>;
/* Hình luồng của 1 bài ở bước 2 (khoá sáng hl lấy từ data.json) */
const FF = ({ id }) => { const B = D.lessons.find(l => l.id === id); return <Wrap><FlowFig name={B.flowFig} hl={B.flow[1].hl} /></Wrap>; };

// Bản đồ học trong story: tự đo màn ≥ 1800px như App.jsx để thấy đúng bề rộng ở màn lớn
const MapPage = () => <MapView D={D} st={ST} setSt={() => {}} wide={useMediaQuery('(min-width: 1800px)')} />;
export const R = {
  terms: [{ name: 'Tất cả', render: () => (
    <Stack maw={1100}><Title order={1}>Thuật ngữ Storybook</Title>
      <Text c="dimmed">Từ dùng để trao đổi về Storybook này. Bản dịch là tạm dịch (repo glossary-en-vi chưa có). Nguồn: storybook.js.org/docs/writing-stories/naming-components-and-hierarchy, đọc 04/12.</Text>
      <Table striped withTableBorder><Table.Thead><Table.Tr><Table.Th>Thuật ngữ</Table.Th><Table.Th>Tạm dịch</Table.Th><Table.Th>Nghĩa, ở đâu trên màn hình</Table.Th></Table.Tr></Table.Thead>
        <Table.Tbody>{TERMS.map(([t, vi, m]) => <Table.Tr key={t}><Table.Td fw={600}>{t}</Table.Td><Table.Td>{vi}</Table.Td><Table.Td>{m}</Table.Td></Table.Tr>)}</Table.Tbody></Table>
    </Stack>) }],
  table: [{ name: 'Tất cả', render: () => (
    <Stack maw={1100}><Title order={1}>Bảng tên thành phần</Title>
      <Text c="dimmed">Tên tiếng Việt là tạm dịch (repo glossary-en-vi chưa có các từ giao diện này). Gọi theo tên tiếng Việt hoặc tên Mantine đều được.</Text>
      <Table striped withTableBorder><Table.Thead><Table.Tr><Table.Th>Tên tiếng Việt</Table.Th><Table.Th>Tên Mantine</Table.Th><Table.Th>Chỗ xuất hiện</Table.Th></Table.Tr></Table.Thead>
        <Table.Tbody>{Object.entries(NAMES).filter(([k]) => k !== 'table').map(([k, [m, vi, where]]) => <Table.Tr key={k}><Table.Td>{vi}</Table.Td><Table.Td>{m}</Table.Td><Table.Td>{where}</Table.Td></Table.Tr>)}</Table.Tbody></Table>
    </Stack>) }],
  appshell: [{ name: 'Bản đồ học', render: () => <Page hash="#ban-do" /> }, { name: 'Bài 2.1, kiểu Từng thẻ', render: () => <Page hash="#bai-giao-viec" /> }],
  header: [{ name: 'Trong trang, đánh dấu viền đỏ', render: () => <Page hash="#bai-giao-viec" hl=".mantine-AppShell-header" /> }],
  navbar: [{ name: 'Trong trang, đánh dấu viền đỏ', render: () => <Page hash="#bai-giao-viec" hl=".mantine-AppShell-navbar" /> }],
  rail: [{ name: 'Trong trang, đánh dấu viền đỏ', render: () => <Page hash="#bai-giao-viec" hl=".mantine-AppShell-navbar" /> }],
  aside: [{ name: 'Trong trang, đánh dấu viền đỏ', render: () => <Page hash="#bai-giao-viec" hl=".mantine-AppShell-aside" /> }],
  footer: [{ name: 'Trong trang, đánh dấu viền đỏ', render: () => <Page hash="#bai-giao-viec" hl=".mantine-AppShell-footer" /> }],
  navlink: [{ name: 'Tầng và bài', render: () => <Box w={280}><NavLink component="button" label="Tầng 2 · Điều khiển AI" description="0/2 bài đã học" defaultOpened childrenOffset={12}><NavLink href="#" label="2.1 Giao việc: mục tiêu + tiêu chí xong" active /><NavLink href="#" label="2.5 Chọn model, effort" description="chưa chuyển" /></NavLink></Box> }],
  toc: [{ name: 'Trong trang, đánh dấu viền đỏ', render: () => <Page hash="#bai-giao-viec" layout="page" hl=".mantine-TableOfContents-root" /> }],
  segmented: [{ name: 'Kiểu đọc', render: () => <SegmentedControl data={['Trang dài', 'Từng thẻ']} /> }],
  title: [{ name: 'Trong bài, đánh dấu viền đỏ', render: () => <InPart sl={slidesOf(L)[0]} hl="main h1, main h2, #storybook-root h1, #storybook-root h2" /> }],
  typography: [{ name: 'Trong bài, đánh dấu viền đỏ', render: () => <InPart sl={slidesOf(L)[0]} hl=".mantine-Typography-root" /> }],
  goal: [{ name: 'Trong bài, đánh dấu viền đỏ', render: () => <InPart sl={slidesOf(L)[0]} hl=".mantine-Typography-root > .mantine-Paper-root" /> }],
  datalist: [{ name: 'Trong bài, đánh dấu viền đỏ', render: () => <InPart sl={slidesOf(L)[0]} hl=".mantine-DataList-root" /> }],
  term: [{ name: 'Trong câu', render: () => <Wrap><Typography><p><T s="Claude đọc lời giao việc ([[prompt]]) rồi [[harness]] gọi [[tool]] để kiểm." G={G} /></p></Typography></Wrap> }],
  label: [{ name: '3 nhãn', render: () => <Group>{Object.keys(D.labels).map(k => <Label key={k} k={k} D={D} sources={L.sources} />)}</Group> }],
  accordion: [{ name: 'Trong bài, đánh dấu viền đỏ', render: () => <InPart sl={sec(0)} hl=".mantine-Accordion-root" /> }],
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
  /* 6 component hình của 6 bài (CPB-102 đợt 1b, story thêm ở đợt 2): vẽ đúng hình đang dùng trong bài */
  rows: [{ name: 'Nhãn → giá trị (2.5: chọn effort)', render: () => <Wrap><FIGS6.pick /></Wrap> }, { name: 'Đánh số (1.1: 4 tầng cài đặt)', render: () => <Wrap><FIGS6.layers /></Wrap> }],
  listto: [{ name: 'Có 1 dòng kết quả (2.5)', render: () => <Wrap><FIGS6.fast /></Wrap> }, { name: 'Có dòng phụ (3.1a)', render: () => <Wrap><FIGS6.memtopics /></Wrap> }],
  chain: [{ name: '3 hộp, hộp giữa sáng (1.1)', render: () => <Wrap><FIGS6.model /></Wrap> }, { name: 'Có ô mờ cho phần cũ (2.5)', render: () => <Wrap><FIGS6.compact /></Wrap> }, { name: '2 chiều (3.4b)', render: () => <Wrap><FIGS6.dir6 /></Wrap> }],
  nest: [{ name: 'Harness bọc 3 hộp (1.1)', render: () => <Wrap><FIGS6.harness /></Wrap> }, { name: '1 hộp trong (1.1)', render: () => <Wrap><FIGS6.car /></Wrap> }],
  scale: [{ name: '5 mức effort (2.5)', render: () => <Wrap><FIGS6.effort /></Wrap> }],
  // tên story phải là chữ cố định (gen.mjs đọc tên story bằng regex), nên viết từng dòng
  flowfig: [{ name: 'Bài 1.1, bước 2', render: () => <FF id="harness" /> }, { name: 'Bài 2.5, bước 2 (chip context)', render: () => <FF id="chat-effort" /> },
    { name: 'Bài 3.1a, bước 2 (chip context)', render: () => <FF id="project-memory" /> }, { name: 'Bài 3.1b, bước 2 (Artifact, Người xem)', render: () => <FF id="artifact" /> },
    { name: 'Bài 3.4a, bước 2', render: () => <FF id="browser" /> }, { name: 'Bài 3.4b, bước 2', render: () => <FF id="files" /> }],
  quiz: [{ name: 'Chưa làm', render: () => { const [st, setSt] = useSt(); return <Wrap><Quiz L={L} st={st} setSt={setSt} /></Wrap>; } }],
  alert: [{ name: 'Đúng / sai / chưa chọn', render: () => <Wrap><Stack><Alert variant="light" color="green" title="Đúng">Lý do đúng.</Alert><Alert variant="light" color="red" title="Chưa đúng. Đáp án: …">Lý do.</Alert><Alert variant="light" color="yellow" title="Còn 2 câu chưa chọn">Chọn đủ rồi bấm Chấm điểm.</Alert></Stack></Wrap> }],
  checkbox: [{ name: 'Đã học', render: () => <Paper withBorder p="md" radius="md" maw={680}><Checkbox size="md" label="Tôi đã học bài này" /></Paper> }],
  continue: [{ name: 'Trong Bản đồ học, đánh dấu viền đỏ', render: () => <><HLStyle sel=".mantine-Card-root" /><MapPage /></> }],
  maptiers: [{ name: 'Mẫu B', render: () => <MapTiers D={D} st={ST} cur="giao-viec" /> }],
  cell: [{ name: '4 trạng thái', render: () => <Stack><Legend /><Group>{[['done', '1.1'], ['here', '2.1'], ['ready', '2.5'], ['soon', '2.2']].map(([s, c]) => <Box w={130} key={s}><Cell c={{ key: c, code: c, title: 'Tên bài', state: s }} /></Box>)}</Group></Stack> }],
  drawerhelp: [{ name: 'Nội dung ngăn', render: () => <Wrap w={440}><Help D={D} G={G} /></Wrap> }],
  drawerask: [{ name: 'Nội dung ngăn', render: () => <Wrap w={440}><Ask L={L} sample={null} /></Wrap> }],
  spotlight: [{ name: 'Ô tìm tự mở', render: () => <OpenSpot /> }],
  termcard: [{ name: 'Thuật ngữ model', render: () => <TermCard k="model" D={D} G={G} onClose={() => {}} /> }],
};
