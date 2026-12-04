import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Stack, Group, Text, Title, Alert, Button, Paper, SimpleGrid, Accordion, DataList, Typography,
  Radio, Checkbox, Anchor, List, Progress, Container, Box, VisuallyHidden, ActionIcon, Divider,
} from '@mantine/core';
import { Carousel } from '@mantine/carousel';
import { IconArrowRight, IconChevronLeft, IconChevronRight, IconTarget, IconRotate } from '@tabler/icons-react';
import { T, Term, Label, ActorFlow, FIGS, LegacyFig, actorFlowFits, sig, termsOf, useTouch } from './lib.jsx';
const TERMS_FULL = 4;
import { useMediaQuery } from '@mantine/hooks';
const useNarrow = () => useMediaQuery('(max-width: 48em)', false, { getInitialValueInEffect: false }); // màn hẹp: phone dọc
import Mermaid from './Mermaid.jsx';
// Mermaid tự tải thư viện khi hình được mở
import { FIGS6, FlowFig, FLOWS, SEQS } from './figs.jsx'; // hình 6 bài dựng theo khuôn 2.1 (CPB-102 đợt 1b)
/* 1 cột đọc duy nhất, căn giữa (designer CPB-104, A1): chữ, hình, thanh tiến độ và nút cùng 1 bề rộng.
   680px chữ ≈ 80 ký tự/dòng; Container cộng 2 × 16px lề. */
const READ = 680; const COL = READ + 32;

/* Danh sách phần của 1 bài: Mở đầu → Các bước → mỗi ý 1 phần → Tự kiểm tra */
export function slidesOf(L) {
  return [{ k: 'intro', t: 'Mở đầu và thuật ngữ' }, ...(L.flow ? [{ k: 'flow', t: L.flowTitle }] : []),
    ...L.sections.map((s, i) => ({ k: 'sec' + i, t: s.h, s })), { k: 'quiz', t: 'Tự kiểm tra' }];
}

/* Hình luồng: tiêu đề, sơ đồ, 2 nút bước và chữ của bước nằm chung 1 khung (người dùng góp ý 04/12, designer A2) */
export function Flow({ L, G, D }) {
  const [i, setI] = useState(0); const [acc, setAcc] = useState(null); const n = L.flow.length; const f = L.flow[i]; const touch = useTouch(); const narrow = useNarrow(); const bs = touch ? 'lg' : 'sm'; const ic = !(touch && narrow); // hook gọi không điều kiện; // điện thoại dọc: bỏ icon trên 2 nút bước để chữ không bị cắt ở 360–384px
  return (
    <Stack gap="sm">
      <Paper withBorder radius="md" p="md">
        <Stack gap="sm">
          <Title order={2} mt={0} mb={0} data-toc id="phan-flow">{L.flowTitle}</Title>
          {actorFlowFits(L) || !D ? <ActorFlow hl={f.hl} /> : FLOWS[L.flowFig] ? <FlowFig name={L.flowFig} hl={f.hl} /> : <LegacyFig svg={D.figs[L.flowFig]} hl={f.hl} flow />}
          {/* chữ nút cỡ md cả trên máy cảm ứng (nút vẫn cao cỡ lg): cỡ lg cắt chữ "Bước trước" ở 390px (05/12, CPB-102); điện thoại dọc thêm lề trong nhỏ (px sm): font trên máy chạy CI vẫn cắt 3px ở 360px (CPB-102 đợt 2) */}
          {/* 2 nút chia đôi ngay dưới hình: vị trí không đổi theo độ dài chữ của bước; bước cuối nút phải thành "Xem lại" */}
          <Group grow gap="xs">
            <Button variant="default" size={bs} fz="md" px={ic ? undefined : 'sm'} disabled={i === 0} leftSection={ic && <IconChevronLeft size={16} />} onClick={() => setI(i - 1)}>Bước trước</Button>
            {i < n - 1 ? <Button variant="default" size={bs} fz="md" px={ic ? undefined : 'sm'} rightSection={ic && <IconChevronRight size={16} />} onClick={() => setI(i + 1)}>Bước sau</Button>
              : <Button variant="default" size={bs} fz="md" px={ic ? undefined : 'sm'} leftSection={ic && <IconRotate size={16} />} onClick={() => setI(0)} aria-label="Xem lại từ bước 1">Xem lại</Button>}
          </Group>
          <Box aria-live="polite" bg="var(--mantine-color-default-hover)" p="sm" bdrs="sm" mih={{ base: 200, xs: 124 }}>
            <Text size="sm" fw={500}>Bước {i + 1}/{n} · {f.who}</Text>
            <Text mt={4}><T s={f.text} G={G} /></Text>
          </Box>
        </Stack>
      </Paper>
      <Accordion variant="separated" value={acc} onChange={setAcc}>
        <Accordion.Item value="seq">
          <Accordion.Control>Xem cả {n} bước trong 1 hình</Accordion.Control>
          <Accordion.Panel>
            {acc === 'seq' && (L.flowSeq === 'seq21' || !D ? <Mermaid /> : SEQS[L.flowSeq] ? <Mermaid code={SEQS[L.flowSeq]} label={'Sequence diagram: ' + L.flowTitle} /> : <LegacyFig svg={D.figs[L.flowSeq]} flow />)}
            <Text size="sm" c="dimmed" mt="xs">{L.flowSeqNote ? <T s={L.flowSeqNote} G={G} /> : <>Khung "loop" có thể lặp nhiều lần: đó là <T s="[[agent loop]]" G={G} />.</>}</Text>
            <VisuallyHidden><List type="ordered">{L.flow.map((s, k) => <List.Item key={k}>{s.who}: {s.text.replace(/\[\[(.+?)\]\]/g, '$1')}</List.Item>)}</List></VisuallyHidden>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
    </Stack>);
}

