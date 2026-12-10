# Phase 1: Nền tảng Dữ liệu, IndexedDB, Cloud Sync & Giao diện Điều hướng Kho Bộ Đề Riêng

**Tài liệu mẹ**: [`megaplan-exam-sets.md`](./megaplan-exam-sets.md)  
**Mục tiêu Phase**: Xây dựng lớp dữ liệu độc lập (`localStorage` + `IndexedDB`), tích hợp đồng bộ đám mây `hsg_exam_sets` (tự chia mảnh `<= 700 KB`) & sao lưu JSON, đồng thời bổ sung nút chuyển khu vực **"Kho Bộ Đề Riêng"** trên Sidebar và bộ khung giao diện hoàn chỉnh sẵn sàng nối vào Phase 2–4.

---

## 1. Phạm vi file cần tạo / chỉnh sửa

| Thao tác | File | Nội dung |
|---|---|---|
| `[NEW]` | `js/exam-sets-store.js` | Lớp quản lý `examSets`, `HsgPdfBlobStore` (IndexedDB), CRUD bộ đề & đề con, tính tiến độ, bốc đề ngẫu nhiên, cầu nối sync/backup |
| `[NEW]` | `js/exam-sets-ui.js` | Render `#exam-sets-workspace-view`, chuyển chế độ Sidebar (`bank` ↔ `exam-sets`), thanh tiến độ riêng, bộ lọc không sticky, thẻ từng đề, sửa điểm/ghi chú/trạng thái nhanh |
| `[NEW]` | `css/exam-sets.css` | Stylesheet đồng bộ bảng màu StudyOS 2027 (`--bg-root`, `--bg-card`, `--accent`, `--sub-hoa`, `--sub-ly`, `--sub-hsg`) + responsive mobile `<= 960px` |
| `[MODIFY]` | `index.html` | Bọc nội dung ngân hàng trong `#bank-workspace-view`, thêm `#exam-sets-workspace-view`, thêm mục Sidebar `"Kho Bộ Đề Riêng"`, nhúng CSS/JS mới và tăng `?v=N` |
| `[MODIFY]` | `js/app.js` | Đồng bộ điều hướng khi bấm chuyên đề (`selectTopic`, `quickFilterWeakness`, `quickFilterByStatus`) tự chuyển về `'bank'`, khởi tạo `initExamSetsUI()` trong `initApp()` |
| `[MODIFY]` | `js/storage.js` | Đưa `examSets` vào `exportProgressJSON()`, `importProgressJSON()`, `window.getSyncState()`, `window.applyRemoteSyncState()`, `checkAndShowRestoreBanner()` |
| `[MODIFY]` | `js/sync.js` | Thêm section Firestore độc lập thứ 4: `hsg_exam_sets` (nén ảnh KaTeX nếu vượt `MAX_SINGLE_IMG_BYTES`, lọc sạch binary PDF, chia mảnh `<= 700 KB`, listener real-time) |

> **Tuyệt đối không sửa**: `js/data-problems.js`, `js/data-diagrams.js`, `js/mock-exam.js`, `js/custom-exam.js` (trừ khi chỉ cần đọc helper không xâm lấn), `computeHsgTopicSummary()`.

---

## 2. Thiết kế kỹ thuật chi tiết

### 2.1. `js/exam-sets-store.js`

1. **Hằng số khóa lưu trữ**:
   - `EXAM_SETS_KEY = 'hsg_exam_sets_v1'`
   - `EXAM_SETS_ACTIVE_KEY = 'hsg_exam_sets_active_id_v1'`
   - `PDF_DB_NAME = 'hsg_exam_sets_pdf_db_v1'`
   - `PDF_STORE_NAME = 'pdfBlobs'`

