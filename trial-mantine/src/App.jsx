import { useEffect, useMemo, useRef, useState } from 'react';
import {
  MantineProvider, Center, Box, AppShell, Group, Title, Text, NavLink, ScrollArea, Stack, Alert, Button, Highlight, Skeleton, Container,
  ActionIcon, Tooltip, TextInput, UnstyledButton, Drawer, Modal, Badge, Textarea, Paper, List, Accordion, DataList, Kbd, Divider, SegmentedControl, TableOfContents, Typography,
} from '@mantine/core';
import { Spotlight, spotlight } from '@mantine/spotlight';
import { useMediaQuery } from '@mantine/hooks';
import { IconHelpCircle, IconSearch, IconPlayerPlay, IconMap, IconMessage, IconSparkles, IconFileText, IconCards, IconBook, IconHistory } from '@tabler/icons-react';
import { T, Label, usePersist, lessonRaw, termsOf } from './lib.jsx';
import Lesson, { slidesOf, LessonPage } from './Lesson.jsx';
import MapView, { TRIAL, tierStats } from './MapView.jsx';

import { theme, cssVars } from './theme.js'; // dùng chung với Storybook
const useMq = q => useMediaQuery(q, false, { getInitialValueInEffect: false });

function useScheme() {
  const get = () => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const [s, setS] = useState(get);
  useEffect(() => {
    const mo = new MutationObserver(() => setS(get())); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const m = matchMedia('(prefers-color-scheme: dark)'); const f = () => setS(get()); m.addEventListener('change', f);
    return () => { mo.disconnect(); m.removeEventListener('change', f); };
  }, []);
  return s === 'dark' ? 'dark' : 'light';
}
function useHash() {
  const [h, setH] = useState(() => location.hash.slice(1));
  useEffect(() => { const f = () => setH(location.hash.slice(1)); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return h;
}

/* ---------- Hỏi Claude (capability sample), mở trong Drawer từ mọi màn ---------- */
const DEFQ = 'Giải thích ngắn bài này cho người mới.';
const askPrompt = (L, q, here) => `Bạn là trợ giảng cho người mới dùng AI. Trả lời bằng tiếng Việt, ngắn (tối đa 5 câu), dễ hiểu; giữ thuật ngữ tiếng Anh (model, harness, tool…). Chỉ dựa trên nội dung bài học bên dưới; nếu câu hỏi nằm ngoài bài hoặc bạn không chắc, nói rõ là bài chưa nói tới điều đó.${here ? ' Chỉ viết chữ thường, không dùng markdown.' : ''}\n\n--- BÀI HỌC ---\n${lessonRaw(L).replace(/\[\[(.+?)\]\]/g, '$1')}\n--- HẾT BÀI ---\n\nCâu hỏi: ${q || DEFQ}`;
export function Ask({ L, sample }) {
  const [q, setQ] = useState(''); const [out, setOut] = useState(''); const [stt, setStt] = useState(''); const [busy, setBusy] = useState(false); const ctl = useRef(null);
  const go = async () => {
    if (!q.trim()) { setStt('Gõ câu hỏi trước nhé'); return; }
    ctl.current = new AbortController(); setBusy(true); setStt('Đang hỏi…'); setOut('');
    try { const r = await sample(askPrompt(L, q.trim(), true), { signal: ctl.current.signal, cache: false, onText: ({ text }) => setOut(text) }); setOut(r.text); setStt(r.truncated ? 'Câu trả lời bị cắt bớt.' : ''); }
    catch (e) { const c = e && e.code; setStt(c === 'cancelled' || (e && e.name === 'AbortError') ? 'Đã dừng.' : c === 'not_granted' ? 'Bạn chưa cho phép trang hỏi Claude; dùng nút “Mở trong Claude của bạn”.' : c === 'rate_limited' ? 'Đang hết lượt, thử lại sau ít phút.' : 'Có lỗi (' + (c || (e && e.message) || 'không rõ') + '), thử lại sau.'); if (e && e.text) setOut(e.text); }
    finally { setBusy(false); }
  };
  const copy = async () => { try { await navigator.clipboard.writeText(askPrompt(L, q.trim(), false)); setStt('Đã chép. Dán vào AI bạn dùng.'); } catch (e) { setStt('Trình duyệt chặn chép; dùng nút “Mở trong Claude của bạn”.'); } };
  return (
    <Stack gap="sm">
      <Text size="sm" c="dimmed">Về bài {L.no}: {L.title}</Text>
      <Textarea aria-label="Câu hỏi" placeholder="Tiêu chí xong khác mục tiêu ở chỗ nào?" autosize minRows={3} value={q} onChange={e => setQ(e.currentTarget.value)} />
      <Group gap="xs">
        {sample && <Button onClick={go} loading={busy} leftSection={<IconSparkles size={16} />}>Hỏi ngay ở đây</Button>}
        {busy && <Button variant="default" onClick={() => ctl.current?.abort()}>Dừng</Button>}
        <Button component="a" href={'https://claude.ai/new?q=' + encodeURIComponent(askPrompt(L, q.trim(), false))} target="_blank" rel="noopener" variant={sample ? 'default' : 'filled'}>Mở trong Claude của bạn</Button>
        <Button variant="default" onClick={copy}>Chép câu hỏi</Button>
      </Group>
      {stt && <Text size="sm" c="dimmed" aria-live="polite">{stt}</Text>}
      {out && <Paper withBorder p="md" radius="md"><Typography>{out.split(/\n+/).filter(Boolean).map((x, i) => <p key={i}>{x}</p>)}</Typography></Paper>}
      <List size="sm" c="dimmed" spacing={4}>
        <List.Item>{sample ? '“Hỏi ngay ở đây” tính vào hạn mức Claude của người đang mở trang; lần đầu sẽ hỏi cho phép.' : 'Ô trả lời ngay trong trang chỉ chạy khi trang được phép dùng Claude (thường chỉ chủ trang).'}</List.Item>
        <List.Item>“Mở trong Claude của bạn” mở chat mới đã điền sẵn bài + câu hỏi, bạn xem rồi tự gửi.</List.Item>
      </List>
    </Stack>);
}

export function Help({ D, G }) {
  return (
    <Stack gap="md">
      <div><Text fw={500} mb={6}>Nhãn nguồn</Text>
        <Stack gap="sm">{Object.entries(D.labels).map(([k, l]) => <Stack key={k} gap={4} align="flex-start"><Label k={k} D={D} /><Text size="sm">{l.hint}</Text></Stack>)}</Stack></div>
      <Divider />
      <List size="sm" spacing={6}>
        <List.Item>Chữ màu xanh, ví dụ <T s="[[model]]" G={G} />: (gạch chân chấm) rê chuột vào (máy tính) hoặc chạm (điện thoại, tablet) để xem nghĩa; bấm (máy tính) để mở ô tìm thuật ngữ. Nhãn nguồn cũng rê/chạm để xem.</List.Item>
        <List.Item>Máy tính: chọn "Trang dài" (cả bài 1 trang, mục lục bên phải) hoặc "Từng thẻ" (mỗi lần 1 ý) ở thanh trên cùng.</List.Item>
        <List.Item>Kiểu thẻ: vuốt ngang trên điện thoại/tablet, bấm "Ý trước / Ý tiếp" ở cuối thẻ, hoặc phím ← → (khi không đang gõ chữ hay chọn đáp án).</List.Item>
        <List.Item>Tìm thuật ngữ: nút kính lúp, hoặc <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> (<Kbd>⌘</Kbd> + <Kbd>K</Kbd> trên Mac).</List.Item>
        <List.Item>Tiến độ, thẻ đang đọc và điểm quiz chỉ lưu trong trình duyệt của bạn.</List.Item>
      </List>
      <Group gap="xs"><Button component="a" href="#thuat-ngu" variant="light" size="sm" leftSection={<IconBook size={16} />}>Danh sách thuật ngữ</Button><Button component="a" href="#nhat-ky" variant="light" size="sm" leftSection={<IconHistory size={16} />}>Nhật ký cập nhật</Button></Group>
    </Stack>);
}

/* ---------- Thẻ nghĩa: mở khi chọn 1 thuật ngữ trong ô tìm (CPB-104) ---------- */
export function TermCard({ k, D, G, onClose }) {
  const g = k && G[k]; const inL = g ? D.lessons.filter(l => l.status === 'ready' && termsOf(l).includes(k)) : [];
  return (
    <Modal opened={!!g} onClose={onClose} title={g ? g.t : ''} centered size="md">
      {g && <Stack gap="sm">
        <Text>{g.vi}</Text>
        {g.ex && <Text c="dimmed">Ví dụ: {g.ex}</Text>}
        {inL.length > 0 && <div><Text size="sm" fw={500} mb={6}>Có trong bài</Text>
          <Group gap={6}>{inL.map(l => TRIAL.includes(l.id)
            ? <Button key={l.id} component="a" href={'#bai-' + l.id} size="compact-sm" variant="light" onClick={onClose}>{l.no} {l.title}</Button>
            : <Badge key={l.id} variant="default" tt="none" fw={400}>{l.no} {l.title} (chưa chuyển)</Badge>)}</Group></div>}
      </Stack>}
    </Modal>);
}

/* ---------- Thanh tab đáy / rail bên cho điện thoại và tablet ---------- */
export function TabBtn({ icon: I, label, short, active, onClick, href, vertical }) {
  return (
    <UnstyledButton component={href ? 'a' : 'button'} href={href} onClick={onClick} aria-label={label} aria-current={active ? 'page' : undefined}
      c={active ? 'blue' : 'dimmed'} flex={1} w={vertical ? '100%' : undefined} mih={44} display="flex">
      <Stack gap={2} align="center" justify="center" flex={1}><I size={vertical ? 20 : 22} stroke={1.6} /><Text size="xs" c="inherit" lh={1.2} truncate maw="100%">{vertical && short ? short : label}</Text></Stack>
    </UnstyledButton>);
}

/* Nhảy tới 1 tiêu đề, chừa chỗ cho header cố định để header không che tiêu đề */
const scrollBelowHeader = el => { const hh = document.querySelector('.mantine-AppShell-header')?.offsetHeight || 0;
  window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - hh - 16, behavior: 'smooth' }); };
