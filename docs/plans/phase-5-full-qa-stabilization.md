# Phase 5 (Bắt buộc): Kiểm Thử Tổng Toàn Diện (Full QA), Xác Nhận Ổn Định & Sửa Triệt Để Lỗi Phát Sinh

**Tài liệu mẹ**: [`megaplan-exam-sets.md`](./megaplan-exam-sets.md)  
**Tiền đề bắt buộc**: Phase 1, Phase 2, Phase 3 và Phase 4 đều đã hoàn thành.  
**Mục tiêu Phase**: Thực hiện kiểm tra tổng thể end-to-end toàn bộ dự án (cả tính năng Kho Bộ Đề Riêng mới lẫn toàn bộ tính năng Ngân hàng 6 chuyên đề sẵn có), xác nhận không có lỗi phát sinh hay hồi quy (regression), sửa triệt để mọi lỗi nhỏ tìm thấy, hoàn thiện tài liệu `AGENTS.md`, và chốt bản ổn định trên `origin/main`.

---

## 1. Phạm vi kiểm tra & ổn định

Kiểm tra toàn diện các file đã tạo/chỉnh sửa qua Phase 1–4:
- `index.html`, `AGENTS.md`, `CLAUDE.md`
- `css/style.css`, `css/exam-print.css`, `css/mobile.css`, `css/exam-sets.css`
- `js/data-problems.js`, `js/data-diagrams.js`, `js/storage.js`, `js/app.js`, `js/mock-exam.js`, `js/custom-exam.js`, `js/importer.js`, `js/diagrams-modal.js`, `js/sync.js`
- `js/exam-sets-store.js`, `js/exam-sets-pdf.js`, `js/exam-sets-katex.js`, `js/exam-sets-ui.js`

---

## 2. Kịch bản Kiểm thử Tổng Toàn diện (Checklist 7 bước)

### Bước 1: Kiểm tra Cú pháp, Cache-busting & Bảo mật
1. Chạy `node --check` trên **TẤT CẢ** các file `js/*.js` trong repo.
2. Rà soát `index.html` bảo đảm mọi `<link href="...">` và `<script src="...">` nội bộ đều có tham số `?v=N` mới nhất.
3. Quét toàn repo bảo đảm:
   - Không còn `console.log` thừa gây nhiễu.
   - Không lộ API key (`hsg_gemini_api_key`), không lưu binary PDF vào `localStorage` hay JSON export.
   - Không có file test tạm nào sót lại trong workspace.

### Bước 2: Kiểm thử Tự động với PDF 30 Đề Tổng Hợp (Synthetic E2E PDF Test)
Tạo script Node tạm (chạy ngoài repo hoặc xóa sạch trước khi commit!) dùng `pdf-lib` tạo:
- **File A — PDF Text 30 đề chuẩn cấu trúc TP.HCM** (`Đề 01 → Đáp án 01 → ... → Đề 30 → Đáp án 30`), cố ý pha trộn đề **1 trang, 2 trang, 3 trang** (cả lẻ lẫn chẵn) và có cả 1 trang Mục lục đầu file + header/footer lặp lại ở mọi trang.
- **File B — PDF Scan giả lập** (các trang trắng/chỉ vẽ hình không có text layer) để test luồng fallback.

Chạy kiểm tra thực tế trên trình duyệt (Headless / Browser UI qua HTTP server cục bộ):
1. Nạp **File A** vào `#pdf-splitter-modal`:
   - Kiểm tra thuật toán `autoDetectExamBoundaries()` phát hiện đủ **30 đề** với trang Đề & Đáp án khớp chính xác, không bị lừa bởi Mục lục hay header lặp.
   - Kiểm tra lưới thumbnail render lười mượt mà, bấm **Xem phóng to trang** hiển thị rõ.
   - Lưu bộ đề → kiểm tra `IndexedDB` lưu đúng 1 bản ghi binary, `localStorage` `hsg_exam_sets_v1` nhẹ gọn.
2. Kiểm tra xuất PDF lẻ & xuất PDF gộp trên File A:
   - Xuất 1 đề đơn lẻ (chỉ Đề) → kiểm tra lại số trang file PDF đầu ra khớp đúng `examPages.end - examPages.start + 1`, tuyệt đối không lẫn trang Đáp án.
   - Chọn 5 đề có mix số trang lẻ & chẵn (VD: `1, 2, 3, 2, 1` trang):
     - Khi **BẬT** `Tự chèn trang trắng cho đề lẻ trang`: file gộp phải chèn trang trắng sau đề `1` (lẻ), không sau đề `2` (chẵn), sau đề `3` (lẻ), không sau đề `2` (chẵn), không sau đề `1` (đề cuối) → tổng `1+1 + 2 + 3+1 + 2 + 1 = 11` trang. Kiểm chứng bằng đọc ngược file PDF kết quả qua `pdf-lib`!
     - Khi **TẮT** `Tự chèn trang trắng`: tổng đúng `1 + 2 + 3 + 2 + 1 = 9` trang.
