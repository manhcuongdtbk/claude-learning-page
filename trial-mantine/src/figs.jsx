import { Paper, Text, Stack, Group, SimpleGrid, List, Box, Center, ThemeIcon, Divider } from '@mantine/core';
import { useElementSize } from '@mantine/hooks';
import { IconArrowRight, IconArrowDown, IconArrowsLeftRight, IconArrowsUpDown, IconPointFilled, IconRepeat, IconX } from '@tabler/icons-react';
import { Actor, Arrow, Compare } from './lib.jsx';

/* Hình của 6 bài còn lại (CPB-102 đợt 1b), dựng theo khuôn bài 2.1. Người dùng duyệt wireframe 05/12/2026:
   khuôn 2.1 (hộp + mũi tên, so sánh 2 khối, danh sách → kết quả, hàng đánh số) + 4 biến thể
   (so sánh không ✓/✗, hàng nhãn → giá trị, chuỗi hộp + thang 5 mức, hình luồng có chip context / hộp Artifact). */

const DIM = 'var(--mantine-color-dimmed)';
const Sm = ({ children, ...p }) => <Text size="sm" {...p}>{children}</Text>;

/* Hàng: nhãn → giá trị (cột phải đậm vừa) hoặc đánh số như mẫu giao việc 2.1. Màn hẹp: giá trị xuống dòng dưới nhãn. */
export function Rows({ items, num }) {
  return (
    <Paper withBorder radius="md">
      {items.map(([k, v, hint], i) => (
        <Box key={k}>
          {i > 0 && <Divider />}
          <Group wrap="nowrap" align="flex-start" gap="sm" p="sm">
            {num && <ThemeIcon variant="light" radius="xl" size="md" aria-hidden>{i + 1}</ThemeIcon>}
            <Group gap={4} justify="space-between" flex={1} align="baseline" wrap="wrap" mt={num ? 2 : 0}>
              <Sm>{k}{hint && <Text span size="sm" c="dimmed"> · {hint}</Text>}</Sm>
              {v && <Sm fw={500}>{v}</Sm>}
            </Group>
          </Group>
        </Box>))}
    </Paper>);
}

/* Danh sách → kết quả (khuôn Checks của 2.1, nhận dữ liệu) */
export function ListTo({ list, res, sub }) {
  return (
    <Paper withBorder p="sm" radius="md">
      <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="sm">
        <List size="sm" spacing={4} icon={<Center w={20}><IconPointFilled size={12} color={DIM} /></Center>} center>
          {list.map(x => <List.Item key={x}>{x}</List.Item>)}
        </List>
        <Group gap="sm" wrap="nowrap" align="center">
          <Box flex="none" lh={0} hiddenFrom="xs"><IconArrowDown size={20} color={DIM} aria-hidden /></Box>
          <Box flex="none" lh={0} visibleFrom="xs"><IconArrowRight size={20} color={DIM} aria-hidden /></Box>
          <div><Sm fw={500}>{res}</Sm>{sub && <Sm c="dimmed">{sub}</Sm>}</div>
        </Group>
      </SimpleGrid>
    </Paper>);
}

/* Chuỗi hộp + mũi tên (hộp Actor, mũi tên Arrow của hình luồng 2.1). '>' một chiều, '<>' hai chiều. Ô "cũ" (dim) = nền xám, chữ thường:
   không dùng mờ (opacity) hay chữ dimmed vì tương phản < 4,5:1 (axe, CPB-102 đợt 2); không dùng nét đứt (D8: nét đứt chỉ cho vòng lặp).
   Khung hẹp (< 300px, hoặc < 420px mà nhiều hơn 3 hộp) thì xếp dọc. */
