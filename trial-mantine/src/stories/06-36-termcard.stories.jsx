// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Ngăn và ô tìm/Thẻ nghĩa thuật ngữ · Modal", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "padded", docs: { description: { component: "**thẻ nghĩa thuật ngữ** · Mantine: `Modal` · Chỗ xuất hiện: chọn 1 thuật ngữ trong ô tìm · Code: `App.jsx TermCard`" } } } };
export const S0 = { name: "Thuật ngữ model", render: R.termcard[0].render };
