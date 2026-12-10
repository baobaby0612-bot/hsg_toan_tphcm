# Phase 3: Dọn Sạch Rác Chết 100%, Chuẩn Hóa Class Tailwind Cũ & Tối Ưu Module / CSS

**Tài liệu mẹ**: [`megaplan-perf-cleanup.md`](./megaplan-perf-cleanup.md)  
**Tiền đề bắt buộc**: Phase 1 và Phase 2 đều đã hoàn thành.  
**Mục tiêu Phase**: Gỡ bỏ toàn bộ biến/hàm chết và SVG không sử dụng đã kiểm chứng 100%; thay thế 85 class Tailwind cũ chưa định nghĩa trong `js/importer.js` và `js/diagrams-modal.js` bằng class thuần StudyOS 2027 (vừa sửa lỗi hiển thị vừa dọn DOM sạch); tối ưu các điểm nghẽn trong `js/custom-exam.js`, `js/exam-sets-ui.js`, `js/exam-sets-pdf.js`; và nâng cấp CSS/Scroll (`content-visibility: auto`, bỏ `transition: all`, tối ưu blur di động, `{ passive: true }`).

---

## 1. Phạm vi file cần chỉnh sửa

| Thao tác | File | Nội dung thay đổi |
|---|---|---|
| `[MODIFY]` | `js/importer.js` | Xóa `evaluatedCandidates`, `curatorMinScore`, `geminiApiKey` (dòng 4–6) và `getBigrams()` (dòng 65–72); thay toàn bộ 83 class Tailwind vô tác dụng trong `clearPasteInput`, `renderPastedPreviewCards`, `renderCustomProblemsManageList`, `previewPastedProblems` bằng class `.cur-*` & `.badge` StudyOS 2027 |
| `[MODIFY]` | `js/diagrams-modal.js` | Xóa hàm chết `toggleCandPreviewHint()` (dòng 500–516); thay 2 `className` Tailwind cũ ở `openSourceInspectorModal` (dòng 101, 108) bằng `.badge badge-mcq` / `.badge badge-diagram` |
| `[MODIFY]` | `js/mock-exam.js` | Xóa hàm chết `printExamPaper()` (dòng 828–830) |
| `[MODIFY]` | `js/data-diagrams.js` | Xóa 2 SVG thừa chưa từng được bất kỳ bài nào gọi tới: `bn27_beboi` (dòng 462) và `vdc_donghocat` (dòng 532) |
| `[MODIFY]` | `js/custom-exam.js` | Cache plain-text `ceSnippet` bằng `WeakMap` thay vì tạo DOM giả 129 lần mỗi phím gõ; debounce `#ce-search`; đưa `localStorage.setItem` ra khỏi `ceRenderBank()` vào handler `onchange`; chỉ gọi `ceRenderMath(box)` khi `ceExpanded.size > 0` |
| `[MODIFY]` | `js/exam-sets-ui.js` | Chống vẽ lại thừa ở `refreshExamSetsBlobAvailability(true)` (chỉ render nếu danh sách `blobId` thực sự thay đổi); debounce `#es-search-input` 150ms; `esToggleExamSelection()` chỉ toggle `.is-selected` trên đúng 1 card + cập nhật toolbar; giải phóng bộ nhớ canvas & đặt lịch giải phóng PDF runtime khi đóng Viewer hoặc chuyển về Bank |
| `[MODIFY]` | `js/exam-sets-pdf.js` | Dọn sạch kích thước `<canvas>` (`width = 0; height = 0`) trước khi xóa DOM trong `renderViewerPdfRange`; tối ưu `ensureViewerPdfLoaded` tránh nhân bản thừa `ArrayBuffer` khi `blobId` đã khớp; bổ sung `scheduleViewerPdfIdleCleanup()` / `cancelViewerPdfIdleCleanup()` |
| `[MODIFY]` | `js/app.js` | Tối ưu listener `scroll` trên `#workspace-scroll` dùng `{ passive: true }`, cache DOM `#back-to-top-btn` và chỉ thay đổi `classList` khi trạng thái vượt ngưỡng `420px` thực sự đổi |
| `[MODIFY]` | `css/style.css` | Thêm `content-visibility: auto; contain-intrinsic-size: auto 380px;` cho `.problem-card`; thay toàn bộ `transition: all` bằng thuộc tính cụ thể; bổ sung style `.cur-*` cho `importer.js` |
| `[MODIFY]` | `css/exam-sets.css` | Thêm `content-visibility: auto; contain-intrinsic-size: auto 190px;` cho `.es-exam-card`; thay `transition: all` bằng thuộc tính cụ thể |
| `[MODIFY]` | `css/mobile.css` | Bỏ `backdrop-filter: blur(...)` trên `.mobile-menu-fab`, `.mobile-sidebar-backdrop`, và tắt blur trên `.modal-backdrop` ở màn hình `<= 960px` để cuộn & mở modal trên điện thoại mượt 60fps |
| `[MODIFY]` | `index.html` | Tăng `?v=N` cho tất cả CSS & JS vừa chỉnh sửa |

