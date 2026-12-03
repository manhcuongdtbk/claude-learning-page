import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// base './': artifact nạp file của chính nó bằng đường dẫn tương đối (guide "pages").
// Mermaid và thư viện phụ gom 1 chunk, chỉ tải khi mở hình.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist', assetsInlineLimit: 0, chunkSizeWarningLimit: 4000,
    rolldownOptions: { output: { entryFileNames: 'assets/[name].js', chunkFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]', codeSplitting: { groups: [
      { name: 'vendor', test: /node_modules[\\/](react|react-dom|scheduler|@mantine|@floating-ui)[\\/]/ },
    ] } } },
  },
});
