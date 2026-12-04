// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Bài học/Tiêu đề bài và tiêu đề phần · Title", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "padded", docs: { description: { component: "**tiêu đề bài và tiêu đề phần** · Mantine: `Title` · Chỗ xuất hiện: đầu bài (cấp 1), đầu mỗi phần (cấp 2) · Code: `Lesson.jsx Part`" } } } };
export const S0 = { name: "Trong bài, đánh dấu viền đỏ", render: R.title[0].render };