3. Nạp **File B (PDF Scan)**:
   - Kiểm tra cảnh báo PDF Scan xuất hiện ngay, chạy **Chia đều theo bước lặp** (VD 10 đề, 2 tr đề / 3 tr đáp án) và **Đánh dấu mốc trực tiếp trên Thumbnail** → tạo đủ đề hợp lệ.

### Bước 3: Kiểm thử Flow Gắn Lại PDF & Lưu trữ Đa phiên
1. Đóng & mở lại trang (`reload`) → bộ 30 đề vẫn mở xem và cắt in bình thường từ `IndexedDB`.
2. Xóa riêng bản ghi trong `IndexedDB` (giả lập chuyển sang máy mới đã đồng bộ metadata từ Cloud) → tải lại trang → kiểm tra banner **Gắn lại file PDF gốc (1 click)** xuất hiện; chọn lại **File A** → banner biến mất và mở xem/cắt được cả 30 đề ngay lập tức.

### Bước 4: Kiểm thử Chế độ Hybrid KaTeX & Xuất PDF Vector
1. Mở `#katex-exam-import-modal`, nạp JSON đề 6 câu chuẩn TP.HCM kèm cả công thức `$...$`, `$$...$$`, HTML `<p class="pl-4">`, hình SVG và dán thêm ảnh JPEG vào 1 câu.
2. Mở xem trong `#exam-set-viewer-modal`:
   - Tab Đề Thi chỉ hiện đề + hình, công thức KaTeX render sạch không lỗi đỏ.
   - Tab Đáp Án hiện lời giải chi tiết đầy đủ.
   - Kiểm tra HTML sinh ra cho khung in PDF Vector A4 (đơn & gộp) giữ nguyên định dạng Sở GD&ĐT TP.HCM, SVG đã chuyển màu đen trắng chuẩn.

### Bước 5: Kiểm thử Tách Biệt Tuyệt Đối & Hồi Quy Ngân Hàng Đề
1. Với bộ 30 đề vừa tạo, bấm đánh dấu nhiều đề là `done` / `review`, chấm điểm `18.5`, dùng **Bốc ngẫu nhiên 1 đề chưa làm**, dùng **Gửi kết quả sang StudyOS 2027**.
2. Kiểm tra các khẳng định bất biến:
   - Tổng số câu trong `PROBLEMS`, `customProblems` **không đổi**.
   - Số câu `done`/`review` trong `problemStatus` của Ngân hàng 6 chuyên đề **không đổi**.
   - Kết quả `computeHsgTopicSummary()` **không đổi**.
   - Chuyển về **"6 Chuyên đề cốt lõi"** kiểm tra mọi chức năng cũ:
     - Thanh `.filter-toolbar` vẫn cuộn tự nhiên theo trang (không sticky).
     - Tìm kiếm, lọc trạng thái/loại, nút Ưu tiên điểm yếu, đồng hồ 120 phút hoạt động bình thường.
     - Modal chi tiết bài toán, Modal chỉnh sửa hình vẽ (`Ctrl+V`), Trình tạo đề thi thử ngẫu nhiên (xuất PDF Đề & Đáp án), Trình tự soạn đề thủ công, và Trình nhập câu hỏi Gemini đều hoạt động trơn tru.

### Bước 6: Kiểm thử Sao lưu JSON & Mô phỏng Sync Firestore `hsg_exam_sets`
1. Xuất file sao lưu `.json` → kiểm tra dung lượng nhẹ (không chứa binary PDF), xóa trắng state, nhập lại file `.json` → khôi phục trọn vẹn cả Ngân hàng lẫn Kho Bộ Đề Riêng.
2. Chạy test logic `cleanExamSetsForCloud`, `packArrayChunks` / hàm chia mảnh `hsg_exam_sets`, và `loadSectionWithChunks` với dữ liệu lớn (nhiều đề KaTeX kèm ảnh Base64 > `700 KB`) → xác nhận mọi mảnh đều `<= 700 KB` UTF-8, `sanitizeForFirestore` không để lọt `undefined`/nested array, và `mergeRemoteExamSets` hợp nhất đúng khi 2 thiết bị sửa hoặc xóa bộ đề.

