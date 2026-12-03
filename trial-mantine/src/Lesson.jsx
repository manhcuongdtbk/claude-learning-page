import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Stack, Group, Text, Title, Alert, Button, Paper, SimpleGrid, Accordion, DataList, Typography,
  Radio, Checkbox, Anchor, List, Progress, Container, Box, VisuallyHidden, ActionIcon, Divider,
} from '@mantine/core';
import { Carousel } from '@mantine/carousel';
import AutoHeight from 'embla-carousel-auto-height';
import { IconArrowRight, IconChevronLeft, IconChevronRight, IconTarget, IconRotate } from '@tabler/icons-react';
import { T, Label, ActorFlow, FIGS, sig, termsOf, useTouch } from './lib.jsx';
import Mermaid from './Mermaid.jsx'; // tự tải thư viện mermaid khi hình được mở
/* Chữ dài: tối đa ~80 ký tự/dòng cho dễ đọc */
const READ = 680;

/* Danh sách phần của 1 bài: Mở đầu → Các bước → mỗi ý 1 phần → Tự kiểm tra */
export function slidesOf(L) {
  return [{ k: 'intro', t: 'Mở đầu và thuật ngữ' }, ...(L.flow ? [{ k: 'flow', t: L.flowTitle }] : []),
    ...L.sections.map((s, i) => ({ k: 'sec' + i, t: s.h, s })), { k: 'quiz', t: 'Tự kiểm tra' }];
}

function Flow({ L, G }) {
  const [i, setI] = useState(0); const [acc, setAcc] = useState(null); const n = L.flow.length; const f = L.flow[i]; const bs = useTouch() ? 'lg' : 'sm';
  return (
    <Stack gap="md">
      <ActorFlow hl={f.hl} />
      <Paper withBorder p="md" radius="md" mih={120} aria-live="polite">
        <Text size="sm" c="dimmed">Bước {i + 1}/{n} · {f.who}</Text>
        <Text mt={4}><T s={f.text} G={G} /></Text>
      </Paper>
      <Group justify="space-between" gap="xs">
        <Button variant="default" size={bs} disabled={i === 0} leftSection={<IconChevronLeft size={16} />} onClick={() => setI(i - 1)}>Bước trước</Button>
        {i > 0 && <Button variant="subtle" size={bs} leftSection={<IconRotate size={16} />} onClick={() => setI(0)}>Về bước 1</Button>}
        <Button variant="default" size={bs} disabled={i === n - 1} rightSection={<IconChevronRight size={16} />} onClick={() => setI(i + 1)}>Bước sau</Button>
      </Group>
      <Accordion variant="separated" value={acc} onChange={setAcc}>
        <Accordion.Item value="seq">
          <Accordion.Control>Xem cả {n} bước trong 1 hình</Accordion.Control>
          <Accordion.Panel>
            {acc === 'seq' && <Mermaid />}
            <Text size="sm" c="dimmed" mt="xs">{L.flowSeqNote ? <T s={L.flowSeqNote} G={G} /> : <>Khung "loop" có thể lặp nhiều lần: đó là <T s="[[agent loop]]" G={G} />.</>}</Text>
            <VisuallyHidden><List type="ordered">{L.flow.map((s, k) => <List.Item key={k}>{s.who}: {s.text.replace(/\[\[(.+?)\]\]/g, '$1')}</List.Item>)}</List></VisuallyHidden>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
    </Stack>);
}

