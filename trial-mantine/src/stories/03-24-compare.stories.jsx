// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Hình/Khối so sánh ✗ – ✓ · SimpleGrid + Paper", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "padded", docs: { description: { component: "**khối so sánh ✗ / ✓** · Mantine: `SimpleGrid + Paper` · Chỗ xuất hiện: ý 1, 3, 4 của bài 2.1; 6 bài khác dùng cả kiểu không ✓/✗ · Code: `lib.jsx Compare`" } } } };
export const S0 = { name: "Giao mơ hồ / có tiêu chí", render: R.compare[0].render };
export const S1 = { name: "Chỉ có lời / có bằng chứng", render: R.compare[1].render };