### Bước 7: Kiểm thử Mobile Responsive (`390×844`) & Sửa Triệt Để Lỗi
1. Kiểm tra trên viewport `390×844` (cả Ngân hàng và Kho Bộ Đề Riêng, các modal `#pdf-splitter-modal`, `#exam-set-viewer-modal`, `#katex-exam-import-modal`):
   - Không tràn ngang (`document.documentElement.scrollWidth <= window.innerWidth`).
   - Nút menu mobile drawer đóng/mở mượt, không che chữ.
   - 0 lỗi Console (`console.error` / `pageerror`) xuyên suốt toàn bộ quy trình.
2. **Sửa triệt để mọi lỗi phát hiện được**, chạy lại bước kiểm thử tương ứng để xác nhận đã sạch 100%, và xóa sạch mọi file test tạm.

---

## 3. Hoàn tất Tài liệu, Git & Bàn giao

1. Cập nhật đầy đủ `AGENTS.md`:
   - Hoàn thiện bảng `## Bản đồ mã nguồn` (liệt kê đủ 4 module mới + mô tả chính xác).
   - Hoàn thiện mục `## Stack & Kiến trúc` (IndexedDB `hsg_exam_sets_pdf_db_v1`, `localStorage` `hsg_exam_sets_v1`, Firestore `hsg_exam_sets`, CDN `pdf-lib 1.17.1`).
   - Chuyển trạng thái trong `docs/plans/megaplan-exam-sets.md` nếu cần.
2. Tăng `?v=N` lần cuối nếu có chỉnh sửa ở Phase 5 và chạy `node --check` toàn bộ JS.
3. Tự động `git status`, `git add`, `git commit`, `git push origin main` sạch sẽ.
4. Báo cáo kết quả kiểm thử chi tiết từng hạng mục cho chủ dự án và hướng dẫn ngắn gọn cách dùng bộ 30 đề ngay trên web live.

---

## 4. Khung Prompt Mở Phiên (Copy để chạy Phase 5)

```text
Hãy đọc AGENTS.md, docs/plans/megaplan-exam-sets.md và docs/plans/phase-5-full-qa-stabilization.md trước khi bắt đầu.

Nhiệm vụ của bạn trong phiên này là thực hiện Phase 5 (Bắt buộc): Kiểm Thử Tổng Toàn Diện (Full QA), Xác Nhận Ổn Định Toàn Bộ Các File Từ Phase 1–4 Và Sửa Triệt Để Mọi Lỗi Phát Sinh cho dự án /home/antigravity/baobaby0612-bot/hsg_toan_tphcm.

Yêu cầu bắt buộc:
1. Chạy đầy đủ 7 bước kiểm thử trong docs/plans/phase-5-full-qa-stabilization.md:
   - node --check toàn bộ file JS, kiểm tra ?v=N trong index.html.
   - Tạo PDF 30 đề tổng hợp giả lập (file tạm ngoài git và phải xóa sạch sau test) để test tách tự động, PDF scan, cắt 1 đề, ghép nhiều đề bật/tắt tự chèn trang trắng in 2 mặt (kiểm chứng lại số trang file PDF kết quả).
   - Test flow gắn lại file PDF gốc 1-click sau khi xóa IndexedDB.
   - Test chế độ Hybrid KaTeX (nhập JSON, dán ảnh Ctrl+V, xem Đề/Đáp án, xuất PDF Vector).
   - Test tách biệt tuyệt đối & kiểm thử hồi quy toàn bộ Ngân hàng 6 chuyên đề, trình tạo đề thi thử, trình tự soạn đề, StudyOS bridge, sao lưu JSON và chia mảnh Cloud Sync <= 700 KB.
   - Test giao diện Desktop + Mobile (390x844), bảo đảm 0 lỗi Console và không tràn ngang.
2. Nếu phát hiện bất kỳ lỗi, vấn đề hiệu năng hoặc lệch giao diện nào, phải sửa triệt để ngay và kiểm chứng lại lần nữa.
3. Xóa sạch mọi script/file test tạm, hoàn thiện AGENTS.md (Bản đồ mã nguồn & Stack/Kiến trúc), tự động git commit và git push origin main, rồi báo cáo chi tiết kết quả kiểm thử cùng hướng dẫn sử dụng nhanh cho chủ dự án.
```
