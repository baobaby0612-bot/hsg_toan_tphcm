# Megaplan: Kho Bộ Đề Riêng (Hybrid Tách PDF 30 Đề + Nhập Đề KaTeX)

**Dự án**: `baobaby0612-bot/hsg_toan_tphcm`  
**Phạm vi**: Thêm phân hệ **Kho Bộ Đề Riêng** tách biệt hoàn toàn khỏi Ngân hàng 130+ câu hỏi theo 6 chuyên đề (`PROBLEMS`), phục vụ tách bộ 30 đề HSG Toán 12 TP.HCM từ file PDF gốc nặng (hoặc nhập đề chuẩn KaTeX) để in tiết kiệm giấy và theo dõi tiến độ riêng.

---

## 1. Mục tiêu & Bối cảnh bài toán

Chủ dự án có sẵn một file PDF lớn (~30 đề thi HSG Toán 12 theo đúng cấu trúc Sở GD&ĐT TP.HCM kèm đáp án chi tiết nằm liền ngay sau từng đề: `Đề 1 → Đáp án 1 → Đề 2 → Đáp án 2 → ...`). Nếu in toàn bộ file một lần sẽ rất tốn giấy (in cả phần đáp án dài) và khó quản lý tiến độ theo từng đề.

**Mục tiêu giải pháp**:
1. **Tách biệt hoàn toàn khỏi Ngân hàng câu hỏi**: Kho Bộ Đề Riêng có mục điều hướng riêng trên Sidebar, thanh tiến độ riêng (`X/30 đề`), trạng thái làm bài, điểm số `/20` và ghi chú riêng — **tuyệt đối không làm nhiễu** `PROBLEMS`, `problemStatus`, `hsg_toan12_tphcm_state_v1`, hay `computeHsgTopicSummary()`.
2. **Kiến trúc Hybrid (PDF Gốc + KaTeX)**:
   - **Chế độ Tách PDF Nặng (Primary)**: Nạp file PDF lớn 1 lần trên trình duyệt, lưu binary cục bộ trong **IndexedDB** (`hsg_exam_sets_pdf_db_v1`), tự động quét ranh giới Đề/Đáp án bằng `PDF.js` (kèm lưới thumbnail + công cụ cho PDF ảnh scan), cắt và ghép file PDF theo yêu cầu bằng `pdf-lib`.
   - **Chế độ Đề KaTeX (Hybrid)**: Cho phép dùng Prompt Gemini / JSON nhập trọn đề 6 câu kèm lời giải chi tiết, render trên giấy A4 chuẩn Sở GD&ĐT TP.HCM, xuất PDF Vector sắc nét và đồng bộ toàn văn đa thiết bị qua Firestore.
3. **In ấn cực kỳ tiết kiệm giấy**:
   - Mở đề trong trình xem riêng: mặc định chỉ hiện tab **📄 Đề Thi**; tab **🔑 Đáp Án** tách riêng để xem trên máy tính/iPad không cần in.
   - Tải/In PDF **chỉ phần Đề** của từng đề lẻ hoặc **chọn nhiều đề cùng lúc** (VD: `Đề 1 → 5` hoặc `5 đề chưa làm tiếp theo`) để gộp vào 1 file PDF in 1 lượt.
   - Tùy chọn mặc định **BẬT**: **"Tự chèn trang trắng cho đề lẻ trang khi in 2 mặt"** để mặt sau của trang cuối Đề 1 không dính sang trang đầu Đề 2.

---

## 2. Kiến trúc tổng thể (Hybrid Architecture)

