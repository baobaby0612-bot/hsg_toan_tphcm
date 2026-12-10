# Phase 3: Trình Xem Đề/Đáp Án, Tải/In PDF Lẻ & Ghép Nhiều Đề In 2 Mặt (Tự Chèn Trang Trắng) + Cầu nối StudyOS

**Tài liệu mẹ**: [`megaplan-exam-sets.md`](./megaplan-exam-sets.md)  
**Tiền đề bắt buộc**: Phase 1 & Phase 2 đã hoàn chỉnh, bộ 30 đề PDF đã tách và lưu blob trong IndexedDB.  
**Mục tiêu Phase**: Xây dựng trình xem Đề & Đáp án ngay trên web (mặc định giấu đáp án để tự làm), cắt và tải/in **PDF chỉ riêng phần Đề** cho từng đề lẻ để tiết kiệm giấy, đồng thời hỗ trợ **chọn nhiều đề cùng lúc để gộp thành 1 file PDF in 1 lượt** kèm tùy chọn **tự động chèn trang trắng sau đề lẻ trang khi in 2 mặt**, plus cầu nối **Gửi kết quả sang StudyOS 2027**.

---

## 1. Phạm vi file cần tạo / chỉnh sửa

| Thao tác | File | Nội dung |
|---|---|---|
| `[MODIFY]` | `js/exam-sets-pdf.js` | Cắt PDF 1 đề bằng `pdf-lib`, ghép nhiều đề + thuật toán tự chèn trang trắng cho in 2 mặt (`insertBlankForDuplex`), tải xuống / in PDF sạch, trình xem từng trang/cuộn tất cả trang PDF.js có zoom |
| `[MODIFY]` | `js/exam-sets-ui.js` | Modal `#exam-set-viewer-modal` (Tab Đề / Tab Đáp án, zoom, tải/in lẻ, thanh luyện đề & chấm điểm), chế độ tích chọn nhiều đề + **Thanh xuất/in gộp tiết kiệm giấy**, cầu nối StudyOS 2027 |
| `[MODIFY]` | `index.html` | Thêm khung modal `#exam-set-viewer-modal`, tăng `?v=N` cho các CSS/JS thay đổi |
| `[MODIFY]` | `css/exam-sets.css` | Stylesheet cho Viewer Modal (nền tối sang trọng + giấy xem PDF sắc nét), Batch Action Bar nổi/đầu danh sách, nút chọn khoảng đề, responsive mobile |
| `[MODIFY]` | `js/mock-exam.js` *(tùy chọn sạch sẽ)* | Hoặc viết hàm gửi StudyOS riêng trong `js/exam-sets-ui.js` dùng trực tiếp `window.pushExamToStudyOSInbox` & URL fallback `?quickAdd=exam&data=...` để **tuyệt đối không chạm `currentMockExam` hay `problemStatus`** |

---

## 2. Thiết kế kỹ thuật chi tiết

### 2.1. Cắt & Ghép PDF Tiết Kiệm Giấy bằng `pdf-lib` (`js/exam-sets-pdf.js`)

1. **`sliceExamPdfBytes(pdfArrayBuffer, examItem, part = 'exam' | 'answer')`**:
   - Xác định khoảng trang `range = part === 'answer' ? examItem.answerPages : examItem.examPages`.
   - Kiểm tra hợp lệ `range && range.start >= 1 && range.end >= range.start`.
   - Tải nguồn: `const srcDoc = await PDFLib.PDFDocument.load(pdfArrayBuffer);`
   - Giới hạn an toàn `pageCount = srcDoc.getPageCount()`, thu thập mảng `indices = [start-1 .. min(end, pageCount)-1]`.
   - Tạo `outDoc = await PDFLib.PDFDocument.create()`, sao chép `const copied = await outDoc.copyPages(srcDoc, indices)`, thêm vào `outDoc`, đặt metadata title (`De_Thi_...` hoặc `Dap_An_...`), trả về `Uint8Array` (`await outDoc.save()`).

