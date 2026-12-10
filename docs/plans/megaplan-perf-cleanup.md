# Megaplan: Tối Ưu Hiệu Năng Toàn Diện & Dọn Dẹp Rác Cũ

**Dự án**: `baobaby0612-bot/hsg_toan_tphcm`  
**Mục tiêu**: Xóa bỏ hoàn toàn tình trạng đơ/lag khi mở trang, đăng nhập Google Cloud Sync, tìm kiếm, gõ ghi chú, bấm trạng thái và cuộn danh sách bài toán; đồng thời dọn sạch 100% mã chết, thư viện thừa và di tích CSS Tailwind từ các đợt phát triển đầu tiên mà **vẫn giữ trọn vẹn mọi tính năng hiện có**.

---

## 1. Kết quả kiểm toán thực tế (Audit Findings)

Quét trực tiếp toàn bộ 18 file mã nguồn (~20.850 dòng) cho thấy trang web đang chậm do **5 nguyên nhân gốc** sau:

1. **Tải đồng bộ ~1,4 MB thư viện CDN chặn vẽ trang trong `index.html:18–20`**:
   - Nạp sẵn `pdf.min.js` (`3.11.174`), `mammoth.browser.min.js` (`1.6.0` — ~600 KB, **0 nơi sử dụng**, chết 100%) và `pdf-lib.min.js` (`1.17.1`) không có `defer`, ngay cả khi người dùng chỉ mở Ngân hàng đề thông thường.
2. **Bão tái dựng & đồng bộ lúc mở trang / đăng nhập Google (`js/app.js`, `js/storage.js`, `js/sync.js`)**:
   - `initApp()` (`js/app.js:658`) gọi `renderProblems()`, rồi gọi thêm `setTimeout(renderAllMath, 280)` (`js/app.js:673`).
   - Khi đăng nhập Google, `startCloudSync()` (`js/sync.js:1161–1237`) đọc 4 document (`hsg_progress`, `hsg_custom_problems`, `hsg_diagrams`, `hsg_exam_sets`) và gọi `applyRemoteChunk()` **4 lần riêng biệt**, sau đó cả 4 `onSnapshot()` lại bắn callback khởi tạo thêm 1 lượt nữa (vì `CLIENT_ID` sinh ngẫu nhiên mỗi phiên nên các bản lưu từ phiên trước đều vượt qua kiểm tra `data.clientId === CLIENT_ID`). Tổng cộng có thể kích hoạt **8–10 lần dựng lại toàn bộ DOM + quét lại toàn bộ KaTeX** liên tiếp ngay lúc mở trang.
   - Mỗi lần chỉ đổi trạng thái 1 câu, `pushAllToCloud()` (`js/sync.js:959–1034`) vẫn nén ảnh, chạy vòng lặp đóng gói `packArrayChunks` / `packMapChunks` / `packExamSetsChunks` độ phức tạp $O(N^2)$ (gọi `JSON.stringify` + `TextEncoder` lặp đi lặp lại) và đẩy lên Firestore **cả 4 khối** thay vì chỉ khối vừa sửa.
3. **Đổ cả 129+ bài (~3.475 công thức KaTeX) vào DOM và quét `document.body` liên tục (`js/app.js:5–17, 311–447, 589–602`)**:
   - `renderProblems()` dựng cùng lúc **129+ `<article class="problem-card">`** + **33 SVG inline (47 KB)** + **~1.986 công thức ở đề bài** + **~1.489 công thức nằm trong phần gợi ý đang bị ẩn (`.hidden`)**, rồi gọi `renderAllMath()` → `renderMathInElement(document.body)` quét toàn bộ trang.
   - Hành động này bị kích hoạt lặp lại trên **mỗi phím gõ** ô tìm kiếm (`index.html:218`, chưa debounce), trên **mỗi phím gõ ghi chú** trong Modal Chi tiết (`saveCurrentNote()` gọi thẳng `renderProblems()`!), mỗi lần bấm trạng thái (`quickSetStatus`, `setModalStatus`), mỗi lần bấm *Hiện định hướng giải* (`toggleCardHint` ở `js/diagrams-modal.js:519`), mỗi lần lưu ảnh, và mỗi lần đổi tab quay về từ Kho Bộ Đề Riêng (`js/exam-sets-ui.js:138`).
