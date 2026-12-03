import { useEffect, useMemo, useRef, useState } from 'react';
import {
  MantineProvider, createTheme, AppShell, Burger, Group, Title, Text, Badge, NavLink, TableOfContents,
  ScrollArea, SimpleGrid, Card, Stack, Alert, Paper, Table, Pill, Popover, Anchor, Stepper, Button,
  Accordion, List, DataList, Container, VisuallyHidden, Tooltip, Radio, Textarea, Checkbox, Divider, Kbd, Code, Loader, Center,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import Mermaid from './Mermaid.jsx';

const theme = createTheme({ primaryColor: 'blue', defaultRadius: 'md' });
const KEY = 'hoc-claude-v1';
const TRIAL = ['giao-viec']; // bài đã chuyển sang bản thử

/* ---------- lưu tiến độ trên máy người đọc (localStorage, có try/catch) ---------- */
function loadSt() {
  const st = { done: {}, quiz: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (o && typeof o.done === 'object' && !Array.isArray(o.done)) st.done = o.done;
    if (o && typeof o.quiz === 'object' && !Array.isArray(o.quiz)) st.quiz = o.quiz;
    if (o && Number.isInteger(o.seen)) st.seen = o.seen; } catch (e) { /* bỏ qua */ }
  return st;
}
const saveSt = st => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* bỏ qua */ } };
const sig = L => L.quiz.map(q => q.q + '|' + q.a.join('|')).join('||');