export function Chain({ nodes, note, label }) {
  const { ref, width } = useElementSize(); const n = nodes.filter(x => typeof x !== 'string').length;
  const v = width > 0 && (width < 300 || (n > 3 && width < 420));
  const els = nodes.map((x, i) => typeof x === 'string'
    ? <Box key={i} flex="none">{x === '<>' ? <Center>{v ? <IconArrowsUpDown size={22} color={DIM} aria-hidden /> : <IconArrowsLeftRight size={22} color={DIM} aria-hidden />}</Center> : <Arrow fwd vertical={v} />}</Box>
    : <Actor key={i} on={x.on} ta="center" flex={1} miw={0} bg={x.dim ? 'var(--mantine-color-default-hover)' : undefined}><Sm>{x.t}</Sm>{x.sub && <Sm c="dimmed">{x.sub}</Sm>}</Actor>);
  return (
    <Paper withBorder p="sm" radius="md" ref={ref} aria-label={label}>
      {v ? <Stack gap={6}>{els}</Stack> : <Group gap={6} wrap="nowrap" align="center">{els}</Group>}
      {note && <Sm c="dimmed" ta="center" mt="xs">{note}</Sm>}
    </Paper>);
}

/* Hộp lồng hộp: như Harness bọc Model ở hình 2.1 */
export function Nest({ outer, inner, note }) {
  return (
    <Actor on>
      <Sm ta="center" mb={6}>{outer}</Sm>
      <SimpleGrid cols={inner.length} spacing={6}>
        {inner.map(x => <Actor key={x.t} ta="center" miw={0}><Sm>{x.t}</Sm>{x.sub && <Sm c="dimmed">{x.sub}</Sm>}</Actor>)}
      </SimpleGrid>
      {note && <Sm ta="center" mt={6}>{note}</Sm>}{/* không dùng dimmed: trên nền xanh nhạt chỉ đạt 3,99:1 (axe, CPB-102 đợt 2) */}
    </Actor>);
}

/* Thang 5 mức effort: 5 hộp cùng hàng, mức mặc định sáng; màn hẹp xuống 2 hàng (3 + 2) */
export function Scale({ levels, on, note }) {
  return (
    <Paper withBorder p="sm" radius="md">
      <SimpleGrid cols={{ base: 3, xs: levels.length }} spacing={6}>
        {levels.map(x => <Actor key={x} on={x === on} ta="center" p={6}><Sm>{x}</Sm></Actor>)}
      </SimpleGrid>
      <Group gap={6} mt="xs" wrap="nowrap" align="flex-start"><Box flex="none" lh={0} mt={2}><IconArrowRight size={18} color={DIM} aria-hidden /></Box><Sm c="dimmed">{note}</Sm></Group>
    </Paper>);
}

/* So sánh có thêm chú thích dưới 2 khối */
const Pair = ({ note, ...p }) => <Stack gap={6}><Compare {...p} />{note && <Sm c="dimmed">{note}</Sm>}</Stack>;

