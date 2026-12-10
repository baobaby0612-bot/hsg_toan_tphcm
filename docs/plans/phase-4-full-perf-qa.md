# Phase 4 (Bắt buộc): Kiểm Thử Tổng Toàn Diện, Đo Benchmark Hiệu Năng & Sửa Triệt Để Lỗi

**Tài liệu mẹ**: [`megaplan-perf-cleanup.md`](./megaplan-perf-cleanup.md)  
**Tiền đề bắt buộc**: Phase 1, Phase 2 và Phase 3 đều đã hoàn thành.  
**Mục tiêu Phase**: Thực hiện kiểm thử tổng toàn diện (Full QA & Performance Benchmark) từ đầu tới cuối trên cả Desktop và Mobile (`390×844`), đo lường thực chứng các chỉ số tải trang/DOM/KaTeX/Cloud Sync/RAM, kiểm thử hồi quy 100% tính năng Ngân hàng 6 chuyên đề & Kho Bộ Đề Riêng, sửa triệt để mọi lỗi phát sinh (nếu có), hoàn thiện `AGENTS.md` và chốt bản ổn định trên `origin/main`.

---

## 1. Phạm vi kiểm tra & ổn định

Kiểm tra toàn diện tất cả các file đã sửa trong Phase 1–3:
- `index.html`, `AGENTS.md`, `CLAUDE.md`
- `css/style.css`, `css/exam-print.css`, `css/mobile.css`, `css/exam-sets.css`
- `js/data-problems.js`, `js/data-diagrams.js`, `js/storage.js`, `js/app.js`, `js/mock-exam.js`, `js/custom-exam.js`, `js/importer.js`, `js/diagrams-modal.js`, `js/sync.js`
- `js/exam-sets-store.js`, `js/exam-sets-pdf.js`, `js/exam-sets-katex.js`, `js/exam-sets-ui.js`

---

## 2. Kịch bản Kiểm thử Tổng Toàn Diện (Checklist 7 bước)

### Bước 1: Kiểm tra Tĩnh, Cú pháp, Mã Chết & Cache-busting
1. Chạy `node --check` trên **TẤT CẢ** các file `js/*.js` → thoát code `0`.
2. Rà soát `index.html`:
   - Không còn thẻ `<script>` của `mammoth.browser.min.js`, `pdf.min.js`, `pdf-lib.min.js` tải sẵn trong `<head>`.
   - Mọi CSS/JS nội bộ đều có `?v=N` đã tăng đúng ở mọi Phase.
3. Quét mã nguồn bằng Node / `rg`:
   - 0 tham chiếu tới các biểu tượng chết đã gỡ (`mammoth`, `evaluatedCandidates`, `curatorMinScore`, `geminiApiKey`, `getBigrams`, `toggleCandPreviewHint`, `printExamPaper`, `bn27_beboi`, `vdc_donghocat`).
   - 0 lời gọi `renderMathInElement(document.body)`.
   - 0 `transition: all` trong `css/style.css` và `css/exam-sets.css`.
   - 0 class Tailwind không xác định trong `js/importer.js` và `js/diagrams-modal.js`.
   - 0 file test tạm sót lại trong workspace.

### Bước 2: Đo Benchmark Khởi Động & Bão Đồng Bộ
Chạy HTTP server cục bộ (`python3 -m http.server`) và kiểm tra bằng trình duyệt thật (DevTools / Browser):
1. **Network lúc mới mở trang Ngân hàng**:
   - `mammoth.browser.min.js`: **0 request / 0 KB**.
   - `pdf.min.js` & `pdf-lib.min.js`: **0 request / 0 KB** cho tới khi mở chức năng PDF.
2. **DOM & KaTeX khởi tạo**:
   - `document.querySelectorAll('#problems-container .problem-card').length === 20`.
   - Mọi `#card-hint-box-*` ban đầu rỗng (`data-hint-loaded="0"`).
   - Ghi nhận số lần `renderProblems()` chạy lúc mở trang (`1` lần duy nhất) và khi mô phỏng `applyRemoteSyncState()` lúc đăng nhập Google Sync (tối đa `1` lần gộp cho cả 4 gói, các `onSnapshot` trùng `updatedAt` bị chặn 100%, đang ở Kho Bộ Đề Riêng thì `0` lần render DOM Ngân hàng).

