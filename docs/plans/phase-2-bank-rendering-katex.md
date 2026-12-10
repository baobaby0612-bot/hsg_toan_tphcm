# Phase 2: Tải Dần 20 Bài Ngân Hàng, Lazy KaTeX & Cập Nhật Tại Chỗ 1 Card

**Tài liệu mẹ**: [`megaplan-perf-cleanup.md`](./megaplan-perf-cleanup.md)  
**Tiền đề bắt buộc**: Phase 1 đã hoàn thành.  
**Mục tiêu Phase**: Giảm khối lượng dựng DOM & KaTeX ban đầu từ ~129+ card / ~3.475 công thức xuống còn **20 card đầu tiên (~250 công thức)**; thay toàn bộ `renderMathInElement(document.body)` bằng `renderMathInScope(el)`; chỉ render KaTeX phần gợi ý khi bấm mở; chuyển đổi trạng thái, gõ ghi chú và đổi ảnh theo kiểu **cập nhật tại chỗ đúng 1 thẻ card** (0 nháy màn hình, 0 vẽ lại danh sách); debounce tìm kiếm và giữ nguyên DOM Ngân hàng khi chuyển tab qua lại với Kho Bộ Đề Riêng.

---

## 1. Phạm vi file cần chỉnh sửa

| Thao tác | File | Nội dung thay đổi |
|---|---|---|
| `[MODIFY]` | `index.html` | Đổi `oninput="renderProblems()"` trên `#search-input` sang `oninput="debouncedRenderProblems()"`; tăng `?v=N` cho các CSS/JS vừa sửa |
| `[MODIFY]` | `js/app.js` | Cài đặt `BANK_BATCH_SIZE = 20`, `appendNextProblemBatch()`, `showAllRemainingProblems()`, `IntersectionObserver` tải tự động; `getProblemSearchText(p)` cache `WeakMap`; `renderMathInScope(el)`; `data-hint-loaded="0"` cho gợi ý; `patchSingleProblemCard(probId, opts)`; loại bỏ `renderProblems()` khỏi `saveCurrentNote()`, `quickSetStatus()`, `setModalStatus()`; debounce `#search-input`; chuẩn hóa `renderAllMath(targetEl)` |
| `[MODIFY]` | `js/diagrams-modal.js` | Sửa `toggleCardHint(probId)` chỉ nạp & render KaTeX vào `#card-hint-box-${probId}` khi bấm mở lần đầu; sửa `saveDiagramModalChanges()` gọi `patchSingleProblemCard(id)` thay vì vẽ lại toàn bộ danh sách |
| `[MODIFY]` | `js/exam-sets-ui.js` | Trong `switchWorkspaceMode('bank')`: giữ nguyên DOM `#problems-container` nếu đã có card và `!window.__bankNeedsRender`; sau `renderProblems()` đặt `window.__bankNeedsRender = false` |
| `[MODIFY]` | `css/style.css` | Thêm style `.bank-load-more-bar` đồng bộ giao diện StudyOS 2027 (hiển thị bộ đếm `X / Y câu`, nút `Xem thêm 20 bài`, nút `Hiện tất cả`) |

---

## 2. Thiết kế kỹ thuật chi tiết

### 2.1. Tải dần 20 bài / lô + Cache tìm kiếm + Debounce (`js/app.js`, `index.html`, `css/style.css`)

1. **Cache văn bản tìm kiếm (`WeakMap`)**:
   - Trước đây `getFilteredProblems()` (`js/app.js:212`) ghép chuỗi HTML thô của cả 129 bài ở mỗi phím gõ.
   - Tạo `const problemSearchCache = new WeakMap();` (tạo helper `getProblemSearchText(p)` lưu chuỗi lowercase kèm 1 bản đã lọc thẻ HTML cơ bản `.replace(/<[^>]+>/g, ' ')` ngay lần đầu gặp object `p`).
   - Khi sửa `p` (VD cập nhật từ Sync), nếu object được thay mới thì `WeakMap` tự tạo key mới; nếu sửa trực tiếp, gọi `problemSearchCache.delete(p)`.
2. **Debounce tìm kiếm (`index.html`, `js/app.js`)**:
   - Đổi `<input id="search-input" oninput="debouncedRenderProblems()" ... />`.
   - Trong `js/app.js`:
     ```js
     let bankSearchTimer = null;
     function debouncedRenderProblems() {
       clearTimeout(bankSearchTimer);
       bankSearchTimer = setTimeout(() => {
         renderProblems();
       }, 180);
     }
     window.debouncedRenderProblems = debouncedRenderProblems;
     ```