/* Tìm không phân biệt dấu: "bo nao" ra "bộ não" */
const plain = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
const termFilter = (q, list) => { const x = plain(q.trim()); if (!x) return list;
  const a = list.filter(i => plain(i.label).includes(x)), b = list.filter(i => !a.includes(i) && plain(i.text).includes(x)); return [...a, ...b]; };

/* ---------- Màn Thuật ngữ (có ô tìm) và Nhật ký cập nhật, như bản 0.11.2 (CPB-102) ---------- */
export function GlossaryPage({ D, onPick }) {
  const [q, setQ] = useState(''); const x = plain(q.trim());
  const hit = D.glossary.filter(g => !x || plain(g.t + ' ' + g.vi + ' ' + (g.ex || '')).includes(x));
  return (
    <Container size={712} px="md" py="md">
      <Title order={1} size="h2" mb={4}>Thuật ngữ</Title>
      <Text c="dimmed" size="sm" mb="md">Giữ tiếng Anh vì Claude và tài liệu dùng chữ đó.</Text>
      <TextInput type="search" leftSection={<IconSearch size={16} />} placeholder="Tìm, ví dụ: bộ não, harness…" aria-label="Tìm thuật ngữ" value={q} onChange={e => setQ(e.currentTarget.value)} mb={6} />
      <Text size="sm" c="dimmed" aria-live="polite" mb="sm">{hit.length}/{D.glossary.length} thuật ngữ</Text>
      <Stack gap="xs">{hit.map(g => (
        <Paper key={g.t} withBorder p="sm" radius="md">
          <UnstyledButton onClick={() => onPick(g.t)} aria-label={'Xem nghĩa và bài có ' + g.t}><Text fw={600} c="blue">{g.t}</Text></UnstyledButton>
          <Text size="sm">{g.vi}</Text>{g.ex && <Text size="sm" c="dimmed">Ví dụ: {g.ex}</Text>}
        </Paper>))}</Stack>
    </Container>);
}
export function ChangelogPage({ D }) {
  const [a, ...rest] = D.changelog; const Item = ({ c }) => <List.Item><Text span fw={500}>{c.d}</Text> · <Text span>{c.n}</Text></List.Item>;
  return (
    <Container size={712} px="md" py="md">
      <Title order={1} size="h2" mb="md">Nhật ký cập nhật</Title>
      {a && <List spacing={6} mb="md"><Item c={a} /></List>}
      {rest.length > 0 && <Accordion variant="separated"><Accordion.Item value="old"><Accordion.Control>Các bản trước ({rest.length})</Accordion.Control>
        <Accordion.Panel><List spacing={6} size="sm">{rest.map((c, i) => <Item key={i} c={c} />)}</List></Accordion.Panel></Accordion.Item></Accordion>}
      <Text size="sm" c="dimmed" mt="lg">Trang cập nhật sau mỗi buổi học. Tiến độ và điểm quiz chỉ lưu trong trình duyệt của bạn.</Text>
    </Container>);
}

