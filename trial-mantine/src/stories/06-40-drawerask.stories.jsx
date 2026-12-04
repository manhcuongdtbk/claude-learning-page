// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Ngăn và ô tìm/Ngăn Hỏi Claude · Drawer + Textarea", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "padded", docs: { description: { component: "**ngăn Hỏi Claude** · Mantine: `Drawer + Textarea` · Chỗ xuất hiện: nút Hỏi Claude · Code: `App.jsx Ask`" } } } };
export const S0 = { name: "Nội dung ngăn", render: R.drawerask[0].render };