---

## 2. Thiết kế kỹ thuật chi tiết

### 2.1. Dọn sạch 100% mã chết & SVG thừa

1. **`js/importer.js`**:
   - Xóa 3 biến không còn nơi dùng: `let evaluatedCandidates = [];`, `let curatorMinScore = 75;`, `let geminiApiKey = localStorage.getItem('hsg_gemini_api_key') || '';` (ghi chú: giữ nguyên rule không đồng bộ key cá nhân trong `AGENTS.md`, không đụng tới tính năng hiện có nào).
   - Xóa hàm `getBigrams(text)` (đã có logic inline thay thế ngay trong `computeSimilarity()`).
2. **`js/diagrams-modal.js`**:
   - Xóa hàm `toggleCandPreviewHint(idx)` (template preview ở `importer.js` đã bỏ phần hint vì prompt xuất `hint: ""`).
3. **`js/mock-exam.js`**:
   - Xóa hàm `printExamPaper()` (0 nơi gọi; toàn bộ nút in gọi thẳng `exportExamVectorPDF(...)`).
4. **`js/data-diagrams.js`**:
   - Kiểm tra lại bằng Node trước khi xóa để chắc chắn `PROBLEMS` không có mục nào gán `diagram: 'bn27_beboi'` hoặc `diagram: 'vdc_donghocat'`, rồi xóa 2 key SVG thừa này để giảm nhẹ kích thước tải trang.

### 2.2. Chuẩn hóa 85 class Tailwind cũ thành CSS StudyOS 2027 (`js/importer.js`, `js/diagrams-modal.js`, `css/style.css`)

1. **`js/diagrams-modal.js:101,108`**:
   - Thay chuỗi class Tailwind thô (`text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 ...`) bằng `.badge badge-mcq` và `.badge badge-diagram` có sẵn trong `css/style.css`.
2. **`js/importer.js` (`clearPasteInput`, `renderPastedPreviewCards`, `renderCustomProblemsManageList`, `previewPastedProblems`)**:
   - Đưa bộ class `.cur-card`, `.cur-card.is-dimmed`, `.cur-dup-alert`, `.cur-diag-note`, `.cur-drop-zone`, `.cur-manage-row`, `.cur-empty-box`, `.cur-btn-row`, `.cur-pill-*` vào `css/style.css` dùng đúng biến màu StudyOS 2027 (`--bg-card`, `--bg-root`, `--border`, `--accent`, `--sub-hoa`, `--sub-ly`, `--sub-hsg`, `--sub-toan`).
   - Thay thế toàn bộ 83 class Tailwind lỗi thời (`py-8`, `text-[11px]`, `bg-rose-500/10`, `hover:bg-sky-500/30`, `sm:flex-row`, `shadow-lg`, `focus:ring-2`...) trong `js/importer.js` bằng các class `.cur-*`, `.btn-ghost.btn-sm`, `.btn-primary.btn-sm`, `.btn-danger`, `.badge` chuẩn xác → giúp Tab 1 (*Dán & Xem Trước*) và Tab 4 (*Bài Đã Thêm*) hiển thị gọn đẹp trên cả Desktop lẫn Mobile.

### 2.3. Tối ưu `js/custom-exam.js` (Tự soạn đề)

1. **Cache văn bản tìm kiếm**:
   ```js
   const cePlainTextCache = new WeakMap();
   function ceGetSearchHaystack(p) {
     if (!p || typeof p !== 'object') return '';
     let cached = cePlainTextCache.get(p);
     if (cached !== undefined) return cached;
     const plain = ceSnippet(p.problem || '', 4000);
     cached = `${p.title || ''} ${p.source || ''} ${p.subtopic || ''} ${plain}`.toLowerCase();
     cePlainTextCache.set(p, cached);
     return cached;
   }
   ```
2. **Debounce tìm kiếm `#ce-search`**: thêm `ceDebouncedSearch()` (180ms) gọi từ `oninput` hoặc xử lý trong `ce-search` để tránh duyệt lại & render 40 thẻ trên mỗi phím gõ.
3. **Bỏ `localStorage.setItem` khỏi vòng lặp render**: chuyển `localStorage.setItem('hsg_ce_hide_done_v1' / 'hsg_ce_hide_used_v1', ...)` sang hàm `ceOnFilterToggleChange()` gắn ở checkbox `onchange` trong `index.html`.
4. **Tránh gọi KaTeX thừa**: trong `ceRenderBank()`, chỉ gọi `ceRenderMath(box)` nếu `ceExpanded.size > 0` hoặc tiêu đề trong `shown` thực sự chứa ký tự `$` (giảm đáng kể thời gian lọc khi đang thu gọn danh sách).

