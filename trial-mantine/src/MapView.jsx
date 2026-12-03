import { Stack, Title, Text, Card, Group, Button, Progress, Timeline, NavLink, Badge, Paper, SimpleGrid, Container } from '@mantine/core';
import { IconPlayerPlay, IconCircleCheck } from '@tabler/icons-react';
import { slidesOf } from './Lesson.jsx';

export const TRIAL = ['giao-viec']; // bài đã chuyển sang bản thử

export function tierStats(D, st) {
  const byId = Object.fromEntries(D.lessons.map(l => [l.id, l]));
  return D.map.tiers.map(t => {
    const ls = t.slots.flatMap(s => s.lessons).map(i => byId[i]).filter(l => l && l.status === 'ready');
    return { t, ready: ls.length, done: ls.filter(l => st.done[l.id]).length, slots: t.slots.length };
  });
}

export default function MapView({ D, st, wide }) {
  const byId = Object.fromEntries(D.lessons.map(l => [l.id, l]));
  const last = byId[st.last && TRIAL.includes(st.last) ? st.last : TRIAL[0]];
  const pos = st.pos[last.id] || 0, total = slidesOf(last).length;
  const stats = tierStats(D, st);
  return (
    <Container size={wide ? 1280 : 900} px="md" py="md">
      <Stack gap="xl">
        <Card withBorder padding="lg" radius="md">
          <Text size="sm" c="dimmed">Học tiếp</Text>
          <Title order={3} mt={4}>Bài {last.no}: {last.title}</Title>
          <Progress value={((pos + 1) / total) * 100} size="sm" mt="sm" aria-label="Tiến độ trong bài" />
          <Group justify="space-between" mt="sm">
            <Text size="sm" c="dimmed">Thẻ {pos + 1}/{total}</Text>
            <Button component="a" href={'#bai-' + last.id} leftSection={<IconPlayerPlay size={16} />}>Học tiếp</Button>
          </Group>
        </Card>
        <div>
          <Title order={2}>Bản đồ học</Title>
          <Text c="dimmed" size="sm" mt={4}>Học từ trên xuống: tầng 1 là nền, tầng 2 dùng cho mọi AI, tầng 3 là nút bấm của từng AI (mau cũ), tầng 4 là việc thật, tầng 5 là tự cải tiến.</Text>
        </div>
        <Timeline active={-1} bulletSize={28} lineWidth={2}>
          {stats.map(({ t, ready, done, slots }, i) => (
            <Timeline.Item key={t.id} bullet={<Text size="sm">{i + 1}</Text>}
              title={<Group justify="space-between" gap="xs"><Text fw={500}>{t.name}</Text><Text size="sm" c="dimmed">{done}/{ready} bài đã học · {ready}/{slots} ô có bài</Text></Group>}>
              <Text size="sm" c="dimmed">{t.note}</Text>
              <Progress value={ready ? (done / ready) * 100 : 0} size="xs" mt={6} mb="xs" aria-label={`Tiến độ ${t.name}`} />
              <SimpleGrid cols={{ base: 1, sm: 2, xl: wide ? 3 : 2 }} spacing={0}>
                {t.slots.map(s => {
                  const ls = s.lessons.map(x => byId[x]).filter(l => l && l.status === 'ready');
                  if (!ls.length) return <NavLink key={s.code} disabled label={`${s.code} ${s.title}`} description="sắp có" />;
                  return ls.map(l => (
                    <NavLink key={l.id} href={TRIAL.includes(l.id) ? '#bai-' + l.id : undefined} disabled={!TRIAL.includes(l.id)}
                      label={`${s.code} ${l.title === s.title ? s.title : l.title}`}
                      description={!TRIAL.includes(l.id) ? 'chưa chuyển sang bản thử' : undefined}
                      rightSection={st.done[l.id] ? <IconCircleCheck size={18} color="var(--mantine-primary-color-filled)" aria-label="đã học" /> : undefined} />));
                })}
              </SimpleGrid>
            </Timeline.Item>))}
        </Timeline>
        <div>
          <Title order={3} mb="xs">2 trục đi qua mọi tầng</Title>
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
            {D.map.axes.map(a => <Paper key={a.name} withBorder p="md" radius="md"><Text fw={500}>{a.name}</Text><Text size="sm" c="dimmed" mt={4}>{a.note}</Text><Text size="xs" c="dimmed" mt={6}>sắp có</Text></Paper>)}
          </SimpleGrid>
        </div>
      </Stack>
    </Container>);
}