2. **`buildBatchMergedPdfBytes(pdfArrayBuffer, examItems, options)`**:
   - `options = { part: 'exam' | 'answer', insertBlankForDuplex: true }`.
   - Duyệt lần lượt các `examItems` (đã sắp theo `order` tăng dần):
     - Lấy khoảng trang hợp lệ cho đề đó; nếu không có trang hợp lệ thì bỏ qua và ghi nhận vào `skippedExams`.
     - Copy các trang vào `outDoc`.
     - Theo dõi `lastPage = copied[copied.length - 1]`.
     - **Logic chèn trang trắng cho in 2 mặt (`insertBlankForDuplex === true`)**:
       - Đếm số trang của đề vừa thêm: `addedCount = indices.length`.
       - Nếu `addedCount % 2 === 1` **VÀ** đây **không phải** đề hợp lệ cuối cùng trong danh sách gộp:
         - Lấy kích thước chính xác của trang cuối cùng vừa thêm: `const { width, height } = lastPage.getSize();`
         - Chèn đúng 1 trang trắng cùng khổ: `outDoc.addPage([width, height]);`
         - Tăng `blankPagesAdded++`.
   - Trả về:
     ```js
     {
       bytes: await outDoc.save(),
       includedCount,
       skippedExams,
       totalExamPages,
       blankPagesAdded,
       totalOutputPages: totalExamPages + blankPagesAdded
     }
     ```
   - **Lợi ích**: Với A4, 1 trang trắng tự động sau Đề 1 (giả sử dài 3 trang) đảm bảo mặt sau tờ 2 để trống, Đề 2 luôn bắt đầu ở **mặt trước của tờ giấy mới** — cắt đôi tập giấy ra phát riêng từng đề không bao giờ bị dính chữ của đề trước!

3. **`downloadPdfBytes(bytes, filename)` & `printPdfBytes(bytes, title)`**:
   - `downloadPdfBytes`: tạo `Blob([bytes], { type: 'application/pdf' })`, URL tạm, kích hoạt `<a download="${filename}">`, thu hồi URL sau 30 giây.
   - `printPdfBytes`: tạo Blob URL và nhúng `<iframe style="position:fixed;width:0;height:0;border:0;">` ẩn; khi `iframe.onload` thì gọi `iframe.contentWindow.focus(); iframe.contentWindow.print()`. Nếu trình duyệt/chế độ không cho `print()` qua iframe (bắt `try/catch` hoặc trên mobile), tự động fallback mở tab mới (`window.open(blobUrl, '_blank')`) kèm toast hướng dẫn bấm In / Ctrl+P.

### 2.2. Trình Xem PDF Trong App (`#exam-set-viewer-modal`)

1. **Khi bấm `Mở làm bài` trên một đề**:
   - Nạp `blobRecord = await HsgPdfBlobStore.getBlob(exam.pdfBlobId || set.pdfMeta.blobId)`.
   - Nếu thiếu blob trên máy → hiện thông báo rõ ràng + nút mở thẳng hộp thoại **Gắn lại file PDF gốc (1 click)**.
   - Mặc định mở tab **📄 Đề Thi** (`part = 'exam'`), giữ tab **🔑 Đáp Án** đóng kín cho tới khi người dùng chủ động bấm sang.
   - Nếu người dùng mở bằng nút **"🎲 Bốc ngẫu nhiên 1 đề chưa làm"**, mở thẳng đề đó vào Tab Đề Thi.

2. **Bộ điều khiển xem PDF (mượt & rõ nét)**:
   - Tùy chọn xem:
     - Hiển thị tuần tự các trang thuộc khoảng `start..end` (VD: 2 trang đề hoặc 4–6 trang đáp án) theo chiều dọc trong khung cuộn mượt — rất tiện đọc liền mạch Đáp án nhiều trang mà không phải bấm sang trang liên tục.
     - Hỗ trợ nút Zoom (`-`, `100%`, `+`, `Vừa khung`) với `devicePixelRatio` nhân sắc nét (`Math.min(window.devicePixelRatio || 1, 2)`), cùng indicator `Đang xem trang Đề: tr. 12–13 (2 trang)`.
   - Nút hành động ngay trên header modal:
     - **`Tải PDF Đề`** (chỉ xuất `examPages`, tên file `Bo_..._De_01.pdf`)
     - **`In Đề ngay`** (chỉ in `examPages`)
     - **`Tải PDF Đáp Án`** (chỉ xuất `answerPages` — nằm ở Tab Đáp Án hoặc menu phụ để tránh bấm nhầm in tốn giấy)

