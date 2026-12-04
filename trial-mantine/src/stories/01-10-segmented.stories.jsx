// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Khung trang/Công tắc chọn kiểu · SegmentedControl", tags: ["laptop","monitor"], parameters: { viewport: { options: GROUPS.desktop, start: 'mac14' }, layout: "padded", docs: { description: { component: "**công tắc chọn kiểu** · Mantine: `SegmentedControl` · Chỗ xuất hiện: thanh trên cùng, máy tính: Trang dài | Từng thẻ · Code: `App.jsx, MapView.jsx`" } } } };
export const S0 = { name: "Kiểu đọc", render: R.segmented[0].render };