### 2.4. Tối ưu Kho Bộ Đề Riêng & Giải phóng RAM PDF (`js/exam-sets-ui.js`, `js/exam-sets-pdf.js`)

1. **Khử render kép khi mở Kho Bộ Đề Riêng (`js/exam-sets-ui.js:49–62, 125–126`)**:
   - Trong `refreshExamSetsBlobAvailability(rerenderIfInExamSets = false)`: so sánh `nextIds` với `esAvailableBlobIds` hiện tại (`setsEqual(prev, next)`). Chỉ gọi `renderExamSetsWorkspace()` khi tập `blobId` thực sự có sự khác biệt!
2. **Tối ưu tích checkbox từng đề (`js/exam-sets-ui.js:789–793`)**:
   - Trong `esToggleExamSelection(examId, checked)`:
     ```js
     if (checked) esSelectedExamIds.add(examId);
     else esSelectedExamIds.delete(examId);
     const card = document.querySelector(`.es-exam-card[data-es-exam-id="${CSS.escape ? CSS.escape(examId) : examId}"]`);
     if (card) {
       card.classList.toggle('is-selected', Boolean(checked));
       const activeSet = typeof window.getActiveExamSet === 'function' ? window.getActiveExamSet() : null;
       if (activeSet) renderBatchToolbars(activeSet, getFilteredExamsForSet(activeSet));
       return;
     }
     renderExamSetsListOnly();
     ```
3. **Debounce tìm kiếm `#es-search-input`** (150ms) trong `esOnSearchInput()`.
4. **Giải phóng RAM PDF & Canvas (`js/exam-sets-pdf.js`, `js/exam-sets-ui.js`)**:
   - Khi đóng trình xem (`closeExamSetViewer`) hoặc `cancelViewerPdfRender()` / `renderViewerPdfRange()` dọn container cũ: đặt `canvas.width = 0; canvas.height = 0;` cho mọi `<canvas>` trong `#es-viewer-pages-container` trước khi đặt `innerHTML = ''` (thu hồi ngay bộ nhớ GPU bitmap trên Chrome/Safari/iOS).
   - Trong `js/exam-sets-pdf.js`: thêm `scheduleViewerPdfIdleCleanup(60000)` khi đóng Viewer và `cancelViewerPdfIdleCleanup()` khi mở lại Viewer; khi chuyển về tab Ngân hàng (`switchWorkspaceMode('bank')`) hủy bộ nhớ `viewerPdfState` sau khoảng ngắn (hoặc ngay lập tức nếu đang không dùng) qua `destroyViewerPdfRuntime()` để trả lại 20–80 MB RAM `ArrayBuffer` + PDF.js worker heap.
   - Trong `getPdfArrayBufferForSet` / `ensureViewerPdfLoaded`: bỏ sao chép `.slice(0)` thừa khi trả buffer nếu chỉ dùng đọc/nạp 1 lần.

### 2.5. Tối ưu CSS & Scroll Performance (`css/style.css`, `css/exam-sets.css`, `css/mobile.css`, `js/app.js`)

1. **`content-visibility: auto`**:
   - `.problem-card` (`css/style.css`): thêm `content-visibility: auto; contain-intrinsic-size: auto 380px;`.
   - `.es-exam-card` (`css/exam-sets.css`): thêm `content-visibility: auto; contain-intrinsic-size: auto 190px;`.
2. **Loại bỏ toàn bộ `transition: all` (16 chỗ)**:
   - Thay `transition: all 0.15s ...` ở `.stat-mini-btn`, `.nav-item`, `.sidebar-action-btn`, `.timer-ctrl-btn`, `.btn-primary`, `.btn-ghost`, `.btn-danger`, `.btn-icon`, `.card-hint-toggle`, `.status-pill-btn`, `.tab-btn`, `.drop-zone`, `.es-set-pill`, `.es-stat-chip`, `.es-thumb-card`... bằng các thuộc tính tường minh (`background-color`, `border-color`, `color`, `opacity`, `transform`).
3. **Tối ưu GPU trên Mobile `<= 960px` (`css/mobile.css`)**:
   - Bỏ `backdrop-filter: blur(3px)` ở `.mobile-sidebar-backdrop`, bỏ `backdrop-filter: blur(10px)` ở `.mobile-menu-fab`, và thêm `@media (max-width: 960px) { .modal-backdrop { backdrop-filter: none; background: rgba(8, 9, 13, 0.88); } }`.