### Bước 3: Kiểm thử Tải Dần, Lazy KaTeX & Patch Tại Chỗ 1 Card
1. Cuộn `#workspace-scroll` xuống cuối → tự động tải thêm `20 → 40 → ... → 129` bài; kiểm tra cả nút **Xem thêm 20 bài** và **Hiện tất cả**.
2. Bấm **Hiện định hướng giải & Bẫy tự luận** trên 1 câu → gợi ý hiện mượt, công thức KaTeX bên trong render sạch đẹp (không lỗi đỏ).
3. Kiểm tra **cập nhật tại chỗ đúng 1 card** (giữ tham chiếu node DOM `cardSibling` trước khi thao tác):
   - Bấm đổi trạng thái **Thành thạo** / **Xem lại** / **Chưa làm** trên thẻ 1 → `cardSibling` giữ nguyên danh tính DOM (`===`), thanh tiến độ sidebar & badge thẻ 1 cập nhật tức thì.
   - Mở Modal Chi tiết và gõ nhanh 30 ký tự vào ô ghi chú → không gọi `renderProblems()`, chỉ toggle badge *"Có ghi chú"* trên thẻ 1 khi chuyển từ rỗng sang có nội dung.
   - Dán ảnh hoặc chỉnh SVG trong Modal Hình vẽ → chỉ cập nhật phần hình vẽ & badge trên đúng thẻ đó.
4. Gõ nhanh vào `#search-input` (debounce 180ms), chọn lọc chuyên đề/trạng thái/ưu tiên điểm yếu → phản hồi tức thì, không khựng phím.
5. Chuyển qua lại **Kho Bộ Đề Riêng ↔ Ngân hàng đề**: DOM Ngân hàng được giữ nguyên không vẽ lại khi chưa có thay đổi.

### Bước 4: Hồi Quy Toàn Bộ 5 Tính Năng Chính Ngân Hàng Đề
1. **Ngân hàng 6 chuyên đề**: `PROBLEMS.length >= 129`, đếm đủ 6 chuyên đề `cd1`–`cd6`, `computeHsgTopicSummary()` khớp chính xác.
2. **Tạo đề thi thử (PDF)**: tạo đề đủ 6 chuyên đề, đổi lẻ từng câu, bật/tắt đáp án, thu vừa khung nhìn, bấm **Xuất PDF Đề / Đáp Án** dựng sạch bản in A4 chuẩn TP.HCM (`css/exam-print.css` & `convertSvgMarkupForWhitePaper()`).
3. **Tự soạn đề (chọn câu)**: gõ tìm kiếm trong `#ce-search` mượt tức thì, mở rộng bài chọn ý nhỏ a/b, chia điểm tự động `4-4-3-3-3-3`, lưu đề & xem trước PDF bình thường.
4. **Thêm bài mới (Curator)**: dán mẫu thử nghiệm, xem trước thẻ bài + bảng thẩm định + dropzone dán ảnh hiển thị chuẩn màu dark StudyOS 2027 (không vỡ class), kiểm tra trùng lặp, nạp thử 1 bài tự thêm vào Ngân hàng rồi xóa sạch sau test.
5. **Đối chiếu nguồn gốc PDF lẻ & Sao lưu JSON**: bấm **Nguồn gốc -> Chọn file PDF** nạp lười `pdf.min.js` đúng 1 lần và vẽ trang PDF thành công; xuất & nhập lại JSON khôi phục trọn vẹn không lỗi.

### Bước 5: Hồi Quy Kho Bộ Đề Riêng & Giải Phóng RAM PDF
1. Mở tab **Kho Bộ Đề Riêng**: chỉ render workspace 1 lần (không nháy render đúp).
2. Tích chọn từng đề bằng checkbox (`esToggleExamSelection`) → chỉ đổi class `.is-selected` trên đúng card đó + cập nhật thanh hành động gộp.
3. Mở `#pdf-splitter-modal` với 1 file PDF tổng hợp giả lập (file tạm ngoài repo, xóa sau test) → `pdf.min.js` tự nạp đúng 1 lần, quét ranh giới + lưới thumbnail lazy mượt, lưu bộ đề vào IndexedDB.
4. Mở `#exam-set-viewer-modal` → xem Đề / Đáp án, cắt/tải PDF lẻ & PDF gộp chèn trang trắng (`pdf-lib` tự nạp đúng 1 lần), sau đó đóng trình xem và chuyển về Ngân hàng → xác nhận `<canvas>` đã dọn `0×0` và bộ nhớ `viewerPdfState` được giải phóng sau khi rời tab / hết thời gian chờ.
5. Kiểm tra chế độ **KaTeX Vector** và **Gửi kết quả sang StudyOS 2027** hoạt động trọn vẹn, tách biệt tuyệt đối khỏi `PROBLEMS` & `problemStatus`.