3. **Incremental Batch Rendering (`BANK_BATCH_SIZE = 20`)**:
   - Tách hàm dựng HTML của 1 card ra thành `buildProblemCardHTML(p)` (bổ sung `data-problem-id="${p.id}"` trên `<article class="problem-card">`).
   - Trạng thái phân lô:
     ```js
     const BANK_BATCH_SIZE = 20;
     let bankFilteredCache = [];
     let bankRenderedCount = 0;
     let bankLoadMoreObserver = null;
     ```
   - `renderProblems()` (`js/app.js:311`):
     - Lọc `bankFilteredCache = getFilteredProblems();`, cập nhật `#showing-count`, reset `bankRenderedCount = 0`, hủy `bankLoadMoreObserver` cũ nếu có.
     - Nếu `bankFilteredCache.length === 0`, hiện `.empty-state`.
     - Ngược lại: chèn lô đầu `Math.min(BANK_BATCH_SIZE, bankFilteredCache.length)` card vào `#problems-container`, gọi `renderMathInScope(container)`, gắn thanh chân trang `#bank-load-more-wrap` bên dưới `#problems-container` (hoặc tạo ngay sau `#problems-container` trong `#bank-workspace-view`), và kích hoạt `IntersectionObserver` trên `root: document.getElementById('workspace-scroll')` với `rootMargin: '400px 0px'` để tự gọi `appendNextProblemBatch()` khi cuộn gần cuối.
     - Đặt `window.__bankNeedsRender = false;`.
   - `appendNextProblemBatch(count = BANK_BATCH_SIZE)`:
     - Cắt lát `nextSlice = bankFilteredCache.slice(bankRenderedCount, bankRenderedCount + count)`.
     - Dựng tạm `const wrapper = document.createElement('div'); wrapper.innerHTML = nextSlice.map(buildProblemCardHTML).join('');`.
     - Gọi `renderMathInScope(wrapper)` **chỉ cho `wrapper` chứa 20 card mới** (không quét lại các card đã render trước đó!), chuyển `DocumentFragment` nối vào `#problems-container`, cập nhật `bankRenderedCount += nextSlice.length` và cập nhật bộ đếm/nút trên `#bank-load-more-wrap`.
   - Hỗ trợ nút **"Xem thêm 20 bài"** và **"Hiện tất cả"** (khi bấm, gọi `appendNextProblemBatch(bankFilteredCache.length - bankRenderedCount)`) phòng trường hợp người dùng muốn `Ctrl + F` toàn trang.

### 2.2. Scoped KaTeX + Lazy Hint + Ảnh `loading="lazy"` (`js/app.js`, `js/diagrams-modal.js`)

1. **Thay `renderMathInElement(document.body)` bằng `renderMathInScope(targetEl)`**:
   ```js
   const KATEX_DELIMITERS = [
     { left: '$$', right: '$$', display: true },
     { left: '$', right: '$', display: false },
     { left: '\\(', right: '\\)', display: false },
     { left: '\\[', right: '\\]', display: true }
   ];

   function renderMathInScope(targetEl) {
     if (!targetEl || typeof renderMathInElement !== 'function') return;
     renderMathInElement(targetEl, {
       delimiters: KATEX_DELIMITERS,
       throwOnError: false
     });
   }

   function renderAllMath(targetEl = null) {
     const scope = targetEl || document.getElementById('problems-container');
     if (scope) renderMathInScope(scope);
   }
   ```
   - Kiểm tra tất cả chỗ gọi trong `js/app.js`:
     - `openDetailModal(id)`: gọi `renderMathInScope(document.getElementById('detail-modal'))` (hoặc riêng `#modal-problem-text` + `#modal-title` khi mở; và khi bấm `toggleModalHint()` chỉ gọi `renderMathInScope(document.getElementById('modal-hint-wrapper'))` 1 lần nhờ cờ `dataset.hintMathDone`).
     - `openRoadmapModal()`: chỉ gọi `renderMathInScope(roadmapModal)` 1 lần duy nhất nhờ `roadmapModal.dataset.mathRendered === '1'`.
