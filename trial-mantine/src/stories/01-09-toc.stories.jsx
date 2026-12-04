// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Khung trang/Mục lục trong bài · TableOfContents", tags: ["laptop","monitor"], parameters: { viewport: { options: GROUPS.desktop, start: 'mac14' }, layout: "fullscreen", docs: { description: { component: "**mục lục trong bài** · Mantine: `TableOfContents` · Chỗ xuất hiện: cột phải, kiểu Trang dài · Code: `App.jsx`" } } } };
export const S0 = { name: "Trong trang, đánh dấu viền đỏ", render: R.toc[0].render };
