# Bản thử React + Mantine 9 (CPB-98, 03/12/2026)

Dựng thử màn Bản đồ học (kèm Học tiếp) và bài 2.1 bằng Vite + React + Mantine 9.8.3, cộng 1 hình Mermaid (seq21).
Dữ liệu dùng nguyên `site/data.json` (bản 0.11.2): chép vào `public/data.json` trước khi build.

```sh
cd trial-mantine && npm ci && mkdir -p public && cp ../site/data.json public/ && npx vite build   # ra dist/
```

- Đăng: `publish_files` cả thư mục `dist/` lên artifact thử (tên file không có hash: khi đăng lại phải gửi **mọi file đổi**, nhất là `index.js` + `vendor.js`, nếu không 2 file lệch nhau thì trang đứng ở "Đang tải bài học…").
- Từ CPB-103 (03/12): theme Mantine mặc định, không file CSS tự viết; hình bài 2.1 dựng bằng component Mantine (`src/lib.jsx`), hình tuần tự bằng Mermaid; dạng app trên điện thoại/tablet (thanh tab đáy, màn thấp dùng rail bên, vuốt thẻ bằng `@mantine/carousel`), tra thuật ngữ bằng `@mantine/spotlight`.
- Ô "Kiểm tra kỹ thuật" cuối trang chỉ có ở bản thử (đếm file đã tải, file từ web khác, lỗi script, CSP chặn).
