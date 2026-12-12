# HSG Toán 12 TP.HCM

Trang web Ngân hàng 130+ bài toán chọn lọc ôn thi Học sinh giỏi Toán 12 TP.HCM (mục tiêu 18.5+ / 20 điểm), tích hợp trình tạo đề thi thử chuẩn Sở GD&ĐT TP.HCM, xuất PDF Vector, trình nhập đề thông minh (Gemini / JSON / PDF / Word) và đồng bộ đám mây với StudyOS 2027.

- **Trang chạy live (GitHub Pages từ `main`)**: `https://baobaby0612-bot.github.io/hsg_toan_tphcm/`
- **Hệ sinh thái liên kết**: Dùng chung giao diện StudyOS, dùng chung dự án Firebase (`studyos-2027-9e79b`) và cùng origin `https://baobaby0612-bot.github.io/` với repo chị em `baobaby0612-bot/studyos-2027` (`/home/antigravity/baobaby0612-bot/studyos-2027`).

> **BẮT BUỘC Ở MỌI PHIÊN LÀM VIỆC MỚI**: Đọc file này đầu tiên trước khi sửa bất kỳ dòng code nào. Khi chủ dự án đưa ra yêu cầu chỉnh sửa, thói quen, sở thích hoặc quy tắc mới trong lúc làm việc, phải tự động bổ sung/cập nhật vào mục `## Ghi chú & Quy tắc tích lũy từ chủ dự án` (và `## Bản đồ mã nguồn` nếu có file/module mới) trong cùng lần commit.

---

## Stack & Kiến trúc

- **Thuần Static Web**: HTML5 + CSS3 + Vanilla JavaScript (không build step, không bundler).
- **Thư viện qua CDN**:
  - KaTeX `0.16.9` (`cdn.jsdelivr.net`) render công thức toán.
  - `PDF.js 3.11.174` (`cdnjs.cloudflare.com`) đọc/xem đề PDF và `pdf-lib 1.17.1` (`cdn.jsdelivr.net`) cắt/ghép PDF — **nạp lười theo nhu cầu** qua `window.HsgLazyLibs` (`js/storage.js`), đã gỡ bỏ `mammoth.browser.min.js`.
  - FontAwesome `6.5.1` + Google Fonts (`Inter`, `JetBrains Mono`, `Tinos`).
  - Firebase Modular SDK `10.12.2` (`gstatic.com`) trong `js/sync.js` (`type="module"`).
- **Lưu trữ cục bộ (`localStorage` & `IndexedDB`)**:
  - `hsg_toan12_tphcm_state_v1`: trạng thái làm bài (`problemStatus`), ghi chú (`problemNotes`), đếm đề thi thử (`mockExamCounter`), lịch sử sao lưu.
  - `hsg_custom_problems_v1`: danh sách bài toán tự nhập thêm (`customProblems`).
  - `hsg_diagram_overrides_v1`: hình vẽ ghi đè (`diagramOverrides`).
  - `hsg_custom_exams_v1` & `hsg_custom_exam_draft_v1`: đề tự soạn & bản nháp (`custom-exam.js`).
  - `hsg_exam_sets_v1` & `hsg_exam_sets_active_id_v1`: metadata, mốc trang, đề KaTeX, điểm số & ghi chú của Kho Bộ Đề Riêng (`js/exam-sets-store.js` — tách biệt khỏi `PROBLEMS`).
  - `IndexedDB` `hsg_exam_sets_pdf_db_v1` (objectStore `pdfBlobs`): lưu binary PDF nặng cục bộ trên máy qua `HsgPdfBlobStore` (không đồng bộ lên Firestore hay JSON sao lưu).
  - `hsg_gemini_api_key`: Gemini API key do người dùng tự lưu trên máy (tuyệt đối không sync/commit).
