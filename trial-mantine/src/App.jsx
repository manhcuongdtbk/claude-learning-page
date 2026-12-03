import { useEffect, useMemo, useRef, useState } from 'react';
import {
  MantineProvider, AppShell, Group, Title, Text, Badge, NavLink, ScrollArea, Stack, Alert, Center, Loader, Button,
  ActionIcon, Tooltip, UnstyledButton, Drawer, Textarea, Paper, List, Accordion, DataList, Kbd, Divider, Box, SegmentedControl, TableOfContents, Typography,
} from '@mantine/core';
import { Spotlight, spotlight } from '@mantine/spotlight';
import { useMediaQuery } from '@mantine/hooks';
import { IconHelpCircle, IconSearch, IconPlayerPlay, IconMap, IconMessage, IconSparkles } from '@tabler/icons-react';
import { T, Label, usePersist, lessonRaw, termsOf } from './lib.jsx';
import Lesson, { slidesOf, LessonPage } from './Lesson.jsx';
import MapView, { TRIAL, tierStats } from './MapView.jsx';

/* Theme Mantine mặc định: không createTheme, không CSS tự viết (CPB-103). */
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
function Ask({ L, sample }) {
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

/* ---------- Bản thử: kiểm tra kỹ thuật (tiêu chí 1, 5; đo kích thước màn) ---------- */
function Diag() {
  const [r, setR] = useState(null);
  const run = () => {
    const res = performance.getEntriesByType('resource').map(e => new URL(e.name, location.href));
    const other = [...new Set(res.filter(u => u.origin !== location.origin).map(u => u.origin))];
    let ls = 'không dùng được'; try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); ls = 'dùng được'; } catch (e) { /* bỏ qua */ }
    const w = innerWidth, bp = w >= 1408 ? 'xl' : w >= 1200 ? 'lg' : w >= 992 ? 'md' : w >= 768 ? 'sm' : w >= 576 ? 'xs' : 'base';
    setR([['Màn (CSS px)', `${w} × ${innerHeight} · DPR ${devicePixelRatio} · mốc Mantine ${bp}`], ['File đã tải', res.length], ['Từ web khác', other.length ? other.join(', ') : 'không có (PASS)'],
      ['Lỗi script', window.__diag.errors.length ? window.__diag.errors.join(' | ') : '0 (PASS)'], ['localStorage', ls], ['Lúc', new Date().toLocaleTimeString('vi-VN')]]);
  };
  return (<><Button size="xs" variant="light" onClick={run}>Chạy kiểm tra</Button>
    {r && <DataList mt="sm" withDivider size="sm">{r.map(([a, b]) => <DataList.Item key={a}><DataList.ItemLabel>{a}</DataList.ItemLabel><DataList.ItemValue>{String(b)}</DataList.ItemValue></DataList.Item>)}</DataList>}</>);
}

function Help({ D, G }) {
  return (
    <Stack gap="md">
      <div><Text fw={500} mb={6}>Nhãn nguồn</Text>
        <Stack gap={6}>{Object.entries(D.labels).map(([k, l]) => <Group key={k} gap="xs" wrap="nowrap" align="flex-start"><Box flex="none"><Label k={k} D={D} /></Box><Text size="sm">{l.hint}</Text></Group>)}</Stack></div>
      <Divider />
      <List size="sm" spacing={6}>
        <List.Item>Chữ màu xanh, ví dụ <T s="[[model]]" G={G} />: rê chuột vào (máy tính) hoặc chạm (điện thoại, tablet) để xem nghĩa. Nhãn nguồn cũng vậy.</List.Item>
        <List.Item>Bài học chia thành thẻ, mỗi thẻ 1 ý: vuốt ngang trên điện thoại/tablet, bấm nút ‹ › trên đầu thẻ, hoặc phím ← → (khi không đang gõ chữ hay chọn đáp án).</List.Item>
        <List.Item>Tìm thuật ngữ: nút kính lúp, hoặc <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> (<Kbd>⌘</Kbd> + <Kbd>K</Kbd> trên Mac).</List.Item>
        <List.Item>Tiến độ, thẻ đang đọc và điểm quiz chỉ lưu trong trình duyệt của bạn.</List.Item>
      </List>
      <Accordion variant="contained"><Accordion.Item value="d"><Accordion.Control>Kiểm tra kỹ thuật (chỉ có ở bản thử)</Accordion.Control><Accordion.Panel><Diag /></Accordion.Panel></Accordion.Item></Accordion>
    </Stack>);
}

/* ---------- Thanh tab đáy / rail bên cho điện thoại và tablet ---------- */
function TabBtn({ icon: I, label, active, onClick, href, vertical, iconOnly }) {
  if (vertical) return <Tooltip label={label} position="right" withArrow events={{ hover: true, focus: true, touch: true }}><span><TabBtn icon={I} label={label} active={active} onClick={onClick} href={href} vertical={false} iconOnly /></span></Tooltip>;
  return (
    <UnstyledButton component={href ? 'a' : 'button'} href={href} onClick={onClick} aria-label={label} aria-current={active ? 'page' : undefined}
      c={active ? 'blue' : 'dimmed'} flex={iconOnly ? 'none' : 1} mih={48} miw={48}>
      <Stack gap={2} align="center" justify="center" h="100%"><I size={22} stroke={1.6} />{!iconOnly && <Text size="xs" c="inherit">{label}</Text>}</Stack>
    </UnstyledButton>);
}

