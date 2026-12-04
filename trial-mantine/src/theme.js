import { createTheme, Title, Drawer as MDrawer, Alert } from '@mantine/core';

/* Theme Mantine mặc định, chỉ đổi 4 thứ (3 thứ người dùng chọn + con trỏ bàn tay) (CPB-103, 03/12):
   - màu xanh chính đậm hơn 1 bậc (blue.8) để chữ trắng trên nút và link đạt tương phản 4.5:1;
   - tiêu đề đậm 600, cỡ giống mantine.dev (h1 40px, h2 26px trên màn rộng; nhỏ dần trên điện thoại);
   - tiêu đề màu "bright" (trắng ở nền tối, đen ở nền sáng) như mantine.dev. */
export const theme = createTheme({
  cursorType: 'pointer', // Mantine mặc định 'default': chữ bấm được (thuật ngữ, checkbox, radio) không hiện bàn tay
  primaryShade: { light: 8, dark: 8 },
  headings: { fontWeight: '600', sizes: {
    h1: { fontSize: 'clamp(1.5rem, min(1.25rem + 2vw, 1rem + 4vh), 2.5rem)', lineHeight: '1.3' }, // điện thoại xoay ngang (thấp) không bị tiêu đề chiếm hết màn
    h2: { fontSize: 'clamp(1.25rem, min(1.2rem + 0.8vw, 1rem + 2vh), 1.625rem)', lineHeight: '1.35' } } },
  components: {
    Title: Title.extend({ defaultProps: { c: 'bright' } }),
    // tiêu đề ngăn trượt (Cách dùng trang, Hỏi Claude) theo cùng quy tắc tiêu đề
    Drawer: MDrawer.extend({ styles: { title: { fontWeight: 600, color: 'var(--mantine-color-bright)' } } }),
    // tiêu đề Alert nền nhạt: màu Mantine mặc định chỉ đạt 3.8:1 (xanh lá) và 2.68:1 (vàng) ở nền sáng (axe, CPB-104) → dùng màu chữ thường; viền và icon vẫn giữ màu
    Alert: Alert.extend({ styles: { title: { color: 'var(--mantine-color-text)' } } }),
  },
});
/* Chữ phụ (dimmed) mặc định của Mantine dưới chuẩn tương phản 4.5:1 (nền tối 4.04, trên khung xám 3.53; nền sáng 3.32).
   Đổi đúng 1 biến dùng chung, màu giữa chữ thường và dimmed cũ để vẫn còn phân cấp (đề xuất của designer, 04/12). */
/* Chữ lỗi (câu quiz chưa đúng sau khi chấm): đỏ mặc định chỉ đạt 3,28:1 ở nền sáng (axe, CPB-102 đợt 2) → đỏ đậm hơn ở nền sáng, nhạt hơn ở nền tối. */
export const cssVars = () => ({ variables: {}, light: { '--mantine-color-dimmed': '#6b7178', '--mantine-color-error': 'var(--mantine-color-red-8)' }, dark: { '--mantine-color-dimmed': '#a3a3a3', '--mantine-color-error': 'var(--mantine-color-red-4)' } });
