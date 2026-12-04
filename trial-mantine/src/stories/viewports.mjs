/* Cỡ màn cho Storybook (CPB-104). 2 loại:
   - thiết bị thật của người dùng (CSS px đo bằng Chrome, CPB-98);
   - mốc breakpoint mà code đang dùng: ngay dưới và đúng mốc (Mantine mặc định xs 36em = 576px, sm 48em = 768px,
     md 62em = 992px, lg 75em = 1200px, xl 88em = 1408px) + 2 mốc tự đặt trong App.jsx: "màn thấp" (cao ≤ 500px, App.jsx dùng max-height: 500px)
   và "màn lớn" (rộng ≥ 1800px: Bản đồ học rộng 1280 thay vì 900).
   Storybook chỉ đổi kích thước, không giả lập cảm ứng. */
const v = (name, w, h, type) => ({ name, styles: { width: `${w}px`, height: `${h}px` }, type });
export const VIEWPORTS = {
  's23u': v('S23 Ultra dọc 384×671', 384, 671, 'mobile'),
  's23u-ngang': v('S23 Ultra ngang 790×235', 790, 235, 'mobile'),
  'y700': v('Legion Y700 dọc 640×841', 640, 841, 'tablet'),
  'y700-ngang': v('Legion Y700 ngang 1024×457', 1024, 457, 'tablet'),
  'mac14': v('MacBook Pro 14" 1512×727', 1512, 727, 'desktop'),
  'lg27': v('LG 27" 2560×1187', 2560, 1187, 'desktop'),
  'nho': v('Điện thoại nhỏ 360×640', 360, 640, 'mobile'),
  'xs-duoi': v('Mốc xs: 575px (ngay dưới)', 575, 800, 'mobile'),
  'xs': v('Mốc xs: 576px', 576, 800, 'mobile'),
  'sm-duoi': v('Mốc sm: 767px (ngay dưới)', 767, 900, 'tablet'),
  'sm': v('Mốc sm: 768px', 768, 900, 'tablet'),
  'md-duoi': v('Mốc md: 991px (ngay dưới)', 991, 900, 'tablet'),
  'md': v('Mốc md: 992px', 992, 900, 'tablet'),
  'lg-duoi': v('Mốc lg: 1199px (ngay dưới)', 1199, 900, 'tablet'),
  'lg': v('Mốc lg: 1200px (bắt đầu giao diện máy tính)', 1200, 800, 'desktop'),
  'xl-duoi': v('Mốc xl: 1407px (ngay dưới)', 1407, 800, 'desktop'),
  'xl': v('Mốc xl: 1408px', 1408, 800, 'desktop'),
  '2xl-duoi': v('Mốc màn lớn: 1799px (ngay dưới)', 1799, 900, 'desktop'),
  '2xl': v('Mốc màn lớn: 1800px (Bản đồ học rộng hơn)', 1800, 900, 'desktop'),
  'thap': v('Mốc màn thấp: cao 500px (vẫn là màn thấp)', 900, 500, 'mobile'),
  'thap-tren': v('Mốc màn thấp: cao 501px (hết màn thấp)', 900, 501, 'tablet'),
};
/* Nhóm cỡ màn theo loại giao diện: mỗi story chỉ hiện các cỡ màn hợp với nó */
const pick = ks => Object.fromEntries(ks.map(k => [k, VIEWPORTS[k]]));
export const GROUPS = {
  // thanh tab đáy: màn < 1200px và cao > 500px
  touch: pick(['s23u', 'nho', 'y700', 'xs-duoi', 'xs', 'sm-duoi', 'sm', 'md-duoi', 'md', 'lg-duoi', 'thap-tren']),
  // thanh dọc: màn < 1200px và cao ≤ 500px
  short: pick(['s23u-ngang', 'y700-ngang', 'thap']),
  // cột trái, cột phải, mục lục, công tắc kiểu đọc: màn ≥ 1200px
  desktop: pick(['lg', 'mac14', 'xl-duoi', 'xl', '2xl-duoi', '2xl', 'lg27']),
  all: VIEWPORTS,
};
// tag thiết bị để lọc ở Find components: laptop = 1200–1799px, monitor = màn lớn ≥ 1800px (mốc tự đặt trong App.jsx)
export const TAGS = { touch: ['phone', 'tablet'], short: ['phone', 'tablet'], desktop: ['laptop', 'monitor'], all: ['phone', 'tablet', 'laptop', 'monitor'] };
