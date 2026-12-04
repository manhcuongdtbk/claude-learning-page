# Quy trình sửa trang học "Hướng dẫn dùng Claude"

Sổ kỹ thuật của trang: tiêu chí xong (Definition of Done), cấu trúc file, cách sửa và đăng. Trang là 1 artifact HTML tự dựng trên claude.ai (2 file `site/index.html` + `site/data.json`), chia sẻ riêng cho người đọc; repo này là bản gốc của code và quy trình.

Nhãn trong sổ: **[TL]** tài liệu chính thức · **[Tool]** mô tả của tool/server artifact (không phải tài liệu công khai) · **[Thử]** đã thử · **[Suy ra]** Claude suy ra.

## Definition of Done cho bài học (đọc TRƯỚC khi soạn hoặc sửa bài)
Mỗi dòng là 1 góp ý đã nhận. Góp ý mới: thêm dòng ở đây **ngay trong lượt nhận góp ý**, áp cho **mọi bài đã có**, rồi mới sửa bài đang làm. Trước khi đăng: chạy `python3 check.py site`; còn FAIL thì không đăng; WARN thì xử lý hoặc ghi lý do bỏ qua vào chỗ để việc. GitHub Actions chạy lại script mỗi lần push. Audit cuối chat nhận DoD này và kiểm từng dòng. Bài mới soạn: mở bài 1 (bài đã duyệt) làm mẫu và so từng phần.