/* Kho hình theo tên (khoá `fig` của mục trong data.json) */
const c = (l, r, o = {}) => () => <Pair left={l} right={r} {...o} />;
export const FIGS6 = {
  // 1.1
  model: () => <Chain label="Model đọc chữ và ảnh, viết ra chữ" nodes={[{ t: 'chữ, ảnh' }, '>', { t: 'Model', on: true }, '>', { t: 'chữ' }]} note="kiến thức dừng ở 1 mốc: knowledge cutoff" />,
  harness: () => <Nest outer="Harness: phần app bọc quanh" inner={[{ t: 'context', sub: 'hướng dẫn, bộ nhớ' }, { t: 'Model' }, { t: 'tool' }]} note="Model xin dùng tool; harness chạy tool thật" />,
  car: () => <Nest outer="Harness = cả chiếc xe" inner={[{ t: 'Model', sub: '= động cơ' }]} />,
  why: c({ tag: 'ít khi là', say: 'Claude nói “không làm được”', out: 'vì model kém' }, { tag: 'thường là', say: 'Claude nói “không làm được”', out: 'vì chỗ đó thiếu tool hoặc quyền' }),
  layers: () => <Rows num items={[['Tài khoản (account)'], ['Project'], ['Thiết bị: máy chạy app Claude', '', 'quyền điều khiển máy, đăng nhập trình duyệt; áp khi chat dùng máy này'], ['Từng chat', '', 'model, effort']]} />,
  // 2.5
  effort: () => <Scale levels={['Low', 'Medium', 'High', 'xhigh', 'Max']} note="sang phải: kỹ hơn, chậm hơn, tốn hạn mức hơn" />,
  swap: c({ tag: 'model mới', say: 'Medium hoặc Low', out: 'thường làm tốt bằng hoặc hơn' }, { tag: 'model cũ', say: 'High hoặc Max', out: 'tốn hạn mức hơn' }, { neutral: true, note: 'Thường vậy, không phải luôn luôn.' }),
  limits: c({ tag: 'hạn mức 5 giờ', say: 'tính từ tin nhắn đầu tiên' }, { tag: 'hạn mức tuần', say: 'đặt lại vào giờ cố định' }, { neutral: true, note: 'Dùng chung cho claude.ai, Claude Code và app máy tính.' }),
  fast: () => <ListTo list={['chat dài', 'việc phức tạp', 'tool, connector', 'model, effort cao']} res="hạn mức tụt nhanh hơn" />,
  mcp: () => <Chain label="Harness nối MCP, MCP nối các app" nodes={[{ t: 'Harness' }, '<>', { t: 'MCP', on: true }, '<>', { t: 'Drive, Jira, Notion', sub: 'mỗi app 1 connector' }]} note="cùng 1 chuẩn cắm, như cổng USB-C" />,
  compact: () => <Chain label="Context gần đầy: phần cũ thành bản tóm tắt, tin mới giữ nguyên" nodes={[{ t: 'phần cũ', dim: true }, '>', { t: 'bản tóm tắt', on: true }, { t: 'tin mới', sub: 'giữ nguyên' }]} note="khi context window gần đầy" />,
  pick: () => <Rows items={[['Học, thảo luận', 'High'], ['Lập trình dài', 'xhigh'], ['Việc lặt vặt', 'Medium'], ['Sai là trả giá đắt', 'Max']]} />,
  // 3.1a
  where3: () => <Rows items={[['Tài khoản: mọi chat', 'Instructions for Claude'], ['Project: chỉ chat trong project', 'project instructions, file project']]} />,
  memtopics: () => <ListTo list={['vai trò, công việc', 'người và nơi chốn', 'cách giao tiếp', 'chi tiết dự án']} res="Claude ghi ngay khi chat" sub="bạn xem, sửa, xoá từng mục" />,
  memsplit: c({ tag: 'chat trong project A', say: 'memory của project B', out: 'không đọc' }, { tag: 'chat trong project A', say: 'memory tài khoản + memory project A', out: 'đọc' }),
  rag: () => <Chain label="Nhiều file, Claude tìm đoạn liên quan đưa vào context" nodes={[{ t: 'nhiều file' }, '>', { t: 'tìm đoạn liên quan', on: true }, '>', { t: 'context' }]} note="sức chứa tới ×10 (gói trả phí)" />,
  decide: () => <Rows items={[['Luật cho mọi việc', 'Instructions for Claude'], ['Luật của 1 việc', 'project instructions'], ['Tài liệu', 'file project'], ['Điều về bạn', 'memory'], ['Việc dở dang', 'chỗ để việc']]} />,
  // 3.1b
  kinds4: c({ tag: 'làm từ template', say: 'Docs, Slides, Sheets, Design', out: 'bạn sửa thẳng, nhiều loại xuất file' }, { tag: 'trang tự dựng', say: 'trang web nhỏ, công cụ, bài học', out: 'tương tác được, nhờ Claude sửa' }, { neutral: true }),
  who4: c({ tag: 'Anyone with the link', say: 'ai có link cũng mở, đa số không cần đăng nhập', out: 'không góp ý được' }, { tag: 'mời qua email', say: 'chỉ người được mời, đăng nhập đúng email', out: 'Commenter, Can edit: góp ý được' }),
  login4: () => <Rows items={[['Trang tự dựng', 'đa số không cần đăng nhập'], ['Docs, Sheets', 'phải đăng nhập, chỉ xem'], ['Ô hỏi Claude', '✕ người ngoài: không chạy'], ['Dùng connector', '✕ người ngoài: không chạy']]} />,
  decide4: () => <Rows items={[['Tài liệu đọc, góp ý', 'Docs'], ['Trình chiếu', 'Slides'], ['Bảng điền, tính', 'Sheets'], ['Ấn phẩm, giao diện', 'Design'], ['Công cụ tương tác', 'trang tự dựng']]} />,
  // 3.4a
  two5: c({ tag: 'built-in browser', say: 'trong app Claude trên máy tính', out: 'không cần cài; đăng nhập riêng, tách khỏi Chrome' }, { tag: 'Claude in Chrome', say: 'trong Chrome của bạn', out: 'dùng trang đang mở, tài khoản sẵn có; phải cài thêm' }, { neutral: true }),
  pick5: () => <Rows items={[['Giao hẳn phần web, bạn làm việc khác', 'built-in browser'], ['Trang chỉ đăng nhập trong Chrome', 'Claude in Chrome'], ['Nhiều chat cùng cần, app máy tính đóng', 'Claude in Chrome']]} />,
  cost5: c({ tag: 'chat thường', say: 'tốn ít hơn' }, { tag: 'làm trên trình duyệt', say: 'tốn nhiều hơn, không theo tỉ lệ' }, { neutral: true, note: 'Cả 2 trừ vào 1 hạn mức chung.' }),
  read5: c({ tag: 'đọc chữ trên trang', say: 'rẻ', out: 'dùng khi cần nội dung' }, { tag: 'chụp màn hình', say: 'đắt hơn', out: 'dùng khi cần nhìn bố cục' }, { neutral: true }),
  // 3.4b
  dir6: () => <Chain label="Gửi: chat sang app; lưu: app về chat" nodes={[{ t: 'chat với Claude' }, '<>', { t: 'app đã kết nối' }]} note="gửi: chat → app · lưu: app → chat" />,
  where6: c({ tag: 'không chạy', say: 'chat ẩn danh, scheduled task, điều khiển từ xa', out: 'không gửi, lưu file được' }, { tag: 'chạy được', say: 'chat trên web, app máy tính, app điện thoại, Claude Code', out: 'gửi, lưu file được' }),
  app6: () => <Rows items={[['App trong danh bạ connector, hỗ trợ file', 'gửi, lưu file được'], ['Connector bạn tự thêm', 'không gửi, lưu file được']]} />,
  ask6: c({ tag: 'lần đầu tới mỗi app', say: 'luôn hỏi bạn, kể cả ở chế độ Auto' }, { tag: 'các lần sau', say: 'tuỳ quyền của tool' }, { neutral: true }),
  keep6: () => <Chain label="File đi từ chat qua máy chủ Anthropic sang app" nodes={[{ t: 'chat' }, '>', { t: 'máy chủ Anthropic', on: true }, '>', { t: 'app' }]} note="giữ tạm 1 bản sao đã mã hoá · xoá chat, file vẫn còn" />,
  check6: () => <Rows num items={[['Tự xem file trước'], ['Nói rõ tên file, thư mục đích'], ['Gửi xong, mở app kiểm lại']]} />,
};

