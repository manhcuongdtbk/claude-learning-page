// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Bài học/Nút Ý trước – Ý tiếp · Button + ActionIcon", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "padded", docs: { description: { component: "**nút Ý trước / Ý tiếp** · Mantine: `Button + ActionIcon` · Chỗ xuất hiện: cuối mỗi thẻ · Code: `Lesson.jsx`" } } } };
export const S0 = { name: "Máy tính", render: R.cardnav[0].render };
export const S1 = { name: "Điện thoại", render: R.cardnav[1].render };