| # | Tiêu chí | Từ đâu | Kiểm bằng |
|---|---|---|---|
| D1 | Mọi thuật ngữ/từ tiếng Anh trong bài được đánh dấu `[[…]]`, có trong glossary, nghĩa mở đầu bằng bản dịch theo repo [glossary-en-vi](https://github.com/manhcuongdtbk/glossary-en-vi); hiện ở khối "Thuật ngữ cần biết trước" đầu bài. Mỗi bài đọc độc lập nhưng không lặp: thuật ngữ mới (chưa có ở bài sẵn sàng đứng trước theo bản đồ) hiện đủ nghĩa, thuật ngữ đã gặp gom thành 1 hàng nút bấm xem nghĩa (chủ trang đổi 03/12/2026: "đầu bài nào cũng giống nhau") | Chủ trang + người đọc (chat 6, nhắc lại chat 8) | Script kiểm hình thức (FAIL: thiếu glossary, nghĩa không mở đầu bằng bản dịch, khối đầu bài; WARN: từ tiếng Anh chưa đánh dấu trong bài và trong quiz — quiz không có nút thuật ngữ nên chỉ dùng thuật ngữ đã có trong bài; quét cả `who` và chữ trong hình; thuật ngữ đã đánh dấu được bỏ qua theo cả cụm (vd. "agent loop"), không tách từ; `OK_WORDS` chỉ thêm tên riêng (sản phẩm, gói, định dạng file), nhãn giao diện một chữ, từ mượn phổ biến đã quen với người đọc (web, file, app, chat, link, email — thêm từ mới vào nhóm này phải được chủ trang chốt), nhãn nhiều chữ vào `OK_PHRASES`; tên dễ trùng từ thường (Team, Data…) cũng để ở `OK_PHRASES` theo cụm, vd. "Team, Enterprise", "Data:") + Claude đối chiếu bản dịch với repo |
| D2 | Bài có sơ đồ bấm từng bước (`flow` + `flowFig`) thì có sequence diagram (`flowSeq`) cho "Xem cả N bước trong 1 hình", số trong vòng tròn = số bước | Chủ trang (chat 7; nhắc lại chat 8) | Script, kiểm hình thức (FAIL khi thiếu `flowSeq` hoặc trong hình không có chữ số của bước nào đó; không kiểm số có nằm trong vòng tròn) |
| D3 | Mỗi mục 1 câu hiện sẵn (`s`) + hình; chi tiết vào "Xem thêm" | Chủ trang + người đọc (chat 6) | Script (thiếu `s`: FAIL; `s` hơn 1 câu, thiếu hình: WARN, trừ hình ở mục nhãn Thử) + audit |
| D4 | Quiz: câu tình huống, ≥ 4 câu, mỗi câu 4 lựa chọn, đáp án đúng không trùng vị trí ở 2 câu liền nhau, có `why` | Người đọc (chat 8), audit chat 8 | Script (số câu, số lựa chọn, vị trí đáp án, `why`, quiz có `[[…]]` = FAIL vì quiz không có nút thuật ngữ — audit chat 13) + audit ("câu tình huống"; đúng 1 đáp án đúng theo nguồn; đáp án đúng không lộ qua hình thức: 4 lựa chọn cùng kiểu câu, độ dài gần nhau, không 2 lựa chọn trùng nghĩa — audit chat 13). Claude tự soát quiz theo các ý này trước audit 1 (chat 13: 3 vòng audit liền bắt lỗi quiz) |
| D5 | Mục [Thử] có hồ sơ phép thử đủ 6 ô (ngày giờ, nơi thử, bản app, model + effort, giả thuyết + nguồn, kết quả); nơi thử ghi cả loại phiên khi khác cách tài liệu mô tả (vd. chat chạy trên máy chủ điều khiển built-in browser qua kết nối máy ≠ 1 việc Cowork — audit chat 12) | Người đọc (chat 7) | Script (ô trống: FAIL; ô "chưa ghi": WARN) + audit (loại phiên) |
| D6 | Mỗi nguồn có link https + ngày kiểm | Chat 5 | Script |
| D7 | Không lỗi console, không tràn ngang, chữ trong hình ≥ 12px ở màn 390px, sáng + tối | Chat 6–7 | Script (Playwright, chỉ thân bài `.lbody` của bài sẵn sàng; chưa kiểm màn #thuat-ngu, #nhat-ky, #cach-dung, Mục lục; bỏ qua lỗi tải font; tràn ngang kiểm từng phần tử vì trang cắt phần tràn bằng `overflow-x:clip`) |
| D8 | Hình bài sau dùng cùng "diễn viên" và kiểu vẽ với bài 1 (Bạn, Harness, Model, tool; khung nét đứt **chỉ** cho vòng lặp — thứ "không đọc / không dùng / cũ" vẽ ô mờ; đường dọc (lifeline) của sequence diagram vẫn nét đứt theo chuẩn UML) rồi mới thêm phần mới; hình mới không dùng lại màu của Harness (`f-soft`) hay Model (`f-pk`) cho nghĩa khác (audit chat 12: dùng `f-box`/`f-em`); bài không có vòng lặp thì đặt `flowSeqNote` cho chú thích hình "Xem cả N bước" | Chủ trang (chat 8: hình bài 2 không khớp bài 1) | Claude tự so + audit |
| D9 | Câu gắn TL chỉ nói đúng điều nguồn nói; lời khuyên riêng để ở mục Suy ra | Audit chat 8 | Audit |
| D10 | Thêm ý vào hình thì vẽ lại cả hình, không gắn thêm mũi tên/nhãn lên hình cũ | Chủ trang (chat 8: "chắp vá") | Claude tự soát + audit |
| D11 | Mọi bài có dòng Mục tiêu (`goal`, 1 câu "Học xong, bạn …" nói việc làm được); mỗi bài sẵn sàng nằm đúng 1 ô của Bản đồ học (`map`: 5 tầng + 2 trục), thứ tự `lessons` = thứ tự trên bản đồ; màn bản đồ không tràn ngang, chữ không tràn ra ngoài ô | Chủ trang (03/12/2026: khung 5 tầng + 2 trục, mọi bài có mục tiêu) | Script (thiếu `goal`, mã ô trùng, bài không nằm đúng 1 ô, số tầng/trục sai: FAIL; thứ tự lệch: WARN; màn bản đồ 1200px và 390px, sáng + tối: lỗi console, tràn ngang, đủ ô, chữ tràn ô) + audit (mục tiêu nói việc làm được, khớp nội dung bài) |
| D12 | (Áp cho `site/` cũ; bản `trial-mantine/` dùng theme Mantine thật thay cho dòng này, CPB-103.) Kiểu nhìn theo Mantine (chép màu, bo góc, bóng, cỡ chữ vào CSS, không cài thư viện, không tải gì từ web khác): chữ đọc chỉ 4 cỡ (14/16/18/24px), chữ đậm (≥ 600) ≤ 10% chữ đọc được, không tính chữ trong hình; hình giữ màu riêng Harness xanh lá nhạt, Model hồng; khối "Cách dùng trang" chỉ mở sẵn ở 2 lần xem bài đầu | Chủ trang (03/12/2026: "chữ in đậm rất nhiều", "trình bày thô", chọn kiểu Mantine trong 4 mẫu; "Cách dùng trang không phải lúc nào cũng hiển thị") | Script (đo % chữ đậm và số cỡ chữ ở mọi bài + bản đồ, 390px và 1200px, sáng + tối) + Claude chụp màn trước/sau |
| D13 | Mọi nội dung và giao diện mới làm sẵn cho 2 ngôn ngữ, **tiếng Việt ưu tiên**, tiếng Anh sau: chữ giao diện không viết cứng trong component, dữ liệu bài có chỗ cho bản tiếng Anh | Chủ trang (04/12/2026, chat CPB-104) | Audit; phép kiểm máy làm ở CPB-105 |
| D14 | Lần đầu 1 thuật ngữ xuất hiện trong bài: viết thuật ngữ gốc trước, bản dịch trong ngoặc, ví dụ "1 prompt (lời giao việc)" | Chủ trang (04/12/2026, chat CPB-104) | Phép kiểm máy làm ở CPB-105 |
| D15 | Bài không nhắc kiến thức của bài đứng sau nó (trang có "Đã gặp ở bài trước") | Chủ trang (04/12/2026, chat CPB-104) | Phép kiểm máy làm ở CPB-105 + audit |
| D16 | Giao diện mới hoặc đổi bố cục: đưa wireframe điện thoại 390px + máy tính 1200px để chủ trang chọn trước khi làm; designer review trước và sau | Chủ trang (03/12 và 04/12/2026) | Audit |
| D17 | (Bản `trial-mantine/`) Mỗi thành phần mới có story trong Storybook: tên "tên Việt · tên Mantine", chỉ các cỡ màn hợp với nó, mở đúng cỡ màn khi thành phần chỉ có ở 1 loại màn, có tag thiết bị phone/tablet/laptop/monitor; axe 0 vi phạm | Chủ trang (04/12/2026, chat CPB-104) | `trial-mantine/scripts/sb_axe.py` + audit |

## Cấu trúc
- `site/index.html`: chỉ là khung, không chứa nội dung; đọc `data.json` rồi vẽ trang. Sửa nội dung không cần đụng file này.
- `site/data.json`: `version`, `updated`, `labels` (TL / Thử / Suy ra → tên + giải thích cho người mới), `map` (từ 0.10.0: `tiers` = 5 tầng, mỗi tầng `name`, `note`, `slots` = ô `code`, `title`, `lessons` = id các bài trong ô; `axes` = 2 trục `name`, `note`), `lessons` (mỗi bài: `id`, `no` = mã theo bản đồ, vd. "2.1", bài cũ chung 1 ô thêm a/b, `status` = ready | soon, `title`, `goal` (dòng Mục tiêu), `lead`, `flow` (sơ đồ các bước), `sections` (`h`, `label`, `p` hoặc `list`), `quiz` (`q`, `a`, `ok` = vị trí đáp án đúng, `why`), `sources` (`t`, `u`, `d` = ngày kiểm)), `glossary` (`t`, `vi`, `ex`), `changelog` (`d`, `n`; mới nhất ở đầu).
- `check.py`: kiểm DoD phần làm được bằng máy (D1–D7, D11). Cần Playwright cho D7.
- Thuật ngữ trong câu viết `[[term]]` → thành nút bấm xem giải thích, chỉ khi `term` có trong `glossary`. Từ 0.4.0, `vi` mở đầu bằng bản dịch lấy từ repo glossary-en-vi ("Mô hình.", "Mức nỗ lực (tạm dịch).", `keep_en` mà không dịch thì "Không dịch, giữ tiếng Anh."), rồi mới tới giải nghĩa.
- `figs` (cấp trên cùng) = kho hình SVG theo tên, viết bằng nháy đơn, tô màu bằng class (`f-box`, `f-soft`, `f-pk`, `f-em`, `f-wh`, `f-ar` mũi tên, `f-dash` nét đứt mờ; chữ `f-s` nhỏ, `f-l` canh trái, `f-dk` chữ tối trên nền emerald, `f-pkt` chữ trên nền hồng). Mỗi mục: `s` = 1 câu hiện sẵn + `fig` = tên hình; `p`/`list` thành "Xem thêm" (mục không có `s` thì hiện như cũ). Sơ đồ bấm từng bước: bài có `flowTitle` = tiêu đề, `flowFig` = tên hình; phần tử nào sáng thì gắn `class='n' data-k='<khoá>'`, mỗi bước `flow` có `hl` = danh sách khoá. Hình "loop" có 2 bản: `svg.h` (ngang, màn rộng) và `svg.v` (dọc, màn ≤720px, vì bản ngang thu nhỏ chữ còn ~8px). Hình `cost` của bài 2 (từ 0.5.0) cũng có 2 bản `svg.v`/`svg.h`, vẽ cùng diễn viên với hình "loop" của bài 1 (D8). Hình là dữ liệu của mình nên chèn thẳng HTML; chữ lấy từ Claude/người dùng thì luôn `textContent`.
- `flowSeq`: tên hình sequence diagram trong `figs`, hiện trong "Xem cả N bước trong 1 hình" (chú thích dưới hình: mặc định nói về khung nét đứt = agent loop; bài không có vòng lặp đặt `flowSeqNote`) (danh sách chữ vẫn có cho trình đọc màn hình); số trong vòng tròn = số bước của `flow` (bước có 2 mũi tên thì cùng số); khung nét đứt = agent loop. Vẽ SVG tay (viewBox 370), không dùng Mermaid vì phải tải script từ web khác.
- `test` trong mục gắn nhãn Thử: `d`, `where`, `app`, `model`, `why` (giả thuyết + nguồn), `result` → khối "Thử thế nào?"; ô trống hiện "chưa ghi".
- Quiz: câu tình huống, 4 lựa chọn có đáp án nhiễu hợp lý, vị trí đáp án đúng không trùng ở 2 câu liền nhau; `why` giải thích cả vì sao lựa chọn sai là sai.
- Màn hình (khung 0.3; bản đồ từ 0.10.0): mỗi lần hiện 1 màn theo hash: `#ban-do` (mặc định khi không có hash hoặc hash lạ: 5 tầng, mỗi ô có mã, tên, bài đã có hoặc "sắp có"; 2 trục ở cuối), `#bai-<id>` (đầu bài: mã bài + tên tầng trỏ về bản đồ, dòng Mục tiêu), `#thuat-ngu` (tất cả thuật ngữ, ô tìm gõ không dấu cũng ra), `#nhat-ky` (chỉ bản mới nhất, còn lại thu gọn), `#cach-dung`. Thanh dính đầu trang: tên màn + nút "☰ Mục lục". Đầu bài: khối "Cách dùng trang" (tự mở ở 2 lần xem bài đầu, sau đó thu gọn; người đọc tự đóng/mở thì nhớ), rồi khối "Thuật ngữ cần biết trước" (lấy tự động từ `[[…]]` trong bài: thuật ngữ mới hiện sẵn nghĩa + ví dụ, thuật ngữ đã có ở bài đứng trước thành hàng nút bấm, D1), rồi sơ đồ và các mục. Cuối bài: quiz, ô hỏi, nguồn, ô "Tôi đã học bài này", nút ← Bài trước / Bài sau →.
- Ô "Hỏi Claude về bài này": "Hỏi ngay ở đây" dùng capability `sample` (gửi hướng dẫn + toàn bộ chữ của bài + câu hỏi; `cache:false`, có nút Dừng; câu trả lời gán `textContent`; model mặc định của capability) + "Mở trong Claude của bạn ↗" (link `https://claude.ai/new?q=<bài + câu hỏi>`) + "Chép câu hỏi" (clipboard, dự phòng `execCommand('copy')`).
- `claude.use("sample")` trả `null` khi trang không được phục vụ, không được cấp hoặc tải lỗi [Tool]; mở không đăng nhập thì ra `null` [Thử] → ẩn ô, hiện dòng "chỉ chạy khi mở trang trong Claude và đã đăng nhập". Lỗi trả về dạng `{code, message}` [Tool] → trang đổi sang câu tiếng Việt: `cancelled` → "Đã dừng"; `not_granted`, `sampling_disabled`, `not_declared`, `capability_disabled`, `capability_removed` → ẩn ô hỏi; `rate_limited`; `session_expired`; mã lạ → "Có lỗi, thử lại sau".
- Tiến độ và điểm quiz: localStorage khoá `hoc-claude-v1` (thêm `howto` = `closed` khi người đọc tự đóng, `pinned` khi tự mở khối Cách dùng trang; `seen` = số lần mở bài, khối tự mở ở 2 lần đầu), riêng từng trình duyệt. Điểm quiz lưu kèm "chữ ký" của bộ câu hỏi; sửa câu hỏi thì đáp án cũ tự bỏ.
- Thiết kế (từ 0.11.0, D12): kiểu nhìn theo Mantine (mantine.dev, giấy phép MIT): nền xám nhạt, thẻ trắng có bóng nhẹ, nhấn xanh dương, font hệ thống, có giao diện tối; biến màu ở đầu CSS (`--ac` nhấn, `--soft` Harness, `--pk` Model, `--stroke` nét hình; `--em`/`--emk` là tên cũ còn dùng trong hình, trỏ sang màu xanh dương). Trước 0.11.0: dải emerald, hộp hồng, font Schibsted Grotesk. Chưa xử lý: CSS `light-dark()` không chạy trên Safari dưới 17.5.

## Cách sửa (mỗi chat học)
Sơ đồ luồng (đổi quy trình thì sửa sơ đồ trong cùng commit; audit kiểm sơ đồ khớp các bước dưới):

```mermaid
flowchart LR
  subgraph GH["GitHub"]
    R["Repo public<br/>site/ · PROCESS.md · check.py"]
    CI["GitHub Actions<br/>chạy check.py mỗi push"]
  end
  subgraph WS["Chat Claude (workspace cloud)"]
    C["Bản clone"]
  end
  subgraph CA["claude.ai"]
    A["Artifact trang học<br/>bản live"]
    U["Chủ trang + người đọc<br/>đọc, comment"]
    T["Phiên Task của Claude<br/>(tự mở khi comment gửi Claude)"]
  end
  R -- "① clone" --> C
  A -- "① so sha256 (list_files)" --> C
  C -- "②③ sửa data.json + check.py" --> C
  C -- "④ push" --> R
  R --> CI
  C -- "⑤ publish_files · ⑦ declare_capabilities" --> A
  A -- "⑥ so lại sha256" --> C
  A --> U
  U -. "comment gửi Claude" .-> T
  T -. "⑧ có thể đăng thẳng (repo bị cũ, CPB-62)" .-> A
```
Phần chỉ chủ trang làm: xác thực GitHub ("Confirm access"), đổi quyền chia sẻ trang, bấm cho phép quyền. Số trên mũi tên = số bước bên dưới; bước 8 chỉ vẽ phần lỗ hổng (phiên Task).

1. **Lấy bản mới nhất**: clone repo (chat Claude: `add_repo` access push trước, nếu không push bị từ chối). So `sha256sum site/*` với `list_files` của artifact. Lệch (có bản được đăng thẳng lên artifact, vd. phiên Task do comment đánh thức) → lấy bản live bằng `read_file` với `paths` ra thư mục tạm, `diff` với `site/`, chỉ đưa thay đổi thật vào repo (commit riêng "Đồng bộ bản live"); **không chép đè cả file**: bản live có thể còn chữ riêng tư mà repo public đã bỏ (chủ trang ghi các chỗ lệch đã biết trong sổ riêng).
2. **Sửa**: `site/data.json`; sửa nhiều chỗ thì viết script Python, không sửa tay từng chỗ. Tăng `version`, sửa `updated`, thêm 1 dòng `changelog`. Đổi bài từ `soon` sang `ready` khi đủ nội dung. Thêm ý vào hình đã có: vẽ lại cả hình (D10).
3. **Kiểm**: `python3 check.py site`; còn FAIL thì không đăng. Playwright chụp riêng khung sơ đồ ở từng bước (`locator('.flow').screenshot`) để xem bằng mắt. Nút/link đi ra ngoài trang (mở chat claude.ai, chép clipboard) phải thử trong khung artifact thật, Playwright không thay được.
4. **Commit + push**; GitHub Actions chạy `check.py` (xem tab Actions).
5. **Đăng**: `publish_files` với `files` = `[{as: "data.json", path: "<clone>/site/data.json"}]` (thêm `index.html` nếu đổi khung), mode patch (mặc định), `base_version` = version mới nhất từ `list_files`/`get_artifact`; nội dung file không đi qua chat. Trang chia sẻ riêng (`read: owner` + khách được mời) → **không** truyền `shared_live` [Tool]; lần đăng đầu có thể bị từ chối kèm lời dặn "gửi lại y hệt" vì có khách ngoài tổ chức → gửi lại lần 2 [Thử]. Bị 409 = có bản khác vừa đăng → làm lại bước 1, gộp, đăng với `base_version` mới [Thử]. Trang public thì truyền `shared_live: "public"` + `artifact_title` [Tool].
6. **Sau khi đăng**: so lại `sha256sum site/*` với `list_files`; khớp thì ghi version artifact vào chỗ để việc. Không gắn tag git: proxy của phiên chat chặn push tag và API tạo tag [Thử 01/12/2026]; số bản nằm trong `data.json` + commit.
7. **Capability**: `read_declaration` → `declare_capabilities` (cách truyền `shared_live` như bước 5). Thêm: khai báo trước, đăng code sau; bỏ: đăng code bỏ phần dùng trước, khai báo sau [Tool].
8. **Góp ý qua comment**: chỉ người được mời qua email (Commenter / Can edit) comment được [TL support.claude.com/en/articles/9547008]. Đã thấy 1 lần: thread gửi cho Claude mở 1 phiên Task tự sửa + đăng + trả lời [Thử] → muốn chat học sửa thì gửi kèm câu "chỉ ghi nhận, để chat học sửa". Trả lời người góp ý là gửi tin cho người khác → hỏi chủ trang trước; `reply_shared_comment` [Tool].

## Team charter (hiến chương đội) — bản nháp 04/12/2026 (chat CPB-104), thử từ chat CPB-105
Mục đích: mỗi chat có 1 **coordinator** (main agent) điều phối, việc chuyên môn giao cho **subagent** theo vai, để lỗi bị bắt trước khi tới chủ trang. Đánh giá giữ/bỏ cuối chat CPB-105.

| Vai (label Jira) | Làm gì · được sửa gì | Model · effort mặc định |
|---|---|---|
| Chủ trang | Duyệt tiêu chí, chọn wireframe, góp ý, nhắn "xong" | — |
| Coordinator (main agent) | Kế hoạch, giao việc, quyết định trong phạm vi đã duyệt, báo cáo. Không tự viết code/thiết kế (trừ sửa ≤ 1 dòng) | Opus 5.5 · high (chủ trang chọn 04/12: ít vấn đề hơn medium); chủ trang đặt khi mở chat |
| Developer `role-developer` | Sửa code, story, script trong `trial-mantine/`. Không đổi tiêu chí | Opus · medium |
| UI designer `role-ui-designer` | Review trước/sau, wireframe 390px + 1200px. Không sửa code | Opus · medium |
| Instructional designer `role-instructional-designer` | Thứ tự bài, mục tiêu, quiz, D14–D15. Sửa dữ liệu bài, coordinator duyệt | Opus · medium |
| UX writer `role-ux-writer` | Chữ giao diện, tên gọi, song ngữ (D13). Đề xuất, không sửa code | Sonnet · medium |
| QA tester `role-qa` | Dùng trang thật trên artifact như người dùng (bấm, cuộn, đổi cỡ màn), báo lỗi kèm ảnh. Không sửa | Sonnet · medium |
| Auditor `role-auditor` | Chấm độc lập theo DoD + 7 phép kiểm. Không sửa | Opus · medium (theo skill working-with-ai) |

Model · effort là giả thuyết (Suy ra, chưa đo): Opus cho việc cần phán đoán (thiết kế, nội dung học, code, chấm), Sonnet cho việc theo checklist (chữ ngắn, dùng thử). Điều chỉnh theo số đo: 1 vai 2 lần liền không có lỗi lọt tới chủ trang → thử bậc rẻ hơn; có lỗi lọt → nâng bậc. Công cụ Agent cho chọn model và effort từng lần giao (Mô tả tool).

**Quy tắc chung**
- Giao việc theo mẫu: mục tiêu · tiêu chí xong (PASS/FAIL) · file được sửa · bằng chứng phải trả (ảnh, số đo) · estimate.
- Trả việc: kết quả + bằng chứng + lỗi tự thấy + actual. Chưa tự kiểm thì không báo xong.
- Quyết định: trong DoD và tiêu chí đã duyệt → coordinator quyết. 4 loại phải hỏi (skill working-with-ai) → hỏi chủ trang. Vai bất đồng → coordinator quyết, ghi lý do vào Subtask.
- Chỉ developer sửa code; 2 vai không sửa cùng 1 file cùng lúc. Không vai nào sửa Agile Prism.

**Monitor and control**
- Mỗi lần giao = 1 Subtask Jira CPB dưới việc chính, có label vai; comment estimate / actual (phút + token do công cụ Agent trả về) / lỗi bắt được / lỗi lọt tới chủ trang. Lọc theo label để xem từng vai; tổng kết tuần gom số.
- Số đo nền: chat CPB-104 (đo bằng `cpb.chat()` sau "xong" + số lỗi chủ trang tự thấy). So với chat CPB-105.
- Sửa charter: chủ trang duyệt; mỗi lần sửa ghi ngày + chat.
