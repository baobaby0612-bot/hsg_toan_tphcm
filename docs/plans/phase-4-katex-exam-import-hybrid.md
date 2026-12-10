# Phase 4: Chế Độ Hybrid — Nhập Đề KaTeX Trọn Bộ (Gemini/JSON) & Xuất PDF Vector Chuẩn TP.HCM

**Tài liệu mẹ**: [`megaplan-exam-sets.md`](./megaplan-exam-sets.md)  
**Tiền đề bắt buộc**: Phase 1, Phase 2 và Phase 3 đã hoạt động ổn định.  
**Mục tiêu Phase**: Hoàn thiện vế thứ 2 của kiến trúc Hybrid — cho phép nhập trọn đề thi HSG Toán 12 TP.HCM (6 câu kèm đáp án/lời giải chi tiết) từ Gemini hoặc JSON vào **Kho Bộ Đề Riêng** (tách biệt khỏi `PROBLEMS`), gắn ảnh minh họa từng câu (`Ctrl+V`), xem Đề/Đáp án KaTeX ngay trong Viewer Modal, và **xuất/in PDF Vector A4 chuẩn Sở GD&ĐT TP.HCM** (cả đơn lẻ từng đề lẫn in gộp nhiều đề).

---

## 1. Phạm vi file cần tạo / chỉnh sửa

| Thao tác | File | Nội dung |
|---|---|---|
| `[NEW]` | `js/exam-sets-katex.js` | Prompt Gemini chuyên dụng cho trọn đề 6 câu, bộ phân tích & sửa JSON KaTeX (`safeParseJSONWithLatex`), trình xem trước & nạp vào Bộ đề, bộ render trang A4 Đề & Đáp án KaTeX, trình dán ảnh `Ctrl+V` cho từng câu trong đề, và bộ xuất/in PDF Vector đơn & gộp |
| `[MODIFY]` | `index.html` | Thêm modal `#katex-exam-import-modal`, nhúng `js/exam-sets-katex.js?v=1`, tăng `?v=N` cho các CSS/JS thay đổi |
| `[MODIFY]` | `js/exam-sets-ui.js` | Kết nối nút **`+ Nhập đề KaTeX`**, mở xem đề `type === 'katex'` trong cùng `#exam-set-viewer-modal` (Tab Đề / Tab Đáp án, Zoom, Xuất PDF Đề / Đáp án), hỗ trợ in gộp cho bộ đề KaTeX (và báo rõ nếu người dùng chọn lẫn cả PDF + KaTeX cùng lúc) |
| `[MODIFY]` | `js/sync.js` | Kiểm tra & hoàn thiện `cleanExamSetsForCloud` nén ảnh Base64 `diagramImg` trong `examSets[].exams[].questions[]` dưới `MAX_SINGLE_IMG_BYTES` và giữ mỗi mảnh `hsg_exam_sets* <= 700 KB` |
| `[MODIFY]` | `css/exam-sets.css` | Stylesheet cho Modal nhập đề KaTeX, khung xem giấy A4 KaTeX trong Viewer Modal, và nút dán ảnh hình vẽ từng câu |

---

## 2. Thiết kế kỹ thuật chi tiết

### 2.1. Master Prompt Gemini & Nhập Đề KaTeX (`js/exam-sets-katex.js`)

