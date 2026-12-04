import { useState } from 'react';
import { Stack, Title, Text, Card, Group, Button, Progress, Timeline, NavLink, Badge, Paper, SimpleGrid, Container, Grid, ThemeIcon, RingProgress, UnstyledButton, SegmentedControl } from '@mantine/core';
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
        {/* Hình mẫu: đổi kiểu bản đồ để so (CPB-104); chọn xong sẽ giữ 1 kiểu */}
        <Paper withBorder radius="md" p="sm">
          <Text size="sm" c="dimmed" mb={6}>Hình mẫu để chọn: kiểu bản đồ</Text>
          <SegmentedControl fullWidth value={ms} onChange={v => setSt(x => ({ ...x, mapStyle: v }))} aria-label="Kiểu bản đồ"
            data={[{ value: 'now', label: 'Hiện tại' }, { value: 'a', label: 'Mẫu A · Lưới' }, { value: 'b', label: 'Mẫu B · Theo tầng' }]} />
        </Paper>
        {ms === 'a' ? <MapGrid D={D} st={st} cur={last.id} /> : ms === 'b' ? <MapTiers D={D} st={st} cur={last.id} /> : <>
        <div>
          <Title order={1}>Bản đồ học</Title>
          <Text c="dimmed" size="sm" mt={4}>Học từ trên xuống: tầng 1 là nền, tầng 2 dùng cho mọi AI, tầng 3 là nút bấm của từng AI (mau cũ), tầng 4 là việc thật, tầng 5 là tự cải tiến.</Text>
        </div>
        <Timeline active={-1} bulletSize={28} lineWidth={2}>
          {stats.map(({ t, ready, done, slots }, i) => (
            <Timeline.Item key={t.id} bullet={<Text size="sm">{i + 1}</Text>}
              title={<Group justify="space-between" gap="xs"><Text fw={500}>{t.name}</Text>{ready ? <Text size="sm" c="dimmed">{done}/{ready} bài đã học · {ready}/{slots} ô có bài</Text> : <Badge color="gray" variant="light">Sắp có</Badge>}</Group>}>
              <Text size="sm" c="dimmed">{t.note}</Text>
              {ready > 0 && <Progress value={(done / ready) * 100} size="xs" mt={6} mb="xs" aria-label={`Tiến độ ${t.name}`} />}
              <SimpleGrid cols={{ base: 1, sm: 2, xl: wide ? 3 : 2 }} spacing={0}>
                {t.slots.map(s => {
                  const ls = s.lessons.map(x => byId[x]).filter(l => l && l.status === 'ready');
                  if (!ls.length) return <NavLink key={s.code} component="div" c="dimmed" aria-disabled label={`${s.code} ${s.title}`} description="sắp có" />;
                  return ls.map(l => (
                    <NavLink key={l.id} {...(TRIAL.includes(l.id) ? { href: '#bai-' + l.id } : { component: 'div', c: 'dimmed', 'aria-disabled': true })}
                      label={`${l.no || s.code} ${l.title === s.title ? s.title : l.title}`}
                      description={!TRIAL.includes(l.id) ? 'chưa chuyển sang bản thử' : undefined}
                      rightSection={st.done[l.id] ? <IconCircleCheck size={18} color="var(--mantine-primary-color-filled)" aria-label="đã học" /> : undefined} />));
                })}
              </SimpleGrid>
            </Timeline.Item>))}
        </Timeline>
        <div>
          <Title order={2} size="h3" mb="xs">2 trục đi qua mọi tầng</Title>
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
            {D.map.axes.map(a => <Paper key={a.name} withBorder p="md" radius="md"><Text fw={500}>{a.name}</Text><Text size="sm" c="dimmed" mt={4}>{a.note}</Text><Text size="xs" c="dimmed" mt={6}>sắp có</Text></Paper>)}
          </SimpleGrid>
        </div></>}
      </Stack>
    </Container>);
}