### Bước 6: Kiểm thử Cloud Sync Dirty-Section & Đóng Gói $O(N)$
1. Chạy script test (ngoài repo hoặc dọn sạch sau test) kiểm chứng module `js/sync.js`:
   - `triggerCloudSave('progress')` chỉ đưa `'progress'` vào `dirtySections`, không đóng gói/đẩy thừa `hsg_custom_problems`, `hsg_diagrams`, `hsg_exam_sets`.
   - `packArrayChunks`, `packMapChunks`, `packExamSetsChunks` chạy với 150 bản ghi lớn (kèm ảnh Base64) cho thời gian `< 25ms` và mọi mảnh `<= 700 KB` UTF-8.
   - Mô phỏng `loadSectionWithChunks` đọc lại toàn bộ các mảnh nguyên vẹn 100%, không mất phần tử hay ảnh nào.

### Bước 7: Kiểm thử Mobile Responsive (`390×844`) & Sửa Triệt Để Lỗi
1. Kiểm tra trên viewport `390×844` ở cả Ngân hàng (card, modal chi tiết, modal thêm bài mới, modal tự soạn đề) và Kho Bộ Đề Riêng (switcher, thanh chọn khoảng, trình xem đề):
   - Không tràn ngang (`document.documentElement.scrollWidth <= window.innerWidth`).
   - Nút menu mobile drawer mượt mà, `.filter-toolbar` không sticky, 0 lỗi Console (`console.error` / `pageerror`).
2. **Sửa triệt để mọi lỗi phát hiện được**, chạy lại bước kiểm thử tương ứng để xác nhận sạch 100%, và xóa sạch mọi file/script test tạm.

---

## 3. Hoàn tất Tài liệu, Git & Bàn giao

1. Cập nhật đầy đủ `AGENTS.md`:
   - Đánh dấu lộ trình `megaplan-perf-cleanup.md` đã hoàn thành **4/4 Phase** kèm tóm tắt kết quả tối ưu & kiểm chứng.
   - Đảm bảo `## Bản đồ mã nguồn` và `## Stack & Kiến trúc` phản ánh đúng trạng thái mới nhất (bỏ Mammoth, cơ chế Lazy CDN, Batch rendering 20 bài, Lazy Hint, 1-card patching, Dirty-Section Sync).
   - Chuyển trạng thái trong `docs/plans/megaplan-perf-cleanup.md` sang `Hoàn thành`.
2. Tăng `?v=N` lần cuối nếu có chỉnh sửa ở Phase 4 và chạy `node --check` toàn bộ JS.
3. Tự động `git status`, `git add`, `git commit`, `git push origin main` sạch sẽ.
4. Báo cáo chi tiết kết quả đo hiệu năng trước/sau tối ưu và danh sách kiểm thử đã qua cho chủ dự án.

---

## 4. Khung Prompt Mở Phiên (Copy để chạy Phase 4)

```text
Hãy đọc AGENTS.md, docs/plans/megaplan-perf-cleanup.md và docs/plans/phase-4-full-perf-qa.md trước khi bắt đầu.

Nhiệm vụ của bạn trong phiên này là thực hiện Phase 4 (Bắt buộc): Kiểm Thử Tổng Toàn Diện, Đo Benchmark Hiệu Năng & Sửa Triệt Để Lỗi Phát Sinh cho dự án /home/antigravity/baobaby0612-bot/hsg_toan_tphcm.

Yêu cầu bắt buộc:
1. Thực hiện đầy đủ 7 bước kiểm thử & benchmark trong docs/plans/phase-4-full-perf-qa.md:
   - node --check toàn bộ js/*.js, kiểm tra ?v=N trong index.html, xác minh 0 mã chết / 0 transition: all / 0 class Tailwind vô tác dụng / 0 renderMathInElement(document.body).
   - Đo thực tế trên trình duyệt qua HTTP server cục bộ: Network không tải mammoth/pdf.js/pdf-lib lúc mở trang, DOM khởi tạo đúng 20 card, gợi ý lazy KaTeX khi bấm mở, patch tại chỗ 1 card giữ nguyên DOM anh em, khử bão Sync lúc đăng nhập Google.
   - Hồi quy toàn bộ 5 tính năng chính Ngân hàng (6 CĐ, Tạo đề thi thử PDF, Tự soạn đề, Thêm bài mới, Sao lưu JSON) + Kho Bộ Đề Riêng (tách PDF, xem PDF giải phóng RAM, cắt/gộp in 2 mặt, KaTeX Vector, cầu nối StudyOS 2027) + Dirty-Section Sync & đóng gói O(N) <= 700 KB.
   - Test viewport Desktop & Mobile 390x844 (0 lỗi Console, 0 tràn ngang).
2. Nếu phát hiện bất kỳ lỗi, độ trễ hoặc lệch giao diện nào, phải sửa triệt để ngay và kiểm chứng lại.
3. Xóa sạch mọi file/script test tạm, cập nhật trạng thái hoàn thành trong AGENTS.md và docs/plans/megaplan-perf-cleanup.md, tự động git commit và git push origin main, rồi báo cáo chi tiết kết quả cho chủ dự án.
```
