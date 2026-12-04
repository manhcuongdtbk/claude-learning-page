import { useState } from 'react';
import { Stack, Title, Text, Card, Group, Button, Progress, Badge, Paper, SimpleGrid, Container, RingProgress, UnstyledButton } from '@mantine/core';
import { IconPlayerPlay, IconCircleCheck, IconRotate } from '@tabler/icons-react';
import { slidesOf } from './Lesson.jsx';

export const TRIAL = ['giao-viec']; // bài đã chuyển sang bản thử

export function tierStats(D, st) {
  const byId = Object.fromEntries(D.lessons.map(l => [l.id, l]));
  return D.map.tiers.map(t => {
    const ls = t.slots.flatMap(s => s.lessons).map(i => byId[i]).filter(l => l && l.status === 'ready');
    return { t, ready: ls.length, done: ls.filter(l => st.done[l.id]).length, slots: t.slots.length };
  });
}

export default function MapView({ D, st, setSt, wide }) {
  const ms = st.mapStyle || 'now';
  const byId = Object.fromEntries(D.lessons.map(l => [l.id, l]));
  const last = byId[st.last && TRIAL.includes(st.last) ? st.last : TRIAL[0]];
  const pos = st.pos[last.id] || 0, total = slidesOf(last).length;
  const stats = tierStats(D, st);
  return (
    <Container size={wide ? 1280 : 900} px="md" py="md">
      <Stack gap="xl">
        {st.done[last.id]
          ? <Card withBorder padding="lg" radius="md">
              <Group gap="xs"><IconCircleCheck size={18} color="var(--mantine-color-teal-filled)" /><Text size="sm" c="teal" fw={500}>Đã học xong</Text></Group>
              <Title order={2} size="h3" mt={4}>Bài {last.no}: {last.title}</Title>
              <Group justify="space-between" mt="sm">
                <Text size="sm" c="dimmed">Bài tiếp theo chưa chuyển sang bản thử</Text>
                <Button component="a" href={'#bai-' + last.id} variant="light" leftSection={<IconRotate size={16} />}>Ôn lại</Button>
              </Group>
            </Card>
          : <Card withBorder padding="lg" radius="md">
              <Text size="sm" c="dimmed">Học tiếp</Text>
              <Title order={2} size="h3" mt={4}>Bài {last.no}: {last.title}</Title>
              <Progress value={((pos + 1) / total) * 100} size="sm" mt="sm" aria-label="Đang ở thẻ" />
              <Group justify="space-between" mt="sm">
                <Text size="sm" c="dimmed">Đang ở thẻ {pos + 1}/{total}</Text>
                <Button component="a" href={'#bai-' + last.id} leftSection={<IconPlayerPlay size={16} />}>Học tiếp</Button>
              </Group>
            </Card>}
        {/* Bản đồ theo tầng: người dùng chọn Mẫu B ngày 04/12 (CPB-104) */}
        <MapTiers D={D} st={st} cur={last.id} />
      </Stack>
    </Container>);
}

/* ---------- Hình mẫu Bản đồ học (CPB-104, đợt c): 2 kiểu để người dùng chọn ---------- */
/* Trạng thái 1 ô: done (đã học) · here (đang học) · ready, off (chưa học; off = bản thử chưa chuyển bài sang) · soon (sắp có) */
function slotCells(D, st, t, cur) {
  const byId = Object.fromEntries(D.lessons.map(l => [l.id, l]));
  return t.slots.flatMap(s => {
    const ls = s.lessons.map(x => byId[x]).filter(l => l && l.status === 'ready');
    if (!ls.length) return [{ key: s.code, code: s.code, title: s.title, state: 'soon' }];
    return ls.map(l => ({ key: l.id, code: l.no || s.code, title: l.title, id: l.id,
      state: st.done[l.id] ? 'done' : l.id === cur ? 'here' : TRIAL.includes(l.id) ? 'ready' : 'off' }));
  });
}
const CELL = {
  done: { bg: 'var(--mantine-color-teal-light)', bd: '1px solid var(--mantine-color-teal-outline)', note: 'đã học' },
  here: { bg: 'var(--mantine-primary-color-light)', bd: '2px solid var(--mantine-primary-color-filled)', note: 'đang học' },
  ready: { bg: undefined, bd: '1px solid var(--mantine-color-default-border)', note: 'chưa học' },
  off: { bg: undefined, bd: '1px solid var(--mantine-color-default-border)', note: 'chưa học' }, // bản thử: bài chưa chuyển sang nên chưa bấm được
  soon: { bg: undefined, bd: '1px dashed var(--mantine-color-default-border)', note: 'sắp có' }, // không tô nền: chữ dimmed trên nền xám chỉ 4.44:1
};
export function Cell({ c, h = 92 }) {
  const k = CELL[c.state]; const link = c.id && TRIAL.includes(c.id);
  const body = (
    <Paper p="xs" radius="md" h={h} bg={k.bg} bd={k.bd} aria-label={`${c.code} ${c.title}: ${k.note}`}>
      <Group justify="space-between" gap={4} wrap="nowrap">
        <Text fw={600} size="sm" c={c.state === 'soon' ? 'dimmed' : undefined}>{c.code}</Text>
        {c.state === 'done' && <IconCircleCheck size={16} color="var(--mantine-color-teal-filled)" aria-hidden />}
        {c.state === 'here' && <Badge size="xs" variant="filled" tt="none">Bạn ở đây</Badge>}
      </Group>
      <Text size="xs" mt={4} lineClamp={3} c={c.state === 'soon' || c.state === 'off' ? 'dimmed' : undefined}>{c.title}</Text>
    </Paper>);
  return link ? <UnstyledButton component="a" href={'#bai-' + c.id} display="block">{body}</UnstyledButton> : body;
}
export function Legend() {
  return (
    <Group gap="md">{['done', 'here', 'ready', 'soon'].map(k => (
      <Group key={k} gap={6} wrap="nowrap"><Paper w={14} h={14} radius="sm" bg={CELL[k].bg} bd={CELL[k].bd} aria-hidden /><Text size="xs" c="dimmed">{CELL[k].note}</Text></Group>))}
    </Group>);
}