- **Đồng bộ đám mây (Firebase Auth Google + Firestore)**:
  - Đường dẫn Firestore: `users/{uid}/studyos/{section}` (dùng chung collection với `studyos-2027`).
  - Các document của app HSG Toán: `hsg_progress` (kèm `topicSummary` 6 chuyên đề), `hsg_custom_problems` (tự động chia mảnh `hsg_custom_problems_c*` nếu vượt `700 KB`), `hsg_diagrams` (tự động chia mảnh `hsg_diagrams_c*` nếu vượt `700 KB`), `hsg_exam_sets` (Kho Bộ Đề Riêng, tự động chia mảnh `hsg_exam_sets_c* <= 700 KB` cả ở mức đề lẫn mức câu hỏi tới `120` mảnh), `hsg_exam_sets_meta` (cầu nối metadata nhẹ `< 150 KB` chỉ `hsg_toan_tphcm` ghi sang StudyOS, kèm local mirror `hsg_exam_sets_meta_bridge_v1`), lắng nghe `studyos_hsg_sets_bridge` (cầu nối ngược chỉ `studyos-2027` ghi, kèm local mirror `studyos_hsg_sets_bridge_v1`), và hộp thư trung gian `hsg_exam_inbox` (đẩy kết quả đề thi thử sang StudyOS 2027).
  - **Cơ chế tối ưu Sync**: Gộp 4 `getDoc` khởi tạo thành 1 lần `applyRemoteSyncState()` duy nhất, chặn callback `onSnapshot` trùng `updatedAt` qua `lastAppliedRemoteStamp`, đồng bộ theo phạm vi thay đổi (**Dirty-Section Sync** qua `triggerCloudSave(sections)`), và đóng gói mảnh $O(N)$.
- **Lộ trình Kho Bộ Đề Riêng (`docs/plans/megaplan-exam-sets.md`)**:
  - Đã hoàn thành trọn vẹn cả **5/5 Phase**: Phase 1 (Store + IndexedDB + Sync `hsg_exam_sets` + điều hướng Sidebar & UI Kho Bộ Đề Riêng), Phase 2 (Trình tách PDF thông minh `js/exam-sets-pdf.js` với PDF.js auto-detect, lưới thumbnail lazy `IntersectionObserver`, công cụ PDF Scan, chỉnh mốc trang bảo toàn tiến độ & flow gắn lại PDF gốc 1-click), Phase 3 (Trình xem Đề/Đáp án `#exam-set-viewer-modal`, cắt/in PDF lẻ chỉ riêng Đề, chọn khoảng/5 đề tiếp theo & gộp nhiều đề bằng `pdf-lib` tự chèn 1 trang trắng cùng khổ cho đề lẻ trang khi in 2 mặt trừ đề cuối, cùng cầu nối độc lập StudyOS 2027), Phase 4 (Chế độ Hybrid `js/exam-sets-katex.js`: Prompt Gemini trọn đề 6 câu, nhập JSON KaTeX `#katex-exam-import-modal`, dán ảnh `Ctrl+V` từng câu nén JPEG `<= 800px` qua `#katex-question-diagram-modal`, xem Đề/Đáp án & xuất/in PDF Vector A4 chuẩn TP.HCM đơn/gộp kể cả chọn lẫn PDF+KaTeX, cùng chia mảnh cấp câu hỏi tới 120 mảnh), và **Phase 5** (Kiểm thử tổng toàn diện E2E 7 bước với PDF 30 đề tổng hợp, PDF Scan, in 2 mặt chèn trang trắng, gắn lại PDF sau xóa IndexedDB, Hybrid KaTeX, hồi quy Ngân hàng & tách biệt tuyệt đối, chia mảnh Cloud Sync `<= 700 KB` cấp đề & câu hỏi, và Mobile `390×844` — 0 lỗi Console, 0 tràn ngang).