/* ---------- hình luồng bấm từng bước cho 6 bài (mở rộng hình 2.1, cùng Actor/Arrow) ----------
   Khoá sáng (hl) giữ nguyên tên của hình SVG cũ: you, h, m, t, a1–a6, ctx, res, loop, lim, ins, pins, pfile, mem, other, art, view, a2b, a2c. */
export const FLOWS = {
  loop: { tool: 'tool tìm web' },
  loop5: { tool: 'trình duyệt' },
  loop6: { tool: 'Google Drive' },
  cost: { tool: 'tool, connector', ctx: [['lịch sử chat'], ['file'], ['hướng dẫn'], ['kết quả tool', 'res']], loop: 'lặp bước ② → ⑤ tới khi đủ thông tin', lim: 'Mọi token của mọi vòng trừ vào hạn mức 5 giờ và hạn mức tuần' },
  ctx3: { ctx: [['Instructions for Claude', 'ins'], ['project instructions', 'pins'], ['file project', 'pfile'], ['memory project + tài khoản', 'mem']], other: 'memory của project khác: không đọc' },
  share4: { share: true },
};
export function FlowFig({ name, hl }) {
  const F = FLOWS[name]; const h = new Set(hl || []); const { ref, width } = useElementSize();
  const narrow = width > 0 && width < 560; const v = width > 0 && width < 300;
  const you = <Actor on={h.has('you')} ta="center" flex={1} miw={0}><Sm>Bạn</Sm></Actor>;
  const harness = (
    <Actor on={h.has('h')} flex={F.ctx ? 2.4 : 1.2} miw={0}>
      <Stack gap={6}>
        <Sm ta="center">Harness</Sm>
        {F.ctx && (
          <Paper withBorder p={6} radius="md" bg={h.has('ctx') ? 'var(--mantine-primary-color-light)' : undefined}>
            <Text size="sm" c={h.has('ctx') ? undefined : 'dimmed'} ta="center" mb={4}>context gửi model</Text>
            <SimpleGrid cols={width > 0 && width < 420 ? 1 : 2} spacing={4}>
              {F.ctx.map(([t, k]) => <Actor key={t} on={k && h.has(k)} p={4} ta="center" miw={0}><Text size="sm">{t}</Text></Actor>)}
            </SimpleGrid>
          </Paper>)}
        <Arrow fwd={h.has('a2')} back={h.has('a2b') || (!F.share && h.has('a3'))} vertical />
        <Actor on={h.has('m')} ta="center"><Sm>Model</Sm></Actor>
      </Stack>
    </Actor>);
  const tool = F.tool && <Actor on={h.has('t')} ta="center" flex={1} miw={0}><Sm>{F.tool}</Sm></Actor>;
  const ar = (f, b) => <Box flex="none"><Arrow fwd={h.has(f)} back={b && h.has(b)} vertical={v} /></Box>;
  let body;
  if (F.share) {
    const art = <Actor on={h.has('art')} ta="center" flex={1} miw={0}><Sm>Artifact</Sm><Text size="sm" c={h.has('a3') || h.has('art') ? undefined : 'dimmed'} fw={h.has('a3') ? 500 : 400}>Bạn bấm Share</Text></Actor>;
    const view = <Actor on={h.has('view')} ta="center" flex={1} miw={0}><Sm>Người xem</Sm></Actor>;
    const sa = (a, b) => <Box flex="none"><Arrow fwd={h.has(a) || h.has(b)} /></Box>; // 3.1b: a5 cùng chiều a1, a6 cùng chiều a4 (như hình SVG cũ)
    const row2 = <Group gap={6} wrap="nowrap" align="center">{art}{sa('a4', 'a6')}{view}</Group>;
    body = narrow
      ? <Stack gap={6}><Group gap={6} wrap="nowrap" align="center">{you}{sa('a1', 'a5')}{harness}</Group><Center><Arrow fwd={h.has('a2c')} vertical /></Center>{row2}</Stack>
      : <Group gap={6} wrap="nowrap" align="center">{you}{sa('a1', 'a5')}{harness}{ar('a2c')}{art}{sa('a4', 'a6')}{view}</Group>;
  } else if (v) {
    body = <Stack gap={6}>{you}<Arrow vertical fwd={h.has('a1')} back={h.has('a6')} />{harness}{tool && <><Arrow vertical fwd={h.has('a4')} back={h.has('a5')} />{tool}</>}</Stack>;
  } else if (narrow && F.ctx && tool) {
    /* màn hẹp + hình có chip context (bài 2.5): Harness rộng nên tool xuống dưới Harness, như hình SVG cũ */
    body = <Stack gap={6}><Group gap={6} wrap="nowrap" align="center">{you}{ar('a1', 'a6')}{harness}</Group>
      <Group gap={6} wrap="nowrap"><Box flex={1} /><Box w={22} /><Stack gap={6} flex={2.4} miw={0}><Arrow vertical fwd={h.has('a4')} back={h.has('a5')} />{tool}</Stack></Group></Stack>;
  } else {
    body = <Group gap={6} wrap="nowrap" align="center">{you}{ar('a1', 'a6')}{harness}{tool && <>{ar('a4', 'a5')}{tool}</>}</Group>;
  }
  return (
    <Stack gap={6} ref={ref} aria-label="Sơ đồ các bước; phần sáng là phần của bước đang xem">
      {body}
      {F.loop && <Group gap={6} justify="center" c={h.has('loop') ? undefined : 'dimmed'}>{/* chữ sáng dùng màu chữ thường + đậm vừa: màu nhấn trên nền tối chỉ 3,09:1 (axe, CPB-102 đợt 2) */}<IconRepeat size={16} color={h.has('loop') ? 'var(--mantine-primary-color-filled)' : undefined} aria-hidden /><Text size="sm" fw={h.has('loop') ? 500 : 400}>{F.loop}</Text></Group>}
      {F.other && <Actor on={h.has('other')} p={6}><Group gap={6} justify="center" wrap="nowrap"><IconX size={16} color="var(--mantine-color-red-filled)" aria-hidden /><Sm c={h.has('other') ? undefined : 'dimmed'}>{F.other}</Sm></Group></Actor>}
      {F.lim && <Actor on={h.has('lim')} p={6}><Sm ta="center">{F.lim}</Sm></Actor>}
    </Stack>);
}

