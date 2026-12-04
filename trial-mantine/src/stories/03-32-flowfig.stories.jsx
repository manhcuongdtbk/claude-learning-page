// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Hình/Hình luồng 6 bài · Paper + icon mũi tên", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "padded", docs: { description: { component: "**hình luồng 6 bài** · Mantine: `Paper + icon mũi tên` · Chỗ xuất hiện: thẻ 2 của bài 1.1, 2.5, 3.1a, 3.1b, 3.4a, 3.4b (mở rộng sơ đồ của bài 2.1) · Code: `figs.jsx FlowFig`" } } } };
export const S0 = { name: "Bài 1.1, bước 2", render: R.flowfig[0].render };
export const S1 = { name: "Bài 2.5, bước 2 (chip context)", render: R.flowfig[1].render };
export const S2 = { name: "Bài 3.1a, bước 2 (chip context)", render: R.flowfig[2].render };
export const S3 = { name: "Bài 3.1b, bước 2 (Artifact, Người xem)", render: R.flowfig[3].render };
export const S4 = { name: "Bài 3.4a, bước 2", render: R.flowfig[4].render };
export const S5 = { name: "Bài 3.4b, bước 2", render: R.flowfig[5].render };
