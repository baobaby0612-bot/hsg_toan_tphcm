# Phase 2: Trình Tách PDF 30 Đề Thông Minh (Auto-Detect, Thumbnail Grid, Scan PDF & Gắn lại PDF)

**Tài liệu mẹ**: [`megaplan-exam-sets.md`](./megaplan-exam-sets.md)  
**Tiền đề bắt buộc**: Phase 1 (`js/exam-sets-store.js`, `js/exam-sets-ui.js`, `css/exam-sets.css`) đã hoạt động ổn định.  
**Mục tiêu Phase**: Cho phép nạp file PDF bộ 30 đề HSG TP.HCM rất nặng (bố cục `Đề 1 → Đáp án 1 → Đề 2 → Đáp án 2...`), tự động dò ranh giới Đề & Đáp án bằng `PDF.js`, cung cấp bảng chỉnh nhanh kèm **lưới thumbnail trang tải lười (lazy-render)**, bộ công cụ cắt nhanh cho **PDF ảnh scan**, lưu binary vào IndexedDB 1 lần duy nhất, và hỗ trợ flow **1-click gắn lại file PDF gốc** khi mở ở máy khác qua Cloud Sync.

---

## 1. Phạm vi file cần tạo / chỉnh sửa

| Thao tác | File | Nội dung |
|---|---|---|
| `[NEW]` | `js/exam-sets-pdf.js` | Bộ phân tích PDF bằng `PDF.js`, thuật toán dò ranh giới Đề/Đáp án, bộ công cụ chia PDF Scan, trình dựng thumbnail lười, trình lưu IndexedDB & flow gắn lại file PDF gốc |
| `[MODIFY]` | `index.html` | Thêm CDN `pdf-lib@1.17.1`, thêm modal `#pdf-splitter-modal` (Wizard tách bộ đề), nhúng `js/exam-sets-pdf.js?v=1`, tăng `?v=N` cho các asset sửa |
| `[MODIFY]` | `js/exam-sets-ui.js` | Kết nối nút **`+ Tách PDF bộ đề`** vào `openPdfSplitterModal()`, hiển thị banner cảnh báo + nút **`Gắn lại file PDF gốc`** khi bộ đề PDF chưa có blob trên máy hiện tại |
| `[MODIFY]` | `css/exam-sets.css` | Stylesheet cho Wizard tách PDF (bảng ranh giới 2 cột với lưới thumbnail bên cạnh, thanh tiến độ quét trang, thẻ scan helper, preview phóng to trang) |

---

## 2. Thiết kế kỹ thuật chi tiết

### 2.1. Nạp PDF & Thuật toán Tự động Dò Ranh Giới (`js/exam-sets-pdf.js`)

1. **`loadPdfDocumentForSplit(file)`**:
   - Đọc `arrayBuffer = await file.arrayBuffer()`.
   - Cấu hình `pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'`.
   - Mở `pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise`.
   - Tạo `fingerprint = `${file.size}_${pdfDoc.numPages}_${file.name}`` và `blobId = 'blob_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6)`.

