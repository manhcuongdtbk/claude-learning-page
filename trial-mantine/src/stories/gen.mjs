// Sinh 1 file story cho mỗi dòng của NAMES (Storybook cần tiêu đề và tên story là chữ cố định). Chạy: node src/stories/gen.mjs
import { writeFileSync, readFileSync, readdirSync, unlinkSync } from 'node:fs';
import { NAMES } from './names.mjs';
import { TAGS } from './viewports.mjs';
const GROUP = { table: 'Giới thiệu', terms: 'Giới thiệu', appshell: 'Khung trang', header: 'Khung trang', navbar: 'Khung trang', rail: 'Khung trang', aside: 'Khung trang', footer: 'Khung trang', navlink: 'Khung trang', toc: 'Khung trang', segmented: 'Khung trang',
  title: 'Bài học', typography: 'Bài học', goal: 'Bài học', datalist: 'Bài học', term: 'Bài học', label: 'Bài học', accordion: 'Bài học', progress: 'Bài học', carousel: 'Bài học', cardnav: 'Bài học',
  flow: 'Hình', actorflow: 'Hình', mermaid: 'Hình', compare: 'Hình', checks: 'Hình', template: 'Hình',
  rows: 'Hình', listto: 'Hình', chain: 'Hình', nest: 'Hình', scale: 'Hình', flowfig: 'Hình',
  quiz: 'Tự kiểm tra', alert: 'Tự kiểm tra', checkbox: 'Tự kiểm tra',
  continue: 'Bản đồ học', maptiers: 'Bản đồ học', cell: 'Bản đồ học',
  drawerhelp: 'Ngăn và ô tìm', drawerask: 'Ngăn và ô tìm', spotlight: 'Ngăn và ô tìm', termcard: 'Ngăn và ô tìm' };
const ORDER = ['Giới thiệu', 'Khung trang', 'Bài học', 'Hình', 'Tự kiểm tra', 'Bản đồ học', 'Ngăn và ô tìm'];
// cỡ màn mặc định khi mở story (tên trong .storybook/preview.jsx): phần chỉ có ở 1 loại màn
const VIEW = { header: 'mac14', navbar: 'mac14', aside: 'mac14', toc: 'mac14', segmented: 'mac14', footer: 's23u', rail: 's23u-ngang' };
// loại giao diện của story → chỉ hiện các cỡ màn hợp + tag lọc (phone, tablet, laptop, monitor); mặc định 'all'
const KIND = { navbar: 'desktop', aside: 'desktop', toc: 'desktop', segmented: 'desktop', footer: 'touch', rail: 'short' };
const FULL = new Set(['appshell', 'header', 'navbar', 'aside', 'spotlight', 'toc', 'footer', 'rail']); // vẽ cả trang: cần khung toàn màn
// tên story lấy thẳng từ renders.jsx: mỗi khoá "  k: [" rồi các name: '...'
const R = {}; let cur = null;
for (const line of readFileSync('src/stories/renders.jsx', 'utf8').split('\n')) {
  const m = line.match(/^  (\w+): \[/); if (m) { cur = m[1]; R[cur] = []; }
  if (cur) for (const n of line.matchAll(/name: '([^']+)'/g)) R[cur].push(n[1]);
}
for (const f of readdirSync('src/stories')) if (f.endsWith('.stories.jsx')) unlinkSync('src/stories/' + f);
for (const [k, [m, vi, where, code]] of Object.entries(NAMES)) {
  const names = R[k] || [];
  const desc = `**${vi}** · Mantine: \`${m}\` · Chỗ xuất hiện: ${where} · Code: \`${code}\``;
  const body = names.map((n, i) => `export const S${i} = { name: ${JSON.stringify(n)}, render: R.${k}[${i}].render };`).join('\n');
  // tên file mở đầu bằng số thứ tự nhóm + số thứ tự dòng: Storybook 11 xếp thanh bên theo thứ tự file (storySort trong preview không được đọc, đã thử 04/12)
  const gi = ORDER.indexOf(GROUP[k]), ii = Object.keys(NAMES).indexOf(k);
  writeFileSync(`src/stories/${String(gi).padStart(2, '0')}-${String(ii).padStart(2, '0')}-${k}.stories.jsx`, `// Sinh từ names.js bằng gen.mjs, đừng sửa tay
import { R } from './renders.jsx';
import { GROUPS } from './viewports.mjs';
export default { title: ${JSON.stringify(`${GROUP[k]}/${vi[0].toUpperCase() + vi.slice(1)} · ${m}`.replace(/ \/ /g, ' – ').replace(/(.+?\/.+)\//, '$1 – '))}, tags: ${JSON.stringify(TAGS[KIND[k] || 'all'])}, parameters: { viewport: { options: GROUPS.${KIND[k] || 'all'}${VIEW[k] ? `, start: '${VIEW[k]}'` : ''} }, layout: ${JSON.stringify(FULL.has(k) ? 'fullscreen' : 'padded')}, docs: { description: { component: ${JSON.stringify(desc)} } } } };
${body}
`);
}
console.log('wrote', Object.keys(NAMES).length);