3. **Thanh Luyện Đề & Chấm Điểm bên trong Viewer Modal**:
   - Nhắc nhẹ dùng **Đồng hồ 120 phút** ở Header chính (hoặc nút bấm bắt đầu/đồng bộ trực tiếp trạng thái với đồng hồ 120 phút sẵn có ở `js/app.js`).
   - 3 nút trạng thái: `⏳ Chưa làm` · `⚠️ Cần xem lại` · `✅ Đã làm xong`.
   - Ô nhập **Điểm đạt được** (`0` – `20`, step `0.25`) + **Ghi chú lỗi sai / Kinh nghiệm** (auto-save vào `hsg_exam_sets_v1` + `window.triggerCloudSave()`).
   - Nút **`Gửi kết quả sang StudyOS 2027`**:
     - Mở mini-modal xác nhận nhanh (Tên đề tự điền `${set.name} - ${exam.title}`, Ngày làm hôm nay, Thời gian làm bài, Điểm tổng `/20` hoặc checkbox `Chưa có điểm — Chờ chấm`, Nhận xét chung).
     - Gọi `window.pushExamToStudyOSInbox(payload)` nếu đã đăng nhập Firebase, hoặc mở `https://baobaby0612-bot.github.io/studyos-2027/?quickAdd=exam&data=...` khi chưa đăng nhập — **hoàn toàn độc lập**, không đụng vào `problemStatus` của Ngân hàng 6 chuyên đề!

### 2.3. Chế độ Chọn Nhiều Đề & Thanh Xuất/In Gộp (`Batch Export Bar`)

1. **Checkbox chọn trên từng thẻ đề** trong `#exam-sets-workspace-view`:
   - `selectedExamIds` (Set theo `setId`, lưu trong bộ nhớ UI phiên hiện tại).
2. **Thanh công cụ chọn nhanh**:
   - Nhập khoảng đề: `Từ đề [1] đến [5]` → nút **`Chọn khoảng`**.
   - Nút **`Chọn 5 đề chưa làm tiếp theo`** (rất thực tế: tuần này in 5 đề tiếp theo ra làm).
   - Nút **`Chọn tất cả đang lọc`** / **`Bỏ chọn`**.
3. **Batch Action Bar (xuất hiện khi `selectedExamIds.size > 0`)**:
   - Tính toán **real-time** số trang dự kiến ngay trước khi bấm xuất:
     - VD: `"Đã chọn 5 đề · 11 trang đề + 3 trang trắng = 14 trang (7 tờ giấy A4 khi in 2 mặt)"`
   - Checkbox mặc định **BẬT (`checked`)**: **`Tự chèn trang trắng sau đề lẻ trang (in 2 mặt không dính đề)`**.
   - Nút chính (màu xanh ngọc): **`Xuất PDF gộp (Chỉ Đề)`**.
   - Nút phụ 1: **`In gộp ngay (Chỉ Đề)`**.
   - Nút phụ 2 (thu gọn/viền mảnh): **`Xuất PDF gộp (Chỉ Đáp án)`**.
   - Nếu trong danh sách bộ đề là loại hỗn hợp (có đề PDF và đề KaTeX — chuẩn bị cho Phase 4): hiện thông báo rõ đề nào dùng PDF và đề nào dùng Vector KaTeX để Phase 4 ghép nối hoàn chỉnh.

---

## 3. Checklist kiểm thử (Verification)