2. **`autoDetectExamBoundaries(pdfDoc, onProgress, cancelToken)`**:
   - Quét từng trang `1..totalPages` theo lô 5 trang một lượt (`await new Promise(r => setTimeout(r, 0))`) để giao diện không bị đơ với PDF 200–400 trang; cập nhật thanh tiến độ `Đang phân tích trang X / Y...` và hỗ trợ nút Hủy quét.
   - Trích xuất văn bản theo dòng (gom các `textContent.items` theo tọa độ `transform[5]` Y gần nhau) để giữ đúng cấu trúc dòng đầu trang.
   - **Phát hiện PDF Scan**: tính số ký tự trung bình/trang (`avgChars`). Nếu `avgChars < 25` trên phần lớn số trang → gắn cờ `isLikelyScan = true` và tự mở sẵn bảng hỗ trợ tách nhanh PDF Scan.
   - **Loại bỏ nhiễu**:
     - Phát hiện header/footer lặp lại ở đầu/cuối mỗi trang (xuất hiện trên `>= 30%` số trang) để không nhầm tiêu đề lặp thành đầu đề mới.
     - Phát hiện trang Mục lục (`MỤC LỤC` hoặc 1 trang chứa `>= 3` dòng `Đề \d+`) để bỏ qua khi nhận diện ranh giới đề.
   - **Nhận diện mốc Đề mới (Exam Start)** ở phần đầu trang (top 35% nội dung text):
     - Khớp các mẫu chuẩn tiếng Việt (không phân biệt hoa/thường linh hoạt dấu):
       - `/^(?:đề\s+(?:thi\s+)?(?:thử\s+)?(?:số|minh\s*họa|luyện)?\s*0*(\d{1,2})\b)/i`
       - `/^(?:đề\s*0*(\d{1,2})\s*[-–:.])/i`
       - `/SỞ\s+GIÁO\s+DỤC\s+VÀ\s+ĐÀO\s+TẠO.*?(?:THÀNH\s+PHỐ\s+HỒ\s+CHÍ\s+MINH|TP\.?\s*HCM)/i` kết hợp `KỲ THI CHỌN HỌC SINH GIỎI` (khi trang trước không phải cùng đề).
   - **Nhận diện mốc Đáp án (Answer Start)** trong từng khoảng từ `examStart[i]` đến `examStart[i+1] - 1`:
     - Khớp các mẫu: `/^(?:hướng\s+dẫn\s+chấm|đáp\s+án|lời\s+giải\s+chi\s+tiết|bài\s+giải|hướng\s+dẫn\s+giải)\b/i`.
   - **Xử lý trường hợp Đề và Đáp án cùng bắt đầu/kết thúc liền trang**:
     - Mặc định với `Đề N` bắt đầu trang `pE`, `Đáp án N` bắt đầu trang `pA`, và `Đề N+1` bắt đầu trang `pNext`:
       - Nếu `pA > pE`: `examPages = { start: pE, end: pA - 1 }`, `answerPages = { start: pA, end: pNext - 1 }`.
       - Nếu `pA === pE`: gắn cờ `samePageWarning: true` và tô vàng để người dùng kiểm tra nhanh trên thumbnail.
       - Nếu chưa tìm thấy `Đáp án` trong khoảng: để `answerPages = null` (hoặc gợi ý cần rà trên thumbnail).

### 2.2. Trình Chỉnh Sửa 2 Cột + Lưới Thumbnail Lười + Hỗ trợ PDF Scan

Bố cục bên trong Modal `#pdf-splitter-modal` (rộng `modal-xl`):

1. **Bước 1 — Chọn file PDF & Cấu hình tên Bộ đề**:
   - Kéo-thả hoặc chọn file `.pdf`.
   - Nhập tên Bộ đề (tự điền từ tên file bỏ `.pdf`, VD: `Bộ 30 Đề HSG Toán 12 TP.HCM`).
   - Nút **`Quét tự động Đề & Đáp án`** + nút **`Bỏ qua quét — Tách thủ công / PDF Scan`** (tránh chờ nếu người dùng biết trước file là PDF ảnh scan).

