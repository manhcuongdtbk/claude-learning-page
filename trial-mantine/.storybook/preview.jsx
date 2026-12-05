// Theo hướng dẫn chính thức mantine.dev/guides/storybook (Storybook 10+, bản cài 11.0.2): theme dùng chung, đổi sáng/tối bằng toolbar.
import '@mantine/core/styles.css';
import '@mantine/carousel/styles.css';
import '@mantine/spotlight/styles.css';
import { ColorSchemeScript, MantineProvider } from '@mantine/core';
import { useEffect, useGlobals } from 'storybook/preview-api';
import { spotlight } from '@mantine/spotlight';
import { theme, cssVars } from '../src/theme.js';

const parameters = {
  // viewport.options đặt ở từng story (gen.mjs): Storybook gộp sâu parameters, đặt ở đây thì danh sách con của story bị gộp lại thành đủ danh sách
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
  // Ô tìm thuật ngữ (Spotlight) giữ trạng thái "đang mở" chung cho cả khung xem: đổi story không tải lại khung nên ô tìm mở ở story trước
  // vẫn hiện ở story sau (người dùng báo 05/12, CPB-102). Rời story nào thì đóng ô tìm.
  (Story, context) => {
    useEffect(() => () => spotlight.close(), [context.id]);
    return <Story />;
  },
  // Cỡ màn mặc định nhưng vẫn đổi được: đặt globals ở story thì Storybook khoá nút cỡ màn (tài liệu chính thức),
  // nên story ghi parameters.viewport.start; nếu cỡ màn đang chọn không thuộc danh sách hợp với story → chuyển sang start.
  (Story, context) => {
    const [g, update] = useGlobals();
    const vp = context.parameters.viewport || {};
    const cur = g.viewport && g.viewport.value;
    useEffect(() => {
      if (vp.start && !(cur && vp.options && vp.options[cur])) update({ viewport: { value: vp.start, isRotated: false } });
    }, [cur, vp.start]);
    return <Story />;
  },
  (Story, context) => {
    const scheme = context.globals.theme || 'light';
    return (
      <MantineProvider theme={theme} cssVariablesResolver={cssVars} forceColorScheme={scheme}>
        <ColorSchemeScript />
        <Story />
      </MantineProvider>);
  },
];

// storySort ở đây không được Storybook 11 đọc (đã thử); thứ tự thanh bên lấy theo số đầu tên file, xem gen.mjs
export default { parameters, globalTypes, decorators };
