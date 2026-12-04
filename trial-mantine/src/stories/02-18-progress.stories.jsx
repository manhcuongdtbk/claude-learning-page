// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Bài học/Thanh tiến độ · Progress", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "padded", docs: { description: { component: "**thanh tiến độ** · Mantine: `Progress` · Chỗ xuất hiện: đầu thẻ (kiểu Từng thẻ); thẻ Học tiếp · Code: `Lesson.jsx, MapView.jsx`" } } } };
export const S0 = { name: "Đầu thẻ", render: R.progress[0].render };