4. **Passive Scroll Listener (`js/app.js:664–671`)**:
   - Cache `const backToTopBtn = document.getElementById('back-to-top-btn');`, lưu `let isBackToTopVisible = false;`, chỉ gọi `backToTopBtn.classList.toggle('hidden', !shouldShow)` khi `shouldShow !== isBackToTopVisible`, và gắn `{ passive: true }`.

---

## 3. Checklist kiểm thử (Verification)

1. `node --check` trên tất cả `js/*.js` → thoát code `0`.
2. Chạy script kiểm tra trên toàn bộ dự án:
   - 0 tham chiếu tới `evaluatedCandidates`, `curatorMinScore`, `geminiApiKey`, `getBigrams`, `toggleCandPreviewHint`, `printExamPaper`, `bn27_beboi`, `vdc_donghocat`.
   - 0 class Tailwind không xác định sót lại trong `js/importer.js` và `js/diagrams-modal.js`.
   - 0 chuỗi `transition: all` còn sót trong `css/`.
3. Test thực tế trên trình duyệt Desktop & Mobile `390×844`:
   - Mở Modal **Thêm bài mới**: bấm **"Dán mẫu thử nghiệm"** → thẻ xem trước, hộp dropzone dán ảnh, cảnh báo trùng lặp và Tab **4. Bài Đã Thêm** hiển thị sắc nét đúng màu tối StudyOS 2027, không vỡ nút hay mất viền.
   - Mở **Tự soạn đề**: gõ tìm kiếm mượt tức thì, lọc **Ẩn bài thành thạo** / **Ẩn bài đã chọn** lưu đúng trạng thái, mở từng câu render KaTeX chính xác.
   - Vào **Kho Bộ Đề Riêng**: mở tab chỉ gọi `renderExamSetsWorkspace()` 1 lần, tích checkbox chọn nhiều đề không nháy danh sách, mở PDF rồi đóng xác nhận `<canvas>` được dọn `0×0` và giải phóng RAM khi rời tab.

---

## 4. Quy trình Git & Cập nhật `AGENTS.md`

- Cập nhật `AGENTS.md` nếu có thay đổi chi tiết trong mô tả module (`importer.js`, `diagrams-modal.js`, `custom-exam.js`, `exam-sets-ui.js`, `exam-sets-pdf.js`, `css/`).
- Tự động `git status`, `git add`, `git commit`, `git push origin main`.
- In sẵn **Khung Prompt Mở Phiên Phase 4**.

---

## 5. Khung Prompt Mở Phiên (Copy để chạy Phase 3)

```text
Hãy đọc AGENTS.md, docs/plans/megaplan-perf-cleanup.md và docs/plans/phase-3-dead-code-ui-modules.md trước khi chỉnh sửa bất kỳ dòng code nào.

Nhiệm vụ của bạn trong phiên này là triển khai trọn vẹn Phase 3: Dọn Sạch Rác Chết 100%, Chuẩn Hóa Class Tailwind Cũ & Tối Ưu Module / CSS cho dự án /home/antigravity/baobaby0612-bot/hsg_toan_tphcm.

Yêu cầu bắt buộc:
1. Gỡ 100% mã chết đã chốt (evaluatedCandidates, curatorMinScore, geminiApiKey, getBigrams trong js/importer.js; toggleCandPreviewHint trong js/diagrams-modal.js; printExamPaper trong js/mock-exam.js; 2 SVG thừa bn27_beboi, vdc_donghocat trong js/data-diagrams.js).
2. Thay thế toàn bộ 83 class Tailwind lỗi thời trong js/importer.js và 2 className trong js/diagrams-modal.js bằng class StudyOS 2027 (bổ sung .cur-* vào css/style.css).
3. Tối ưu js/custom-exam.js (WeakMap cache text, debounce #ce-search, không ghi localStorage lúc render), js/exam-sets-ui.js & js/exam-sets-pdf.js (khử double-render khi vào tab, patch chọn 1 checkbox, dọn canvas 0x0 và giải phóng ArrayBuffer PDF khi nhàn rỗi), cùng tối ưu CSS/scroll (content-visibility: auto, bỏ transition: all, giảm blur mobile, passive scroll).
4. Tăng ?v=N trong index.html, chạy node --check, kiểm tra không còn class Tailwind chết hay transition: all, test thực tế Desktop & Mobile 390x844 (0 lỗi Console).
5. Cập nhật AGENTS.md, tự động git commit và git push origin main, sau đó in ra khung Prompt Mở Phiên Phase 4 sẵn sàng để copy.
```