2. **Wrapper `window.HsgPdfBlobStore`** (Promise-based IndexedDB, bắt lỗi an toàn nếu trình duyệt chặn IndexedDB ở chế độ ẩn danh):
   - `open()` → mở DB version 1, tạo objectStore `'pdfBlobs'` với `keyPath: 'blobId'`.
   - `saveBlob(blobId, blob, meta = {})` → lưu `{ blobId, blob, fileName: meta.fileName || '', fileSize: meta.fileSize || blob.size || 0, totalPages: meta.totalPages || 0, fingerprint: meta.fingerprint || '', savedAt: Date.now() }`.
   - `getBlob(blobId)` → trả về bản ghi `{ blobId, blob, ... }` hoặc `null`.
   - `hasBlob(blobId)` → kiểm tra nhanh sự tồn tại (`getKey` hoặc `get`), trả về `boolean`.
   - `deleteBlob(blobId)` → xóa binary khỏi IndexedDB khi xóa bộ đề.
   - `listBlobIds()` → trả về `Set<string>` các `blobId` đang có sẵn trên máy để UI hiển thị ngay trạng thái *"Sẵn file PDF trên máy"* hay *"Cần gắn lại PDF"*.

3. **Quản lý `examSets` & CRUD**:
   - `window.examSets = []`, `window.activeExamSetId = null`, `window.activeWorkspaceMode = 'bank'`.
   - Chuẩn hóa dữ liệu (`normalizeExamSet`, `normalizeExamItem`) đảm bảo tương thích ngược khi đọc từ `localStorage` hoặc Firestore:
     - `status` chỉ nhận `'todo' | 'review' | 'done'` (mặc định `'todo'`).
     - `score` là `null` hoặc số thực `0..20`.
     - `order` tự sắp tăng dần khi hiển thị.
   - Hỗ trợ xóa đồng bộ an toàn: có thể giữ `examSets` gồm cả bản ghi `deleted: true, updatedAt` (ẩn khỏi danh sách hiển thị `getVisibleExamSets()`, nhưng giữ khi merge với cloud để tránh bộ đề vừa xóa bị máy khác đẩy ngược lại) hoặc mảng `deletedAt`. Nếu dùng cờ `deleted: true` + dọn nội dung `exams: []` thì gói đồng bộ rất nhẹ và không bao giờ xung đột khi merge!
   - Các hàm public chính:
     - `loadExamSets()`, `saveExamSets(skipCloud = false)`
     - `getVisibleExamSets()`, `getActiveExamSet()`
     - `createExamSet({ id, name, description, mode, pdfMeta, exams })`
     - `renameExamSet(setId, newName, newDesc)`
     - `deleteExamSet(setId)` (đặt `deleted: true`, xóa `exams: []`, gọi `HsgPdfBlobStore.deleteBlob(blobId)` nếu không còn set nào khác dùng `blobId` đó)
     - `setExamItemStatus(setId, examId, status)`
     - `setExamItemScoreAndNote(setId, examId, score, note)`
     - `deleteExamItem(setId, examId)`
     - `computeExamSetStats(set)` → `{ total, done, review, todo, pct, gradedCount, avgScore }`
     - `computeAllExamSetsBadgeStats()` → `{ totalSets, totalExams, doneExams }` (hiển thị trên Sidebar)
     - `pickRandomTodoExam(setId)` → ưu tiên ngẫu nhiên trong nhóm `todo`, nếu hết quay vòng sang `review`, nếu hết tất cả mới lấy bất kỳ trong bộ.
   - Cầu nối Sync:
     - `window.getExamSetsSyncPayload()`: trả về bản sao sạch (đảm bảo không có trường binary `blob`/`arrayBuffer`).
     - `window.mergeRemoteExamSets(remoteList)`: hợp nhất theo `set.id` dựa trên `updatedAt` (bản mới hơn thắng; nếu bằng hoặc cả 2 có thay đổi cấp `exam`, hợp nhất thông minh từng `exam.id` theo `exam.updatedAt`).

### 2.2. `index.html` & Chuyển View trong `js/app.js`