/* ---------- Hình mẫu Bản đồ học (CPB-104, đợt c): 2 kiểu để người dùng chọn ---------- */
/* Trạng thái 1 ô: done (đã học) · here (đang học) · ready (có bài) · off (có bài, chưa chuyển sang bản thử) · soon (sắp có) */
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
  ready: { bg: undefined, bd: '1px solid var(--mantine-color-default-border)', note: 'có bài' },
  off: { bg: undefined, bd: '1px solid var(--mantine-color-default-border)', note: 'chưa chuyển sang bản thử' },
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

/* Mẫu A · Lưới: mỗi tầng 1 hàng ô, 2 trục là 2 dải dọc chạy suốt các tầng (màn rộng) */
export function MapGrid({ D, st, cur }) {
  const stats = tierStats(D, st);
  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-end"><Title order={1}>Bản đồ học</Title><Legend /></Group>
      <Grid gutter="md">
        <Grid.Col span={{ base: 12, lg: 9 }}>
          <Stack gap="lg">{stats.map(({ t, ready, done }, i) => (
            <div key={t.id}>
              <Group gap="xs" mb={6} wrap="nowrap">
                <ThemeIcon variant="light" radius="xl" size="md">{i + 1}</ThemeIcon>
                <Text fw={600}>{t.name.replace(/^Tầng \d · /, '')}</Text>
                <Text size="sm" c="dimmed">{ready ? `${done}/${ready} bài đã học` : 'sắp có'}</Text>
              </Group>
              <SimpleGrid cols={{ base: 2, xs: 3, sm: 4 }} spacing="xs">{slotCells(D, st, t, cur).map(c => <Cell key={c.key} c={c} />)}</SimpleGrid>
            </div>))}
          </Stack>
        </Grid.Col>
        <Grid.Col span={{ base: 12, lg: 3 }}>
          <SimpleGrid cols={{ base: 1, xs: 2, lg: 1 }} spacing="xs" h={{ lg: '100%' }}>
            {D.map.axes.map(a => (
              <Paper key={a.name} withBorder radius="md" p="sm" h={{ lg: '100%' }} bd="1px dashed var(--mantine-color-default-border)">
                <Text fw={600} size="sm">{a.name.replace(/^Trục · /, '')}</Text>
                <Text size="xs" c="dimmed" mt={4}>{a.note.replace(/ Đi qua mọi tầng\./, '')}</Text>
                <Text size="xs" c="dimmed" mt={6}>Đi qua cả 5 tầng · sắp có</Text>
              </Paper>))}
          </SimpleGrid>
        </Grid.Col>
      </Grid>
    </Stack>);
}

/* Mẫu B · Tầng + chi tiết: 5 thẻ tầng có vòng tiến độ, bấm 1 tầng để xem các ô của tầng đó */
export function MapTiers({ D, st, cur }) {
  const stats = tierStats(D, st);
  const curTier = Math.max(0, stats.findIndex(({ t }) => t.slots.some(s => s.lessons.includes(cur))));
  const [sel, setSel] = useState(curTier); const S = stats[sel];
  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-end"><Title order={1}>Bản đồ học</Title><Legend /></Group>
      <SimpleGrid cols={{ base: 2, xs: 3, md: 5 }} spacing="xs">
        {stats.map(({ t, ready, done, slots }, i) => (
          <UnstyledButton key={t.id} onClick={() => setSel(i)} aria-pressed={i === sel}>
            <Paper withBorder radius="md" p="sm" h="100%" bd={i === sel ? '2px solid var(--mantine-primary-color-filled)' : undefined}>
              <Group gap="sm" wrap="nowrap" align="center">
                <RingProgress size={52} thickness={5} roundCaps sections={[{ value: (done / slots) * 100, color: 'teal' }, { value: ((ready - done) / slots) * 100, color: 'blue' }].filter(x => x.value > 0)} // tầng 0 bài: không vẽ chấm
                  label={<Text ta="center" size="xs" fw={600}>{i + 1}</Text>} />
                <div><Text fw={600} size="sm" lh={1.3}>{t.name.replace(/^Tầng \d · /, '')}</Text>
                  <Text size="xs" c="dimmed">{ready ? `${ready}/${slots} ô có bài` : 'sắp có'}</Text></div>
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
