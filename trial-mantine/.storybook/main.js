// Storybook cho trang học (CPB-104): mỗi thành phần 1 story, tên Mantine + tên tiếng Việt.
// Addon a11y chạy axe-core trên từng story; addon themes đổi sáng/tối.
export default {
  stories: ['../src/**/*.stories.jsx'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-themes'],
  framework: { name: '@storybook/react-vite', options: {} },
  staticDirs: ['../public'],
  core: { disableTelemetry: true },
};