function Shell({ D }) {
  const desktop = useMq('(min-width: 75em)'), shortQ = useMq('(max-height: 500px)'), wide = useMq('(min-width: 1800px)'), md = useMq('(min-width: 62em)');
  const short = shortQ && !desktop;
  const h = useHash(); const [st, setSt] = usePersist(); const [help, setHelp] = useState(false); const [ask, setAsk] = useState(false); const [sample, setSample] = useState(null);
  const G = useMemo(() => Object.fromEntries(D.glossary.map(g => [g.t, g])), [D]);
  useEffect(() => { (async () => { try { const f = window.claude && typeof window.claude.use === 'function' ? await window.claude.use('sample') : null; setSample(() => f); } catch (e) { setSample(null); } })(); }, []);
  const ready = D.lessons.filter(l => l.status === 'ready');
  const L = ready.find(l => 'bai-' + l.id === h && TRIAL.includes(l.id));
  const view = L ? 'lesson' : 'map';
  const cur = L || ready.find(l => l.id === st.last && TRIAL.includes(l.id)) || ready.find(l => l.id === TRIAL[0]);
  const idx = L ? Math.min(st.pos[L.id] || 0, slidesOf(L).length - 1) : 0;
  const setIdx = i => setSt(s => ({ ...s, last: L.id, pos: { ...s.pos, [L.id]: Math.max(0, Math.min(i, slidesOf(L).length - 1)) } }));
  useEffect(() => { if (L) setSt(s => ({ ...s, last: L.id })); }, [L && L.id]);
  const actions = useMemo(() => D.glossary.map(g => ({ id: g.t, label: g.t, description: g.vi + (g.ex ? ' Ví dụ: ' + g.ex : ''), keywords: [g.vi] })), [D]);
  const stats = tierStats(D, st);
  const [sq, setSq] = useState(''); const openTerm = k => { setSq(k); spotlight.open(); };

  const tabs = [
    { icon: IconPlayerPlay, label: 'Học tiếp', href: '#bai-' + cur.id, active: view === 'lesson' },
    { icon: IconMap, label: 'Bản đồ', href: '#ban-do', active: view === 'map' },
    { icon: IconSearch, label: 'Thuật ngữ', onClick: () => openTerm('') },
    { icon: IconMessage, label: 'Hỏi Claude', onClick: () => setAsk(true) },
  ];
  const shell = desktop
    ? { header: { height: 56 }, navbar: { width: 280, breakpoint: 'lg' }, aside: { width: 260, breakpoint: 'lg', collapsed: { desktop: view !== 'lesson', mobile: true } } }
    : short ? { navbar: { width: 64, breakpoint: 0 } } : { header: { height: 48 }, footer: { height: 64 } };
  const lessonSlides = L ? slidesOf(L) : [];
  const layout = desktop ? (st.layout === 'cards' ? 'cards' : 'page') : 'cards';
  const tocRef = useRef(null); useEffect(() => { tocRef.current?.(); }, [L && L.id, layout]);

  return (
    <AppShell {...shell} padding={0}>
      {!short && <AppShell.Header>
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Title order={1} size={desktop ? 'h4' : 'h5'} lineClamp={1}>{desktop || view === 'map' ? 'Hướng dẫn dùng Claude' : `Bài ${L.no}: ${L.title}`}</Title>
          <Group gap="xs" wrap="nowrap">
            {desktop && view === 'lesson' && <SegmentedControl size="xs" value={layout} onChange={v => setSt(s => ({ ...s, layout: v }))} data={[{ label: 'Trang dài', value: 'page' }, { label: 'Thẻ', value: 'cards' }]} aria-label="Kiểu đọc" />}
            {desktop && <Button variant="default" w={240} justify="space-between" fw={400} c="dimmed" leftSection={<IconSearch size={16} />} rightSection={<Text size="xs" c="dimmed">{/Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘ + K' : 'Ctrl + K'}</Text>} onClick={() => openTerm('')}>Tìm thuật ngữ</Button>}
            {desktop && <Button variant="light" leftSection={<IconMessage size={16} />} onClick={() => setAsk(true)}>Hỏi Claude</Button>}
            <Tooltip label="Cách dùng trang"><ActionIcon variant="subtle" size="lg" aria-label="Cách dùng trang" onClick={() => setHelp(true)}><IconHelpCircle size={22} /></ActionIcon></Tooltip>
          </Group>
        </Group>
      </AppShell.Header>}

      {desktop && <AppShell.Navbar p="xs">
        <AppShell.Section grow component={ScrollArea}>
          <NavLink href={'#bai-' + cur.id} label="Học tiếp" description={`Bài ${cur.no}`} leftSection={<IconPlayerPlay size={18} />} active={view === 'lesson'} />
          <NavLink href="#ban-do" label="Bản đồ học" leftSection={<IconMap size={18} />} active={view === 'map'} />
          <Text size="xs" c="dimmed" px="sm" mt="md" mb={4}>Lộ trình</Text>
          {stats.map(({ t, ready: r, done }) => (
            <NavLink key={t.id} label={t.name} description={`${done}/${r} bài đã học`} defaultOpened={t.slots.some(s => s.lessons.includes(cur.id))} childrenOffset={12}>
              {t.slots.flatMap(s => s.lessons).map(id => D.lessons.find(l => l.id === id)).filter(l => l && l.status === 'ready').map(l => (
                <NavLink key={l.id} label={`${l.no} ${l.title}`} href={TRIAL.includes(l.id) ? '#bai-' + l.id : undefined} disabled={!TRIAL.includes(l.id)}
                  description={!TRIAL.includes(l.id) ? 'chưa chuyển' : st.done[l.id] ? 'đã học' : undefined} active={!!L && L.id === l.id} />))}
            </NavLink>))}
        </AppShell.Section>
      </AppShell.Navbar>}

      {short && <AppShell.Navbar>
        <Stack h="100%" justify="center" gap={4} align="center">
          {tabs.map(t => <TabBtn key={t.label} {...t} vertical />)}
          <TabBtn icon={IconHelpCircle} label="Cách dùng trang" onClick={() => setHelp(true)} vertical />
        </Stack>
      </AppShell.Navbar>}

      {desktop && view === 'lesson' && <AppShell.Aside p="xs">
        <AppShell.Section grow component={ScrollArea}>
          <Text size="xs" c="dimmed" px="sm" mb={4}>Trong bài</Text>
          {layout === 'cards' ? lessonSlides.map((s, i) => <NavLink key={s.k} label={`${i + 1}. ${s.t}`} active={i === idx} onClick={() => setIdx(i)} />)
            : <TableOfContents variant="light" size="sm" radius="sm" reinitializeRef={tocRef} scrollSpyOptions={{ selector: '[data-toc]', getDepth: () => 1, getValue: e => e.textContent || '' }}
                getControlProps={({ data }) => ({ onClick: () => data.getNode().scrollIntoView({ behavior: 'smooth', block: 'start' }), children: data.value })} />}
          <Text size="xs" c="dimmed" px="sm" mt="md" mb={4}>Thuật ngữ của bài</Text>
          <Group gap={6} px="sm">{termsOf(L).filter(k => G[k]).map(k => <Button key={k} size="compact-sm" variant="default" fw={400} onClick={() => openTerm(k)}>{k}</Button>)}</Group>
        </AppShell.Section>
      </AppShell.Aside>}

      <AppShell.Main>
        {view === 'lesson' && layout === 'page' ? <LessonPage L={L} D={D} G={G} st={st} setSt={setSt} wide={wide} />
          : view === 'lesson'
          ? <Box h="calc(100dvh - var(--app-shell-header-offset, 0rem) - var(--app-shell-footer-offset, 0rem))">
              <Lesson L={L} D={D} G={G} st={st} setSt={setSt} idx={idx} setIdx={setIdx} twoCol={md || short} wide={wide} compact={short} /></Box>
          : <MapView D={D} st={st} wide={wide} />}
      </AppShell.Main>

      {!desktop && !short && <AppShell.Footer>
        <Group h="100%" gap={0} wrap="nowrap">{tabs.map(t => <TabBtn key={t.label} {...t} />)}</Group>
      </AppShell.Footer>}

      <Drawer opened={help} onClose={() => setHelp(false)} title="Cách dùng trang" position={desktop ? 'right' : 'bottom'} size={desktop ? 'md' : '85%'}>
        <Help D={D} G={G} />
      </Drawer>
      <Drawer opened={ask} onClose={() => setAsk(false)} title="Hỏi Claude" position={desktop ? 'right' : 'bottom'} size={desktop ? 'md' : '85%'}>
        <Ask L={cur} sample={sample} />
      </Drawer>
      <Spotlight query={sq} onQueryChange={setSq} actions={actions} shortcut={['mod + K']} nothingFound="Không có thuật ngữ này" highlightQuery limit={50} scrollable maxHeight={420}
        searchProps={{ leftSection: <IconSearch size={18} />, placeholder: 'Tìm thuật ngữ: harness, bộ não…' }} />
    </AppShell>);
}

export default function App() {
  const scheme = useScheme(); const [D, setD] = useState(null); const [err, setErr] = useState('');
  useEffect(() => { fetch('data.json').then(r => r.json()).then(setD).catch(e => setErr(e.message)); }, []);
  return (
    <MantineProvider forceColorScheme={scheme}>
      {err ? <Alert color="red" m="md" title="Không tải được data.json">{err}</Alert> : D ? <Shell D={D} /> : <Center h="100dvh"><Loader /></Center>}
    </MantineProvider>);
}