1. **Sidebar (`.sidebar`)**:
   - Ngay dưới block `.sidebar-section` của `"6 Chuyên đề cốt lõi"`, thêm block `.sidebar-section` mới:
     ```html
     <div class="sidebar-section">
       <div class="section-head">
         <span class="footer-label">Kho đề thi trọn bộ</span>
       </div>
       <nav class="nav-menu">
         <button onclick="switchWorkspaceMode('exam-sets')" id="nav-btn-exam-sets" class="nav-item">
           <span class="nav-item-left">
             <i class="fa-solid fa-layer-group"></i>
             <span class="nav-item-text">Kho Bộ Đề Riêng</span>
           </span>
           <span class="nav-count" id="exam-sets-sidebar-count">0/0</span>
         </button>
       </nav>
     </div>
     ```
2. **Workspace Content (`#workspace-scroll`)**:
   - Bọc `#restore-progress-banner`, `.filter-toolbar`, `#topic-banner`, `#problems-container` bên trong `<div id="bank-workspace-view">...</div>`.
   - Thêm `<div id="exam-sets-workspace-view" class="hidden"></div>` làm anh em ngay bên dưới `#bank-workspace-view`.
3. **Chuyển chế độ `window.switchWorkspaceMode(mode)`**:
   - Khi `mode === 'exam-sets'`: ẩn `#bank-workspace-view`, hiện `#exam-sets-workspace-view`, gỡ trạng thái `.active` khỏi các nút chuyên đề `#topic-list .nav-item` và `#btn-weakness`, thêm `.active` vào `#nav-btn-exam-sets`, cập nhật `#workspace-heading` thành tên Bộ đề đang chọn (hoặc `"Kho Bộ Đề Riêng"`), cập nhật `#showing-count` thành `X đề`, đóng mobile drawer, cuộn `#workspace-scroll` lên đầu, gọi `renderExamSetsWorkspace()`.
   - Khi `mode === 'bank'`: làm ngược lại, gọi `renderTopicSidebar()` và `renderProblems()`.
   - Trong `js/app.js`: đầu các hàm `selectTopic()`, `quickFilterWeakness()`, `quickFilterByStatus()` kiểm tra nếu `window.activeWorkspaceMode === 'exam-sets'` thì tự động chuyển về `'bank'` trước khi lọc.

### 2.3. Giao diện `#exam-sets-workspace-view` (`js/exam-sets-ui.js` & `css/exam-sets.css`)

1. **Thanh chọn & thao tác Bộ đề (`Exam Set Switcher Bar`)**:
   - Hiển thị danh sách các bộ đề dạng tab/pill (hoặc `<select>` kèm pill nhanh khi nhiều bộ) + nút:
     - **`+ Tách PDF bộ đề`** (btn primary — gọi `openPdfSplitterModal()` nếu đã có ở Phase 2, tạm thời hiện toast thông báo hoặc mở form tạo bộ nếu chưa có ở Phase 1).
     - **`+ Nhập đề KaTeX`** (btn amber/outline — hook cho Phase 4).
     - **`+ Tạo bộ trống`** (tạo nhanh bộ đề rỗng ngay trong Phase 1 để test CRUD hoàn chỉnh).
     - Nút đổi tên bộ đề / xóa bộ đề hiện tại.
2. **Thẻ Tiến độ Độc lập của Bộ đề (`Set Progress Card`)**:
   - Hiển thị: tên bộ đề, mô tả, badge loại (`PDF Gốc` / `KaTeX` / `Hybrid`), thanh tiến độ % hoàn thành (`done/total`), 3 chỉ số (`Thành thạo`, `Xem lại`, `Chưa làm`), **Điểm TB các đề đã chấm** (VD: `17.75 / 20`), và nút **`🎲 Bốc ngẫu nhiên 1 đề chưa làm`** (mở trực tiếp đề đó hoặc highlight thẻ đề).
   - **Banner trạng thái file PDF** (nếu bộ đề thuộc loại PDF mà `blobId` chưa có trong IndexedDB): hiển thị cảnh báo gọn gàng chuẩn bị cho nút **"Gắn lại file PDF gốc (1 click)"** ở Phase 2.