- **Lộ trình Tối ưu Hiệu năng & Dọn dẹp Rác cũ (`docs/plans/megaplan-perf-cleanup.md`)**:
  - Đã hoàn thành trọn vẹn cả **4/4 Phase**: Phase 1 (`phase-1-startup-lazy-cdn-sync.md` — gỡ Mammoth, nạp lười PDF.js/pdf-lib qua `window.HsgLazyLibs`, bỏ `setTimeout(renderAllMath, 280)` thừa, gộp 4 `getDoc` thành 1 lần apply, chống lặp `onSnapshot` theo `updatedAt`, Dirty-Section Sync & chia mảnh $O(N)$), Phase 2 (`phase-2-bank-rendering-katex.md` — tải dần 20 bài/lô `IntersectionObserver` + Xem thêm/Hiện tất cả, cache tìm kiếm `WeakMap` + debounce `180ms`, `renderMathInScope(el)`, Lazy Hint KaTeX, cập nhật tại chỗ 1 thẻ card `patchSingleProblemCard()`, giữ DOM & vị trí cuộn Ngân hàng khi chuyển tab), Phase 3 (`phase-3-dead-code-ui-modules.md` — gỡ 100% mã chết & 2 SVG thừa, chuẩn hóa 85 class Tailwind cũ sang `.cur-*` & `.badge` StudyOS 2027, tối ưu `custom-exam.js`, khử double-render & patch chọn 1 đề + dọn canvas `0×0` & giải phóng RAM PDF trong `exam-sets-ui.js`/`exam-sets-pdf.js`, `content-visibility: auto`, bỏ `transition: all`, giảm blur mobile & passive scroll), và **Phase 4** (`phase-4-full-perf-qa.md` — kiểm thử tổng toàn diện 7 bước trên trình duyệt thật Desktop & Mobile `390×844`, xác minh 0 request `mammoth`/`pdf.js`/`pdf-lib` lúc mở trang, DOM khởi tạo 20 card + Lazy Hint + patch 1 card, khử bão Sync, Dirty-Section Sync & đóng gói $O(N)$ `<= 700 KB`, hồi quy 100% 5 tính năng Ngân hàng & Kho Bộ Đề Riêng; sửa triệt để lỗi 404 `/favicon.ico` bằng inline SVG favicon và lỗi bộ lọc header lặp trong `autoDetectExamBoundaries()` vô tình xóa tiêu đề `Đề số 01/02/03` ở đề 2–3 trang — 0 lỗi Console, 0 tràn ngang).
- **Triển khai**: GitHub Pages phục vụ trực tiếp từ nhánh `main`. Phải tăng `?v=N` trong `index.html` mỗi khi sửa CSS hoặc JS.

---

## Bản đồ mã nguồn (Where things are)

