// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Ngăn và ô tìm/Ô tìm thuật ngữ · Spotlight", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "fullscreen", docs: { description: { component: "**ô tìm thuật ngữ** · Mantine: `Spotlight` · Chỗ xuất hiện: Ctrl/⌘ + K, nút kính lúp, bấm thuật ngữ · Code: `App.jsx`" } } } };
export const S0 = { name: "Ô tìm tự mở", render: R.spotlight[0].render };
