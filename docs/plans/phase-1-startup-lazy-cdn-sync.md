# Phase 1: Khởi Động Siêu Tốc, Nạp Lười Thư Viện PDF & Diệt Bão Cloud Sync

**Tài liệu mẹ**: [`megaplan-perf-cleanup.md`](./megaplan-perf-cleanup.md)  
**Mục tiêu Phase**: Cắt bỏ ~1,4 MB script CDN chặn render lúc mới mở web (gỡ hẳn Mammoth Word không dùng và nạp lười `PDF.js` / `pdf-lib`), chấm dứt hoàn toàn cơn bão 8–10 lần render lại DOM/KaTeX khi đăng nhập Google Sync, triển khai Dirty-Section Cloud Sync (chỉ đẩy đúng khối dữ liệu vừa sửa), và tối ưu thuật toán chia mảnh Firestore từ $O(N^2)$ xuống $O(N)$.

---

## 1. Phạm vi file cần chỉnh sửa

| Thao tác | File | Nội dung thay đổi |
|---|---|---|
| `[MODIFY]` | `index.html` | Xóa thẻ `<script>` của `mammoth.browser.min.js`, `pdf.min.js` và `pdf-lib.min.js` khỏi `<head>`; tăng `?v=N` cho các script sửa |
| `[MODIFY]` | `js/storage.js` | Thêm module nạp lười `window.HsgLazyLibs` (`ensurePdfJsLoaded()`, `ensurePdfLibLoaded()`); cập nhật `window.triggerCloudSave(sections)` hỗ trợ truyền phạm vi thay đổi; tối ưu `window.applyRemoteSyncState(data, meta)` gộp cập nhật & tránh dựng lại DOM Ngân hàng khi đang ở tab Kho Bộ Đề Riêng |
| `[MODIFY]` | `js/sync.js` | Gộp 4 kết quả `getDoc` khởi động thành 1 lần áp dụng; chống lặp callback `onSnapshot` khởi tạo bằng `lastAppliedRemoteStamp`; triển khai Dirty-Section Sync (`dirtySections`); tối ưu `packArrayChunks`, `packMapChunks`, `packExamSetsChunks` từ $O(N^2)$ về $O(N)$ và fast-path `recompressDataUrlIfOversized` |
| `[MODIFY]` | `js/app.js` | Xóa `setTimeout(renderAllMath, 280)` thừa sau `renderProblems()`; truyền phạm vi `'progress'` khi lưu trạng thái/ghi chú vào `triggerCloudSave('progress')` |
| `[MODIFY]` | `js/exam-sets-pdf.js` | `await window.HsgLazyLibs.ensurePdfJsLoaded()` trước các hàm mở/tách/xem PDF; `await window.HsgLazyLibs.ensurePdfLibLoaded()` trước `sliceExamPdfBytes` và `buildBatchMergedPdfBytes` |
| `[MODIFY]` | `js/diagrams-modal.js` | `await window.HsgLazyLibs.ensurePdfJsLoaded()` trong `loadSourcePDFFile()`; truyền phạm vi cụ thể (`'customProblems'` hoặc `'diagrams'`) vào `triggerCloudSave(...)` |
| `[MODIFY]` | `js/exam-sets-store.js` | `saveExamSets()` gọi `triggerCloudSave('examSets')` (không làm bẩn bộ đếm backup Ngân hàng hoặc kích đẩy 3 khối Ngân hàng) |
| `[MODIFY]` | `js/importer.js` | Truyền `'customProblems,progress'` khi thêm/nhập/xóa bài tự thêm |
| `[MODIFY]` | `js/custom-exam.js` | Truyền `'progress'` khi lưu `customExams` (`ceSaveList()`) |
| `[MODIFY]` | `js/mock-exam.js` | Truyền `'progress'` khi đổi số đề / đánh dấu xong / gửi kết quả StudyOS |