| Khu vực | File | Vai trò & Điểm cần đọc trước |
|---|---|---|
| Giao diện chính & Modals | `index.html` | Sidebar StudyOS shell (countdown 27/01/2027, tiến độ, 6 chuyên đề, nút chuyển **Kho Bộ Đề Riêng**, bộ lọc, Cloud Sync, sao lưu JSON), `#bank-workspace-view`, `#exam-sets-workspace-view`, `#pdf-splitter-modal`, `#pdf-page-zoom-modal`, `#exam-set-viewer-modal`, `#es-scoring-template-modal`, `#es-detailed-grade-modal`, `#katex-exam-import-modal`, các modal ngân hàng & tạo đề. |
| Dữ liệu 6 chuyên đề & Ngân hàng đề | `js/data-problems.js`, `js/data-diagrams.js` | Mảng `TOPICS` (`cd1`–`cd6`), mảng `PROBLEMS`, và dữ liệu SVG hình minh họa gốc (đã dọn `bn27_beboi`, `vdc_donghocat`). |
| Kho dữ liệu Bộ Đề Riêng & IndexedDB | `js/exam-sets-store.js` | Quản lý `examSets` (`hsg_exam_sets_v1`), wrapper IndexedDB `HsgPdfBlobStore` (`hsg_exam_sets_pdf_db_v1`), CRUD bộ đề & đề con, thang điểm linh hoạt `HSG_SCORING_PRESETS` (`normalizeScoringTemplate`, `normalizeExamScoring`, `getExamEffectiveMaxScore`, `setExamSetScoringTemplate`, `setExamItemDetailedScoring`), thêm đề KaTeX & cập nhật ảnh từng câu (`addKatexExamsToSet`, `updateKatexExamQuestionMedia`, `recomputeExamSetMode`), cập nhật mốc trang giữ tiến độ (`updatePdfSplitExamSet`, `updateExamSetPdfMeta`), thống kê tiến độ/ĐTB (`avgPct`, `commonMaxScore`, `hasMixedScales`, `primaryMaxScore`), bốc đề ngẫu nhiên, cầu nối `getExamSetsSyncPayload()`, `mergeRemoteExamSets()` (kèm hook `__pendingExamSetDeepLink`), `buildExamSetsMetaPayload()`, `writeExamSetsMetaLocalMirror()` (`hsg_exam_sets_meta_bridge_v1`), `applyStudyOSBridgeUpdates()` & `initStudyOSBridgeLocalListener()` (`studyos_hsg_sets_bridge_v1`). |
| Trình tách, xem & cắt/gộp PDF | `js/exam-sets-pdf.js` | Nạp lười `PDF.js` & `pdf-lib` qua `HsgLazyLibs`, quét tự động ranh giới Đề/Đáp án theo lô 5 trang (`autoDetectExamBoundaries`), công cụ PDF Scan, lưới thumbnail lazy, flow gắn lại PDF gốc (`reattachPdfToExamSet`), trình kết xuất trang PDF.js cho Viewer Modal (`renderViewerPdfRange`, dọn canvas `0×0` qua `releaseViewerCanvasMemory`), cắt PDF lẻ (`sliceExamPdfBytes`), tính kế hoạch & gộp nhiều đề bằng `pdf-lib` tự chèn trang trắng in 2 mặt (`computeBatchPdfPlan`, `buildBatchMergedPdfBytes`), giải phóng RAM PDF khi nhàn rỗi (`scheduleViewerPdfIdleCleanup`, `cancelViewerPdfIdleCleanup`, `destroyViewerPdfRuntime`), tải/in PDF. |
| Chế độ Hybrid KaTeX & PDF Vector | `js/exam-sets-katex.js` | Master Prompt Gemini trọn bộ 6 câu (`GEMINI_FULL_EXAM_PROMPT`), phân tích/sửa JSON KaTeX (`parseKatexExamInput`), modal `#katex-exam-import-modal`, modal dán ảnh `Ctrl+V` & SVG từng câu (`#katex-question-diagram-modal`, nén JPEG `<= 800px`), render giấy A4 Đề/Đáp án KaTeX (`buildKatexExamSheetHTML`, `renderKatexExamInViewer`), xuất/in PDF Vector đơn & gộp (`exportKatexExamVectorPDF`, `exportBatchKatexExamsVectorPDF` hỗ trợ `break-before: right`). |
| Giao diện Kho Bộ Đề Riêng | `js/exam-sets-ui.js` | Chuyển view `switchWorkspaceMode('bank' \| 'exam-sets')`, chống vẽ lại đúp ở `refreshExamSetsBlobAvailability()`, debounce `#es-search-input` 150ms, patch 1 card khi tích chọn (`esToggleExamSelection`), thanh chọn khoảng & Batch Action Bar hỗ trợ cả PDF/KaTeX/Hybrid, trình điều khiển `#exam-set-viewer-modal` (nhận tab khởi đầu & dọn RAM), bộ nhận deep-link `handleExamSetsDeepLink()` / `tryResolvePendingExamSetDeepLink()`, modal `#es-scoring-template-modal` & `#es-detailed-grade-modal`, huy hiệu StudyOS (`buildStudyOSBadgesHTML`: Focus/Chờ chấm/Lỗi/Lịch), nút `↗ Mở trên StudyOS` (`esOpenOnStudyOS`) & cầu nối StudyOS 2027 (`#es-send-studyos-modal` hỗ trợ `hsgSyncRef` & thang điểm linh hoạt). |
| Lưu trữ & Cầu nối Sync | `js/storage.js` | Quản lý `problemStatus`, `problemNotes`, `diagramOverrides`, xuất/nhập JSON (gồm cả `examSets`), `window.HsgLazyLibs` nạp lười PDF.js/pdf-lib, tính `computeHsgTopicSummary()`, expose `window.getSyncState()`, `window.applyRemoteSyncState()` (tách nhánh `bankTouched`/`examSetsTouched` & hoãn render DOM Ngân hàng ẩn), `window.triggerCloudSave(sections)`. |
| Logic giao diện & Công thức toán | `js/app.js` | Tải dần Ngân hàng 20 bài/lô (`BANK_BATCH_SIZE = 20`, `appendNextProblemBatch`, `showAllRemainingProblems`, `IntersectionObserver` trên `#bank-load-more-wrap`), cache tìm kiếm `WeakMap` (`getProblemSearchText`) + debounce `180ms` (`debouncedRenderProblems`), KaTeX theo vùng (`renderMathInScope`), Lazy Hint KaTeX (`data-hint-loaded="0"`), cập nhật tại chỗ 1 thẻ card (`patchSingleProblemCard`), ảnh `loading="lazy"`, passive scroll listener cho `#back-to-top-btn`, gọi `handleExamSetsDeepLink()` khi khởi động, sidebar, bộ lọc điểm yếu, đồng hồ 120 phút, modal chi tiết & lộ trình. |
| Tạo đề thi thử & Xuất PDF Vector | `js/mock-exam.js` | Chọn 6 câu đủ 6 chuyên đề (`EXAM_SLOTS`), đổi lẻ từng câu, zoom/fit trang A4, xuất PDF vector qua cửa sổ in (`css/exam-print.css`), đánh dấu đã làm xong (`markGeneratedExamAsReview`), mini-modal **Gửi kết quả sang StudyOS 2027** (`openSendExamToStudyOSModal`, đẩy `hsg_exam_inbox` hoặc fallback URL `?quickAdd=exam`). |
| Trình tự soạn đề thủ công | `js/custom-exam.js` | Tách câu thành từng phần/ý nhỏ (`parseProblemParts`), chia điểm tự động theo thang `4-4-3-3-3-3`, cache haystack `WeakMap` (`ceGetSearchHaystack`), debounce `#ce-search` 180ms (`ceDebouncedSearch`), tách lưu `localStorage` sang `ceOnFilterToggleChange()`, tránh gọi KaTeX thừa, nạp vào khung đề thi thử. |
| Trình nhập đề thông minh | `js/importer.js` | Master prompt cho Gemini, dán JSON (gồm `loadCuratorSamplePaste()` chuẩn hóa `JSON.stringify`), kiểm tra trùng lặp toán học (`computeSimilarity`), giao diện `.cur-*` StudyOS 2027, quản lý bài tự thêm (`customProblems`) và tự động dọn trường `.diagram` trùng lặp khi tải. |
| Quản lý hình minh họa | `js/diagrams-modal.js` | Dán ảnh (`Ctrl+V` / Snipping Tool, nén JPEG 800px nền trắng), nạp lười `PDF.js` khi đối chiếu PDF nguồn (`loadSourcePDFFile`, badge `.badge-mcq`/`.badge-diagram`), drag-drop `.is-dragover`, chỉnh SVG minh họa, `saveDiagramModalChanges()` cập nhật tại chỗ qua `patchSingleProblemCard(id, { refreshDiagram: true })`, và `toggleCardHint()` nạp & render Lazy Hint KaTeX theo phạm vi box. |
| Đồng bộ Firebase & Mobile Drawer | `js/sync.js` | Đăng nhập Google, sync 2 chiều 4 khối (`hsg_progress` kèm `topicSummary`, `hsg_custom_problems`, `hsg_diagrams`, `hsg_exam_sets` hỗ trợ chia mảnh cấp đề & câu hỏi tới 120 mảnh `<= 700 KB`) + đẩy cầu nối nhẹ `hsg_exam_sets_meta` & đọc/nghe `studyos_hsg_sets_bridge`, Dirty-Section Sync, gộp khởi động 1 lần & chống lặp `onSnapshot`, đóng gói mảnh $O(N)$, làm sạch giá trị chuẩn Firestore, hiển thị mã lỗi chi tiết trên UI, expose `isHsgCloudSignedIn()` & `pushExamToStudyOSInbox()` ghi vào `hsg_exam_inbox`, xử lý nút menu mobile. |
| Stylesheets | `css/style.css`, `css/exam-print.css`, `css/mobile.css`, `css/exam-sets.css` | Giao diện dark đồng bộ StudyOS (kèm `.cur-*` cho importer và `content-visibility: auto` trên `.problem-card`/`.es-exam-card`, không `transition: all`), định dạng trang in A4 PDF vector, responsive mobile (giảm blur `<= 960px`), và giao diện Kho Bộ Đề Riêng (`css/exam-sets.css`). |
| PWA Metadata | `manifest.json` | Cấu hình PWA cho HSG Toán TP.HCM. |
| Tài liệu kế hoạch nhiều Phase | `docs/plans/` | Megaplan & 5 Phase Kho Bộ Đề Riêng (`megaplan-exam-sets.md`, `phase-1-exam-sets-foundation.md` .. `phase-5-full-qa-stabilization.md`); Megaplan & 4 Phase Tối ưu Hiệu năng & Dọn dẹp Rác cũ (`megaplan-perf-cleanup.md`, `phase-1-startup-lazy-cdn-sync.md` .. `phase-4-full-perf-qa.md`); và lộ trình liên repo 5 Phase Đồng bộ Kho Bộ Đề Riêng ↔ Hệ sinh thái StudyOS (`../studyos-2027/docs/plans/megaplan-hsg-exam-sets-ecosystem.md`, `hsg-sync-phase-1..5`, **5/5 Phase — đã hoàn tất**). |