3. **Thanh Tìm kiếm & Bộ lọc (Không sticky — cuộn tự nhiên theo trang)**:
   - Ô tìm kiếm theo tên đề / ghi chú (`#es-search-input`).
   - Lọc trạng thái (`all / todo / review / done`) & lọc loại (`all / pdf / katex`).
4. **Danh sách Thẻ Đề (`Exam Cards Grid`)**:
   - Mỗi thẻ đề hiển thị:
     - Số thứ tự (`Đề 01`..`Đề 30`), tiêu đề đề, badge nguồn (`PDF · Đề tr.1–2 · Đáp án tr.3–6` hoặc `KaTeX · 6 câu`), badge trạng thái (`Chưa làm` / `Xem lại` / `Đã làm`).
     - Ô chọn nhanh cho in gộp (chuẩn bị khung HTML/state từ Phase 1 hoặc khóa nhẹ sẵn sàng cho Phase 3).
     - Nút chuyển trạng thái nhanh (`Chưa làm` / `Xem lại` / `Đã làm`), nhập nhanh **Điểm / 20** + **Ghi chú ngắn** (lưu ngay vào `hsg_exam_sets_v1` & kích hoạt `triggerCloudSave()`).
     - Nút mở xem đề / xuất PDF (gọi hook Phase 3/4 hoặc báo rõ trạng thái sẵn sàng).

### 2.4. Tích hợp `js/storage.js` & `js/sync.js`

- **`js/storage.js`**:
  - `exportProgressJSON()` bổ sung `examSets: typeof window.getExamSetsSyncPayload === 'function' ? window.getExamSetsSyncPayload() : []`.
  - `importProgressJSON()` khôi phục `data.examSets` qua `window.mergeRemoteExamSets(data.examSets)`.
  - `window.getSyncState()` trả thêm `examSets`.
  - `window.applyRemoteSyncState(data)` xử lý `if (Array.isArray(data.examSets) && typeof window.mergeRemoteExamSets === 'function')`.
  - `checkAndShowRestoreBanner()` kiểm tra thêm `hasExamSets` để không hiện banner "tiến độ 0%" khi người dùng đã có Bộ 30 đề.
- **`js/sync.js`**:
  - Bổ sung `lastKnownChunkCount.hsg_exam_sets = 1`, `snapshotSeq.hsg_exam_sets = 0`.
  - Viết `cleanExamSetsForCloud(rawSets)`:
    - Không bao giờ giữ `blob`, `arrayBuffer`, `pdfDoc`, `file`.
    - Nếu trong `set.exams[i].questions[j].diagramImg` có ảnh Base64 quá `MAX_SINGLE_IMG_BYTES`, chạy `recompressDataUrlIfOversized()`.
    - Làm sạch qua `sanitizeForFirestore()`.
  - Đóng gói bằng `packArrayChunks(cleanedSets, 'examSets', meta, MAX_DOC_BYTES)`.
  - Thêm job thứ 4 trong `pushAllToCloud`: `{ name: 'hsg_exam_sets', label: 'Kho Bộ Đề Riêng', run: () => writeChunkedSection('hsg_exam_sets', examSetsPacked.chunks) }`.
  - Trong `loadSectionWithChunks`: hỗ trợ `rootName === 'hsg_exam_sets'` gộp các mảnh `examSets` theo `id` (tương tự `hsg_custom_problems`).
  - Trong `startCloudSync`: đọc thêm `getDoc(getUserDocRef('hsg_exam_sets'))` và đăng ký `listenDoc('hsg_exam_sets')`.

---

## 3. Checklist kiểm thử (Verification)