1. **`GEMINI_FULL_EXAM_PROMPT`**:
   - Thiết kế chuẩn để người dùng gửi file PDF/Word đề thi + đáp án cho Gemini và nhận lại **1 khối ```json ... ``` duy nhất** chứa mảng các đề (`1` đề hoặc nhiều đề mỗi lần):
     ```json
     [
       {
         "title": "Đề số 01 — Sở GD&ĐT TP.HCM (Tham khảo)",
         "subtitle": "Chuẩn 6 câu · 20 điểm · 120 phút",
         "questions": [
           {
             "label": "Câu 1",
             "points": "4,0 điểm",
             "topic": "cd1",
             "problem": "<p>...</p>",
             "solution": "<p>...</p>",
             "needsDiagram": false,
             "diagramNote": "",
             "diagramSVG": ""
           }
         ]
       }
     ]
     ```
   - Hướng dẫn rõ trong prompt:
     - Giữ nguyên công thức toán trong `$...$` / `$$...$$`, thẻ đoạn `<p>...</p>`, ý nhỏ `<p class="pl-4">a) ...</p>`.
     - Giữ đủ `6` câu theo đúng thang điểm TP.HCM (`4,0 - 4,0 - 3,0 - 3,0 - 3,0 - 3,0`).
     - Không tự bịa đáp án sai số liệu; đưa phần lời giải vào `"solution"`.
     - Nếu câu có hình vẽ: đặt `"needsDiagram": true`, mô tả vào `"diagramNote"` để người dùng chụp dán bằng `Ctrl+V` (hoặc tùy chọn SVG sạch nếu là đồ thị đơn giản).

2. **Parse & Preview (`parseKatexExamInput(rawText)`)**:
   - Tái sử dụng `safeParseJSONWithLatex`, `attemptAutoRepairJSON`, `cleanCorruptedMathMLText` từ `js/importer.js` (kèm fallback nội bộ an toàn nếu không tìm thấy).
   - Chuẩn hóa đầu vào dù người dùng dán 1 object đề `{ ... }` hay 1 mảng `[ { ... } ]`.
   - Kiểm tra cấu trúc: tên đề, số lượng câu, tính điểm tổng, render thử KaTeX ngay trong Tab Xem Trước kèm badge *"Cần dán hình"* cho những câu có `needsDiagram: true`.
   - Cho phép chọn đích lưu:
     - **Tạo Bộ Đề Mới** (nhập tên bộ mới), HOẶC
     - **Thêm vào Bộ Đề Đang Có** (VD: bổ sung hoặc số hóa thêm đề vào bộ hiện tại, tự gán `order` tiếp theo).
   - Lưu vào `examSets` (`type: 'katex'`), lưu `localStorage` & gọi `window.triggerCloudSave()`. **Tuyệt đối không đẩy vào `PROBLEMS` hay `customProblems`**.

### 2.2. Quản lý Hình Minh Họa (`Ctrl+V`) cho Câu Hỏi trong Đề KaTeX

- Trong Tab Đáp án/Xem đề của `#exam-set-viewer-modal` hoặc ngay trong `#katex-exam-import-modal`:
  - Cho phép bấm nút **`📷 Dán / Sửa ảnh hình vẽ`** trên từng câu (`questions[qIdx]`).
  - Hỗ trợ `Ctrl+V` từ Clipboard / Snipping Tool hoặc chọn file ảnh, tự động nén về JPEG tối đa `800px` trên nền trắng (giống hệt `compressImageFile` ở `js/diagrams-modal.js`, chất lượng `0.80`).
  - Lưu trực tiếp vào `exam.questions[qIdx].diagramImg` (không ghi đè sang `diagramOverrides` của Ngân hàng!).

### 2.3. Render Giấy A4 & Xuất PDF Vector Đơn / Gộp cho Đề KaTeX

1. **`buildKatexExamSheetHTML(set, exam, mode = 'exam' | 'answer')`**:
   - Tái sử dụng bố cục chuẩn Sở GD&ĐT TP.HCM của `css/exam-print.css` (header 2 cột `SỞ GIÁO DỤC VÀ ĐÀO TẠO THÀNH PHỐ HỒ CHÍ MINH` + `KỲ THI CHỌN HỌC SINH GIỎI LỚP 12`, danh hiệu `ĐỀ SỐ ...` hoặc `HƯỚNG DẪN CHẤM — ĐỀ SỐ ...`, font `Times New Roman / Tinos`, cỡ chữ `11.5pt`, pure black `#000000`).
   - Tab **Đề Thi** (`mode === 'exam'`): chỉ render đề bài `q.problem` + hình minh họa (`diagramImg` hoặc SVG đã chuyển đen trắng qua `convertSvgMarkupForWhitePaper()`).
   - Tab **Đáp Án** (`mode === 'answer'`): render đề bài tóm gọn + khối `Lời giải & Đáp án chi tiết` (`q.solution`).
   - Sau khi gán vào container xem trước, chạy `renderMathInElement` với đầy đủ 4 delimiters `$$`, `$`, `\(`, `\[` (bảo toàn công thức toán 100%).