2. **Lazy Hint KaTeX trên thẻ bài (`js/app.js` + `js/diagrams-modal.js`)**:
   - Trong `buildProblemCardHTML(p)`: không đổ `p.hint` (~1.489 công thức ẩn) vào DOM lúc dựng card! Chỉ tạo khung rỗng:
     ```html
     <div id="card-hint-box-${p.id}" data-hint-loaded="0" class="hidden card-hint-box math-content"></div>
     ```
   - Trong `toggleCardHint(probId)` (`js/diagrams-modal.js:519`):
     - Khi mở lần đầu (`box.dataset.hintLoaded !== '1'`): tìm `const p = PROBLEMS.find((x) => x.id === probId);`, đổ HTML:
       ```html
       <strong class="hint-label"><i class="fa-solid fa-lightbulb mr-1"></i>Định hướng giải & Bẫy tự luận:</strong>
       <div>${p ? p.hint : ''}</div>
       ```
       đánh dấu `box.dataset.hintLoaded = '1'`, rồi gọi `renderMathInScope(box)` **chỉ cho riêng `box` đó**! Các lần đóng/mở tiếp theo chỉ toggle class `.hidden`.
3. **Ảnh minh họa tải lười (`js/app.js:271,273`)**:
   - Đổi thẻ `<img src="${diagImg}" loading="lazy" decoding="async" alt="Hình minh họa chuẩn từ đề gốc">` trong `getProblemDiagramHTML(p)`.

### 2.3. Cập nhật tại chỗ đúng 1 thẻ card (`js/app.js`, `js/diagrams-modal.js`)

Tạo hàm `patchSingleProblemCard(probId, { refreshDiagram = false } = {})` trong `js/app.js`:
1. Tìm `<article class="problem-card" data-problem-id="${probId}">` trong `#problems-container`. Nếu không có trong DOM hiện tại, chỉ cập nhật `updateProgressUI()`, `renderTopicSidebar()` và `#showing-count` nếu cần.
2. Kiểm tra bộ lọc `#status-filter` hiện tại:
   - Nếu đang lọc riêng `'todo' | 'review' | 'done'` và trạng thái mới không còn khớp bộ lọc đó → xóa đúng thẻ `<article>` khỏi DOM (giảm `bankRenderedCount` và cập nhật `bankFilteredCache` + `#showing-count`), nếu danh sách rỗng thì gọi `renderProblems()` để hiện `.empty-state`.
3. Nếu card vẫn nằm trong danh sách lọc:
   - **Cập nhật badge trạng thái ở góc phải `.problem-card-top`** (`status-badge-done` / `status-badge-review` / `status-badge-todo`).
   - **Cập nhật 3 nút `.status-pill-btn`** trong `.status-btn-group` (`active-todo`, `active-review`, `active-done`).
   - **Cập nhật badge `"Có ghi chú"`** trong `.status-btn-group` (tạo hoặc xóa `<span class="badge badge-custom js-note-badge">` khi `hasNote` đổi true/false).
   - Nếu `refreshDiagram === true` (sau khi sửa/xóa hình ở Modal): cập nhật lại phần badge `Có hình vẽ` / `Cần dán hình`, block `getProblemDiagramHTML(p)` và label `Đổi ảnh` / `Thêm ảnh` trên đúng card đó (giữ nguyên toàn bộ 19–128 card anh em còn lại!).
4. Cập nhật các điểm gọi trong `js/app.js` và `js/diagrams-modal.js`:
   - `quickSetStatus(id, status)`: thay `renderProblems()` bằng `patchSingleProblemCard(id)`.
   - `setModalStatus(status)`: thay `renderProblems()` bằng `patchSingleProblemCard(activeModalProblemId)`.
   - `saveCurrentNote()`: **XÓA hoàn toàn `renderProblems()` khỏi `oninput`!** Chỉ gọi `patchSingleProblemCard(activeModalProblemId)` khi `hadNote !== hasNote` (lúc mới bắt đầu có ghi chú hoặc mới xóa trắng ghi chú).
   - `saveDiagramModalChanges()` (`js/diagrams-modal.js:462`): thay `renderProblems()` bằng `patchSingleProblemCard(id, { refreshDiagram: true })`.

### 2.4. Giữ nguyên DOM Ngân hàng khi chuyển tab (`js/exam-sets-ui.js`)

- Trong `switchWorkspaceMode('bank', skipBankRender)` (`js/exam-sets-ui.js:130–142`):
  - Nếu `!skipBankRender`: luôn gọi `restoreBankHeaderFromState()` và `renderTopicSidebar()`.
  - Chỉ gọi `window.renderProblems()` nếu `window.__bankNeedsRender === true` HOẶC `#problems-container` đang trống (`!document.querySelector('#problems-container .problem-card, #problems-container .empty-state')`).
  - Không làm mất vị trí đang xem khi chuyển qua Kho Bộ Đề Riêng rồi bấm quay về Ngân hàng; chỉ cuộn lên đầu nếu vừa chọn chuyên đề mới hoặc lọc mới (`selectTopic`, `quickFilterWeakness`).

