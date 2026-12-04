// Theo hướng dẫn chính thức mantine.dev/guides/storybook (Storybook 10+): theme dùng chung, đổi sáng/tối bằng toolbar.
import '@mantine/core/styles.css';
import '@mantine/carousel/styles.css';
import '@mantine/spotlight/styles.css';
import { ColorSchemeScript, MantineProvider } from '@mantine/core';
import { theme, cssVars } from '../src/theme.js';

/* Cỡ màn thiết bị thật của người dùng (CSS px đo bằng Chrome, CPB-98). Storybook chỉ đổi kích thước,
   không giả lập cảm ứng: nút cỡ lớn cho ngón tay (useTouch) không hiện ở đây. */
const VIEWPORTS = {
  s23u: { name: 'S23 Ultra dọc 384×671', styles: { width: '384px', height: '671px' }, type: 'mobile' },
  's23u-ngang': { name: 'S23 Ultra ngang 790×235', styles: { width: '790px', height: '235px' }, type: 'mobile' },
  y700: { name: 'Legion Y700 dọc 640×841', styles: { width: '640px', height: '841px' }, type: 'tablet' },
  'y700-ngang': { name: 'Legion Y700 ngang 1024×457', styles: { width: '1024px', height: '457px' }, type: 'tablet' },
  mac14: { name: 'MacBook Pro 14" 1512×727', styles: { width: '1512px', height: '727px' }, type: 'desktop' },
  lg27: { name: 'LG 27" 2560×1187', styles: { width: '2560px', height: '1187px' }, type: 'desktop' },
};
const parameters = {
  viewport: { options: VIEWPORTS },
  layout: 'padded',
  backgrounds: { disable: true },
  a11y: { test: 'error' }, // vi phạm axe làm story FAIL khi chạy kiểm
  options: { storySort: { order: ['Giới thiệu', 'Khung trang', 'Bài học', 'Hình', 'Tự kiểm tra', 'Bản đồ học', 'Ngăn và ô tìm'] } },
};
const globalTypes = {
  theme: { name: 'Theme', description: 'Sáng / tối', defaultValue: 'light',
    toolbar: { icon: 'mirror', items: [{ value: 'light', title: 'Sáng' }, { value: 'dark', title: 'Tối' }], dynamicTitle: true } },
};
const decorators = [
  (Story, context) => {
    const scheme = context.globals.theme || 'light';
    return (
      <MantineProvider theme={theme} cssVariablesResolver={cssVars} forceColorScheme={scheme}>
        <ColorSchemeScript />
        <Story />
      </MantineProvider>);
  },
];

// Storybook 10+ đọc storySort trong export default (thứ tự nhóm ở thanh bên)
export default { parameters, globalTypes, decorators };