2. **Xuất PDF Vector Đơn Lẻ & Gộp Nhiều Đề KaTeX**:
   - **Đơn lẻ (`exportKatexExamVectorPDF(set, exam, mode)`)**: mở hidden print iframe mang CSS chuẩn `css/exam-print.css` + KaTeX CSS, tạm đổi `document.title` thành tên file chuẩn (`Bo_..._De_01.pdf` hoặc `Bo_..._Dap_An_01.pdf`), chờ font + ảnh decode xong mới gọi `iframe.contentWindow.print()`, khôi phục title sạch sẽ.
   - **Gộp nhiều đề KaTeX (`exportBatchKatexExamsVectorPDF(set, exams, { mode, insertBlankForDuplex })`)**:
     - Tạo 1 tài liệu in HTML chứa lần lượt các `.exam-page-sheet` của từng đề đã chọn, mỗi đề cách nhau bằng `break-before: page` (hoặc `break-before: right` khi `insertBlankForDuplex === true`, kèm chú thích rõ cho trình duyệt về cách xử lý trang chẵn/lẻ khi xuất PDF/in 2 mặt).
   - **Trường hợp chọn lẫn cả đề PDF + đề KaTeX trong 1 bộ Hybrid (`mode === 'mixed'`)**:
     - Khi bấm Xuất PDF Gộp trên Batch Bar: tách rõ thành 2 bước/thông báo minh bạch (VD: xuất file gộp cho nhóm N đề PDF bằng `pdf-lib`, và mở cửa sổ in PDF Vector gộp cho nhóm M đề KaTeX) — không bao giờ âm thầm bỏ sót đề người dùng đã chọn!

### 2.4. Bảo đảm Cloud Sync `hsg_exam_sets` với Ảnh Base64

- Kiểm tra kỹ trong `js/sync.js`:
  - `cleanExamSetsForCloud()` duyệt qua từng `set.exams[i].questions[j]`, nếu có `diagramImg` dài quá `MAX_SINGLE_IMG_BYTES` (`450 KB`) thì tự động nén xuống bằng `recompressDataUrlIfOversized()`.
  - Nếu 1 bộ đề chứa quá nhiều đề KaTeX kèm nhiều ảnh vượt quá `MAX_DOC_BYTES` (`700 KB`), tự động tách bộ đó thành các mảnh `hsg_exam_sets`, `hsg_exam_sets_c1`..`cN` (nếu 1 `ExamSet` đơn lẻ chứa cả 30 đề KaTeX + ảnh vượt `700 KB`, hỗ trợ chia mảnh ở mức `exam` hoặc gói vừa `700 KB` an toàn!).
  - **Cải tiến quan trọng cho trường hợp 1 bộ có 30 đề KaTeX + ảnh > 700 KB**:
    - Nếu một `ExamSet` chứa 30 đề KaTeX nặng tổng > `700 KB`, `packArrayChunks` cấp `ExamSet` sẽ thấy 1 item vượt `700 KB`. Vì vậy trong Phase 4 cần thiết kế thêm hàm chia mảnh an toàn cấp đề (`splitLargeExamSetIfNeeded` hoặc gói danh sách `{ setMeta, examChunk }` khi cần) — đảm bảo 30 đề KaTeX kèm ảnh chụp vẫn đồng bộ trọn vẹn lên Firestore không bị cắt mất ảnh hay mất đề!

---

## 3. Checklist kiểm thử (Verification)

