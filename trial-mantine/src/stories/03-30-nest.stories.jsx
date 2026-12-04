// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Hình/Hộp lồng hộp · Paper lồng Paper", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "padded", docs: { description: { component: "**hộp lồng hộp** · Mantine: `Paper lồng Paper` · Chỗ xuất hiện: bài 1.1: harness bọc model · Code: `figs.jsx Nest`" } } } };
export const S0 = { name: "Harness bọc 3 hộp (1.1)", render: R.nest[0].render };
export const S1 = { name: "1 hộp trong (1.1)", render: R.nest[1].render };
