// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Giới thiệu/Bảng tên thành phần · Table", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "padded", docs: { description: { component: "**bảng tên thành phần** · Mantine: `Table` · Chỗ xuất hiện: trang đầu của Storybook · Code: `stories/renders.jsx`" } } } };
export const S0 = { name: "Tất cả", render: R.table[0].render };
