# Bản thử React + Mantine 9 (CPB-98, 03/12/2026)

Dựng thử màn Bản đồ học (kèm Học tiếp) và bài 2.1 bằng Vite + React + Mantine 9.8.3, cộng 1 hình Mermaid (seq21).
Dữ liệu dùng nguyên `site/data.json` (bản 0.11.2): chép vào `public/data.json` trước khi build.

```sh
cd trial-mantine && npm ci && mkdir -p public && cp ../site/data.json public/ && npx vite build   # ra dist/
```

- Đăng: `publish_files` cả thư mục `dist/` lên artifact thử (tên file không có hash: khi đăng lại phải gửi **mọi file đổi**, nhất là `index.js` + `vendor.js`, nếu không 2 file lệch nhau thì trang đứng ở "Đang tải bài học…").
- Từ CPB-103 (03/12): theme Mantine mặc định, không file CSS tự viết; hình bài 2.1 dựng bằng component Mantine (`src/lib.jsx`), hình tuần tự bằng Mermaid; dạng app trên điện thoại/tablet (thanh tab đáy, màn thấp dùng rail bên, vuốt thẻ bằng `@mantine/carousel`), tra thuật ngữ bằng `@mantine/spotlight`.
- CPB-102 đợt 1: đủ 7 bài; hình chưa dựng lại bằng Mantine hiện SVG của bản 0.11.2 (`LegacyFig` trong `src/lib.jsx`, màu theo biến Mantine); màn `#nhat-ky` (màn Thuật ngữ bỏ: trùng ô tìm trên header).

## Storybook (CPB-104, 04/12)
Mỗi thành phần 1 story, tiêu đề = tên tiếng Việt · tên Mantine; story "Giới thiệu / Bảng tên thành phần" liệt kê hết. Addon a11y chạy axe-core trên từng story; nút sáng/tối ở thanh công cụ.
```sh
npm run stories            # sinh lại file *.stories.jsx từ src/stories/names.mjs + renders.jsx
npm run build-storybook    # ra sb-dist/ (cần public/data.json như trên)
```
- Thêm thành phần mới: 1 dòng trong `src/stories/names.mjs` (tên Mantine, tên Việt, chỗ xuất hiện, code) + cách vẽ trong `src/stories/renders.jsx`, rồi `npm run stories`.
- Đăng: `publish_files` cả `sb-dist/` lên artifact "Storybook trang học" với `mode: replace` (tên file có hash, đổi mỗi lần build). Lệnh build-storybook xoá `services/core/story-docs` và `manifests` (chỉ dùng cho docs/MCP) để dưới giới hạn 256 file mỗi lần đăng.
