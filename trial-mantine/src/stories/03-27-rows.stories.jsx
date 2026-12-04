// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Hình/Hàng nhãn → giá trị · Paper + Divider", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "padded", docs: { description: { component: "**hàng nhãn → giá trị** · Mantine: `Paper + Divider` · Chỗ xuất hiện: bài 1.1, 2.5, 3.1a, 3.1b, 3.4a, 3.4b: bảng chọn, các tầng; có kiểu đánh số · Code: `figs.jsx Rows`" } } } };
export const S0 = { name: "Nhãn → giá trị (2.5: chọn effort)", render: R.rows[0].render };
export const S1 = { name: "Đánh số (1.1: 4 tầng cài đặt)", render: R.rows[1].render };