2. **Bước 2 — Rà soát & Tinh chỉnh Ranh giới (2 cột cạnh nhau)**:
   - **Cột trái — Bảng danh sách đề (`Splitter Rows Table`)**:
     - Mỗi hàng gồm: STT (`Đề 01`), Tên đề (input), **Trang Đề** (`Từ` – `Đến`, hiển thị badge số trang VD `2 tr`), **Trang Đáp án** (`Từ` – `Đến` hoặc trống), badge cảnh báo nếu có giao cắt/cùng trang, nút **`Nhảy tới trang`** (scroll thumbnail cột phải tới đúng trang đó), nút **`+ Chèn đề`** / **`Xóa dòng`**.
     - Thanh **Công cụ tách nhanh (dành cho PDF Scan hoặc chỉnh hàng loạt)**:
       1. *Chia đều theo bước lặp*: `Bắt đầu từ trang [X]`, `Số đề [30]`, `Số trang/Đề [2]`, `Số trang/Đáp án [4]` → bấm **`Áp dụng chia đều`**.
       2. *Nhập nhanh danh sách khoảng trang*: ô text dán nhanh dạng `1-2 | 3-6` mỗi dòng cho 1 đề → bấm **`Áp dụng danh sách`**.
       3. *Chế độ chấm mốc trực tiếp trên Thumbnail*: chọn dòng đề đang active và bấm **`Đặt làm đầu Đề`** hoặc **`Đặt làm đầu Đáp án`** ngay trên ảnh thumbnail.
   - **Cột phải — Lưới Thumbnail Xem Trước (`Lazy Thumbnail Viewer`)**:
     - Dùng `IntersectionObserver` chỉ render canvas trang khi thumbnail đi vào vùng nhìn (`scale ~0.28`), giữ bộ nhớ thấp (giới hạn cache canvas hoặc chuyển nhẹ sang DataURL nhỏ / hủy render task cũ khi đóng modal).
     - Ô nhập `Nhảy nhanh tới trang [N]`.
     - Hiển thị badge màu trên mỗi thumbnail thuộc mốc đang đánh dấu:
       - Viền xanh dương / nhãn `Đầu Đề XX`
       - Viền vàng hổ phách / nhãn `Đầu Đáp án XX`
     - Bấm vào kính lúp trên thumbnail để mở **Xem phóng to trang N** (`scale ~1.35`) đọc rõ chữ ngay trong wizard trước khi lưu.
     - Nút nhanh dưới mỗi thumbnail: **`Đánh dấu Đầu Đề`** · **`Đánh dấu Đầu Đáp án`** (tự tính lại `end` của đề/đáp án liền trước một cách hợp lý).

3. **Bước 3 — Kiểm tra hợp lệ & Lưu vào IndexedDB (`commitPdfSplitSet()`)**:
   - Validate:
     - Mọi hàng phải có `1 <= examPages.start <= examPages.end <= totalPages`.
     - Nếu `answerPages` có nhập thì phải hợp lệ `1 <= start <= end <= totalPages`.
     - Phát hiện & cảnh báo (nhưng cho phép xác nhận nếu cố ý) các dòng trùng trang hoặc đề bị thiếu.
   - Lưu binary gốc vào IndexedDB: `await HsgPdfBlobStore.saveBlob(blobId, currentFile, pdfMeta)`.
   - Gọi `createExamSet(...)` (hoặc cập nhật nếu đang chỉnh lại ranh giới bộ đề có sẵn), đóng modal, chuyển vào `#exam-sets-workspace-view` và tự động mở bộ đề vừa tách.

### 2.3. Chỉnh sửa ranh giới sau khi đã tách & Flow Gắn lại File PDF gốc

1. **Chỉnh lại mốc trang (Edit Split Mapping)**:
   - Cho phép bấm **`Chỉnh mốc trang`** ngay trên bộ đề PDF đã tạo (mở lại `#pdf-splitter-modal` nạp sẵn `examSets` hiện có và đọc blob từ IndexedDB, giữ nguyên `status`, `score`, `note` của từng đề theo `id`/`order`!).
2. **Flow gắn lại file PDF gốc trên máy khác (`reattachPdfToExamSet(setId, file)`)**:
   - Khi mở Bộ đề PDF đã sync từ Firestore về máy mới mà `HsgPdfBlobStore.hasBlob(set.pdfMeta.blobId)` trả về `false`:
     - Hiển thị banner nổi bật ở đầu danh sách đề: *"Bộ đề này được đồng bộ từ đám mây (30 đề, file gốc: `...pdf`, 180 trang) nhưng file PDF chưa lưu trên thiết bị này."*
     - Nút **`📂 Gắn lại file PDF gốc (1 click)`** mở `<input type="file" accept=".pdf">`.
     - Đọc số trang file mới chọn: nếu khớp `totalPages` thì lưu thẳng dưới `set.pdfMeta.blobId` hiện có; nếu khác số trang thì hiện dialog cảnh báo hỏi người dùng có chắc chắn muốn gắn hay không.
     - Sau khi lưu vào IndexedDB, banner tự biến mất và toàn bộ 30 đề xem/in được ngay lập tức không cần tách lại!