export function Shell({ D }) {
  const desktop = useMq('(min-width: 75em)'), shortQ = useMq('(max-height: 500px)'), wide = useMq('(min-width: 1800px)'), md = useMq('(min-width: 62em)');
  const short = shortQ && !desktop;
  const h = useHash(); const [st, setSt] = usePersist(); const [help, setHelp] = useState(false); const [ask, setAsk] = useState(false); const [sample, setSample] = useState(null);
  const G = useMemo(() => Object.fromEntries(D.glossary.map(g => [g.t, g])), [D]);
  useEffect(() => { (async () => { try { const f = window.claude && typeof window.claude.use === 'function' ? await window.claude.use('sample') : null; setSample(() => f); } catch (e) { setSample(null); } })(); }, []);
  const ready = D.lessons.filter(l => l.status === 'ready');
  TRIAL.splice(0, TRIAL.length, ...ready.map(l => l.id)); // luôn = các bài ready của data.json đang dùng
  const L = ready.find(l => 'bai-' + l.id === h && TRIAL.includes(l.id));
  const view = L ? 'lesson' : h === 'thuat-ngu' ? 'terms' : h === 'nhat-ky' ? 'log' : 'map';
  const cur = L || ready.find(l => l.id === st.last && TRIAL.includes(l.id)) || ready.find(l => l.id === TRIAL[0]);
  const idx = L ? Math.min(st.pos[L.id] || 0, slidesOf(L).length - 1) : 0;
  const setIdx = i => setSt(s => ({ ...s, last: L.id, pos: { ...s.pos, [L.id]: Math.max(0, Math.min(i, slidesOf(L).length - 1)) } }));
  useEffect(() => { if (L) setSt(s => ({ ...s, last: L.id })); }, [L && L.id]);
  const [card, setCard] = useState(null); const [sq, setSq] = useState(''); const openTerm = k => { setSq(k); spotlight.open(); };
  useEffect(() => { const f = e => openTerm(e.detail); addEventListener('mo-thuat-ngu', f); return () => removeEventListener('mo-thuat-ngu', f); }, []);
  /* Ô tìm thuật ngữ: tô sáng chỗ khớp cả ở phần nghĩa (Highlight của Mantine); màu chữ nghĩa để Spotlight tự lo (trắng mờ khi dòng đang chọn tô xanh, như mantine.dev) */
  const actions = useMemo(() => D.glossary.map(g => { const text = g.vi + (g.ex ? ' Ví dụ: ' + g.ex : '');
    return { id: g.t, label: g.t, text, onClick: () => setCard(g.t), description: <Highlight component="span" size="sm" lineClamp={2} highlight={sq.trim()}>{text}</Highlight> }; }), [D, sq]);
  const stats = tierStats(D, st);

  const tabs = [
    { icon: IconPlayerPlay, label: 'Học tiếp', href: '#bai-' + cur.id, active: view === 'lesson' },
    { icon: IconMap, label: 'Bản đồ', href: '#ban-do', active: view === 'map' },
    { icon: IconSearch, label: 'Thuật ngữ', onClick: () => openTerm('') },
    { icon: IconMessage, label: 'Hỏi Claude', onClick: () => setAsk(true) },
  ];
  const shell = desktop
    ? { header: { height: 56 }, navbar: { width: 280, breakpoint: 'lg' }, aside: { width: 260, breakpoint: 'lg', collapsed: { desktop: view !== 'lesson', mobile: true } } }
    : short ? { navbar: { width: 84, breakpoint: 0 } } : { header: { height: 48 }, footer: { height: 64 } };
  const lessonSlides = L ? slidesOf(L) : [];
  const layout = desktop ? (st.layout === 'cards' ? 'cards' : 'page') : 'cards';
  const tocRef = useRef(null); useEffect(() => { tocRef.current?.(); }, [L && L.id, layout]);

  return (
    <AppShell {...shell} padding={0}>
      {!short && <AppShell.Header>
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Text fw={600} size={desktop ? 'lg' : 'md'} c="bright" lineClamp={1}>{desktop || view === 'map' ? 'Hướng dẫn dùng Claude' : L ? `Bài ${L.no}` : view === 'terms' ? 'Thuật ngữ' : 'Nhật ký cập nhật'}</Text>
          <Group gap="xs" wrap="nowrap">
            {desktop && view === 'lesson' && <SegmentedControl size="sm" value={layout} onChange={v => setSt(s => ({ ...s, layout: v }))} aria-label="Kiểu đọc"
              data={[{ value: 'page', label: <Center><IconFileText size={16} /><Box ml={6}>Trang dài</Box></Center> }, { value: 'cards', label: <Center><IconCards size={16} /><Box ml={6}>Từng thẻ</Box></Center> }]} />}
            {desktop && <Button variant="default" w={240} justify="space-between" fw={400} c="dimmed" leftSection={<IconSearch size={16} />} rightSection={<Text size="xs" c="dimmed">{/Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘ + K' : 'Ctrl + K'}</Text>} onClick={() => openTerm('')}>Tìm thuật ngữ</Button>}
            {desktop && <Button variant="light" leftSection={<IconMessage size={16} />} onClick={() => setAsk(true)}>Hỏi Claude</Button>}
            <Tooltip label="Cách dùng trang"><ActionIcon variant="subtle" size={desktop ? 'lg' : 'xl'} aria-label="Cách dùng trang" onClick={() => setHelp(true)}><IconHelpCircle size={22} /></ActionIcon></Tooltip>
          </Group>
        </Group>
      </AppShell.Header>}

      {desktop && <AppShell.Navbar p="xs">
        <AppShell.Section grow component={ScrollArea}>
          <NavLink href={'#bai-' + cur.id} label="Học tiếp" description={<Text span size="xs" c={view === 'lesson' ? 'var(--mantine-color-text)' : 'dimmed'}>Bài {cur.no}</Text>} leftSection={<IconPlayerPlay size={18} />} active={view === 'lesson'} />
          <NavLink href="#ban-do" label="Bản đồ học" leftSection={<IconMap size={18} />} active={view === 'map'} />
          <NavLink href="#thuat-ngu" label="Thuật ngữ" leftSection={<IconBook size={18} />} active={view === 'terms'} />
          <NavLink href="#nhat-ky" label="Nhật ký cập nhật" leftSection={<IconHistory size={18} />} active={view === 'log'} />
          <Text size="xs" c="dimmed" px="sm" mt="md" mb={4}>Lộ trình</Text>
          {stats.map(({ t, ready: r, done }) => (
            <NavLink key={t.id} component="button" label={t.name} description={r ? `${done}/${r} bài đã học` : 'sắp có'} defaultOpened={t.slots.some(s => s.lessons.includes(cur.id))} childrenOffset={12}>
              {t.slots.flatMap(s => s.lessons).map(id => D.lessons.find(l => l.id === id)).filter(l => l && l.status === 'ready').map(l => (
                <NavLink key={l.id} label={`${l.no} ${l.title}`} {...(TRIAL.includes(l.id) ? { href: '#bai-' + l.id } : { component: 'div', c: 'dimmed', 'aria-disabled': true })}
                  description={!TRIAL.includes(l.id) ? 'chưa chuyển' : st.done[l.id] ? 'đã học' : undefined} active={!!L && L.id === l.id} />))}
            </NavLink>))}
        </AppShell.Section>
      </AppShell.Navbar>}

      {short && <AppShell.Navbar>
        <Stack h="100%" justify="space-evenly" gap={0} align="stretch" px={2}>
          {tabs.map(t => <TabBtn key={t.label} {...t} vertical />)}
          <TabBtn icon={IconHelpCircle} label="Cách dùng trang" short="Cách dùng" onClick={() => setHelp(true)} vertical />
        </Stack>
      </AppShell.Navbar>}

      {desktop && view === 'lesson' && <AppShell.Aside p="xs">
        <AppShell.Section grow component={ScrollArea}>
          <Text size="xs" c="dimmed" px="sm" mb={4}>Trong bài</Text>
          {layout === 'cards' ? lessonSlides.map((s, i) => <NavLink key={s.k} label={s.t} active={i === idx} onClick={() => setIdx(i)} />)
            : <TableOfContents variant="light" size="sm" radius="sm" reinitializeRef={tocRef} scrollSpyOptions={{ selector: '[data-toc]', getDepth: () => 1, getValue: e => e.textContent || '', offset: 80 }}
                getControlProps={({ data }) => ({ onClick: () => scrollBelowHeader(data.getNode()), children: data.value })} />}
          <Text size="xs" c="dimmed" px="sm" mt="md" mb={4}>Thuật ngữ của bài</Text>
          <Group gap={6} px="sm">{termsOf(L).filter(k => G[k]).map(k => <Button key={k} size="compact-sm" variant="default" fw={400} onClick={() => openTerm(k)}>{k}</Button>)}</Group>
        </AppShell.Section>
      </AppShell.Aside>}

      <AppShell.Main>
        {view === 'lesson' && layout === 'page' ? <LessonPage L={L} D={D} G={G} st={st} setSt={setSt} />
          : view === 'lesson'
          ? <Lesson L={L} D={D} G={G} st={st} setSt={setSt} idx={idx} setIdx={setIdx} twoCol={md || short} compact={short} />
          : view === 'terms' ? <GlossaryPage D={D} onPick={setCard} />
          : view === 'log' ? <ChangelogPage D={D} />
          : <MapView D={D} st={st} setSt={setSt} wide={wide} />}
      </AppShell.Main>

      {!desktop && !short && <AppShell.Footer>
        <Group h="100%" gap={0} wrap="nowrap">{tabs.map(t => <TabBtn key={t.label} {...t} />)}</Group>
      </AppShell.Footer>}

      <Drawer opened={help} onClose={() => setHelp(false)} title="Cách dùng trang" position={desktop ? 'right' : 'bottom'} size={desktop ? 'md' : '85%'}>
        <Help D={D} G={G} />
      </Drawer>
      <Drawer opened={ask} onClose={() => setAsk(false)} title="Hỏi Claude" position={desktop ? 'right' : 'bottom'} size={desktop ? 'md' : 'auto'}
        styles={desktop ? undefined : { content: { flex: '0 0 auto', height: 'auto', maxHeight: '90dvh' } }}>
        <Ask L={cur} sample={sample} />
      </Drawer>
      <TermCard k={card} D={D} G={G} onClose={() => setCard(null)} />
      <Spotlight styles={{ actionDescription: { opacity: 1 } }} query={sq} onQueryChange={setSq} actions={actions} filter={termFilter} shortcut={['mod + K']} nothingFound="Không có thuật ngữ này" highlightQuery limit={50} scrollable maxHeight={420}
        searchProps={{ leftSection: <IconSearch size={18} />, placeholder: 'Tìm thuật ngữ: harness, bộ não…' }} />
    </AppShell>);
}

export default function App() {
  const scheme = useScheme(); const [D, setD] = useState(null); const [err, setErr] = useState('');
  useEffect(() => { fetch('data.json').then(r => r.json()).then(setD).catch(e => setErr(e.message)); }, []);
  return (
    <MantineProvider theme={theme} cssVariablesResolver={cssVars} forceColorScheme={scheme}>
      {err ? <Alert color="red" m="md" title="Không tải được data.json">{err}</Alert> : D ? <Shell D={D} />
        : <Container size="md" py="xl" aria-busy="true" aria-label="Đang tải bài học"><Skeleton h={28} w="60%" mb="lg" /><Skeleton h={14} mb="sm" /><Skeleton h={14} mb="sm" /><Skeleton h={14} w="80%" mb="xl" /><Skeleton h={180} radius="md" /></Container>}
    </MantineProvider>);
}
