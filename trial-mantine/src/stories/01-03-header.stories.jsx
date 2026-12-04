// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Khung trang/Thanh trên cùng · AppShell.Header", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all, start: 'mac14' }, layout: "fullscreen", docs: { description: { component: "**thanh trên cùng** · Mantine: `AppShell.Header` · Chỗ xuất hiện: tên trang, nút đổi kiểu đọc, ô tìm, Hỏi Claude, nút ? · Code: `App.jsx`" } } } };
export const S0 = { name: "Trong trang, đánh dấu viền đỏ", render: R.header[0].render };
