// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Hình/Khối danh sách phép kiểm · Paper + List", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "padded", docs: { description: { component: "**khối danh sách phép kiểm** · Mantine: `Paper + List` · Chỗ xuất hiện: ý 2 của bài 2.1 · Code: `lib.jsx Checks`" } } } };
export const S0 = { name: "Phép kiểm", render: R.checks[0].render };