1. `node --check js/exam-sets-store.js js/exam-sets-ui.js js/app.js js/storage.js js/sync.js` → thoát code `0`, không có lỗi cú pháp.
2. Kiểm tra `index.html` đã tăng `?v=N` cho mọi CSS/JS vừa sửa (`style.css`, `app.js`, `storage.js`, `sync.js`, và các file mới `v=1`).
3. Chạy HTTP server cục bộ (`python3 -m http.server`):
   - Kiểm tra Console trình duyệt không có lỗi JS hay cảnh báo module.
   - Bấm chuyển qua lại giữa **"Kho Bộ Đề Riêng"** và 6 chuyên đề ngân hàng → không mất trạng thái, Sidebar highlight đúng mục đang mở.
   - Tạo 1 bộ đề thử nghiệm, thêm vài đề giả lập, đánh dấu `done`, nhập điểm `18.5` và ghi chú → tải lại trang (`F5`) → dữ liệu vẫn còn nguyên trong `hsg_exam_sets_v1`, trong khi `PROBLEMS.length`, `problemStatus`, và `computeHsgTopicSummary()` của Ngân hàng 6 chuyên đề **hoàn toàn không đổi**.
   - Xuất file sao lưu `.json` và nhập lại → `examSets` khôi phục đầy đủ, không có dữ liệu nhị phân PDF nào lọt vào JSON.
   - Kiểm tra trên khung mobile (`390×844`) → Sidebar drawer, thanh bộ đề, thẻ đề và bộ lọc không bị tràn ngang hay che chữ.

---

## 4. Quy trình Git & Cập nhật `AGENTS.md`

- Cập nhật `AGENTS.md`:
  - Thêm `js/exam-sets-store.js`, `js/exam-sets-ui.js`, `css/exam-sets.css` vào `## Bản đồ mã nguồn`.
  - Cập nhật `hsg_exam_sets_v1`, IndexedDB `hsg_exam_sets_pdf_db_v1`, và Firestore `hsg_exam_sets` vào `## Stack & Kiến trúc`.
- Tự động chạy `git status`, `git add`, `git commit`, `git push origin main`.
- In sẵn **Prompt Mở Phiên Phase 2** ở cuối câu trả lời.

---

## 5. Khung Prompt Mở Phiên (Copy để chạy Phase 1)

```text
Hãy đọc AGENTS.md, docs/plans/megaplan-exam-sets.md và docs/plans/phase-1-exam-sets-foundation.md trước khi chỉnh sửa bất kỳ dòng code nào.

Nhiệm vụ của bạn trong phiên này là triển khai trọn vẹn Phase 1: Nền tảng Dữ liệu, IndexedDB, Cloud Sync (hsg_exam_sets) & Giao diện Điều hướng Kho Bộ Đề Riêng cho dự án /home/antigravity/baobaby0612-bot/hsg_toan_tphcm.

Yêu cầu bắt buộc:
1. Tạo js/exam-sets-store.js, js/exam-sets-ui.js, css/exam-sets.css và cập nhật index.html, js/app.js, js/storage.js, js/sync.js đúng thiết kế trong docs/plans/phase-1-exam-sets-foundation.md.
2. Bảo toàn 100% Ngân hàng 6 chuyên đề (PROBLEMS, problemStatus, computeHsgTopicSummary()) và tuyệt đối không ghi vào các document thuộc quyền StudyOS 2027.
3. Tăng ?v=N trong index.html cho mọi file CSS/JS mới/sửa.
4. Chạy node --check trên tất cả các file JS, test trên HTTP server cục bộ (bao gồm cả desktop & mobile 390x844, reload trang, xuất/nhập JSON, kiểm tra không lỗi Console).
5. Cập nhật AGENTS.md (Bản đồ mã nguồn & Stack/Kiến trúc), tự động git commit và git push origin main, sau đó in ra khung Prompt Mở Phiên Phase 2 sẵn sàng để copy.
```