```mermaid
flowchart TD
    SB["Sidebar Navigation"] -->|"Mặc định: 6 Chuyên đề"| BANK["#bank-workspace-view (Ngân hàng PROBLEMS — Không đổi)"]
    SB -->|"Kho Bộ Đề Riêng"| SETS["#exam-sets-workspace-view"]

    SETS --> STORE["js/exam-sets-store.js"]
    STORE -->|"Metadata + KaTeX + Tiến độ"| LS["localStorage: hsg_exam_sets_v1"]
    STORE -->|"Binary PDF nặng"| IDB["IndexedDB: hsg_exam_sets_pdf_db_v1 (pdfBlobs)"]
    STORE <-->|"Đồng bộ 2 chiều <= 700KB/mảnh"| FS["Firestore: users/{uid}/studyos/hsg_exam_sets (_c*)"]

    SETS -->|"+ Tách PDF bộ đề"| PDF["js/exam-sets-pdf.js (PDF.js + pdf-lib)"]
    PDF -->|"Auto-detect + Thumbnail + Scan tools"| IDB
    PDF -->|"Cắt 1 đề / Gộp N đề (+ trang trắng in 2 mặt)"| OUTPDF["File PDF Chỉ Đề / Chỉ Đáp Án"]

    SETS -->|"+ Nhập đề KaTeX"| KATEX["js/exam-sets-katex.js (Gemini JSON + A4 Vector)"]
    KATEX -->|"In 1 đề / In gộp N đề Vector A4"| PRINT["css/exam-print.css + Iframe Print"]

    SETS -->|"Đẩy điểm sau thi thử"| STUDYOS["hsg_exam_inbox -> StudyOS 2027"]
```

---

## 3. Lược đồ dữ liệu chuẩn (Data Schema)

### 3.1. `localStorage` key `hsg_exam_sets_v1` & Firestore `hsg_exam_sets`

Lưu mảng các đối tượng `ExamSet`:

```json
[
  {
    "id": "set_m1a2b3c4",
    "name": "Bộ 30 Đề HSG Toán 12 TP.HCM",
    "description": "30 đề chuẩn cấu trúc 6 câu Sở GD&ĐT TP.HCM (kèm đáp án)",
    "mode": "pdf",
    "pdfMeta": {
      "blobId": "blob_m1a2b3c4",
      "fileName": "30_De_HSG_Toan_12_TPHCM_Full.pdf",
      "fileSize": 48234560,
      "totalPages": 180,
      "fingerprint": "48234560_180_30_De_HSG_Toan_12_TPHCM_Full.pdf"
    },
    "deletedAt": null,
    "createdAt": 1765300000000,
    "updatedAt": 1765300100000,
    "exams": [
      {
        "id": "ex_01_xyz",
        "order": 1,
        "title": "Đề số 01",
        "subtitle": "2 trang đề · 4 trang đáp án",
        "type": "pdf",
        "pdfBlobId": "blob_m1a2b3c4",
        "examPages": { "start": 1, "end": 2 },
        "answerPages": { "start": 3, "end": 6 },
        "questions": [],
        "status": "todo",
        "score": null,
        "note": "",
        "doneAt": null,
        "updatedAt": 1765300100000
      },
      {
        "id": "ex_katex_01",
        "order": 31,
        "title": "Đề bổ sung KaTeX 01",
        "subtitle": "Chuẩn 6 câu TP.HCM · 20 điểm",
        "type": "katex",
        "pdfBlobId": "",
        "examPages": null,
        "answerPages": null,
        "questions": [
          {
            "label": "Câu 1",
            "points": "4,0 điểm",
            "topic": "cd1",
            "problem": "<p>...</p>",
            "solution": "<p>...</p>",
            "needsDiagram": false,
            "diagramNote": "",
            "diagramSVG": "",
            "diagramImg": ""
          }
        ],
        "status": "done",
        "score": 18.25,
        "note": "Mất 0.5đ ở câu hình Oxyz do tính nhầm pháp tuyến",
        "doneAt": 1765300200000,
        "updatedAt": 1765300200000
      }
    ]
  }
]
```

**Ghi chú về đồng bộ xóa bộ đề**: Khi người dùng xóa một `ExamSet`, nếu có Cloud Sync thì lưu tombstone `{ id, deleted: true, updatedAt }` (hoặc mảng `deletedSetIds` gọn nhẹ trong `hsg_exam_sets` / metadata) để tránh thiết bị khác tự hồi sinh bộ đề đã xóa.

