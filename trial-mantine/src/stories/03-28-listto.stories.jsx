// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Hình/Danh sách → kết quả · Paper + List", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "padded", docs: { description: { component: "**danh sách → kết quả** · Mantine: `Paper + List` · Chỗ xuất hiện: bài 2.5 (hạn mức tụt nhanh), 3.1a (memory ghi gì) · Code: `figs.jsx ListTo`" } } } };
export const S0 = { name: "Có 1 dòng kết quả (2.5)", render: R.listto[0].render };
export const S1 = { name: "Có dòng phụ (3.1a)", render: R.listto[1].render };