---

## Quy tắc dữ liệu, đồng bộ & bảo mật (Bất biến)

1. **Bảo toàn ID và các key lưu trữ cũ**:
   - Không đổi mã 6 chuyên đề `cd1`–`cd6` hoặc `id` của các bài toán đã có trong `PROBLEMS`.
   - Không đổi tên các key `localStorage` (`hsg_toan12_tphcm_state_v1`, `hsg_custom_problems_v1`, `hsg_diagram_overrides_v1`, `hsg_custom_exams_v1`, `hsg_custom_exam_draft_v1`, `hsg_gemini_api_key`).
2. **An toàn đồng bộ với StudyOS 2027**:
   - Hai app dùng chung `users/{uid}/studyos/`. Tuyệt đối không ghi đè vào các document thuộc quyền sở hữu của `studyos-2027` (`calendar`, `exams`, `pomodoro`, `mastery`, `resources`, `studyos_hsg_sets_bridge`). Giao tiếp 2 chiều qua cặp doc cầu nối tách quyền ghi (`hsg_exam_sets_meta` do `hsg_toan_tphcm` ghi, `studyos_hsg_sets_bridge` do `studyos-2027` ghi), `hsg_exam_inbox` hoặc trường bổ sung tương thích ngược trong `hsg_progress`.
   - Luôn giữ mỗi document Firestore dưới `MAX_DOC_BYTES` (`700 KB` UTF-8, tự động chia mảnh `*_c1`, `*_c2`... nếu dữ liệu lớn hơn).
