// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: "Hình/Sơ đồ Bạn – Harness – tool · Paper + icon mũi tên", tags: ["phone","tablet","laptop","monitor"], parameters: { viewport: { options: GROUPS.all }, layout: "padded", docs: { description: { component: "**sơ đồ Bạn – Harness – tool** · Mantine: `Paper + icon mũi tên` · Chỗ xuất hiện: trong hình luồng · Code: `lib.jsx ActorFlow`" } } } };
export const S0 = { name: "Bước 1 (Bạn → Harness)", render: R.actorflow[0].render };
export const S1 = { name: "Bước 4 (Harness → tool)", render: R.actorflow[1].render };