> **Tuyệt đối không sửa ở Phase 1**: Giao diện card Ngân hàng, cơ chế tải dần 20 bài (sẽ làm ở Phase 2), và dọn rác CSS/HTML (sẽ làm ở Phase 3).

---

## 2. Thiết kế kỹ thuật chi tiết

### 2.1. Gỡ Mammoth & Nạp lười `PDF.js` + `pdf-lib` (`index.html`, `js/storage.js`, `js/exam-sets-pdf.js`, `js/diagrams-modal.js`)

1. **Trong `index.html` (dòng 17–20)**:
   - Xóa hoàn toàn `mammoth.browser.min.js` (0 nơi gọi trong toàn repo, tiết kiệm ~600 KB).
   - Xóa 2 thẻ `<script src="...pdf.min.js">` và `<script src="...pdf-lib.min.js">` đồng bộ khỏi `<head>`.
2. **Trong `js/storage.js`** — bổ sung `window.HsgLazyLibs`:
   ```js
   window.HsgLazyLibs = (function () {
     const PDFJS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
     const PDFJS_WORKER_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
     const PDFLIB_URL = 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js';

     let pdfJsPromise = null;
     let pdfLibPromise = null;

     function loadScriptOnce(src, checkReady) {
       if (checkReady()) return Promise.resolve();
       return new Promise((resolve, reject) => {
         const existing = document.querySelector(`script[src="${src}"]`);
         if (existing) {
           existing.addEventListener('load', () => resolve(), { once: true });
           existing.addEventListener('error', () => reject(new Error(`Không tải được ${src}`)), { once: true });
           return;
         }
         const s = document.createElement('script');
         s.src = src;
         s.async = true;
         s.onload = () => (checkReady() ? resolve() : reject(new Error(`Thư viện chưa khởi tạo: ${src}`)));
         s.onerror = () => {
           s.remove();
           reject(new Error(`Không thể kết nối CDN: ${src}`));
         };
         document.head.appendChild(s);
       });
     }

     function ensurePdfJsLoaded() {
       if (typeof window.pdfjsLib !== 'undefined') {
         if (!window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
           window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
         }
         return Promise.resolve(window.pdfjsLib);
       }
       if (!pdfJsPromise) {
         pdfJsPromise = loadScriptOnce(PDFJS_URL, () => typeof window.pdfjsLib !== 'undefined')
           .then(() => {
             window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
             return window.pdfjsLib;
           })
           .catch((err) => {
             pdfJsPromise = null; // Cho phép thử lại nếu vừa mất mạng tạm thời
             throw err;
           });
       }
       return pdfJsPromise;
     }

     function ensurePdfLibLoaded() {
       if (typeof window.PDFLib !== 'undefined' && window.PDFLib.PDFDocument) {
         return Promise.resolve(window.PDFLib);
       }
       if (!pdfLibPromise) {
         pdfLibPromise = loadScriptOnce(PDFLIB_URL, () => typeof window.PDFLib !== 'undefined' && window.PDFLib.PDFDocument)
           .then(() => window.PDFLib)
           .catch((err) => {
             pdfLibPromise = null;
             throw err;
           });
       }
       return pdfLibPromise;
     }

     return { ensurePdfJsLoaded, ensurePdfLibLoaded };
   })();
   ```
3. **Nối `await` tại các điểm dùng thực tế**:
   - `js/exam-sets-pdf.js`:
     - Sửa `ensurePdfJsWorker()` thành `async function ensurePdfJsReady()` gọi `await window.HsgLazyLibs.ensurePdfJsLoaded()` ở đầu `loadPdfDocumentForSplit()`, `ensureViewerPdfLoaded()`, `openPdfSplitterModal()` (hoặc ngay khi người dùng chọn/thả file PDF ở bước 1), `openEditPdfSplitModal()` (nếu có preload), và `reattachPdfToExamSet()`.
     - Thêm `await window.HsgLazyLibs.ensurePdfLibLoaded()` ở đầu `sliceExamPdfBytes()` và `buildBatchMergedPdfBytes()` (thay cho đoạn check đồng bộ `if (typeof PDFLib === 'undefined')`).
   - `js/diagrams-modal.js`:
     - Trong `loadSourcePDFFile(event)` (dòng 149–156): gọi `await window.HsgLazyLibs.ensurePdfJsLoaded()` trước `pdfjsLib.getDocument(...)`.