3. **Toàn vẹn công thức toán & In PDF Vector**:
   - Khi hiển thị văn bản toán, giữ nguyên delimiter `$...$`, `$$...$$`, `\(...\)`, `\[...\]` cho KaTeX.
   - Không làm vỡ layout in A4 ở `css/exam-print.css` và `convertSvgMarkupForWhitePaper()` trong `js/mock-exam.js`.
4. **Cache-busting & Bảo mật**:
   - Luôn tăng `?v=N` trong `index.html` mỗi khi sửa CSS/JS.
   - Không commit, không đồng bộ Firestore, và không xuất ra JSON bất kỳ API key cá nhân nào (`hsg_gemini_api_key`).

---

## Kiểm thử trước khi hoàn thành (Verification)

1. Chạy `node --check <file.js>` cho mọi file JS đã sửa — không được có lỗi cú pháp.
2. Kiểm tra `index.html` đã tăng `?v=...` cho mọi asset vừa chỉnh sửa.
3. Chạy HTTP server cục bộ kiểm tra không lỗi Console, công thức KaTeX render bình thường, mở được modal tạo đề & in thử không vỡ khung.

---

## Quy trình Git & GitHub (TỰ ĐỘNG 100%)

- **Chủ dự án không biết dùng Git / GitHub.**
- Sau khi hoàn thành và kiểm thử xong mọi chỉnh sửa, AI **bắt buộc tự thực hiện trọn vẹn toàn bộ quy trình Git**:
  1. Kiểm tra `git status` và đồng bộ sạch sẽ với `origin/main` (`git fetch origin` / `git pull --rebase origin main` khi cần).
  2. Nếu có dùng branch tạm để làm việc, phải tự gộp sạch sẽ về `main` sau khi kiểm thử xong.
  3. Chỉ `git add` các file mã nguồn/tài liệu hợp lệ của dự án (tuyệt đối không commit file tạm hay key bí mật).
  4. Tạo commit với thông điệp rõ nghĩa, mô tả đúng thay đổi (tránh đặt tên sơ sài như `a`, `sad`, `commit`).
  5. Tự động `git push origin main` để GitHub Pages tự động cập nhật bản mới nhất.