### 3.2. IndexedDB `hsg_exam_sets_pdf_db_v1`

- **Database**: `hsg_exam_sets_pdf_db_v1` (version `1`)
- **Object Store**: `pdfBlobs`, `keyPath: 'blobId'`
- **Record**: `{ blobId, blob, fileName, fileSize, totalPages, fingerprint, savedAt }`

---

## 4. Bất biến & Ràng buộc an toàn (Invariants)

1. **Tách biệt tuyệt đối với Ngân hàng đề**: Không ghi bất kỳ đề/câu hỏi nào của `examSets` vào `PROBLEMS`, `customProblems`, `problemStatus`, `problemNotes`, `hsg_toan12_tphcm_state_v1` hoặc `computeHsgTopicSummary()`.
2. **Không đưa binary PDF lên `localStorage`, file JSON sao lưu, hay Firestore**: Binary PDF nặng chỉ nằm trong IndexedDB máy hiện tại. Cloud Sync chỉ đồng bộ metadata + mốc trang + đề KaTeX; sang máy khác chỉ cần 1 click **"Gắn lại file PDF gốc"** là khôi phục đủ 30 đề ngay lập tức.
3. **An toàn đồng bộ với StudyOS 2027**: Firestore dùng document riêng `hsg_exam_sets` (và mảnh `hsg_exam_sets_c*` `<= 700 KB` UTF-8). Tuyệt đối không đụng vào `calendar`, `exams`, `pomodoro`, `mastery`, `resources` của `studyos-2027`.
4. **Giữ nguyên các quy tắc giao diện hiện có**:
   - Thanh tìm kiếm & bộ lọc (`.filter-toolbar`) không ghim sticky.
   - Bố cục in A4 `css/exam-print.css` và `convertSvgMarkupForWhitePaper()` trong `js/mock-exam.js` giữ nguyên chuẩn đen trắng.
   - Tăng `?v=N` trong `index.html` ở mọi Phase có chỉnh CSS/JS.

---

## 5. Lộ trình triển khai 5 Phase

| Phase | Tài liệu chi tiết | Nội dung chính | Trạng thái |
|---|---|---|---|
| **Phase 1** | [`phase-1-exam-sets-foundation.md`](./phase-1-exam-sets-foundation.md) | Store (`hsg_exam_sets_v1`), IndexedDB (`hsg_exam_sets_pdf_db_v1`), Sync Firestore (`hsg_exam_sets`), chuyển view Sidebar & UI Kho Bộ Đề Riêng | Chờ triển khai |
| **Phase 2** | [`phase-2-pdf-splitter-wizard.md`](./phase-2-pdf-splitter-wizard.md) | Trình tách PDF thông minh (`PDF.js` auto-detect `Đề N` / `Đáp án`), lưới thumbnail lười (lazy), công cụ cho PDF Scan, flow gắn lại PDF gốc | Chờ triển khai |
| **Phase 3** | [`phase-3-exam-viewer-batch-print.md`](./phase-3-exam-viewer-batch-print.md) | Trình xem Đề/Đáp án, cắt & tải/in PDF lẻ chỉ riêng Đề (`pdf-lib`), gộp nhiều đề kèm **tự chèn trang trắng in 2 mặt**, cầu nối StudyOS 2027 | Chờ triển khai |
| **Phase 4** | [`phase-4-katex-exam-import-hybrid.md`](./phase-4-katex-exam-import-hybrid.md) | Chế độ Hybrid: Prompt Gemini & nhập JSON trọn đề KaTeX 6 câu + lời giải, dán ảnh hình vẽ, xem & in PDF Vector đơn/gộp | Chờ triển khai |
| **Phase 5** | [`phase-5-full-qa-stabilization.md`](./phase-5-full-qa-stabilization.md) | **(Bắt buộc)** Kiểm thử tổng toàn diện tự động + thực tế (PDF 30 đề tổng hợp, scan fallback, in 2 mặt chèn trang trắng, KaTeX, Sync, Mobile, Hồi quy) & sửa triệt để lỗi | Chờ triển khai |