### 2.2. Xử lý bão Render & Đồng bộ lúc khởi động / đăng nhập Google (`js/app.js`, `js/storage.js`, `js/sync.js`)

1. **Dọn `initApp()` trong `js/app.js:645–674`**:
   - Bỏ dòng `setTimeout(renderAllMath, 280);` vì `renderProblems()` đã gọi KaTeX ngay khi render xong. Nếu tại lúc `initApp()` chạy mà script `defer` của KaTeX (`auto-render.min.js`) chưa tải xong (`typeof renderMathInElement !== 'function'`), chỉ đăng ký 1 listener `window.addEventListener('load', () => renderAllMath(), { once: true })`.
2. **Gộp đọc 4 gói khởi động & chặn `onSnapshot` trùng lặp trong `js/sync.js`**:
   - Lưu mốc thời gian đã áp theo từng section:
     ```js
     const lastAppliedRemoteStamp = {
       hsg_progress: 0,
       hsg_custom_problems: 0,
       hsg_diagrams: 0,
       hsg_exam_sets: 0
     };
     ```
   - Trong `startCloudSync()` (`js/sync.js:1182–1191`):
     - Sau khi tải song song `customData`, `diagData`, `examSetsData` và `progSnap`:
     - Gom vào **1 object duy nhất `combinedRemote`** kèm danh sách các section hợp lệ (`sections: ['customProblems', 'diagrams', 'examSets', 'progress']`), rồi gọi `applyRemoteChunk(combinedRemote, { sections })` **đúng 1 lần duy nhất** thay vì 4 lần liên tiếp.
     - Cập nhật `lastAppliedRemoteStamp[section] = Number(sectionData.updatedAt) || Date.now()`.
   - Trong `listenDoc(name)` (`js/sync.js:1193–1230`):
     - Nếu `data.clientId === CLIENT_ID`, bỏ qua ngay.
     - Kiểm tra `const incomingStamp = Number(data.updatedAt) || 0;`: nếu `incomingStamp > 0 && incomingStamp <= lastAppliedRemoteStamp[name]`, **bỏ qua ngay** trước khi gọi `loadSectionWithChunks` hay `applyRemoteChunk` (chặn hoàn toàn 4 callback khởi tạo thừa ngay khi mới gắn listener `onSnapshot`!).
     - Sau khi áp dụng thành công, cập nhật `lastAppliedRemoteStamp[name] = incomingStamp || Date.now()`.
3. **Áp dụng đồng bộ thông minh trong `js/storage.js` (`window.applyRemoteSyncState(data, meta)`)**:
   - Xác định rõ thao tác vừa đến có làm thay đổi dữ liệu Ngân hàng (`bankTouched`: `customProblems`, `diagramOverrides`, `problemStatus`, `problemNotes`, `customExamsJson`) hay chỉ thay đổi `examSets`.
   - Nếu `examSets` thay đổi mà đang ở Ngân hàng, chỉ cần cập nhật `updateExamSetsSidebarBadge()` (không đụng tới DOM Ngân hàng!).
   - Nếu `bankTouched === true`:
     - Cập nhật `saveToLocalStorageFallback()`, `updateProgressUI()`, `renderTopicSidebar()`, `updateCuratedStatsUI()`, `checkAndShowRestoreBanner()`.
     - Chỉ gọi `renderProblems()` khi `window.activeWorkspaceMode !== 'exam-sets'`; nếu đang ở `'exam-sets'`, gắn cờ `window.__bankNeedsRender = true` để Phase 2 chỉ render khi người dùng quay về Ngân hàng.

