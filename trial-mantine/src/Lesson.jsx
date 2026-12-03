import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Stack, Group, Title, Text, Badge, Alert, Table, Pill, Popover, Button, Paper, SimpleGrid, Accordion, DataList,
  Radio, Checkbox, Anchor, List, Progress, ScrollArea, Container, Box, VisuallyHidden, ActionIcon,
} from '@mantine/core';
import { Carousel } from '@mantine/carousel';
import { useElementSize } from '@mantine/hooks';
import { IconArrowRight, IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { T, Label, ActorFlow, FIGS, Bullets, sig, termsOf } from './lib.jsx';
import Mermaid from './Mermaid.jsx';

/* Danh sách thẻ của 1 bài: Mở đầu → Các bước → mỗi ý 1 thẻ → Tự kiểm tra */
export function slidesOf(L) {
  return [{ k: 'intro', t: 'Mở đầu và thuật ngữ' }, ...(L.flow ? [{ k: 'flow', t: L.flowTitle }] : []),
    ...L.sections.map((s, i) => ({ k: 'sec' + i, t: s.h, s })), { k: 'quiz', t: 'Tự kiểm tra' }];
}

const WHO = { 'Bạn': 'dark', Harness: 'green', Model: 'pink' };
function Flow({ L, G }) {
  const [i, setI] = useState(0); const [acc, setAcc] = useState(null); const n = L.flow.length; const f = L.flow[i];
  return (
    <Stack gap="md">
      <ActorFlow hl={f.hl} />
      <Paper withBorder p="md" radius="md" mih={120} aria-live="polite">
        <Group gap="xs"><Badge size="lg" color={WHO[f.who]} variant="light" tt="none">{f.who}</Badge><Text size="sm" c="dimmed">Bước {i + 1}/{n}</Text></Group>
        <Text mt={6}><T s={f.text} G={G} /></Text>
      </Paper>
      <Group justify="space-between">
        <Button variant="default" disabled={i === 0} onClick={() => setI(i - 1)}>Bước trước</Button>
        <Button variant="light" onClick={() => setI(i === n - 1 ? 0 : i + 1)}>{i === n - 1 ? 'Xem lại từ đầu' : 'Bước sau'}</Button>
      </Group>
      <Accordion variant="separated" value={acc} onChange={setAcc}>
        <Accordion.Item value="seq">
          <Accordion.Control>Xem cả {n} bước trong 1 hình</Accordion.Control>
          <Accordion.Panel>
            {acc === 'seq' && <Box maw={520} mx="auto"><Mermaid /></Box>}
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
  const [graded, setGraded] = useState(!!saved); const [msg, setMsg] = useState('');
  const ok = graded ? L.quiz.filter((q, k) => ans[k] === q.ok).length : 0;
  const grade = e => { e.preventDefault(); if (ans.some(a => a == null)) { setMsg('Chọn đủ các câu rồi chấm nhé'); return; }
    setGraded(true); setMsg(''); setSt(s => ({ ...s, quiz: { ...s.quiz, [L.id]: { ans, sig: sig(L), at: new Date().toISOString() } } })); };
  const reset = () => { setSt(s => { const q = { ...s.quiz }; delete q[L.id]; return { ...s, quiz: q }; }); setAns(L.quiz.map(() => null)); setGraded(false); };
  return (
    <form onSubmit={grade}>
      <Stack gap="lg">
        {L.quiz.map((q, k) => (
          <Radio.Group key={k} label={`${k + 1}. ${q.q}`} value={ans[k] == null ? null : String(ans[k])}
            onChange={v => { if (graded) return; const a = [...ans]; a[k] = +v; setAns(a); }}>
            <Stack gap={8} mt="xs">
              {q.a.map((a, j) => <Radio key={j} value={String(j)} label={a} color={graded ? (j === q.ok ? 'green' : 'red') : undefined} error={graded && ans[k] === j && j !== q.ok} />)}
            </Stack>
            {graded && <Alert mt="xs" variant="light" color={ans[k] === q.ok ? 'green' : 'red'} title={ans[k] === q.ok ? 'Đúng' : `Chưa đúng. Đáp án: ${q.a[q.ok]}`}>{q.why}</Alert>}
          </Radio.Group>))}
        <Group><Button type="submit" disabled={graded}>Chấm điểm</Button><Button variant="default" onClick={reset}>Làm lại</Button>
          <Text c="blue" aria-live="polite">{graded ? `Đúng ${ok}/${L.quiz.length}` : msg}</Text></Group>
      </Stack>
    </form>);
}

function Slide({ sl, L, D, G, st, setSt, twoCol, next }) {
  if (sl.k === 'intro') {
    const before = new Set(D.lessons.slice(0, D.lessons.findIndex(l => l.id === L.id)).filter(l => l.status === 'ready').flatMap(termsOf));
    const used = termsOf(L).filter(k => G[k]); const fresh = used.filter(k => !before.has(k)), seen = used.filter(k => before.has(k));
    const tier = (D.map.tiers.find(t => t.slots.some(s => s.lessons.includes(L.id))) || {}).name;
    return (
      <Stack gap="md">
        <Text size="sm" c="dimmed">Bài {L.no}{tier && <> · <Anchor href="#ban-do" size="sm">{tier}</Anchor></>}</Text>
        <Title order={2}>{L.title}</Title>
        {L.goal && <Alert variant="light" title="Mục tiêu"><T s={L.goal} G={G} /></Alert>}
        <Text><T s={L.lead} G={G} /></Text>
        {fresh.length > 0 && <>
          <Title order={4}>Thuật ngữ mới</Title>
          <Table verticalSpacing="xs"><Table.Tbody>{fresh.map(x => <Table.Tr key={x}><Table.Td w={110} fw={500}>{x}</Table.Td><Table.Td>{G[x].vi}{G[x].ex && <Text span size="sm" c="dimmed"> Ví dụ: {G[x].ex}</Text>}</Table.Td></Table.Tr>)}</Table.Tbody></Table></>}
        {seen.length > 0 && <>
          <Text size="sm" c="dimmed">Đã gặp ở bài trước, bấm để xem lại:</Text>
          <Group gap={6}>{seen.map(x => (
            <Popover key={x} width={280} withArrow shadow="md"><Popover.Target><Pill component="button" type="button" size="md" style={{ cursor: 'pointer' }}>{x}</Pill></Popover.Target>
              <Popover.Dropdown><Text fw={500}>{x}</Text><Text size="sm">{G[x].vi}</Text>{G[x].ex && <Text size="sm" c="dimmed">Ví dụ: {G[x].ex}</Text>}</Popover.Dropdown></Popover>))}</Group></>}
      </Stack>);
  }
  if (sl.k === 'flow') return <Stack gap="md"><Title order={3}>{L.flowTitle}</Title><Flow L={L} G={G} /></Stack>;
  if (sl.k === 'quiz') {
    const ready = D.lessons.filter(l => l.status === 'ready'); const k = ready.findIndex(l => l.id === L.id); const nx = ready[k + 1];
    return (
      <Stack gap="lg">
        <Title order={3}>Tự kiểm tra</Title>
        <Quiz L={L} st={st} setSt={setSt} />
        <Paper withBorder p="md" radius="md">
          <Checkbox size="md" label="Tôi đã học bài này" checked={!!st.done[L.id]}
            onChange={e => { const c = e.currentTarget.checked; setSt(s => { const d = { ...s.done }; if (c) d[L.id] = true; else delete d[L.id]; return { ...s, done: d }; }); }} />
          <Text size="sm" c="dimmed" mt="sm">{nx ? `Bài tiếp theo: ${nx.no} ${nx.title} (chưa chuyển sang bản thử)` : 'Bài tiếp theo sắp có.'}</Text>
        </Paper>
        <div>
          <Title order={4} mb={6}>Nguồn</Title>
          <List size="sm" spacing={4}>{L.sources.map(s => <List.Item key={s.u}><Anchor href={s.u} target="_blank" rel="noopener">{s.t}</Anchor> <Text span c="dimmed" size="sm">· kiểm {s.d}</Text></List.Item>)}</List>
        </div>
      </Stack>);
  }
  const s = sl.s; const Fig = s.fig && FIGS[s.fig];
  return (
    <Stack gap="md">
      <Group gap="xs"><Title order={3}>{s.h}</Title><Label k={s.label} D={D} sources={L.sources} /></Group>
      <SimpleGrid cols={twoCol && Fig ? 2 : 1} spacing="lg">
        <Stack gap="sm">
          {s.s && <Text size="lg"><T s={s.s} G={G} /></Text>}
          {(s.p || s.list || s.test) && (
            <Accordion variant="separated" multiple>
              {(s.p || s.list) && <Accordion.Item value="more"><Accordion.Control>Xem thêm</Accordion.Control><Accordion.Panel>
                {(s.p || []).map((p, i) => <Text key={i} mb="xs"><T s={p} G={G} /></Text>)}
                {s.list && <Bullets items={s.list} G={G} />}
              </Accordion.Panel></Accordion.Item>}
              {s.test && <Accordion.Item value="test"><Accordion.Control>Thử thế nào?</Accordion.Control><Accordion.Panel>
                <DataList withDivider orientation="vertical" size="sm">
                  {[['Ngày', s.test.d], ['Thử ở đâu', s.test.where], ['Bản app', s.test.app], ['Model, effort', s.test.model], ['Giả thuyết, nguồn', s.test.why], ['Kết quả', s.test.result]].map(([a, b]) => (
                    <DataList.Item key={a}><DataList.ItemLabel>{a}</DataList.ItemLabel><DataList.ItemValue><T s={b || 'chưa ghi'} G={G} /></DataList.ItemValue></DataList.Item>))}
                </DataList>
              </Accordion.Panel></Accordion.Item>}
            </Accordion>)}
        </Stack>
        {Fig && <Box><Fig /></Box>}
      </SimpleGrid>
    </Stack>);
}

/* Bài học: mỗi ý 1 thẻ, vuốt ngang (Carousel) hoặc bấm Trước/Sau; thẻ cao đúng phần màn còn lại, cuộn bên trong */
export default function Lesson({ L, D, G, st, setSt, idx, setIdx, twoCol, wide, compact }) {
  const slides = useMemo(() => slidesOf(L), [L]);
  const { ref, height } = useElementSize(); const emb = useRef(null);
  useEffect(() => { if (emb.current && emb.current.selectedScrollSnap() !== idx) emb.current.scrollTo(idx); }, [idx]);
  const n = slides.length;
  // ← → chuyển thẻ, trừ khi đang gõ chữ hoặc đang ở ô chọn đáp án (audit CPB-103)
  useEffect(() => {
    const f = e => { const t = e.target; if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || (t && (t.closest('input,textarea,select,[contenteditable="true"],[role="radio"],[role="dialog"]')))) return;
      if (e.key === 'ArrowRight' && idx < n - 1) setIdx(idx + 1); else if (e.key === 'ArrowLeft' && idx > 0) setIdx(idx - 1); };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, [idx, n]);
  return (
    <Stack gap={0} h="100%">
      <Container size={wide ? 1280 : 900} w="100%" px={compact ? 'xs' : 'md'} py={compact ? 4 : 'xs'}>
        <Group justify="space-between" gap="xs" wrap="nowrap">
          <ActionIcon variant="default" size="lg" aria-label="Thẻ trước" disabled={idx === 0} onClick={() => setIdx(idx - 1)}><IconChevronLeft size={18} /></ActionIcon>
          <Text size="sm" truncate ta="center" style={{ flex: 1 }}>{idx + 1}/{n} · {slides[idx].t}</Text>
          <ActionIcon variant="default" size="lg" aria-label="Thẻ sau" disabled={idx === n - 1} onClick={() => setIdx(idx + 1)}><IconChevronRight size={18} /></ActionIcon>
        </Group>
        <Progress value={((idx + 1) / n) * 100} size="sm" mt={4} aria-label={`Thẻ ${idx + 1} trên ${n}`} />
      </Container>
      <Box ref={ref} style={{ flex: 1, minHeight: 0 }}>
        {height > 0 && (
          <Carousel height={height} withControls={false} withIndicators={false} initialSlide={idx} slideGap="md" emblaOptions={{ align: 'start' }}
            getEmblaApi={e => { emb.current = e; }} onSlideChange={i => setIdx(i)} withKeyboardEvents={false}>
            {slides.map((sl, i) => (
              <Carousel.Slide key={sl.k} style={{ minWidth: 0 }} inert={i !== idx} aria-hidden={i !== idx}>
                <ScrollArea h={height} type="auto" scrollbars="y" offsetScrollbars="y">
                  <Container size={wide ? 1280 : 900} px={compact ? 'xs' : 'md'} py="md">
                    {Math.abs(i - idx) <= 1 && <Slide sl={sl} L={L} D={D} G={G} st={st} setSt={setSt} twoCol={twoCol} />}
                    <Group justify="flex-end" mt="xl" mb="md" wrap="nowrap" gap="sm">
                      {i < n - 1 ? <><Text size="sm" c="dimmed" truncate>Tiếp: {slides[i + 1].t}</Text><Button variant="light" style={{ flex: 'none' }} rightSection={<IconArrowRight size={16} />} onClick={() => setIdx(i + 1)}>Ý tiếp</Button></>
                        : <Button component="a" href="#ban-do" variant="light">Về Bản đồ học</Button>}
                    </Group>
                  </Container>
                </ScrollArea>
              </Carousel.Slide>))}
          </Carousel>)}
      </Box>
    </Stack>);
}