4. **Điểm nghẽn phụ ở các module & CSS**:
   - `js/custom-exam.js`: `ceSnippet()` tạo DOM giả `document.createElement('div')` để bóc text của 129 bài trên mỗi phím gõ tìm kiếm (`#ce-search` chưa debounce), gọi `localStorage.setItem` trong hàm render `ceRenderBank()`, và gọi `ceRenderMath(box)` cả khi chưa mở bài nào.
   - `js/exam-sets-ui.js` & `js/exam-sets-pdf.js`: `switchWorkspaceMode('exam-sets')` gọi `renderExamSetsWorkspace()` rồi `refreshExamSetsBlobAvailability(true)` lại gọi `renderExamSetsWorkspace()` lần 2; tích chọn 1 checkbox (`esToggleExamSelection`) vẽ lại toàn bộ danh sách đề; `#es-search-input` chưa debounce; đóng trình xem PDF (`closeExamSetViewer`) vẫn giữ `ArrayBuffer` PDF lớn và bitmap `<canvas>` trong RAM.
   - CSS: thiếu `content-visibility: auto` trên `.problem-card` và `.es-exam-card`, tồn tại 16 `transition: all`, nhiều `backdrop-filter: blur(...)` gây giật trên GPU di động, listener `scroll` chưa dùng `{ passive: true }`.
5. **Mã chết & di tích Tailwind cũ đã kiểm chứng 100%**:
   - Thư viện thừa: `mammoth.browser.min.js` (`index.html:19`).
   - Biến/hàm chết không còn lời gọi: `evaluatedCandidates`, `curatorMinScore`, `geminiApiKey` (`js/importer.js:4–6`), `getBigrams()` (`js/importer.js:65–72`), `toggleCandPreviewHint()` (`js/diagrams-modal.js:500–516`), `printExamPaper()` (`js/mock-exam.js:828–830`).
   - Dữ liệu SVG thừa: `bn27_beboi` và `vdc_donghocat` trong `js/data-diagrams.js` (0 bài trong `PROBLEMS` dùng tới).
   - **83 class Tailwind cũ chưa có CSS tương ứng** trong `js/importer.js` + **2 `className` Tailwind cũ** trong `js/diagrams-modal.js:101,108` do đã bỏ Tailwind CDN từ đợt refactor sang `css/style.css`.

---

## 2. Yêu cầu đã chốt cùng chủ dự án

1. **Ưu tiên hàng đầu**: Giải quyết triệt để độ đơ/lag lúc mới mở trang & lúc mới đăng nhập Google đồng bộ, cũng như khi thao tác trên Ngân hàng đề và chuyển đổi qua lại với Kho Bộ Đề Riêng.
2. **Bảo toàn 100% tính năng đang dùng**: Giữ nguyên toàn bộ 5 tính năng chính Ngân hàng (*Ngân hàng 6 chuyên đề*, *Tạo đề thi thử PDF*, *Tự soạn đề*, *Thêm bài mới*, *Sao lưu JSON*) cùng toàn bộ các modal hỗ trợ và *Kho Bộ Đề Riêng* (chỉ dọn bỏ **100% rác chết** đã xác minh không dùng tới và chuẩn hóa 83 class Tailwind vỡ giao diện).
3. **Chiến lược hiển thị Ngân hàng đề**: Tải dần **20 bài đầu tiên** + tự động tải thêm khi cuộn gần cuối (`IntersectionObserver`) hoặc bấm nút *Xem thêm* / *Hiện tất cả*; **chỉ render KaTeX phần gợi ý khi người dùng bấm mở**; **cập nhật tại chỗ đúng 1 thẻ bài** khi đổi trạng thái, gõ ghi chú hoặc đổi ảnh mà không vẽ lại cả danh sách.

---

## 3. Kiến trúc tối ưu tổng thể

```mermaid
flowchart TD
    BOOT["Mở trang (index.html)"] -->|"0 KB mammoth / pdf.js / pdf-lib lúc đầu"| INIT["initApp(): 20 bài đầu + Scoped KaTeX (không quét body)"]
    INIT -->|"Người dùng gõ tìm / lọc"| DEB["Debounce 180ms + Cache text WeakMap"]
    INIT -->|"Cuộn gần cuối / bấm Xem thêm"| BATCH["Nối thêm 20 card + Scoped KaTeX chỉ cho 20 card mới"]
    INIT -->|"Bấm Thành thạo / Ghi chú / Đổi ảnh"| PATCH["Patch tại chỗ 1 card + Dirty-Section Sync (chỉ đẩy hsg_progress)"]
    INIT -->|"Bấm Hiện định hướng giải"| LAZYHINT["Nạp p.hint + renderMathInScope(hintBox) 1 lần"]

    AUTH["Đăng nhập Google Sync"] -->|"4 getDoc song song"| MERGE["Gộp 1 lần applyRemoteSyncState() + ghi dấu updatedAt"]
    MERGE -->|"onSnapshot khởi tạo"| DEDUP["Bỏ qua nếu clientId trùng hoặc updatedAt <= mốc đã áp"]
    MERGE -->|"Nếu đang ở Kho Bộ Đề Riêng"| DEFER["Đặt __bankNeedsRender = true (không dựng DOM ẩn)"]

    SETS["Kho Bộ Đề Riêng / Nguồn PDF / In cắt PDF"] -->|"Chỉ tải khi bấm nút"| LAZYPDF["window.HsgLazyLibs: nạp PDF.js / pdf-lib 1 lần"]
    SETS -->|"Đóng Viewer / chuyển về Bank"| FREE["Giải phóng canvas & ArrayBuffer PDF khi nhàn rỗi"]
```

