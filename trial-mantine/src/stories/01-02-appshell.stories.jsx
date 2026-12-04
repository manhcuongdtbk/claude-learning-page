// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Khung trang/Khung trang · AppShell", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "fullscreen", docs: { description: { component: "**khung trang** · Mantine: `AppShell` · Chỗ xuất hiện: bọc cả trang: thanh trên, cột trái, cột phải, thanh đáy · Code: `App.jsx Shell`" } } } };
export const S0 = { name: "Bản đồ học", render: R.appshell[0].render };
export const S1 = { name: "Bài 2.1, kiểu Từng thẻ", render: R.appshell[1].render };