---

## 3. Checklist kiểm thử (Verification)

1. `node --check js/app.js js/diagrams-modal.js js/exam-sets-ui.js` → thoát code `0`.
2. Kiểm tra `index.html` đã tăng `?v=N` cho `style.css`, `app.js`, `diagrams-modal.js`, `exam-sets-ui.js`.
3. Chạy HTTP server cục bộ và kiểm tra thực tế trên trình duyệt:
   - Mở Ngân hàng đề (Tất cả chuyên đề): kiểm tra `document.querySelectorAll('#problems-container .problem-card').length === 20`, thanh **"Đang hiển thị 20 / 129 câu"** hiển thị đẹp ở cuối danh sách.
   - Cuộn xuống gần cuối → tự động tải lên `40`, `60`... tới `129` (và nút **Xem thêm 20 bài** / **Hiện tất cả** hoạt động chính xác).
   - Kiểm tra DOM khi chưa mở gợi ý: mọi `#card-hint-box-*` đều rỗng (0 node `.katex` bên trong); bấm *"Hiện định hướng giải"* trên 1 câu → gợi ý bung ra và công thức KaTeX trong câu đó render sạch sẽ.
   - Gắn 1 tham chiếu `const sibling = document.querySelectorAll('.problem-card')[1]`, thực hiện trên card đầu tiên: bấm **Thành thạo**, mở Modal Chi tiết gõ 20 ký tự ghi chú, đổi ảnh minh họa → xác nhận `document.querySelectorAll('.problem-card')[1] === sibling` (không hề bị hủy và dựng lại DOM danh sách!).
   - Gõ nhanh vào `#search-input` → danh sách chỉ lọc sau 180ms dừng gõ, không bị khựng bàn phím.
   - Chuyển sang **Kho Bộ Đề Riêng** rồi bấm quay lại chuyên đề đang xem → quay về tức thì (`< 10ms`) không vẽ lại cả danh sách.

---

## 4. Quy trình Git & Cập nhật `AGENTS.md`

- Cập nhật `AGENTS.md` (mục `js/app.js` ghi chú cơ chế tải dần 20 bài/lô, `renderMathInScope`, Lazy Hint KaTeX và `patchSingleProblemCard`).
- Tự động `git status`, `git add`, `git commit`, `git push origin main`.
- In sẵn **Khung Prompt Mở Phiên Phase 3**.

---

## 5. Khung Prompt Mở Phiên (Copy để chạy Phase 2)

```text
Hãy đọc AGENTS.md, docs/plans/megaplan-perf-cleanup.md và docs/plans/phase-2-bank-rendering-katex.md trước khi chỉnh sửa bất kỳ dòng code nào.

Nhiệm vụ của bạn trong phiên này là triển khai trọn vẹn Phase 2: Tải Dần 20 Bài Ngân Hàng, Lazy KaTeX & Cập Nhật Tại Chỗ 1 Card cho dự án /home/antigravity/baobaby0612-bot/hsg_toan_tphcm.

Yêu cầu bắt buộc:
1. Cập nhật js/app.js, js/diagrams-modal.js, js/exam-sets-ui.js, index.html và css/style.css theo đúng thiết kế trong docs/plans/phase-2-bank-rendering-katex.md:
   - Tải dần 20 bài/lô (IntersectionObserver + Xem thêm 20 bài + Hiện tất cả) & cache text tìm kiếm WeakMap + debounce 180ms.
   - Thay toàn bộ renderMathInElement(document.body) bằng renderMathInScope(el); gợi ý chỉ nạp & render KaTeX khi người dùng bấm mở.
   - Cài đặt patchSingleProblemCard() cho quickSetStatus, setModalStatus, saveCurrentNote (bỏ renderProblems khi gõ phím) và saveDiagramModalChanges.
   - Bảo toàn DOM Ngân hàng khi chuyển tab qua lại với Kho Bộ Đề Riêng (chỉ render lại nếu __bankNeedsRender === true).
2. Tăng ?v=N trong index.html cho mọi file CSS/JS vừa sửa.
3. Chạy node --check, test thực tế trên trình duyệt (đếm 20 card khởi tạo, cuộn tự tải, mở gợi ý lazy KaTeX, kiểm tra node anh em không bị tái tạo khi đổi trạng thái/ghi chú/ảnh, 0 lỗi Console).
4. Cập nhật AGENTS.md, tự động git commit và git push origin main, sau đó in ra khung Prompt Mở Phiên Phase 3 sẵn sàng để copy.
```