/* ---------- theo nền sáng/tối của khung artifact (data-theme) hoặc của máy ---------- */
function useScheme() {
  const get = () => document.documentElement.dataset.theme
    || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const [s, setS] = useState(get);
  useEffect(() => {
    const mo = new MutationObserver(() => setS(get()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const mq = matchMedia('(prefers-color-scheme: dark)'); const f = () => setS(get());
    mq.addEventListener('change', f);
    return () => { mo.disconnect(); mq.removeEventListener('change', f); };
  }, []);
  return s === 'dark' ? 'dark' : 'light';
}
function useHash() {
  const [h, setH] = useState(() => location.hash.slice(1));
  useEffect(() => { const f = () => setH(location.hash.slice(1)); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return h;
}

/* ---------- thuật ngữ [[x]]: Popover của Mantine ---------- */
function Term({ k, G }) {
  const g = G[k];
  if (!g) return k;
  return (
    <Popover width={300} position="top" withArrow shadow="md">
      <Popover.Target>
        <Anchor component="button" type="button" fz="inherit" underline="always" style={{ textDecorationStyle: 'dotted' }}>{k}</Anchor>
      </Popover.Target>
      <Popover.Dropdown>
        <Text fw={600}>{g.t}</Text><Text size="sm">{g.vi}</Text>
        {g.ex && <Text size="sm" c="dimmed">Ví dụ: {g.ex}</Text>}
      </Popover.Dropdown>
    </Popover>
  );
}
const T = ({ s, G }) => String(s ?? '').split(/(\[\[.+?\]\])/).map((x, i) => {
  const m = x.match(/^\[\[(.+)\]\]$/); return m ? <Term key={i} k={m[1]} G={G} /> : x;
});
const LB_COLOR = { TL: 'blue', 'Thử': 'green', 'Suy ra': 'pink' };
function Label({ k, D }) {
  const l = D.labels[k] || { name: k, hint: '' };
  return <Tooltip label={l.hint} multiline w={280} events={{ hover: true, focus: true, touch: true }}>
    <Badge variant="light" color={LB_COLOR[k] || 'gray'} tt="none" fw={500} style={{ cursor: 'help' }}>{l.name}</Badge>
  </Tooltip>;
}
const Fig = ({ svg, cls = '' }) => svg ? <div className={'fig ' + cls} dangerouslySetInnerHTML={{ __html: svg }} /> : null;
const lessonRaw = L => [L.title, L.goal || '', L.lead, ...(L.flow || []).map((f, i) => `Bước ${i + 1} (${f.who}): ${f.text}`),
  ...L.sections.map(s => [s.h, s.s, ...(s.p || []), ...(s.list || [])].filter(Boolean).join('\n'))].join('\n');

/* ---------- Bản đồ học ---------- */
function MapView({ D, st }) {
  const byId = Object.fromEntries(D.lessons.map(l => [l.id, l]));
  return (
    <Stack gap="lg">
      <div>
        <Title order={2}>Bản đồ học</Title>
        <Text c="dimmed" size="sm" mt={4}>Học từ trên xuống: tầng 1 là nền, tầng 2 dùng cho mọi AI, tầng 3 là nút bấm của từng AI (mau cũ), tầng 4 là việc thật, tầng 5 là tự cải tiến. Ô mờ là bài sắp có.</Text>
      </div>
      {D.map.tiers.map(t => (
        <section key={t.id}>
          <Title order={3}>{t.name}</Title>
          <Text c="dimmed" size="sm" mb="xs">{t.note}</Text>
          <SimpleGrid cols={{ base: 1, xs: 2, md: 3 }} spacing="sm">
            {t.slots.map(s => {
              const ls = s.lessons.map(i => byId[i]).filter(l => l && l.status === 'ready');
              return (
                <Card key={s.code} padding="sm" withBorder={!ls.length} shadow={ls.length ? 'sm' : undefined} opacity={ls.length ? 1 : 0.7}>
                  <Group gap={6} wrap="nowrap" align="flex-start">
                    <Badge variant={ls.length ? 'light' : 'outline'} color={ls.length ? 'blue' : 'gray'} style={{ flex: 'none' }}>{s.code}</Badge>
                    <Text size="sm">{s.title}</Text>
                  </Group>
                  {ls.length ? ls.map(l => (
                    <Group key={l.id} justify="space-between" mt={8} wrap="nowrap">
                      <Anchor href={'#bai-' + l.id} size="sm">{l.title === s.title ? `Mở bài ${l.no}` : `Bài ${l.no}: ${l.title}`}</Anchor>
                      {st.done[l.id] ? <Badge color="green" variant="light" style={{ flex: 'none' }}>✓ đã học</Badge>
                        : !TRIAL.includes(l.id) && <Badge color="gray" variant="outline" tt="none" style={{ flex: 'none' }}>chưa chuyển</Badge>}
                    </Group>)) : <Text size="xs" c="dimmed" mt={6}>sắp có</Text>}
                </Card>);
            })}
          </SimpleGrid>
        </section>))}
      <section>
        <Title order={3} mb="xs">2 trục đi qua mọi tầng</Title>
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
          {D.map.axes.map(a => <Card key={a.name} padding="sm" shadow="sm"><Text fw={600}>{a.name}</Text><Text size="sm" c="dimmed">{a.note}</Text><Text size="xs" c="dimmed" mt={4}>sắp có</Text></Card>)}
        </SimpleGrid>
      </section>
    </Stack>);
}

/* ---------- Các bước của bài: hình sáng theo bước + Stepper ---------- */
const WHO_COLOR = { 'Bạn': 'dark', Harness: 'green', Model: 'pink' };
function Flow({ L, D, G }) {
  const [i, setI] = useState(0); const [acc, setAcc] = useState(null); const box = useRef(null); const n = L.flow.length; const f = L.flow[i];
  useEffect(() => { const hl = new Set(f.hl || []); box.current?.querySelectorAll('.loop .n').forEach(el => el.classList.toggle('on', hl.has(el.dataset.k))); }, [i]);
  return (
    <Card shadow="sm" p={{ base: 'xs', sm: 'lg' }} ref={box}>
      <Title order={3} data-toc>{L.flowTitle}</Title>
      <Text size="sm" c="dimmed" mb="sm">Bấm Tới / Lui hoặc bấm số để đi từng bước.</Text>
      {L.flowFig && <Fig svg={D.figs[L.flowFig]} cls="loop" />}
      <Stepper active={i} onStepClick={setI} size="sm" mt="md" allowNextStepsSelect>
        {L.flow.map((s, k) => <Stepper.Step key={k} aria-label={`Bước ${k + 1}: ${s.who}`} />)}
      </Stepper>
      <Paper withBorder p="md" mt="md" bg="var(--mantine-color-blue-light)" mih={110} aria-live="polite">
        <Group gap="xs"><Badge color={WHO_COLOR[f.who]} variant={f.who === 'Bạn' ? 'filled' : 'light'} tt="none">{f.who}</Badge><Text size="sm" c="dimmed">Bước {i + 1}/{n}</Text></Group>
        <Text mt={6}><T s={f.text} G={G} /></Text>
      </Paper>
      <Group mt="md">
        <Button variant="default" disabled={i === 0} onClick={() => setI(i - 1)}>← Lui</Button>
        <Button onClick={() => setI(i === n - 1 ? 0 : i + 1)}>{i === n - 1 ? 'Xem lại từ đầu ↺' : 'Tới →'}</Button>
      </Group>
      <Accordion variant="contained" mt="md" value={acc} onChange={setAcc}>
        <Accordion.Item value="seq">
          <Accordion.Control>Xem cả {n} bước trong 1 hình (so sánh SVG vẽ tay và Mermaid)</Accordion.Control>
          <Accordion.Panel>
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
              <div><Badge variant="outline" tt="none" mb="xs">A · SVG vẽ tay (bản 0.11.2)</Badge><Fig svg={D.figs[L.flowSeq]} cls="seq" /></div>
              <div><Badge variant="outline" tt="none" mb="xs">B · Mermaid (vẽ từ chữ)</Badge>{acc === 'seq' && <Mermaid />}</div>
            </SimpleGrid>
            <Text size="sm" c="dimmed" mt="sm">{L.flowSeqNote ? <T s={L.flowSeqNote} G={G} /> : <>Số trong vòng tròn = số bước ở trên. Mũi tên trong khung nét đứt có thể lặp nhiều lần: đó là <T s="[[agent loop]]" G={G} />.</>}</Text>
            <VisuallyHidden><List type="ordered">{L.flow.map((s, k) => <List.Item key={k}>{s.who}: {s.text.replace(/\[\[(.+?)\]\]/g, '$1')}</List.Item>)}</List></VisuallyHidden>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
    </Card>);
}

/* ---------- Tự kiểm tra ---------- */
function Quiz({ L, st, setSt }) {
  const q0 = st.quiz[L.id]; const saved = q0 && q0.sig === sig(L) && Array.isArray(q0.ans) && q0.ans.length === L.quiz.length ? q0.ans : null;
  const [ans, setAns] = useState(() => saved || L.quiz.map(() => null));
  const [graded, setGraded] = useState(!!saved); const [msg, setMsg] = useState('');
  const ok = graded ? L.quiz.filter((q, k) => ans[k] === q.ok).length : 0;
  const grade = e => { e.preventDefault(); if (ans.some(a => a == null)) { setMsg('Chọn đủ các câu rồi chấm nhé'); return; }
    setGraded(true); setMsg(''); setSt({ ...st, quiz: { ...st.quiz, [L.id]: { ans, sig: sig(L), at: new Date().toISOString() } } }); };
  const reset = () => { const q = { ...st.quiz }; delete q[L.id]; setSt({ ...st, quiz: q }); setAns(L.quiz.map(() => null)); setGraded(false); };
  return (
    <Card shadow="sm" padding="lg" component="form" onSubmit={grade}>
      <Title order={3} data-toc mb="sm">Tự kiểm tra</Title>
      <Stack gap="lg">
        {L.quiz.map((q, k) => (
          <Radio.Group key={k} label={`${k + 1}. ${q.q}`} value={ans[k] == null ? null : String(ans[k])}
            onChange={v => { if (graded) return; const a = [...ans]; a[k] = +v; setAns(a); }}>
            <Stack gap={6} mt="xs">
              {q.a.map((a, j) => <Radio key={j} value={String(j)} label={a}
                color={graded ? (j === q.ok ? 'green' : 'red') : undefined} error={graded && ans[k] === j && j !== q.ok} />)}
            </Stack>
            {graded && <Alert mt="xs" variant="light" color={ans[k] === q.ok ? 'green' : 'red'} title={ans[k] === q.ok ? 'Đúng' : `Chưa đúng, đáp án: ${q.a[q.ok]}`}>{q.why}</Alert>}
          </Radio.Group>))}
      </Stack>
      <Group mt="md"><Button type="submit" disabled={graded}>Chấm điểm</Button><Button variant="default" onClick={reset}>Làm lại</Button>
        <Text c="blue" aria-live="polite">{graded ? `Đúng ${ok}/${L.quiz.length}` : msg}</Text></Group>
    </Card>);
}

/* ---------- Hỏi Claude (capability sample) ---------- */
const DEFQ = 'Giải thích ngắn bài này cho người mới.';
const askPrompt = (L, q, here) => `Bạn là trợ giảng cho người mới dùng AI. Trả lời bằng tiếng Việt, ngắn (tối đa 5 câu), dễ hiểu; giữ thuật ngữ tiếng Anh (model, harness, tool…). Chỉ dựa trên nội dung bài học bên dưới; nếu câu hỏi nằm ngoài bài hoặc bạn không chắc, nói rõ là bài chưa nói tới điều đó.${here ? ' Chỉ viết chữ thường, không dùng markdown.' : ''}\n\n--- BÀI HỌC ---\n${lessonRaw(L).replace(/\[\[(.+?)\]\]/g, '$1')}\n--- HẾT BÀI ---\n\nCâu hỏi: ${q || DEFQ}`;
function Ask({ L, sample }) {
  const [q, setQ] = useState(''); const [out, setOut] = useState(''); const [stt, setStt] = useState(''); const [busy, setBusy] = useState(false); const ctl = useRef(null);
  const href = 'https://claude.ai/new?q=' + encodeURIComponent(askPrompt(L, q.trim(), false));
  const go = async () => {
    if (!q.trim()) { setStt('Gõ câu hỏi trước nhé'); return; }
    ctl.current = new AbortController(); setBusy(true); setStt('Đang hỏi…'); setOut('');
    try { const r = await sample(askPrompt(L, q.trim(), true), { signal: ctl.current.signal, cache: false, onText: ({ text }) => setOut(text) });
      setOut(r.text); setStt(r.truncated ? 'Câu trả lời bị cắt bớt.' : 'Đã trả lời.'); }
    catch (e) { const c = e && e.code;
      setStt(c === 'cancelled' || (e && e.name === 'AbortError') ? 'Đã dừng.' : c === 'not_granted' ? 'Bạn chưa cho phép trang hỏi Claude; dùng nút “Mở trong Claude của bạn”.'
        : c === 'rate_limited' ? 'Đang hết lượt, thử lại sau ít phút.' : 'Có lỗi (' + (c || (e && (e.name + ': ' + e.message)) || 'không rõ') + '), thử lại sau.'); window.__diag.errors.push('ask: ' + JSON.stringify({ code: c, name: e && e.name, message: e && e.message })); if (e && e.text) setOut(e.text); }
    finally { setBusy(false); }
  };
  const copy = async () => { try { await navigator.clipboard.writeText(askPrompt(L, q.trim(), false)); setStt('Đã chép. Dán vào AI bạn dùng.'); } catch (e) { setStt('Trình duyệt chặn chép; dùng nút “Mở trong Claude của bạn”.'); } };
  return (
    <Card shadow="sm" padding="lg">
      <Title order={3} data-toc mb="sm">Hỏi Claude về bài này</Title>
      <Textarea aria-label="Câu hỏi" placeholder="Ví dụ: tiêu chí xong khác mục tiêu ở chỗ nào?" autosize minRows={3} value={q} onChange={e => setQ(e.currentTarget.value)} />
      <Group mt="sm" gap="xs">
        {sample && <Button onClick={go} loading={busy}>Hỏi ngay ở đây</Button>}
        {busy && <Button variant="default" onClick={() => ctl.current?.abort()}>Dừng</Button>}
        <Button component="a" href={href} target="_blank" rel="noopener" variant={sample ? 'default' : 'filled'}>Mở trong Claude của bạn ↗</Button>
        <Button variant="default" onClick={copy}>Chép câu hỏi</Button>
      </Group>
      <Text size="sm" c="dimmed" mt={6} aria-live="polite">{stt}</Text>
      {out && <Paper withBorder p="md" mt="xs" style={{ whiteSpace: 'pre-wrap' }}>{out}</Paper>}
      <List size="sm" c="dimmed" mt="sm" spacing={4}>
        <List.Item>{sample ? '“Hỏi ngay ở đây”: trả lời ngay trong trang, tính vào hạn mức Claude của người đang mở trang; lần đầu sẽ hỏi cho phép.' : 'Ô trả lời ngay trong trang chỉ chạy khi trang được phép dùng Claude (thường chỉ chủ trang).'}</List.Item>
        <List.Item>“Mở trong Claude của bạn”: mở chat mới đã điền sẵn bài + câu hỏi, bạn xem rồi tự bấm gửi.</List.Item>
      </List>
    </Card>);
}

/* ---------- Bài học ---------- */
function Lesson({ L, D, G, st, setSt, sample, tocRef }) {
  const used = useMemo(() => [...new Set((lessonRaw(L).match(/\[\[(.+?)\]\]/g) || []).map(x => x.slice(2, -2)))].filter(k => G[k]), [L]);
  const before = useMemo(() => new Set(D.lessons.slice(0, D.lessons.findIndex(l => l.id === L.id)).filter(l => l.status === 'ready')
    .flatMap(l => (lessonRaw(l).match(/\[\[(.+?)\]\]/g) || []).map(x => x.slice(2, -2)))), [L]);
  const fresh = used.filter(k => !before.has(k)), seen = used.filter(k => before.has(k));
  const tier = (D.map.tiers.find(t => t.slots.some(s => s.lessons.includes(L.id))) || {}).name;
  const ready = D.lessons.filter(l => l.status === 'ready'); const k = ready.findIndex(l => l.id === L.id);
  const [howOpen] = useState(() => (st.seen || 0) < 2); // D12: "Cách dùng trang" chỉ mở sẵn ở 2 lần xem bài đầu
  useEffect(() => { tocRef.current?.(); setSt({ ...st, seen: (st.seen || 0) + 1 }); }, [L.id]);
  return (
    <Stack gap="lg">
      <Paper shadow="sm" p="lg" bg="var(--mantine-color-blue-light)">
        <Text size="sm" c="dimmed">Bài {L.no}{tier && <> · <Anchor href="#ban-do" size="sm">{tier}</Anchor></>}</Text>
        <Title order={2} mt={4}>{L.title}</Title>
        {L.goal && <Alert variant="outline" color="blue" title="Mục tiêu" mt="md" bg="var(--mantine-color-body)"><T s={L.goal} G={G} /></Alert>}
        <Text mt="md" maw="68ch"><T s={L.lead} G={G} /></Text>
      </Paper>
      <Accordion variant="contained" defaultValue={howOpen ? 'howto' : null}>
        <Accordion.Item value="howto">
          <Accordion.Control>Cách dùng trang</Accordion.Control>
          <Accordion.Panel>
            <Group gap="xs" mb="xs">{Object.keys(D.labels).map(x => <Label key={x} k={x} D={D} />)}</Group>
            <List size="sm" spacing={4}>
              {Object.entries(D.labels).map(([x, l]) => <List.Item key={x}><b>{l.name}</b>: {l.hint}</List.Item>)}
              <List.Item>Chữ gạch chấm, ví dụ <T s="[[model]]" G={G} />: bấm để xem nghĩa.</List.Item>
              <List.Item>Nút <Kbd>☰</Kbd> trên điện thoại mở Bản đồ học và mục lục bài.</List.Item>
              <List.Item>Tiến độ và điểm quiz lưu trong trình duyệt của bạn (khoá <Code>{KEY}</Code>).</List.Item>
            </List>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
      {used.length > 0 && (
        <Card shadow="sm" padding="lg">
          <Title order={3} data-toc>Thuật ngữ cần biết trước</Title>
          {fresh.length > 0 && <>
            <Text size="sm" c="dimmed" mt={4}>Thuật ngữ mới của bài. Trong bài, chữ gạch chấm bấm được để xem lại.</Text>
            <Table mt="xs" verticalSpacing="xs" withRowBorders>
              <Table.Thead><Table.Tr><Table.Th w={130}>Thuật ngữ</Table.Th><Table.Th>Nghĩa</Table.Th></Table.Tr></Table.Thead>
              <Table.Tbody>{fresh.map(x => <Table.Tr key={x}><Table.Td fw={600}>{x}</Table.Td><Table.Td>{G[x].vi}{G[x].ex && <Text span size="sm" c="dimmed"> Ví dụ: {G[x].ex}</Text>}</Table.Td></Table.Tr>)}</Table.Tbody>
            </Table></>}
          {seen.length > 0 && <>
            <Text size="sm" c="dimmed" mt="md">Đã gặp ở bài trước, bấm để xem lại nghĩa:</Text>
            <Group gap={6} mt={6}>{seen.map(x => (
              <Popover key={x} width={300} withArrow shadow="md"><Popover.Target><Pill component="button" type="button" size="md" style={{ cursor: 'pointer' }}>{x}</Pill></Popover.Target>
                <Popover.Dropdown><Text fw={600}>{x}</Text><Text size="sm">{G[x].vi}</Text>{G[x].ex && <Text size="sm" c="dimmed">Ví dụ: {G[x].ex}</Text>}</Popover.Dropdown></Popover>))}</Group></>}
        </Card>)}
      {L.flow && <Flow L={L} D={D} G={G} />}
      {L.sections.map((s, j) => (
        <Card key={j} shadow="sm" padding="lg">
          <Group gap="xs" mb="xs"><Title order={3} data-toc>{s.h}</Title><Label k={s.label} D={D} /></Group>
          <SimpleGrid cols={{ base: 1, sm: s.fig ? 2 : 1 }} spacing="lg">
            <div>
              {s.s && <Text><T s={s.s} G={G} /></Text>}
              {(s.p || s.list || s.test) && (
                <Accordion variant="separated" multiple mt="sm" chevronPosition="left">
                  {(s.p || s.list) && <Accordion.Item value="more"><Accordion.Control>Xem thêm</Accordion.Control><Accordion.Panel>
                    {(s.p || []).map((p, i) => <Text key={i} mb="xs"><T s={p} G={G} /></Text>)}
                    {s.list && <List spacing={6}>{s.list.map((x, i) => <List.Item key={i}><T s={x} G={G} /></List.Item>)}</List>}
                  </Accordion.Panel></Accordion.Item>}
                  {s.test && <Accordion.Item value="test"><Accordion.Control>Thử thế nào?</Accordion.Control><Accordion.Panel>
                    <DataList withDivider orientation="vertical">
                      {[['Ngày', s.test.d], ['Thử ở đâu', s.test.where], ['Bản app', s.test.app], ['Model, effort', s.test.model], ['Giả thuyết, nguồn', s.test.why], ['Kết quả', s.test.result]].map(([a, b]) => (
                        <DataList.Item key={a}><DataList.ItemLabel>{a}</DataList.ItemLabel><DataList.ItemValue><T s={b || 'chưa ghi'} G={G} /></DataList.ItemValue></DataList.Item>))}
                    </DataList>
                  </Accordion.Panel></Accordion.Item>}
                </Accordion>)}
            </div>
            {s.fig && <Fig svg={D.figs[s.fig]} />}
          </SimpleGrid>
        </Card>))}
      <Quiz L={L} st={st} setSt={setSt} />
      <Ask L={L} sample={sample} />
      <Card shadow="sm" padding="lg">
        <Title order={3} data-toc mb="xs">Nguồn</Title>
        <List size="sm" spacing={4}>{L.sources.map(s => <List.Item key={s.u}><Anchor href={s.u.startsWith('https://') ? s.u : '#'} target="_blank" rel="noopener">{s.t}</Anchor> <Text span c="dimmed" size="sm">· kiểm {s.d}</Text></List.Item>)}</List>
      </Card>
      <Card shadow="sm" padding="lg">
        <Checkbox size="md" label="Tôi đã học bài này" checked={!!st.done[L.id]} onChange={e => { const d = { ...st.done }; if (e.currentTarget.checked) d[L.id] = true; else delete d[L.id]; setSt({ ...st, done: d }); }} />
        <Divider my="md" />
        <Group justify="space-between">
          {ready[k - 1] ? <Button component="a" variant="default" href={'#bai-' + ready[k - 1].id}>← Bài {ready[k - 1].no}</Button> : <span />}
          {ready[k + 1] ? <Button component="a" href={'#bai-' + ready[k + 1].id}>Bài {ready[k + 1].no} →</Button> : <Text size="sm" c="dimmed">Bài tiếp theo sắp có.</Text>}
        </Group>
      </Card>
    </Stack>);
}

/* ---------- Bản thử: kiểm tra kỹ thuật ngay trong trang (tiêu chí 1, 5) ---------- */
function Diag() {
  const [r, setR] = useState(null);
  const run = () => {
    const res = performance.getEntriesByType('resource').map(e => new URL(e.name, location.href));
    const other = [...new Set(res.filter(u => u.origin !== location.origin).map(u => u.origin))];
    let ls = 'không dùng được'; try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); ls = 'dùng được'; } catch (e) { /* bỏ qua */ }
    setR({ n: res.length, other, errors: [...window.__diag.errors], origin: location.origin, ls, at: new Date().toLocaleTimeString('vi-VN') });
  };
  return (
    <Accordion variant="contained" mt="xl">
      <Accordion.Item value="diag"><Accordion.Control>Kiểm tra kỹ thuật (chỉ có ở bản thử)</Accordion.Control><Accordion.Panel>
        <Button size="xs" onClick={run}>Chạy kiểm tra</Button>
        {r && <DataList mt="sm" withDivider>
          <DataList.Item><DataList.ItemLabel>Lúc</DataList.ItemLabel><DataList.ItemValue>{r.at}</DataList.ItemValue></DataList.Item>
          <DataList.Item><DataList.ItemLabel>Nguồn trang</DataList.ItemLabel><DataList.ItemValue>{r.origin}</DataList.ItemValue></DataList.Item>
          <DataList.Item><DataList.ItemLabel>File đã tải</DataList.ItemLabel><DataList.ItemValue>{r.n}</DataList.ItemValue></DataList.Item>
          <DataList.Item><DataList.ItemLabel>Từ web khác</DataList.ItemLabel><DataList.ItemValue>{r.other.length ? r.other.join(', ') : 'không có (PASS)'}</DataList.ItemValue></DataList.Item>
          <DataList.Item><DataList.ItemLabel>Lỗi console</DataList.ItemLabel><DataList.ItemValue>{r.errors.length ? r.errors.join(' | ') : '0 (PASS)'}</DataList.ItemValue></DataList.Item>
          <DataList.Item><DataList.ItemLabel>localStorage</DataList.ItemLabel><DataList.ItemValue>{r.ls}</DataList.ItemValue></DataList.Item>
        </DataList>}
      </Accordion.Panel></Accordion.Item>
    </Accordion>);
}

/* ---------- Khung trang ---------- */
function Shell({ D }) {
  const [opened, { toggle, close }] = useDisclosure(); const h = useHash(); const [st, setStRaw] = useState(loadSt);
  const setSt = s => { setStRaw(s); saveSt(s); }; const [sample, setSample] = useState(null); const tocRef = useRef(null);
  const G = useMemo(() => Object.fromEntries(D.glossary.map(g => [g.t, g])), [D]);
  useEffect(() => { (async () => { try { const f = window.claude && typeof window.claude.use === 'function' ? await window.claude.use('sample') : null; setSample(() => f); /* hàm phải bọc trong () => vì setState gọi hàm như hàm cập nhật */ } catch (e) { setSample(null); } })(); }, []);
  const ready = D.lessons.filter(l => l.status === 'ready');
  const L = ready.find(l => 'bai-' + l.id === h);
  const view = L ? (TRIAL.includes(L.id) ? 'lesson' : 'notyet') : 'map';
  useEffect(() => { close(); scrollTo(0, 0); }, [h]);
  return (
    <AppShell header={{ height: 56 }} navbar={{ width: 300, breakpoint: 'sm', collapsed: { mobile: !opened } }} padding="md">
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Group gap="sm" wrap="nowrap"><Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" aria-label="Mở mục lục" />
            <Title order={1} size="h4" lineClamp={1}>Hướng dẫn dùng Claude</Title></Group>
          <Badge variant="light" tt="none" visibleFrom="xs">Thử Mantine · dữ liệu {D.version}</Badge>
        </Group>
      </AppShell.Header>
      <AppShell.Navbar p="xs">
        <AppShell.Section grow component={ScrollArea}>
          <Text size="xs" c="dimmed" px="sm" pt="xs">Đã học {ready.filter(l => st.done[l.id]).length}/{ready.length} bài sẵn sàng</Text>
          <NavLink href="#ban-do" label="Bản đồ học" description="5 tầng, 26 ô" active={view === 'map'} />
          <NavLink label="Bài đã có" defaultOpened childrenOffset={12}>
            {ready.map(l => <NavLink key={l.id} href={'#bai-' + l.id} label={`Bài ${l.no}: ${l.title}`} active={L && L.id === l.id}
              description={!TRIAL.includes(l.id) ? 'chưa chuyển sang bản thử' : st.done[l.id] ? '✓ đã học' : undefined} />)}
          </NavLink>
          {view === 'lesson' && <>
            <Text size="xs" c="dimmed" px="sm" mt="md" mb={4}>Trong bài này</Text>
            <TableOfContents size="sm" variant="light" reinitializeRef={tocRef} minDepthToOffset={1}
              scrollSpyOptions={{ selector: '[data-toc]', getDepth: () => 1, getValue: el => el.textContent || '' }}
              getControlProps={({ data }) => ({ onClick: () => { close(); data.getNode().scrollIntoView({ behavior: 'smooth', block: 'start' }); }, children: data.value })} />
          </>}
        </AppShell.Section>
      </AppShell.Navbar>
      <AppShell.Main>
        <Container size={960} p={0}>
          {view === 'map' && <MapView D={D} st={st} />}
          {view === 'lesson' && <Lesson L={L} D={D} G={G} st={st} setSt={setSt} sample={sample} tocRef={tocRef} />}
          {view === 'notyet' && <Alert title={`Bài ${L.no} chưa chuyển sang bản thử`} color="gray">Bản thử chỉ có Bản đồ học và bài 2.1. <Anchor href="#bai-giao-viec">Mở bài 2.1</Anchor> hoặc <Anchor href="#ban-do">về Bản đồ học</Anchor>.</Alert>}
          <Diag />
          <Text size="xs" c="dimmed" ta="center" mt="xl">Bản thử dựng bằng React + Mantine 9 (CPB-98). Dữ liệu bài: data.json bản {D.version}, cập nhật {D.updated}.</Text>
        </Container>
      </AppShell.Main>
    </AppShell>);
}

export default function App() {
  const scheme = useScheme(); const [D, setD] = useState(null); const [err, setErr] = useState('');
  useEffect(() => { fetch('data.json').then(r => r.json()).then(setD).catch(e => setErr(e.message)); }, []);
  return (
    <MantineProvider theme={theme} forceColorScheme={scheme}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs>
        <marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style={{ fill: 'var(--stroke)' }} /></marker>
        <marker id="ahe" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style={{ fill: 'var(--emk)' }} /></marker>
      </defs></svg>
      {err ? <Alert color="red" m="md" title="Không tải được data.json">{err}</Alert> : D ? <Shell D={D} /> : <Center h="100vh"><Loader /></Center>}
    </MantineProvider>);
}