### 2.3. Dirty-Section Cloud Sync & Tối ưu chia mảnh $O(N)$ (`js/sync.js`, `js/storage.js`)

1. **Dirty-Section Tracking**:
   - Trong `js/storage.js`: sửa `window.triggerCloudSave = function (sections = 'all')`:
     - Chấp nhận `sections` dạng `'progress'`, `'examSets'`, `'diagrams'`, `'customProblems'`, mảng `['customProblems', 'progress']`, hoặc `'all'`.
     - Chỉ tăng `unsavedBackupChanges` & chạy `saveToLocalStorageFallback()` cho dữ liệu Ngân hàng khi `sections` không phải chỉ `'examSets'` (hoặc giữ nguyên hành vi xuất JSON sạch sẽ vì `saveExamSets()` đã tự lưu `hsg_exam_sets_v1`).
   - Trong `js/sync.js`:
     - Duy trì `const dirtySections = new Set();` (`'progress' | 'customProblems' | 'diagrams' | 'examSets'`).
     - `hookTriggerCloudSave()` ghi nhận `sections` vào `dirtySections` trước khi `scheduleCloudPush()`.
     - Trong `pushAllToCloud(showDoneToast = false, sectionsOverride = null)`:
       - Nếu `showDoneToast === true` (người dùng bấm nút `↻ Đồng bộ`) hoặc `sectionsOverride === 'all'` hoặc khởi tạo lần đầu (`!hasCloudData`), đẩy cả 4 jobs.
       - Ngược lại chỉ đọc & đẩy các section có trong `dirtySections` (sau khi chụp snapshot các section cần đẩy rồi `dirtySections.clear()` trước khi `await` để nếu có sửa mới trong lúc đang đẩy thì tự xếp hàng vào lần sau).
       - Khi `writeChunkedSection` hoặc `setDoc` hoàn tất cho section nào, cập nhật `lastAppliedRemoteStamp[section] = meta.updatedAt` để tránh bất kỳ snapshot phản hồi nào.
2. **Tối ưu đóng gói mảnh từ $O(N^2)$ xuống $O(N)$ (`js/sync.js`)**:
   - Trong `recompressDataUrlIfOversized(dataUrl, maxBytes)` (`js/sync.js:259`): thêm fast-path đầu hàm — nếu `dataUrl.length <= maxBytes` (vì Base64 thuần ASCII có 1 char = 1 byte UTF-8) thì return ngay lập tức không gọi `TextEncoder`.
   - Trong `packArrayChunks()`, `packMapChunks()` và `packExamSetsChunks()`:
     - Thay vì `makeDoc([...current, item])` và `utf8ByteSize(...)` toàn bộ mảng `current` ở mỗi phần tử (gây $O(N^2)$ stringification khi mảng lớn):
     - Tính sẵn kích thước khung `skeletonBytes = utf8ByteSize(makeDoc(empty, 0, maxChunks)) + 64`.
     - Tính kích thước từng phần tử **1 lần duy nhất** `itemBytes = utf8ByteSize(item) + 2` (kèm dấu phẩy/key JSON).
     - Cộng dồn `runningBytes += itemBytes`. Nếu `runningBytes > safeLimit` (hoặc sát ngưỡng `safeLimit - 4096` thì kiểm chứng 1 lần bằng `utf8ByteSize(makeDoc(...))`), cắt chunk và reset `runningBytes = skeletonBytes + itemBytes`.

---

## 3. Checklist kiểm thử (Verification)

