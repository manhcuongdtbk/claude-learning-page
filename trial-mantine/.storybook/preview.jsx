// Theo hướng dẫn chính thức mantine.dev/guides/storybook (Storybook 10+): theme dùng chung, đổi sáng/tối bằng toolbar.
import '@mantine/core/styles.css';
import '@mantine/carousel/styles.css';
import '@mantine/spotlight/styles.css';
import { ColorSchemeScript, MantineProvider } from '@mantine/core';
import { theme, cssVars } from '../src/theme.js';

const parameters = {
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