- **KHÔNG BAO GIỜ** bảo chủ dự án tự chạy lệnh `git`, tự tạo Pull Request hay tự merge branch.
- **TUYỆT ĐỐI KHÔNG** dùng `git push --force` hay sửa lại lịch sử commit đã push lên `origin/main`.
- Nếu một yêu cầu liên quan tới cả hai repo (`studyos-2027` và `hsg_toan_tphcm`), phải tự động kiểm thử, commit và push sạch sẽ **cả hai repo**.

---

## Quy tắc Tự cập nhật AGENTS.md (Living Document)

- Bất cứ khi nào chủ dự án nêu thêm yêu cầu định hướng, sở thích thiết kế, quy tắc thao tác hay nhắc nhở mới, AI phải **tự động ghi bổ sung ngắn gọn vào mục `## Ghi chú & Quy tắc tích lũy từ chủ dự án`** ngay trong đợt commit đó.
- Khi thêm file JS/CSS mới hoặc thay đổi schema Firestore/localStorage, phải cập nhật lại `## Bản đồ mã nguồn` và `## Stack & Kiến trúc`.

---

## Ghi chú & Quy tắc tích lũy từ chủ dự án

- **Git/GitHub tự động hoàn toàn**: Chủ dự án không biết dùng GitHub — mọi thao tác branch, commit, merge và push lên `origin/main` đều do AI tự động thực hiện trọn gói.
- **Tự học và ghi nhớ quy tắc**: Khi đang làm việc mà chủ dự án yêu cầu chỉnh sửa hoặc dặn lưu ý mới, AI tự động cập nhật lại vào `AGENTS.md`.
- **Liên kết chặt chẽ với StudyOS 2027**: Trang này cần đồng bộ tiến độ 6 chuyên đề (`topicSummary` trong `hsg_progress`) và hỗ trợ gửi nhanh kết quả đề thi thử sang Bảng luyện đề của `studyos-2027` (chi tiết kỹ thuật xem tại `../studyos-2027/docs/plans/phase-5-hsg-cross-app-sync.md`).
- **Bảo vệ ảnh Base64 & chia mảnh khi đồng bộ Firestore**: Tuyệt đối không nhân đôi chuỗi `data:image` sang nhiều trường/nhiều document (`diagram` vs `diagramImg` vs `diagramOverrides`), luôn làm sạch dữ liệu (`sanitizeForFirestore`) và tự động chia nhỏ document (`<= 700 KB/mảnh`) thay vì âm thầm xóa ảnh hay làm vượt trần 1 MiB của Firestore.
- **Thanh tìm kiếm & bộ lọc (`.filter-toolbar`) không ghim sticky**: Giữ nguyên trong luồng cuộn bình thường để nằm đầu danh sách và cuộn trôi theo nội dung khi lướt xuống, không che đè thẻ bài toán.
- **Luôn hỏi thật kỹ khi lập kế hoạch (`/plan`) & tự động chia Phase**: Trước khi chốt bất kỳ kế hoạch chỉnh sửa nào, luôn chủ động đặt câu hỏi thật kỹ mọi điểm chưa rõ, luồng thao tác và lựa chọn thiết kế để tối ưu kết quả; nếu công việc có khối lượng lớn thì tự động chia thành nhiều Phase độc lập và tạo sẵn khung Prompt mở phiên tối ưu cho từng Phase, đồng thời **luôn bắt buộc có 1 Phase cuối cùng để kiểm tra tổng toàn diện toàn bộ tính năng, xác nhận các file ở những Phase trước đã ổn định và sửa triệt để mọi lỗi phát sinh**.
- **Luôn tự động commit, push tài liệu kế hoạch lên GitHub & in sẵn Prompt Phase 1 không cần hỏi xác nhận**: Sau khi trao đổi/lập kế hoạch nhiều Phase xong, luôn tự động tạo bộ tài liệu Megaplan + các file Phase trong `docs/plans/`, cập nhật `AGENTS.md`, `git commit`, `git push origin main` và in sẵn khung Prompt mở phiên Phase 1 luôn mà không cần hỏi xác nhận lại (chỉ không tự bắt tay code Phase 1 trừ khi chủ dự án yêu cầu rõ).
- **Kho Bộ Đề Riêng (30 đề HSG TP.HCM — Hybrid PDF + KaTeX)**: Tách biệt hoàn toàn khỏi Ngân hàng câu hỏi (`PROBLEMS`) và tiến độ 6 chuyên đề; file PDF nặng lưu cục bộ bằng IndexedDB (không đẩy binary lên Firestore hay JSON sao lưu), đồng bộ danh sách bộ đề + mốc trang + đề KaTeX qua document Firestore `hsg_exam_sets` (tự chia mảnh `<= 700 KB`), ưu tiên in tiết kiệm giấy (xuất PDF riêng Đề, xem Đáp án trên màn hình, gộp in nhiều đề có tùy chọn tự chèn trang trắng cho đề lẻ trang khi in 2 mặt).
- **Tối ưu hiệu năng & giữ nguyên toàn bộ tính năng đang dùng**: Ưu tiên xử lý triệt để độ đơ khi mở trang và lúc đăng nhập Google đồng bộ; tải dần Ngân hàng theo lô 20 bài (auto-load khi cuộn / Xem thêm), chỉ render KaTeX phần gợi ý khi bấm mở và cập nhật tại chỗ 1 card không vẽ lại cả danh sách; giữ nguyên cả 5 tính năng chính Ngân hàng + các modal + Kho Bộ Đề Riêng, chỉ xóa bỏ phần rác chết 100% và chuẩn hóa 85 class Tailwind cũ sang CSS StudyOS 2027.
- **Đồng bộ 2 chiều Kho Bộ Đề Riêng ↔ Hệ sinh thái StudyOS 2027 & Thang điểm linh hoạt (`megaplan-hsg-exam-sets-ecosystem.md`)**: Đồng bộ 2 chiều toàn phần qua cặp doc cầu nối nhẹ tách biệt quyền ghi (`hsg_exam_sets_meta` do `hsg_toan_tphcm` ghi, `studyos_hsg_sets_bridge` do `studyos-2027` ghi) kèm Same-Origin `localStorage` mirror; mặc định thang `4-4-3-3-3-3 = 20đ` nhưng cho phép chỉnh linh hoạt thang điểm & số câu/tên câu ở cả cấp Bộ đề lẫn từng đề trên cả hai web; deep-link 1 chạm 2 chiều mở đúng đề/đáp án/in PDF và hiển thị ngược giờ Focus, trạng thái Chờ chấm, Lịch hẹn, Lỗi sai từ StudyOS.
- **Luôn tạo sẵn Prompt mở phiên cho TỪNG Phase & in Prompt Phase 1 cho chủ dự án**: Mỗi file Phase trong `docs/plans/` phải có mục `## 📋 Prompt mở phiên mới (Copy & dán nguyên văn vào chat mới)`; khi chủ dự án nhờ thì in nguyên văn Prompt để dán sang chat AI agent mới (xem mẫu ở `../studyos-2027/docs/plans/fin-phase-1-finance-store.md`).