/* Chú giải vòng tiến độ của mỗi tầng */
export function RingLegend() {
  return (
    <Group gap="md">
      <Text size="xs" c="dimmed">Vòng của mỗi tầng:</Text>
      {[['teal', 'đã học'], ['blue', 'chưa học']].map(([c, t]) => (
        <Group key={c} gap={6} wrap="nowrap"><Paper w={14} h={14} radius="xl" bg={`var(--mantine-color-${c}-filled)`} aria-hidden /><Text size="xs" c="dimmed">{t}</Text></Group>))}
      {/* "sắp có" = phần vòng chưa tô: cùng màu nền vòng của RingProgress (gray.2 nền sáng, dark.4 nền tối) */}
      <Group gap={6} wrap="nowrap"><Paper w={14} h={14} radius="xl" bg="var(--mantine-color-gray-2)" darkHidden aria-hidden /><Paper w={14} h={14} radius="xl" bg="var(--mantine-color-dark-4)" lightHidden aria-hidden /><Text size="xs" c="dimmed">sắp có</Text></Group>
    </Group>);
}

/* Mẫu B · Tầng + chi tiết: 5 thẻ tầng có vòng tiến độ, bấm 1 tầng để xem các ô của tầng đó */
export function MapTiers({ D, st, cur }) {
  const stats = tierStats(D, st);
  const curTier = Math.max(0, stats.findIndex(({ t }) => t.slots.some(s => s.lessons.includes(cur))));
  const [sel, setSel] = useState(curTier); const S = stats[sel];
  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-end"><Title order={1}>Bản đồ học</Title><Legend /></Group>
      <RingLegend />
      <SimpleGrid cols={{ base: 2, xs: 3, md: 5 }} spacing="xs">
        {stats.map(({ t, ready, done, slots }, i) => (
          <UnstyledButton key={t.id} onClick={() => setSel(i)} aria-pressed={i === sel}>
            <Paper withBorder radius="md" p="sm" h="100%" bd={i === sel ? '2px solid var(--mantine-primary-color-filled)' : undefined}>
              <Group gap="sm" wrap="nowrap" align="center">
                <RingProgress size={52} thickness={5} roundCaps sections={[{ value: (done / slots) * 100, color: 'teal' }, { value: ((ready - done) / slots) * 100, color: 'blue' }].filter(x => x.value > 0)} // tầng 0 bài: không vẽ chấm
                  label={<Text ta="center" size="xs" fw={600}>{i + 1}</Text>} />
                <div><Text fw={600} size="sm" lh={1.3}>{t.name.replace(/^Tầng \d · /, '')}</Text>
                  <Text size="xs" c="dimmed">{ready ? `${done}/${ready} bài đã học` : 'sắp có'}</Text></div>
              </Group>
            </Paper>
          </UnstyledButton>))}
      </SimpleGrid>
      <Paper withBorder radius="md" p="md">
        <Text fw={600}>{S.t.name}</Text>
        <Text size="sm" c="dimmed" mb="sm">{S.t.note}</Text>
        <SimpleGrid cols={{ base: 2, xs: 3, sm: 4, lg: 6 }} spacing="xs">{slotCells(D, st, S.t, cur).map(c => <Cell key={c.key} c={c} />)}</SimpleGrid>
      </Paper>
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="xs">
        {D.map.axes.map(a => <Paper key={a.name} withBorder radius="md" p="sm"><Text fw={600} size="sm">{a.name}</Text><Text size="xs" c="dimmed" mt={4}>{a.note} · sắp có</Text></Paper>)}
      </SimpleGrid>
    </Stack>);
}
