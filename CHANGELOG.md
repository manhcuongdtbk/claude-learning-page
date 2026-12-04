# Thay đổi

Nhật ký từng bản của trang học "Hướng dẫn dùng Claude", mới nhất ở đầu. Đây là nguồn chữ duy nhất: `python3 changelog.py build` chép sang màn "Nhật ký cập nhật" của trang; GitHub Release của mỗi bản chép mục của bản đó (`python3 changelog.py release <bản>`). Mục mới: `## v<bản> (dd/mm/yyyy) – <tiêu đề ngắn>` rồi mỗi thay đổi 1 dòng `- …` viết cho người đọc (PROCESS.md, mục "Đóng bản").

## v0.11.2 (03/12/2026)
- "agent" dịch là "tác nhân" theo TCVN 13902:2023 mục 5.3 (bản gốc ISO "Agent"), "agent loop" là "vòng lặp tác nhân" (tạm dịch).

## v0.11.1 (theo góp ý của chủ trang) (03/12/2026)
- hình vòng lặp ở bài 1.1, 2.1, 3.4a, 3.4b vẽ lại cho Model nằm trong khung Harness ("bọc quanh"); hình 4 tầng cài đặt nối thiết bị vào chat; Model cũng nằm trong khung Harness ở hình bài 2.5, 3.1a, 3.1b; "agent" ghi rõ TCVN 13902 dịch "AI agent" là "tác tử AI" (vẫn tạm dịch vì "agent" đứng một mình chưa có trong chuẩn); nét trong hình đậm lại cho giao diện mới.

## v0.11.0 (03/12/2026)
- giao diện mới theo kiểu Mantine (nền xám nhạt, thẻ trắng, nhấn xanh dương, font hệ thống, bớt chữ đậm, 4 cỡ chữ); khối Cách dùng trang chỉ mở sẵn ở 2 lần đầu; đầu bài chỉ hiện đủ thuật ngữ mới, thuật ngữ đã gặp thành nút bấm; bỏ tải font từ web khác.

## v0.10.0 (03/12/2026)
- trang mở ra bằng Bản đồ học 5 tầng + 2 trục (26 ô; ô chưa có bài ghi "sắp có"); 6 bài cũ mang mã theo bản đồ (1.1, 2.5, 3.1a, 3.1b, 3.4a, 3.4b); mọi bài có dòng Mục tiêu; bài mới 2.1 "Giao việc: mục tiêu + tiêu chí xong".

## v0.9.3 (sửa bài 6 theo kiểm tra độc lập lần 4) (01/12/2026)
- quiz 4 thay 1 lựa chọn trùng nghĩa.

## v0.9.2 (sửa bài 6 theo kiểm tra độc lập lần 3) (01/12/2026)
- lựa chọn quiz 2, 3, 4 rõ đúng sai hơn; ghi nguồn câu giải thích chế độ Manual.

## v0.9.1 (sửa bài 6 theo kiểm tra độc lập lần 2) (01/12/2026)
- quiz viết lại cho đáp án không lộ; giải thích chế độ Manual; thêm "nếu có lựa chọn đó".

## v0.9.0 (01/12/2026)
- bài 6 "Gửi và lưu file qua app kết nối" (gửi, lưu, chạy ở đâu, lần đầu luôn hỏi, thử gửi lên Google Drive, giữ dữ liệu).

## v0.8.4 (sửa bài 5 theo kiểm tra độc lập lần 4) (01/12/2026)
- phép thử quyền theo trang nói rõ khác tài liệu ở đâu; lời giải quiz 2, 5 rõ hơn.

## v0.8.3 (sửa bài 5 theo kiểm tra độc lập lần 3) (01/12/2026)
- phép thử quyền theo trang chưa kết luận vì cách thử khác tài liệu; quiz 2, 5 rõ hơn.