/* ---------- "Xem cả N bước trong 1 hình": chữ Mermaid của 6 bài (cùng kiểu seq21 của 2.1) ---------- */
export const SEQS = {
  seq: `sequenceDiagram
  participant B as Bạn
  participant H as Harness
  participant M as Model
  participant T as tool tìm web
  B->>H: ① câu hỏi
  H->>M: ② câu hỏi + hướng dẫn, bộ nhớ, tool
  loop có thể lặp nhiều lần
    M->>H: ③ xin chạy tool tìm web
    H->>T: ④ chạy tool
    T-->>H: kết quả
    H->>M: ⑤ kết quả
  end
  M->>H: ⑤ câu trả lời
  H-->>B: ⑥ câu trả lời`,
  seq2: `sequenceDiagram
  participant B as Bạn
  participant H as Harness
  participant M as Model
  participant T as tool
  B->>H: ① 1 tin nhắn
  loop lặp tới khi đủ thông tin
    H->>M: ② cả gói context
    Note over M: ③ nghĩ theo effort
    M->>H: ④ xin chạy tool
    H->>T: ⑤ chạy tool
    T-->>H: kết quả vào context
  end
  M->>H: ⑥ câu trả lời
  H-->>B: ⑥ câu trả lời
  Note over B,T: mọi token của mọi vòng trừ vào hạn mức`,
  seq3: `sequenceDiagram
  participant B as Bạn
  participant H as Harness
  participant M as Model
  B->>H: ① tin nhắn trong project
  Note over H,M: ② Instructions for Claude
  Note over H,M: ③ project instructions + file
  Note over H,M: ④ memory project + tài khoản
  H->>M: ⑤ cả gói context
  Note over M: ⑤ ghi memory (nếu có)
  M-->>H: ⑤ câu trả lời
  H-->>B: ⑥ câu trả lời`,
  seq4: `sequenceDiagram
  participant B as Bạn
  participant H as Harness
  participant M as Model
  participant A as Artifact
  participant V as Người xem
  B->>H: ① nhờ làm
  H->>M: ② yêu cầu
  M-->>H: ② nội dung
  H->>A: ② lưu thành artifact
  B->>A: ③ bấm Share
  V->>A: ④ mở link
  B->>H: ⑤ nhờ sửa
  H->>M: ⑤ yêu cầu sửa
  M-->>H: ⑤ nội dung mới
  H->>A: ⑤ đăng bản mới, cùng link
  V->>A: ⑥ mở lại link cũ`,
  seq5: `sequenceDiagram
  participant B as Bạn
  participant H as Harness
  participant M as Model
  participant T as trình duyệt
  B->>H: ① việc trên web
  H->>M: ② việc + tool trình duyệt
  loop lặp tới khi xong việc
    M->>H: ③ xin mở trang, đọc chữ
    H->>T: ④ điều khiển trình duyệt
    T-->>H: chữ trên trang
    H->>M: ⑤ chữ trang
  end
  M->>H: ⑤ câu trả lời
  H-->>B: ⑥ kết quả`,
  seq6: `sequenceDiagram
  participant B as Bạn
  participant H as Harness
  participant M as Model
  participant T as Google Drive
  B->>H: ① gửi file lên Drive
  H->>M: ② việc + tool connector
  M->>H: ③ xin tạo file trên Drive
  H-->>B: ④ lần đầu: hỏi bạn
  B->>H: ④ đồng ý
  H->>T: ⑤ gửi file qua connector
  T-->>H: tên file, link
  H->>M: ⑥ kết quả
  M->>H: ⑥ câu trả lời
  H-->>B: ⑦ file đã nằm trong Drive`,
};