1. `node --check js/exam-sets-pdf.js js/exam-sets-ui.js js/exam-sets-store.js` → thoát code `0`.
2. Kiểm tra `index.html` đã tăng `?v=N` cho mọi CSS/JS đã sửa.
3. Chạy HTTP server cục bộ + bộ đề PDF mẫu gồm nhiều đề có cả số trang **lẻ** (1 trang, 3 trang) và **chẵn** (2 trang):
   - Mở 1 đề trong Viewer Modal → mặc định hiện Tab Đề Thi, không lộ Đáp án; chuyển sang Tab Đáp án → hiển thị sắc nét, zoom hoạt động đúng.
   - Bấm **Tải PDF Đề** → mở file PDF tải về xác nhận **chỉ chứa đúng số trang của phần Đề**, không dính trang Đáp án.
   - Chọn 3 đề có số trang `(3, 2, 1)` với checkbox **Chèn trang trắng in 2 mặt = BẬT**:
     - Đề 1 (3 trang, lẻ) → chèn 1 trang trắng (thành 4).
     - Đề 2 (2 trang, chẵn) → không chèn (0).
     - Đề 3 (1 trang, đề cuối) → không chèn thêm trang trắng thừa ở cuối file!
     - Tổng cộng file PDF gộp phải có đúng `3 + 1 + 2 + 1 = 7` trang. Kiểm tra lại khi tắt checkbox thì phải ra đúng `3 + 2 + 1 = 6` trang.
   - Chấm điểm `18.0`, ghi chú và đánh dấu `done` → kiểm tra thanh tiến độ bộ đề tăng, trong khi tiến độ Ngân hàng 6 chuyên đề và `computeHsgTopicSummary()` không hề bị thay đổi.
   - Kiểm tra nút **Gửi sang StudyOS 2027** sinh đúng cấu trúc payload `hsg_exam_inbox` (hoặc URL fallback `?quickAdd=exam&data=...`) mà không sửa `problemStatus`.
   - Kiểm tra mobile (`390×844`) → Viewer Modal, Batch Action Bar và các nút bấm không tràn màn hình.

---

## 4. Quy trình Git & Cập nhật `AGENTS.md`

- Cập nhật `AGENTS.md` (nếu có bổ sung module/hàm quan trọng).
- Tự động `git add`, `git commit`, `git push origin main`.
- In sẵn **Prompt Mở Phiên Phase 4** ở cuối câu trả lời.

---

## 5. Khung Prompt Mở Phiên (Copy để chạy Phase 3)

```text
Hãy đọc AGENTS.md, docs/plans/megaplan-exam-sets.md và docs/plans/phase-3-exam-viewer-batch-print.md trước khi chỉnh sửa bất kỳ dòng code nào.

Nhiệm vụ của bạn trong phiên này là triển khai trọn vẹn Phase 3: Trình Xem Đề/Đáp Án, Cắt & Tải/In PDF Lẻ (Chỉ Đề) & Ghép Nhiều Đề In 2 Mặt (Tự Chèn Trang Trắng) + Cầu nối StudyOS 2027 cho dự án /home/antigravity/baobaby0612-bot/hsg_toan_tphcm.

Yêu cầu bắt buộc:
1. Mở rộng js/exam-sets-pdf.js, js/exam-sets-ui.js, css/exam-sets.css và index.html đúng thiết kế trong docs/plans/phase-3-exam-viewer-batch-print.md.
2. Bảo đảm thuật toán buildBatchMergedPdfBytes tự chèn đúng 1 trang trắng cùng khổ sau các đề lẻ trang (trừ đề cuối cùng) khi bật tùy chọn in 2 mặt, và đếm hiển thị chính xác số trang đề + số trang trắng + số tờ A4 trên Batch Bar.
3. Bảo đảm tính năng Gửi kết quả đề trong Kho Bộ Đề Riêng sang StudyOS 2027 hoàn toàn tách biệt, không chạm vào currentMockExam hay problemStatus của Ngân hàng 6 chuyên đề.
4. Tăng ?v=N trong index.html, chạy node --check và kiểm thử thực tế file PDF cắt lẻ & file PDF gộp (bật/tắt trang trắng) trên HTTP server cục bộ, kiểm tra cả desktop & mobile 390x844.
5. Cập nhật AGENTS.md, tự động git commit và git push origin main, sau đó in ra khung Prompt Mở Phiên Phase 4 sẵn sàng để copy.
```
