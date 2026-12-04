// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Hình/Chuỗi hộp nối mũi tên · Paper + Group", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "padded", docs: { description: { component: "**chuỗi hộp nối mũi tên** · Mantine: `Paper + Group` · Chỗ xuất hiện: bài 1.1, 2.5, 3.1a, 3.4b; màn hẹp xếp dọc · Code: `figs.jsx Chain`" } } } };
export const S0 = { name: "3 hộp, hộp giữa sáng (1.1)", render: R.chain[0].render };
export const S1 = { name: "Có ô mờ cho phần cũ (2.5)", render: R.chain[1].render };
export const S2 = { name: "2 chiều (3.4b)", render: R.chain[2].render };