1. Chạy `node --check` trên toàn bộ `js/*.js` → thoát code `0`.
2. Kiểm tra `index.html`: đã gỡ `mammoth.browser.min.js`, không còn tải tĩnh `pdf.min.js` & `pdf-lib.min.js`, đã tăng `?v=N` cho toàn bộ script vừa sửa.
3. Chạy HTTP server cục bộ (`python3 -m http.server`) và mở trình duyệt (kiểm tra DevTools Network + Console):
   - Lúc mới tải trang Ngân hàng: `mammoth.browser.min.js`, `pdf.min.js`, `pdf-lib.min.js` **KHÔNG** xuất hiện trong Network (0 KB tải thừa); 0 lỗi Console.
   - Gõ kiểm thử nạp lười: bấm **Nguồn gốc -> Chọn file PDF** hoặc vào **Kho Bộ Đề Riêng -> Tách PDF / Mở làm bài** → `pdf.min.js` tự nạp đúng 1 lần và mở PDF bình thường; bấm **Tải PDF Đề** → `pdf-lib.min.js` tự nạp đúng 1 lần và tải PDF thành công.
   - Dùng test harness trên Console/Node kiểm tra:
     - `startCloudSync()` với 4 document giả lập chỉ gọi `applyRemoteSyncState()` **1 lần**, các callback `onSnapshot` khởi tạo có cùng `updatedAt` bị bỏ qua sạch.
     - Đổi trạng thái 1 bài gọi `triggerCloudSave('progress')` chỉ xếp job `hsg_progress` (không đóng gói/ghi thừa `hsg_exam_sets`, `hsg_diagrams`, `hsg_custom_problems`).
     - Benchmark `packArrayChunks` / `packExamSetsChunks` với 150 phần tử lớn đạt $O(N)$ (< 20ms) và mọi mảnh `<= 700 KB` UTF-8.

---

## 4. Quy trình Git & Cập nhật `AGENTS.md`

- Cập nhật `AGENTS.md` (`## Stack & Kiến trúc` bỏ Mammoth khỏi thư viện nạp sẵn, ghi rõ cơ chế nạp lười PDF.js/pdf-lib & Dirty-Section Sync).
- Tự động `git status`, `git add`, `git commit`, `git push origin main`.
- In sẵn **Khung Prompt Mở Phiên Phase 2**.

---

## 5. Khung Prompt Mở Phiên (Copy để chạy Phase 1)

```text
Hãy đọc AGENTS.md, docs/plans/megaplan-perf-cleanup.md và docs/plans/phase-1-startup-lazy-cdn-sync.md trước khi chỉnh sửa bất kỳ dòng code nào.

Nhiệm vụ của bạn trong phiên này là triển khai trọn vẹn Phase 1: Khởi Động Siêu Tốc, Nạp Lười Thư Viện PDF & Diệt Bão Cloud Sync cho dự án /home/antigravity/baobaby0612-bot/hsg_toan_tphcm.

Yêu cầu bắt buộc:
1. Gỡ bỏ hoàn toàn mammoth.browser.min.js và tách pdf.min.js / pdf-lib.min.js sang cơ chế nạp lười window.HsgLazyLibs trong js/storage.js (nối await đầy đủ tại js/exam-sets-pdf.js và js/diagrams-modal.js).
2. Diệt bão re-render lúc khởi động & đăng nhập Google Sync trong js/app.js, js/storage.js và js/sync.js (gộp 4 getDoc đầu thành 1 lần apply, chống lặp onSnapshot theo updatedAt, triển khai Dirty-Section Sync và tối ưu chia mảnh Firestore O(N)).
3. Tăng ?v=N trong index.html cho mọi file vừa sửa.
4. Chạy node --check toàn bộ js/*.js, kiểm tra thực tế trên HTTP server cục bộ (Network lúc mở trang không tải PDF.js/pdf-lib/mammoth, test mở PDF & cắt PDF vẫn hoạt động, test logic Sync & 0 lỗi Console).
5. Cập nhật AGENTS.md, tự động git commit và git push origin main, sau đó in ra khung Prompt Mở Phiên Phase 2 sẵn sàng để copy.
```
