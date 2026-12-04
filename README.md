# claude-playbook-learning-page

Code và quy trình của trang học **"Hướng dẫn dùng Claude"** — trang tiếng Việt giải thích cách dùng Claude cho người mới dùng AI: mỗi bài có sơ đồ bấm từng bước, thuật ngữ kèm bản dịch, quiz tình huống và nguồn chính thức có ngày kiểm.

Trang được đăng dưới dạng artifact trên claude.ai và chia sẻ riêng cho người đọc; repo này là bản gốc.

| Thư mục / file | Là gì |
|---|---|
| `site/index.html` | Khung trang (đọc `data.json` rồi vẽ) |
| `site/data.json` | Toàn bộ nội dung: bài, hình SVG, thuật ngữ, quiz, nguồn, nhật ký |
| `CHANGELOG.md` | Nhật ký từng bản (nguồn của màn Nhật ký và GitHub Release) |
| `changelog.py` | Chép `CHANGELOG.md` vào `data.json`, in nội dung GitHub Release |
| `check.py` | Kiểm Definition of Done trước khi đăng |
| `PROCESS.md` | DoD, cấu trúc dữ liệu, cách sửa và đăng |
| `.github/workflows/check.yml` | Chạy `check.py` mỗi lần push |

## Chạy thử
```
pip install playwright && python3 -m playwright install chromium
python3 check.py site            # FAIL = phải sửa trước khi đăng
cd site && python3 -m http.server # mở http://127.0.0.1:8000
```
Ngoài claude.ai, ô "Hỏi ngay ở đây" tự ẩn (không có capability `sample`).

Thuật ngữ và bản dịch theo [glossary-en-vi](https://github.com/manhcuongdtbk/glossary-en-vi).

## Giấy phép
- Code (`site/index.html`, `check.py`, `changelog.py`, `.github/`): MIT, xem `LICENSE`.
- Nội dung (`site/data.json`, `CHANGELOG.md`, `PROCESS.md`, `README.md`): © 2026 manhcuongdtbk, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) — dùng lại thì ghi công + link repo. Tên sản phẩm và tài liệu được dẫn thuộc chủ sở hữu tương ứng.
