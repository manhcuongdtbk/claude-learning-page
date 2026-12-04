// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Tự kiểm tra/Câu hỏi tự kiểm tra · Radio.Group + Radio.Card", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "padded", docs: { description: { component: "**câu hỏi tự kiểm tra** · Mantine: `Radio.Group + Radio.Card` · Chỗ xuất hiện: phần Tự kiểm tra · Code: `Lesson.jsx Quiz`" } } } };
export const S0 = { name: "Chưa làm", render: R.quiz[0].render };