---

## 3. Checklist kiểm thử (Verification)

1. `node --check js/exam-sets-pdf.js js/exam-sets-ui.js js/exam-sets-store.js` → không có lỗi cú pháp.
2. Kiểm tra `index.html` đã có CDN `pdf-lib@1.17.1` và tăng `?v=N` cho mọi CSS/JS thay đổi.
3. Thử nghiệm trên HTTP server cục bộ:
   - Nạp file PDF text có nhiều đề mẫu (`Đề 1 → Đáp án 1 → Đề 2 → Đáp án 2...`): kiểm tra `autoDetectExamBoundaries()` phát hiện đúng trang bắt đầu của từng đề và từng đáp án, lưới thumbnail render mượt mà, bấm **Xem phóng to** rõ nét.
   - Thử chế độ **PDF Scan** (`Chia đều theo bước lặp` & `Đánh dấu trực tiếp trên thumbnail`): tạo đủ các dòng đề chuẩn xác, chỉnh sửa trực tiếp `start`/`end` hoạt động mượt.
   - Lưu bộ đề → đóng tab/tải lại trang (`F5`) → kiểm tra IndexedDB vẫn còn file PDF gốc, không phình `localStorage` `hsg_exam_sets_v1`.
   - Thử mô phỏng xóa blob khỏi IndexedDB → reload trang → kiểm tra banner **Gắn lại file PDF gốc** xuất hiện và gắn lại 1 click thành công.

---

## 4. Quy trình Git & Cập nhật `AGENTS.md`

- Cập nhật `AGENTS.md` mục `## Bản đồ mã nguồn` và `## Stack & Kiến trúc` (thêm `js/exam-sets-pdf.js` và CDN `pdf-lib 1.17.1`).
- Tự động `git add`, `git commit`, `git push origin main`.
- In sẵn **Prompt Mở Phiên Phase 3** ở cuối câu trả lời.

---

## 5. Khung Prompt Mở Phiên (Copy để chạy Phase 2)

```text
Hãy đọc AGENTS.md, docs/plans/megaplan-exam-sets.md và docs/plans/phase-2-pdf-splitter-wizard.md trước khi chỉnh sửa bất kỳ dòng code nào.

Nhiệm vụ của bạn trong phiên này là triển khai trọn vẹn Phase 2: Trình Tách PDF 30 Đề Thông Minh (PDF.js auto-detect, Lưới Thumbnail Lazy, Hỗ trợ PDF Scan & Flow Gắn lại File PDF gốc) cho dự án /home/antigravity/baobaby0612-bot/hsg_toan_tphcm.

Yêu cầu bắt buộc:
1. Tạo js/exam-sets-pdf.js và cập nhật index.html (CDN pdf-lib@1.17.1 + modal #pdf-splitter-modal), js/exam-sets-ui.js, css/exam-sets.css đúng thiết kế trong docs/plans/phase-2-pdf-splitter-wizard.md.
2. Bảo đảm hiệu năng mượt với file PDF lớn (quét async từng lô nhỏ, lưới thumbnail dùng IntersectionObserver tải lười và giải phóng canvas hợp lý).
3. Hỗ trợ đầy đủ cả PDF có lớp text và PDF ảnh scan, đồng thời có flow Chỉnh lại mốc trang (giữ nguyên tiến độ/điểm/ghi chú) và flow Gắn lại PDF gốc 1-click khi đồng bộ sang máy mới.
4. Tăng ?v=N trong index.html, chạy node --check và kiểm thử thực tế trên HTTP server cục bộ (không lỗi Console).
5. Cập nhật AGENTS.md, tự động git commit và git push origin main, sau đó in ra khung Prompt Mở Phiên Phase 3 sẵn sàng để copy.
```