---

## 4. Bất biến & Ràng buộc an toàn (Invariants)

1. **Bảo toàn ID, dữ liệu & khóa lưu trữ cũ**: Giữ nguyên toàn bộ `cd1`–`cd6`, `id` của 129 bài trong `PROBLEMS`, và toàn bộ key `localStorage` + `IndexedDB` (`hsg_toan12_tphcm_state_v1`, `hsg_custom_problems_v1`, `hsg_diagram_overrides_v1`, `hsg_custom_exams_v1`, `hsg_custom_exam_draft_v1`, `hsg_exam_sets_v1`, `hsg_exam_sets_active_id_v1`, `hsg_exam_sets_pdf_db_v1`).
2. **An toàn tuyệt đối cho đồng bộ & StudyOS 2027**:
   - Không ghi vào các document thuộc quyền `studyos-2027` (`calendar`, `exams`, `pomodoro`, `mastery`, `resources`).
   - Giữ nguyên cấu trúc 4 document (`hsg_progress` kèm `topicSummary`, `hsg_custom_problems`, `hsg_diagrams`, `hsg_exam_sets`) và `hsg_exam_inbox`, mỗi mảnh `<= 700 KB` UTF-8.
   - Đảm bảo thao tác trong Kho Bộ Đề Riêng không bao giờ thay đổi `PROBLEMS`, `problemStatus`, hay `computeHsgTopicSummary()`.
3. **Toàn vẹn hiển thị Toán & In PDF Vector**: Giữ nguyên delimiter `$...$`, `$$...$$`, `\(...\)`, `\[...\]`, giữ nguyên `css/exam-print.css` và `convertSvgMarkupForWhitePaper()`, giữ `.filter-toolbar` không sticky.
4. **Cache-busting & Git**: Tăng `?v=N` trong `index.html` ở mọi Phase có sửa CSS/JS và tự động `git commit` + `git push origin main`.

---

## 5. Lộ trình triển khai 4 Phase

| Phase | Tài liệu chi tiết | Nội dung chính | Trạng thái |
|---|---|---|---|
| **Phase 1** | [`phase-1-startup-lazy-cdn-sync.md`](./phase-1-startup-lazy-cdn-sync.md) | Gỡ `mammoth.js`, nạp lười `PDF.js` & `pdf-lib`, diệt bão 8–10x re-render lúc khởi động & đăng nhập Google Sync, Dirty-Section Sync & đóng gói mảnh $O(N)$ | Đã hoàn thành |
| **Phase 2** | [`phase-2-bank-rendering-katex.md`](./phase-2-bank-rendering-katex.md) | Tải dần 20 bài/lô (`IntersectionObserver` + Xem thêm), `renderMathInScope(el)`, Lazy Hint KaTeX, patch tại chỗ 1 card (status/note/ảnh), debounce tìm kiếm, giữ DOM khi chuyển tab | Đã hoàn thành |
| **Phase 3** | [`phase-3-dead-code-ui-modules.md`](./phase-3-dead-code-ui-modules.md) | Gỡ 100% rác chết & 2 SVG thừa, chuẩn hóa 83 class Tailwind cũ trong `importer.js`/`diagrams-modal.js`, tối ưu `custom-exam.js`, `exam-sets-ui.js`, giải phóng RAM PDF/canvas & tối ưu CSS/Scroll | Đã hoàn thành |
| **Phase 4** | [`phase-4-full-perf-qa.md`](./phase-4-full-perf-qa.md) | **(Bắt buộc)** Kiểm thử tổng toàn diện, đo benchmark hiệu năng thực tế (Network/DOM/KaTeX/RAM), hồi quy 100% tính năng Desktop & Mobile `390×844` và sửa triệt để mọi lỗi phát sinh | Chờ triển khai |
