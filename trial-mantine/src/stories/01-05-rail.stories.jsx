// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Khung trang/Thanh dọc bên trái (màn thấp) · AppShell.Navbar", tags: ["phone","tablet"], parameters: { viewport: { options: GROUPS.short, start: 's23u-ngang' }, layout: "fullscreen", docs: { description: { component: "**thanh dọc bên trái (màn thấp)** · Mantine: `AppShell.Navbar` · Chỗ xuất hiện: điện thoại/tablet xoay ngang (màn thấp, cao ≤ 500px) · Code: `App.jsx TabBtn`" } } } };
export const S0 = { name: "Trong trang, đánh dấu viền đỏ", render: R.rail[0].render };