## v0.8.2 (sửa bài 5 theo kiểm tra độc lập lần 2) (01/12/2026)
- phép thử chọn trình duyệt mặc định chưa kết luận (chưa xem cửa sổ cài đặt của app máy tính); bỏ câu không có nguồn ở quiz 2; thêm rủi ro chữ cài sẵn trên trang lừa Claude; Linux; nhãn hình ngắn hơn.

## v0.8.1 (sửa bài 5 theo kiểm tra độc lập) (01/12/2026)
- câu đầu bài nói rõ khi nào cần trình duyệt; 2 phép thử ghi đúng cách thử; Windows chỉ nhập đăng nhập từ Firefox; quiz 1–5 sửa; màu hình không trùng Harness, Model.

## v0.8.0 (01/12/2026)
- bài 5 "Claude dùng trình duyệt" (2 trình duyệt, chọn cái nào, chọn mặc định, hạn mức, quyền theo trang; 2 phép thử mới); thêm thuật ngữ Claude in Chrome.

## v0.7.3 (sửa bài 4 theo kiểm tra độc lập lần 3) (01/12/2026)
- chữ hình "Mời qua email" không tràn ô; mục phiên bản ghi hộp Share của trang này hiện "Only people invited"; câu đầu bài nói gói Free; lời giải quiz 3 dẫn tài liệu Claude Code.

## v0.7.2 (sửa bài 4 theo kiểm tra độc lập lần 2) (01/12/2026)
- bỏ câu "hai nguồn nói khác nhau về template"; phép thử phiên bản và Export chỉ nói cho trang này; ngoại lệ Docs ghi rõ; câu thôi chia sẻ (Only you, người được mời giữ quyền); câu chia sẻ ở đầu bài; lời giải quiz 2, 3, 5 theo nguồn; hình khớp chữ.

## v0.7.1 (sửa bài 4 theo kiểm tra độc lập) (01/12/2026)
- Docs/Sheets đòi đăng nhập chỉ khi mở bằng link; người được mời vẫn giữ quyền tới khi gỡ; phép thử phiên bản nói đúng phạm vi đã thử; thêm bước model soạn lại ở bước 5; quiz đổi đáp án nhiễu.

## v0.7.0 (01/12/2026)
- bài 4 "Artifact: trang, tài liệu, chia sẻ" (chọn loại, ai mở được link, Docs/Sheets và phần dùng Claude, bản mới cùng link, góp ý, xuất file); thêm thuật ngữ artifact, template.

## v0.6.2 (sửa theo kiểm tra độc lập lần 2) (01/12/2026)
- nét đứt chỉ còn cho vòng lặp ở cả 3 bài; bài 3 viết đủ tên "Instructions for Claude" và "project instructions"; quiz bài 3 câu 2 sửa lời giải thích; tách 1 mục Suy ra "Trước khi mở chat mới" ở bài 2.

## v0.6.1 (sửa theo kiểm tra độc lập) (01/12/2026)
- mỗi mục còn 1 câu tóm tắt; vài câu viết sát nguồn hơn (connector tốn token, chat dài, chat ẩn danh); khung nét đứt chỉ dùng cho vòng lặp (bài 3); bài 3 có thuật ngữ harness; quiz bài 2, 3 có lựa chọn sai hợp lý hơn; hình "nên ghi vào đâu" ghi đủ chữ.

## v0.6.0 (01/12/2026)
- thêm bài 3 (project, memory và Instructions): sơ đồ "mở 1 chat trong project, Claude nhận những gì" (cùng kiểu bài 1, 2), hình "cả 6 bước", 6 hình cho từng mục, quiz 5 câu tình huống; thêm thuật ngữ memory, Instructions for Claude, project instructions, RAG.

## v0.5.0 (01/12/2026)
- bài 2 sửa theo tiêu chí xong của trang: vẽ lại sơ đồ cùng kiểu bài 1 (Bạn, Harness, Model, tool; khung nét đứt = vòng lặp), thêm hình "Xem cả 6 bước", thêm mục connector và MCP (hình ổ cắm chuẩn), thêm hình cho 2 mục còn thiếu. Thêm bản dịch cho 11 thuật ngữ cũ và 5 thuật ngữ mới (MCP, connector, cache, code execution, built-in browser). Bài 1: chữ trong hình "cả 6 bước" to hơn trên điện thoại; ví dụ trong bài và quiz đổi sang ví dụ chung.