function Quiz({ L, st, setSt }) {
  const q0 = st.quiz[L.id];
  const saved = q0 && q0.sig === sig(L) && Array.isArray(q0.ans) && q0.ans.length === L.quiz.length ? q0.ans : null;
  const [ans, setAns] = useState(() => saved || L.quiz.map(() => null));
  const [graded, setGraded] = useState(!!saved); const [tried, setTried] = useState(false); const bs = useTouch() ? 'lg' : 'sm';
  const ok = graded ? L.quiz.filter((q, k) => ans[k] === q.ok).length : 0; const miss = ans.filter(a => a == null).length;
  const grade = e => { e.preventDefault();
    if (miss) { setTried(true); const k = ans.findIndex(a => a == null); document.getElementById(`cau-${L.id}-${k}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    setGraded(true); setTried(false); setSt(s => ({ ...s, quiz: { ...s.quiz, [L.id]: { ans, sig: sig(L), at: new Date().toISOString() } } })); };
  const reset = () => { setSt(s => { const q = { ...s.quiz }; delete q[L.id]; return { ...s, quiz: q }; }); setAns(L.quiz.map(() => null)); setGraded(false); setTried(false); };
  return (
    <form onSubmit={grade}>
      <Stack gap="lg">
        {L.quiz.map((q, k) => (
          <Radio.Group key={k} id={`cau-${L.id}-${k}`} label={`${k + 1}. ${q.q}`} value={ans[k] == null ? null : String(ans[k])}
            error={tried && ans[k] == null ? 'Chưa chọn câu này' : null} labelProps={{ mb: 'xs' }}
            onChange={v => { if (graded) return; const a = [...ans]; a[k] = +v; setAns(a); }}>
            <Stack gap="xs">{q.a.map((a, j) => (
              <Radio.Card key={j} value={String(j)} radius="md" p="sm" disabled={graded}>
                <Group wrap="nowrap" align="flex-start" gap="sm"><Radio.Indicator /><Text size="sm">{a}</Text></Group>
              </Radio.Card>))}</Stack>
            {graded && <Alert mt="xs" variant="light" color={ans[k] === q.ok ? 'green' : 'red'} title={ans[k] === q.ok ? 'Đúng' : `Chưa đúng. Đáp án: ${q.a[q.ok]}`}>{q.why}</Alert>}
          </Radio.Group>))}
        {tried && miss > 0 && <Alert variant="light" color="yellow" title={`Còn ${miss} câu chưa chọn`}>Chọn đủ rồi bấm Chấm điểm.</Alert>}
        <Group><Button type="submit" size={bs} disabled={graded}>Chấm điểm</Button><Button variant="default" size={bs} onClick={reset}>Làm lại</Button>
          <Text aria-live="polite" fw={500}>{graded ? `Đúng ${ok}/${L.quiz.length}` : ''}</Text></Group>
      </Stack>
    </form>);
}

/* Nội dung 1 phần. Chữ dài nằm trong Typography của Mantine; tiêu đề là Title (màu "bright", đậm 600 theo theme). */
function Part({ sl, L, D, G, st, setSt, twoCol }) {
  if (sl.k === 'intro') {
    const before = new Set(D.lessons.slice(0, D.lessons.findIndex(l => l.id === L.id)).filter(l => l.status === 'ready').flatMap(termsOf));
    const used = termsOf(L).filter(k => G[k]); const fresh = used.filter(k => !before.has(k)), seen = used.filter(k => before.has(k));
    const tier = (D.map.tiers.find(t => t.slots.some(s => s.lessons.includes(L.id))) || {}).name;
    return (
      <Box maw={READ}><Typography>
        <Text size="sm" c="dimmed" mb="xs">Bài {L.no}{tier && <> · <Anchor href="#ban-do" size="sm">{tier}</Anchor></>}</Text>
        <Title order={1} mt={0} data-toc id="phan-intro">{L.title}</Title>
        {L.goal && <Paper withBorder p="md" radius="md" mb="lg"><Group gap="xs" mb={4}><IconTarget size={18} color="var(--mantine-primary-color-filled)" /><Text fw={500}>Mục tiêu</Text></Group><Text><T s={L.goal} G={G} /></Text></Paper>}
        <p><T s={L.lead} G={G} /></p>
        {fresh.length > 0 && <>
          <Title order={2} size="h3">Thuật ngữ mới</Title>
          <DataList withDivider mb="lg">{fresh.map(x => <DataList.Item key={x}><DataList.ItemLabel fw={500}>{x}</DataList.ItemLabel><DataList.ItemValue>{G[x].vi}{G[x].ex && <Text span c="dimmed"> Ví dụ: {G[x].ex}</Text>}</DataList.ItemValue></DataList.Item>)}</DataList></>}
        {seen.length > 0 && <p><Text span c="dimmed">Đã gặp ở bài trước: </Text>{seen.map((x, i) => <span key={x}>{i > 0 && ', '}<T s={`[[${x}]]`} G={G} /></span>)}</p>}
      </Typography></Box>);
  }
  if (sl.k === 'flow') return <Box maw={READ}><Typography><Title order={2} data-toc id="phan-flow">{L.flowTitle}</Title></Typography><Flow L={L} G={G} /></Box>;
  if (sl.k === 'quiz') {
    const ready = D.lessons.filter(l => l.status === 'ready'); const k = ready.findIndex(l => l.id === L.id); const nx = ready[k + 1];
    return (
      <Box maw={READ}>
        <Typography><Title order={2} data-toc id="phan-quiz">Tự kiểm tra</Title></Typography>
        <Quiz L={L} st={st} setSt={setSt} />
        <Paper withBorder p="md" radius="md" my="lg">
          <Checkbox size="md" label="Tôi đã học bài này" checked={!!st.done[L.id]}
            onChange={e => { const c = e.currentTarget.checked; setSt(s => { const d = { ...s.done }; if (c) d[L.id] = true; else delete d[L.id]; return { ...s, done: d }; }); }} />
          <Text size="sm" c="dimmed" mt="sm">{nx ? `Bài tiếp theo: ${nx.no} ${nx.title} (chưa chuyển sang bản thử)` : 'Bài tiếp theo sắp có.'}</Text>
        </Paper>
        <Typography>
          <Title order={3}>Nguồn</Title>
          <ul>{L.sources.map(s => <li key={s.u}><a href={s.u} target="_blank" rel="noopener">{s.t}</a> <Text span c="dimmed" size="sm">· kiểm {s.d}</Text></li>)}</ul>
        </Typography>
      </Box>);
  }
  const s = sl.s; const Fig = s.fig && FIGS[s.fig]; const two = twoCol && Fig;
  return (
    <Box maw={two ? undefined : READ}>
      <Typography><Title order={2} data-toc id={'phan-' + sl.k}>{s.h}</Title></Typography>
      <Box mb="md"><Label k={s.label} D={D} sources={L.sources} /></Box>
      <SimpleGrid cols={two ? 2 : 1} spacing="xl">
        <Typography>
          {s.s && <p><T s={s.s} G={G} /></p>}
          {(s.p || s.list || s.test) && (
            <Accordion variant="separated" multiple>
              {(s.p || s.list) && <Accordion.Item value="more"><Accordion.Control>Xem thêm</Accordion.Control><Accordion.Panel>
                {(s.p || []).map((p, i) => <p key={i}><T s={p} G={G} /></p>)}
                {s.list && <ul>{s.list.map((x, i) => <li key={i}><T s={x} G={G} /></li>)}</ul>}
              </Accordion.Panel></Accordion.Item>}
              {s.test && <Accordion.Item value="test"><Accordion.Control>Thử thế nào?</Accordion.Control><Accordion.Panel>
                <DataList withDivider orientation="vertical">
                  {[['Ngày', s.test.d], ['Thử ở đâu', s.test.where], ['Bản app', s.test.app], ['Model, effort', s.test.model], ['Giả thuyết, nguồn', s.test.why], ['Kết quả', s.test.result]].map(([a, b]) => (
                    <DataList.Item key={a}><DataList.ItemLabel>{a}</DataList.ItemLabel><DataList.ItemValue><T s={b || 'chưa ghi'} G={G} /></DataList.ItemValue></DataList.Item>))}
                </DataList>
              </Accordion.Panel></Accordion.Item>}
            </Accordion>)}
        </Typography>
        {Fig && <Box><Fig /></Box>}
      </SimpleGrid>
    </Box>);
}

/* Kiểu "Trang dài" (máy tính): cả bài trên 1 trang cuộn như trang tài liệu mantine.dev, mục lục ở cột phải */
export function LessonPage({ L, D, G, st, setSt }) {
  const parts = useMemo(() => slidesOf(L), [L]);
  return (
    <Container size="md" py="xl">
      {parts.map((sl, i) => <Box key={sl.k}>{i > 0 && <Divider my="xl" />}<Part sl={sl} L={L} D={D} G={G} st={st} setSt={setSt} twoCol /></Box>)}
    </Container>);
}

/* Kiểu "Thẻ" (điện thoại, tablet; tuỳ chọn trên máy tính): mỗi ý 1 thẻ, vuốt ngang hoặc bấm ‹ › / phím ← →.
   Cả trang cuộn (không khung cuộn lồng), chiều cao Carousel theo thẻ đang xem (plugin AutoHeight của Embla). */
export default function Lesson({ L, D, G, st, setSt, idx, setIdx, twoCol, compact }) {
  const slides = useMemo(() => slidesOf(L), [L]); const emb = useRef(null); const top = useRef(null);
  const plugins = useRef([AutoHeight()]); const touch = useTouch(); const bs = touch ? 'lg' : 'sm';
  const n = slides.length; const first = useRef(true);
  useEffect(() => {
    if (emb.current && emb.current.selectedScrollSnap() !== idx) emb.current.scrollTo(idx);
    if (first.current) { first.current = false; return; }
    const y = top.current ? top.current.getBoundingClientRect().top : 0; if (y < 0) window.scrollBy({ top: y - 8, behavior: 'smooth' });
  }, [idx]);
  useEffect(() => {
    const f = e => { const t = e.target; if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || (t && t.closest && t.closest('input,textarea,select,[contenteditable="true"],[role="radio"],[role="dialog"]'))) return;
      if (e.key === 'ArrowRight' && idx < n - 1) setIdx(idx + 1); else if (e.key === 'ArrowLeft' && idx > 0) setIdx(idx - 1); };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, [idx, n]);
  return (
    <Box ref={top}>
      <Container size="md" w="100%" px={compact ? 'xs' : 'md'} pt={compact ? 4 : 'xs'}>
        <Group justify="space-between" gap="xs" wrap="nowrap">
          <ActionIcon variant="default" size={touch ? 'xl' : 'lg'} aria-label="Thẻ trước" disabled={idx === 0} onClick={() => setIdx(idx - 1)}><IconChevronLeft size={20} /></ActionIcon>
          <Text size="sm" truncate ta="center" flex={1}>{idx + 1}/{n} · {slides[idx].t}</Text>
          <ActionIcon variant="default" size={touch ? 'xl' : 'lg'} aria-label="Thẻ sau" disabled={idx === n - 1} onClick={() => setIdx(idx + 1)}><IconChevronRight size={20} /></ActionIcon>
        </Group>
        <Progress value={((idx + 1) / n) * 100} size="sm" mt={6} aria-label={`Thẻ ${idx + 1} trên ${n}`} />
      </Container>
      <Carousel withControls={false} withIndicators={false} initialSlide={idx} slideGap="md" emblaOptions={{ align: 'start' }} plugins={plugins.current}
        styles={{ container: { alignItems: 'flex-start' } }} getEmblaApi={e => { emb.current = e; }} onSlideChange={i => setIdx(i)} withKeyboardEvents={false}>
        {slides.map((sl, i) => (
          <Carousel.Slide key={sl.k} miw={0} inert={i !== idx} aria-hidden={i !== idx}>
            <Container size="md" px={compact ? 'xs' : 'md'} py="md">
              {Math.abs(i - idx) <= 1 && <Part sl={sl} L={L} D={D} G={G} st={st} setSt={setSt} twoCol={twoCol} />}
              <Group justify="flex-end" mt="xl" mb="md" wrap="nowrap" gap="sm">
                {i < n - 1 ? <><Text size="sm" c="dimmed" truncate>Tiếp: {slides[i + 1].t}</Text><Button variant="default" size={bs} flex="none" rightSection={<IconArrowRight size={16} />} onClick={() => setIdx(i + 1)}>Ý tiếp</Button></>
                  : <Button component="a" href="#ban-do" variant="default" size={bs}>Về Bản đồ học</Button>}
              </Group>
            </Container>
          </Carousel.Slide>))}
      </Carousel>
    </Box>);
}
