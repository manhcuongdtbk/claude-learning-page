// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Tự kiểm tra/Hộp báo đúng – sai · Alert", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "padded", docs: { description: { component: "**hộp báo đúng / sai** · Mantine: `Alert` · Chỗ xuất hiện: sau khi chấm điểm; báo câu chưa chọn · Code: `Lesson.jsx Quiz`" } } } };
export const S0 = { name: "Đúng / sai / chưa chọn", render: R.alert[0].render };