## v0.4.1–0.4.3 (góp ý của người đọc) (01/12/2026)
- thuật ngữ của bài hiện ngay đầu bài, kèm nghĩa; quiz bài 1 và 2 khó hơn (tình huống, 4 lựa chọn; bài 2 thành 5 câu); vẽ lại sơ đồ bài 2: khung nét đứt cho vòng lặp ②→⑤, số bước trên mũi tên, ô "kết quả tool" nằm trong context để thấy tool tốn token ở đâu. Sửa theo kiểm tra độc lập: vài câu viết sát nguồn hơn (mức Max, khi nào mở chat mới, token, cache).

## v0.4.0 (30/11/2026)
- thêm bài 2 (chọn model, effort và giữ hạn mức): sơ đồ 1 tin nhắn tiêu hạn mức, 5 hình, quiz 4 câu; thêm thuật ngữ token, context window, usage limit, thinking; model và effort ghi kèm bản dịch.

## v0.3.4 (sửa theo kiểm tra độc lập) (30/11/2026)
- hồ sơ phép thử mục 4 tầng ghi rõ phần nào ghi lại sau, effort chưa xác nhận, "ít nhất 4 nơi"; sửa vài lỗi nhỏ của trang (link hỏng, báo đã trả lời cho trình đọc màn hình, dữ liệu lưu hỏng).

## v0.3.3 (30/11/2026)
- hồ sơ phép thử thành khối “Thử thế nào?” đủ 6 mục (ngày, nơi thử, bản app, model + effort, giả thuyết + nguồn, kết quả); mục 4 tầng cài đặt điền model, effort lúc thử (Opus 5.5 · High), bản app vẫn chưa ghi.

## v0.3.2 (30/11/2026)
- nhãn Đã thử yêu cầu ghi rõ ngày, thiết bị, bản app, model, effort, giả thuyết và nguồn trước khi thử, kết quả (theo góp ý); mục 4 tầng cài đặt thêm hồ sơ phép thử.

## v0.3.1 (30/11/2026)
- "Xem cả 6 bước" thành sequence diagram (ai nhắn cho ai, theo thứ tự; số khớp Bước 1–6; khung lặp = agent loop).

## Bản 0.3 (khung mới theo góp ý) (30/11/2026)
- khối Cách dùng trang ở đầu; 1 nút Mục lục; mỗi lần hiện 1 bài; thuật ngữ theo bài + trang thuật ngữ có ô tìm; nhật ký chỉ hiện bản mới nhất; bỏ thanh tiến độ, thay bằng dòng Đã học n/m bài + ô Tôi đã học bài này; thêm nút Mở trong Claude của bạn và Chép câu hỏi.

## Bản 0.2 (30/11/2026)
- bài 1 có hình minh hoạ mỗi mục, sơ đồ bấm Tới/Lui từng bước, mỗi mục 1 câu (chi tiết ở "Xem thêm"); thêm ô "Hỏi Claude về bài này" (cần đăng nhập Claude, tính vào hạn mức người hỏi). 0.2.1: sửa màu bánh xe ở giao diện tối. 0.2.2: sửa theo kiểm tra độc lập (tìm web chạy ở máy chủ Anthropic; báo lỗi ô hỏi bằng tiếng Việt; nút Dừng; dễ dùng hơn với trình đọc màn hình). 0.2.3: nhãn "Đã thử" không ghi tên người.

## 30/11/2026
- Sửa theo kiểm tra độc lập: model đọc cả ảnh; câu về harness viết sát nguồn; thêm nguồn pretraining.

## 30/11/2026
- Thêm thuật ngữ session (thử sửa 1 phần data.json).

## 30/11/2026
- Bản đầu: khung trang, bài 1 (model và harness), thuật ngữ, quiz.
