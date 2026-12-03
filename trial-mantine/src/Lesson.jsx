import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Stack, Group, Text, Title, Alert, Button, Paper, SimpleGrid, Accordion, DataList, Typography,
  Radio, Checkbox, Anchor, List, Progress, Container, Box, VisuallyHidden, ActionIcon, Divider,
} from '@mantine/core';
import { Carousel } from '@mantine/carousel';
import { IconArrowRight, IconChevronLeft, IconChevronRight, IconTarget, IconRotate } from '@tabler/icons-react';
import { T, Label, ActorFlow, FIGS, sig, termsOf, useTouch } from './lib.jsx';
import { useMediaQuery } from '@mantine/hooks';
const useNarrow = () => useMediaQuery('(max-width: 48em)', false, { getInitialValueInEffect: false }); // màn hẹp: phone dọc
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
      {/* 2 nút chia đôi ngay dưới hình: vị trí không đổi theo độ dài chữ của bước; bước cuối nút phải thành "Xem lại" */}
      <Group grow gap="xs">
        <Button variant="default" size={bs} disabled={i === 0} leftSection={<IconChevronLeft size={16} />} onClick={() => setI(i - 1)}>Bước trước</Button>
        {i < n - 1 ? <Button variant="default" size={bs} rightSection={<IconChevronRight size={16} />} onClick={() => setI(i + 1)}>Bước sau</Button>
          : <Button variant="default" size={bs} leftSection={<IconRotate size={16} />} onClick={() => setI(0)} aria-label="Xem lại từ bước 1">Xem lại</Button>}
      </Group>
      <Paper withBorder p="md" radius="md" mih={120} aria-live="polite">
        <Text size="sm" c="dimmed">Bước {i + 1}/{n} · {f.who}</Text>
        <Text mt={4}><T s={f.text} G={G} /></Text>
      </Paper>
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
    if (miss) { setTried(true); const k = ans.findIndex(a => a == null); const el = document.getElementById(`cau-${L.id}-${k}`); const hh = document.querySelector('.mantine-AppShell-header')?.offsetHeight || 0;
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - hh - 12, behavior: 'smooth' }); return; }
    setGraded(true); setTried(false); setSt(s => ({ ...s, quiz: { ...s.quiz, [L.id]: { ans, sig: sig(L), at: new Date().toISOString() } } })); };
  const reset = () => { setSt(s => { const q = { ...s.quiz }; delete q[L.id]; return { ...s, quiz: q }; }); setAns(L.quiz.map(() => null)); setGraded(false); setTried(false); };
  return (
    <form onSubmit={grade}>
      <Stack gap="lg">
        {L.quiz.map((q, k) => (
          <Radio.Group key={k} id={`cau-${L.id}-${k}`} label={`${k + 1}. ${q.q}`} value={ans[k] == null ? null : String(ans[k])}
            error={tried && ans[k] == null ? 'Chưa chọn câu này' : null} labelProps={{ mb: 'xs' }} errorProps={{ mb: 'xs' }} inputWrapperOrder={['label', 'error', 'input']}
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
function Part({ sl, L, D, G, st, setSt, twoCol, open }) {
  const narrow = useNarrow();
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
          <DataList withDivider mb="lg" orientation={narrow ? 'vertical' : 'horizontal'}>{fresh.map(x => <DataList.Item key={x}><DataList.ItemLabel fw={500}>{x}</DataList.ItemLabel><DataList.ItemValue>{G[x].vi}{G[x].ex && <Text span inherit c="dimmed"> Ví dụ: {G[x].ex}</Text>}</DataList.ItemValue></DataList.Item>)}</DataList></>}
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
            <Accordion variant="separated" multiple defaultValue={open ? ['more'] : []}>
              {(s.p || s.list) && <Accordion.Item value="more"><Accordion.Control>Chi tiết ({(s.p || []).length + (s.list || []).length} ý)<VisuallyHidden> về {s.h}</VisuallyHidden></Accordion.Control><Accordion.Panel>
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
      {parts.map((sl, i) => <Box key={sl.k}>{i > 0 && <Divider my="xl" />}<Part sl={sl} L={L} D={D} G={G} st={st} setSt={setSt} twoCol open /></Box>)}
    </Container>);
}

/* Kiểu "Thẻ" (điện thoại, tablet; tuỳ chọn trên máy tính): mỗi ý 1 thẻ, vuốt ngang hoặc bấm ‹ › / phím ← →.
   Cả trang cuộn (không khung cuộn lồng). Chiều cao Carousel = chiều cao thẻ đang xem, đo liên tục bằng ResizeObserver
   (thẻ dài ra khi mở "Xem thêm" hay chấm điểm thì Carousel dài theo, không bị cắt). */
export default function Lesson({ L, D, G, st, setSt, idx, setIdx, twoCol, compact }) {
  const slides = useMemo(() => slidesOf(L), [L]); const emb = useRef(null); const top = useRef(null);
  const touch = useTouch(); const narrow = useNarrow(); const thumb = touch && narrow; const bs = touch ? 'lg' : 'sm'; const boxes = useRef([]); const [h, setH] = useState(undefined);
  useEffect(() => { const el = boxes.current[idx]; if (!el) return undefined;
    const ro = new ResizeObserver(() => setH(Math.ceil(el.getBoundingClientRect().height))); ro.observe(el); return () => ro.disconnect(); }, [idx]);
  const n = slides.length; const first = useRef(true);
  useEffect(() => {
    if (emb.current && emb.current.selectedScrollSnap() !== idx) emb.current.scrollTo(idx);
    if (first.current) { first.current = false; return; }
    const hh = document.querySelector('.mantine-AppShell-header')?.offsetHeight || 0; // header cố định: đừng để nó che thanh tiến độ
    const y = top.current ? top.current.getBoundingClientRect().top : 0; if (y < hh) window.scrollBy({ top: y - hh - 8, behavior: 'smooth' });
  }, [idx]);
  useEffect(() => {
    const f = e => { const t = e.target; if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || (t && t.closest && t.closest('input,textarea,select,[contenteditable="true"],[role="radio"],[role="dialog"]'))) return;
      if (e.key === 'ArrowRight' && idx < n - 1) setIdx(idx + 1); else if (e.key === 'ArrowLeft' && idx > 0) setIdx(idx - 1); };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, [idx, n]);
  return (
    <Box ref={top}>
      <Container size="md" w="100%" px={compact ? 'xs' : 'md'} pt={compact ? 4 : 'xs'}>
        <Group gap="sm" wrap="nowrap">
          <Progress value={((idx + 1) / n) * 100} size="sm" flex={1} aria-label={`Thẻ ${idx + 1} trên ${n}`} />
          <Text size="sm" c="dimmed" flex="none">{idx + 1}/{n}</Text>
        </Group>
      </Container>
      <Carousel height={h} withControls={false} withIndicators={false} initialSlide={idx} slideGap="md" emblaOptions={{ align: 'start' }} getEmblaApi={e => { emb.current = e; }} onSlideChange={i => setIdx(i)} withKeyboardEvents={false}>
        {slides.map((sl, i) => (
          <Carousel.Slide key={sl.k} miw={0} inert={i !== idx} aria-hidden={i !== idx}>
            <Box ref={el => { boxes.current[i] = el; }}><Container size="md" px={compact ? 'xs' : 'md'} py="md">
              {Math.abs(i - idx) <= 1 && <Part sl={sl} L={L} D={D} G={G} st={st} setSt={setSt} twoCol={twoCol} />}
              {/* Cuối thẻ: Ý trước | Ý tiếp (nút chính). Phone: nút lùi chỉ icon, Ý tiếp chiếm phần còn lại */}
              <Group mt="xl" mb="md" wrap="nowrap" gap="sm" justify="space-between" maw={READ}>
                {thumb ? <ActionIcon variant="default" size="xl" aria-label="Ý trước" disabled={i === 0} onClick={() => setIdx(i - 1)}><IconChevronLeft size={20} /></ActionIcon>
                  : <Button variant="default" size={bs} disabled={i === 0} leftSection={<IconChevronLeft size={16} />} onClick={() => setIdx(i - 1)}>Ý trước</Button>}
                {i < n - 1 ? <Button size={bs} flex={thumb ? 1 : 'none'} rightSection={<IconArrowRight size={16} />} onClick={() => setIdx(i + 1)}>Ý tiếp</Button>
                  : <Button component="a" href="#ban-do" variant="light" size={bs} flex={thumb ? 1 : 'none'}>Về Bản đồ học</Button>}
              </Group>
            </Container></Box>
          </Carousel.Slide>))}
      </Carousel>
    </Box>);
}