1. `node --check js/exam-sets-katex.js js/exam-sets-ui.js js/exam-sets-store.js js/sync.js` → thoát code `0`.
2. Kiểm tra `index.html` đã tăng `?v=N` cho mọi CSS/JS đã sửa.
3. Chạy HTTP server cục bộ:
   - Copy Prompt Gemini trong Tab 2 của `#katex-exam-import-modal`, kiểm tra nội dung đầy đủ, rõ ràng.
   - Dán dữ liệu JSON 1 đề 6 câu có đủ công thức toán (`$...$`, `$$...$$`, `\frac`, `\int`, `\overrightarrow`, bảng biến thiên/hình SVG) → xem trước render KaTeX chính xác, không bị vỡ chữ.
   - Dán 1 ảnh chụp hình đề bằng `Ctrl+V` vào Câu 4 → ảnh nén gọn và hiển thị ngay trong đề.
   - Lưu vào Bộ Đề Riêng → kiểm tra `PROBLEMS.length` của Ngân hàng **vẫn giữ nguyên**, không bị trộn câu hỏi vào Ngân hàng.
   - Mở đề trong `#exam-set-viewer-modal` → Tab Đề Thi ẩn lời giải, Tab Đáp Án hiện lời giải rõ ràng; bấm **Xuất PDF Đề** kiểm tra khung in A4 sạch đẹp, SVG chuyển đen trắng chuẩn.
   - Kiểm tra hàm `packExamSetsChunks` giả lập với bộ 30 đề KaTeX + nhiều ảnh Base64 vượt `700 KB` → xác nhận tự chia mảnh đều dưới `700 KB` và ghép lại đủ 30 đề không mất dữ liệu.

---

## 4. Quy trình Git & Cập nhật `AGENTS.md`

- Cập nhật `AGENTS.md` mục `## Bản đồ mã nguồn` & `## Stack & Kiến trúc` (thêm `js/exam-sets-katex.js` và cơ chế chia mảnh cấp đề cho `hsg_exam_sets`).
- Tự động `git add`, `git commit`, `git push origin main`.
- In sẵn **Prompt Mở Phiên Phase 5 (Phase Kiểm thử Tổng Toàn diện cuối cùng)** ở cuối câu trả lời.

---

## 5. Khung Prompt Mở Phiên (Copy để chạy Phase 4)

```text
Hãy đọc AGENTS.md, docs/plans/megaplan-exam-sets.md và docs/plans/phase-4-katex-exam-import-hybrid.md trước khi chỉnh sửa bất kỳ dòng code nào.

Nhiệm vụ của bạn trong phiên này là triển khai trọn vẹn Phase 4: Chế Độ Hybrid — Nhập Đề KaTeX Trọn Bộ (Gemini/JSON), Dán Ảnh Từng Câu & Xuất PDF Vector Chuẩn TP.HCM (Đơn/Gộp) cho dự án /home/antigravity/baobaby0612-bot/hsg_toan_tphcm.

Yêu cầu bắt buộc:
1. Tạo js/exam-sets-katex.js và cập nhật index.html (#katex-exam-import-modal), js/exam-sets-ui.js, js/sync.js, css/exam-sets.css đúng thiết kế trong docs/plans/phase-4-katex-exam-import-hybrid.md.
2. Tuyệt đối giữ tách biệt khỏi PROBLEMS / customProblems / problemStatus; giữ toàn vẹn KaTeX và layout in A4 chuẩn đen trắng của css/exam-print.css.
3. Bảo đảm cơ chế đồng bộ Firestore hsg_exam_sets xử lý được bộ 30 đề KaTeX có kèm nhiều ảnh Base64 mà mỗi mảnh luôn <= 700 KB và không làm mất đề hay mất ảnh.
4. Tăng ?v=N trong index.html, chạy node --check và kiểm thử thực tế trên HTTP server cục bộ (import JSON, dán ảnh Ctrl+V, xem Tab Đề/Đáp Án, xuất PDF Vector đơn/gộp).
5. Cập nhật AGENTS.md, tự động git commit và git push origin main, sau đó in ra khung Prompt Mở Phiên Phase 5 (Kiểm thử tổng toàn diện cuối cùng) sẵn sàng để copy.
```
