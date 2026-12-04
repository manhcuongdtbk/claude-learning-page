// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Giới thiệu/Thuật ngữ Storybook · Table", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "padded", docs: { description: { component: "**thuật ngữ Storybook** · Mantine: `Table` · Chỗ xuất hiện: trang thứ 2 của Storybook · Code: `stories/names.mjs TERMS`" } } } };
export const S0 = { name: "Tất cả", render: R.terms[0].render };