export function Quiz({ L, st, setSt }) {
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
          <Radio.Group key={k} size="md" id={`cau-${L.id}-${k}`} label={`${k + 1}. ${q.q}`} value={ans[k] == null ? null : String(ans[k])}
            error={tried && ans[k] == null ? 'Chưa chọn câu này' : null} labelProps={{ mb: 'xs' }} errorProps={{ mb: 'xs' }} inputWrapperOrder={['label', 'error', 'input']}
            onChange={v => { if (graded) return; const a = [...ans]; a[k] = +v; setAns(a); }}>
            <Stack gap="xs">{q.a.map((a, j) => (
              <Radio.Card key={j} value={String(j)} radius="md" p="sm" disabled={graded}>
                <Group wrap="nowrap" align="flex-start" gap="sm"><Radio.Indicator size="md" /><Text>{a}</Text></Group>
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
export function Part({ sl, L, D, G, st, setSt, open }) {
  if (sl.k === 'intro') {
    const before = new Set(D.lessons.slice(0, D.lessons.findIndex(l => l.id === L.id)).filter(l => l.status === 'ready').flatMap(termsOf));
    const used = termsOf(L).filter(k => G[k]); const fresh = used.filter(k => !before.has(k)), seen = used.filter(k => before.has(k));
    const tier = (D.map.tiers.find(t => t.slots.some(s => s.lessons.includes(L.id))) || {}).name;
    return (
      <Box><Typography>
        <Text size="sm" c="dimmed" mb="xs">Bài {L.no}{tier && <> · <Anchor href="#ban-do" size="sm">{tier}</Anchor></>}</Text>
        <Title order={1} mt={0} data-toc id="phan-intro">{L.title}</Title>
        {L.goal && <Paper withBorder p="md" radius="md" mb="lg"><Group gap="xs" mb={4}><IconTarget size={18} color="var(--mantine-primary-color-filled)" /><Text fw={500}>Mục tiêu</Text></Group><Text><T s={L.goal} G={G} /></Text></Paper>}
        <p><T s={L.lead} G={G} /></p>
        {fresh.length > 0 && <>
          <Title order={2} size="h3" mb="md">Thuật ngữ mới</Title>
          {/* Khối gọn: tối đa 4 thuật ngữ mới hiện đủ nghĩa, còn lại thành nút bấm xem nghĩa (người dùng duyệt 05/12, CPB-102: bài 1.1 có 12 từ "như bài sớ") */}
          <DataList withDivider mb={fresh.length > TERMS_FULL ? 'xs' : 'lg'} size="md" orientation="vertical">{fresh.slice(0, TERMS_FULL).map(x => <DataList.Item key={x}><DataList.ItemLabel fw={600} c="bright">{x}</DataList.ItemLabel><DataList.ItemValue>{G[x].vi}{G[x].ex && <Text size="sm" c="dimmed" mt={4}>Ví dụ: {G[x].ex}</Text>}</DataList.ItemValue></DataList.Item>)}</DataList>
          {fresh.length > TERMS_FULL && <Group gap={6} mb="lg" align="center"><Text span size="sm" c="dimmed">Thêm {fresh.length - TERMS_FULL} thuật ngữ mới:</Text>{fresh.slice(TERMS_FULL).map(x => <Term key={x} k={x} G={G} chip />)}</Group>}</>}
        {seen.length > 0 && <p><Text span c="dimmed">Đã gặp ở bài trước: </Text>{seen.map((x, i) => <span key={x}>{i > 0 && ', '}<T s={`[[${x}]]`} G={G} /></span>)}</p>}
      </Typography></Box>);
  }
  if (sl.k === 'flow') return <Flow L={L} G={G} D={D} />;
  if (sl.k === 'quiz') {
    const ready = D.lessons.filter(l => l.status === 'ready'); const k = ready.findIndex(l => l.id === L.id); const nx = ready[k + 1];
    return (
      <Box>
        <Title order={2} mt={0} mb="md" data-toc id="phan-quiz">Tự kiểm tra</Title>
        <Quiz L={L} st={st} setSt={setSt} />
        <Paper withBorder p="md" radius="md" my="lg">
          <Checkbox size="md" label="Tôi đã học bài này" checked={!!st.done[L.id]}
            onChange={e => { const c = e.currentTarget.checked; setSt(s => { const d = { ...s.done }; if (c) d[L.id] = true; else delete d[L.id]; return { ...s, done: d }; }); }} />
          <Text size="sm" c="dimmed" mt="sm">{nx ? <>Bài tiếp theo: <Anchor href={'#bai-' + nx.id}>{nx.no} {nx.title}</Anchor></> : 'Bài tiếp theo sắp có.'}</Text>
        </Paper>
        <Typography>
          <Title order={3}>Nguồn</Title>
          <ul>{L.sources.map(s => <li key={s.u}><a href={s.u} target="_blank" rel="noopener">{s.t}</a> <Text span c="dimmed" size="sm">· kiểm {s.d}</Text></li>)}</ul>
        </Typography>
      </Box>);
  }
  const s = sl.s; const si = L.sections.indexOf(s);
  /* Hình trùng hình của mục ngay trước thì không vẽ lại (người dùng chốt 05/12, CPB-102: bỏ lần 2 của "compact" ở bài 2.5) */
  const fig = s.fig && !(si > 0 && L.sections[si - 1].fig === s.fig) ? s.fig : null;
  const Fig = fig && (FIGS[fig] || FIGS6[fig]); const legacy = !Fig && fig && D.figs && D.figs[fig];
  /* Mẫu giao việc: 4 ví dụ đi kèm từng dòng của hình (designer A4), Chi tiết chỉ còn phần còn lại */
  const own = (Fig && Fig.takes) ? Fig.takes(s.list || []) : []; const rest = (s.list || []).filter(x => !own.includes(x));
  const nDetail = (s.p || []).length + rest.length;
  return (
    <Box>
      <Stack gap="xs" mb="md">
        <Title order={2} mt={0} mb={0} data-toc id={'phan-' + sl.k}>{s.h}</Title>
        <Box><Label k={s.label} D={D} sources={L.sources} /></Box>
      </Stack>
      <Stack gap="md">
        {s.s && <Text><T s={s.s} G={G} /></Text>}
        {Fig && <Fig items={own} G={G} />}
        {legacy && <LegacyFig svg={legacy} />}
        {(nDetail > 0 || s.test) && (
          <Accordion variant="separated" multiple defaultValue={open ? ['more'] : []}>
            {nDetail > 0 && <Accordion.Item value="more"><Accordion.Control>Chi tiết ({nDetail} ý)<VisuallyHidden> về {s.h}</VisuallyHidden></Accordion.Control><Accordion.Panel>
              <Stack gap="xs">
                {(s.p || []).map((p, i) => <Text key={i}><T s={p} G={G} /></Text>)}
                {rest.length > 0 && <List spacing="xs">{rest.map((x, i) => <List.Item key={i}><T s={x} G={G} /></List.Item>)}</List>}
              </Stack>
            </Accordion.Panel></Accordion.Item>}
            {s.test && <Accordion.Item value="test"><Accordion.Control>Thử thế nào?<VisuallyHidden> về {s.h}</VisuallyHidden></Accordion.Control><Accordion.Panel>
              <DataList withDivider orientation="vertical">
                {[['Ngày', s.test.d], ['Thử ở đâu', s.test.where], ['Bản app', s.test.app], ['Model, effort', s.test.model], ['Giả thuyết, nguồn', s.test.why], ['Kết quả', s.test.result]].map(([a, b]) => (
                  <DataList.Item key={a}><DataList.ItemLabel>{a}</DataList.ItemLabel><DataList.ItemValue><T s={b || 'chưa ghi'} G={G} /></DataList.ItemValue></DataList.Item>))}
              </DataList>
            </Accordion.Panel></Accordion.Item>}
          </Accordion>)}
      </Stack>
    </Box>);
}

/* Kiểu "Trang dài" (máy tính): cả bài trên 1 trang cuộn như trang tài liệu mantine.dev, mục lục ở cột phải */
export function LessonPage({ L, D, G, st, setSt }) {
  const parts = useMemo(() => slidesOf(L), [L]);
  return (
    <Container size={COL} py="xl" data-col>
      {parts.map((sl, i) => <Box key={sl.k}>{i > 0 && <Divider my="xl" />}<Part sl={sl} L={L} D={D} G={G} st={st} setSt={setSt} open /></Box>)}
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
      {/* Thẻ đang xem không phải thẻ đầu: tên bài (h1) chỉ nằm ở thẻ đầu, nên thêm 1 h1 ẩn cho trình đọc màn hình */}
      {idx > 0 && <VisuallyHidden><Title order={1}>Bài {L.no}: {L.title}</Title></VisuallyHidden>}
      <Container size={COL} w="100%" px={compact ? 'xs' : 'md'} pt={compact ? 4 : 'xs'}>
        <Group gap="sm" wrap="nowrap">
          <Progress value={((idx + 1) / n) * 100} size="sm" flex={1} aria-label={`Thẻ ${idx + 1} trên ${n}`} />
          <Text size="sm" c="dimmed" flex="none">{idx + 1}/{n}</Text>
        </Group>
      </Container>
      <Carousel height={h} withControls={false} withIndicators={false} initialSlide={idx} slideGap="md" emblaOptions={{ align: 'start' }} getEmblaApi={e => { emb.current = e; }} onSlideChange={i => setIdx(i)} withKeyboardEvents={false}>
        {slides.map((sl, i) => (
          <Carousel.Slide key={sl.k} miw={0} inert={i !== idx} aria-hidden={i !== idx}>
            <Box ref={el => { boxes.current[i] = el; }}><Container size={COL} px={compact ? 'xs' : 'md'} py="md" data-col>
              {Math.abs(i - idx) <= 1 && <Part sl={sl} L={L} D={D} G={G} st={st} setSt={setSt} />}
              {/* Cuối thẻ: Ý trước | Ý tiếp (nút chính). Phone: nút lùi chỉ icon, Ý tiếp chiếm phần còn lại */}
              <Group mt="xl" mb="md" wrap="nowrap" gap="sm" justify="space-between">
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
