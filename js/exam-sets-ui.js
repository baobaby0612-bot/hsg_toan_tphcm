/* ============================================================================
   HSG Toán 12 TP.HCM — Kho Bộ Đề Riêng UI & Workspace Switcher
   (Phase 1 Foundation + Phase 2 PDF Splitter Integration)
============================================================================ */

let esSearchQuery = '';
let esStatusFilter = 'all';
let esTypeFilter = 'all';
let esSelectedExamIds = new Set();
let esPickedExamId = null;
let esAvailableBlobIds = new Set();
let esNoteTimers = new Map();

function esEsc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function esNotify(msg, type = 'info') {
  if (typeof window.showToast === 'function') {
    window.showToast(msg, type);
  } else {
    console.log(`[${type}] ${msg}`);
  }
}

async function refreshExamSetsBlobAvailability(rerenderIfInExamSets = false) {
  if (!window.HsgPdfBlobStore || typeof window.HsgPdfBlobStore.listBlobIds !== 'function') {
    return esAvailableBlobIds;
  }
  try {
    esAvailableBlobIds = await window.HsgPdfBlobStore.listBlobIds();
    if (rerenderIfInExamSets && window.activeWorkspaceMode === 'exam-sets') {
      renderExamSetsWorkspace();
    }
  } catch (e) {
    esAvailableBlobIds = new Set();
  }
  return esAvailableBlobIds;
}

function updateExamSetsSidebarBadge() {
  const badge = document.getElementById('exam-sets-sidebar-count');
  if (!badge || typeof window.computeAllExamSetsBadgeStats !== 'function') return;
  const stats = window.computeAllExamSetsBadgeStats();
  badge.textContent = `${stats.doneExams}/${stats.totalExams}`;
  badge.title = `${stats.totalSets} bộ đề · ${stats.doneExams}/${stats.totalExams} đề đã xong`;
}

function restoreBankHeaderFromState() {
  const headerTitle = document.getElementById('workspace-heading');
  const bannerTitle = document.getElementById('banner-title');
  const bannerDesc = document.getElementById('banner-desc');

  if (typeof weaknessOnly !== 'undefined' && weaknessOnly) {
    if (headerTitle) headerTitle.textContent = 'Chế độ Ưu tiên Bứt tốc';
    if (bannerTitle) bannerTitle.textContent = 'Ưu tiên: Xác Suất + Hình Không Gian Thuần Túy + Oxyz';
    if (bannerDesc) {
      bannerDesc.textContent =
        'Tập trung giải quyết 3 mảng phân loại giải Nhất (chiếm 9 - 10/20 điểm trong đề thi HSG TP.HCM).';
    }
    return;
  }

  const topicId = typeof currentTopic !== 'undefined' ? currentTopic : 'all';
  if (topicId === 'all') {
    const total = typeof PROBLEMS !== 'undefined' ? PROBLEMS.length : 0;
    if (headerTitle) headerTitle.textContent = 'Ngân hàng đề HSG Toán 12';
    if (bannerTitle) bannerTitle.textContent = `Tất cả chuyên đề chọn lọc (${total} bài toán)`;
    if (bannerDesc) {
      bannerDesc.textContent =
        'Đề bài trình bày nguyên văn 100% kèm hình minh họa. Phần định hướng tư duy ẩn mặc định để bạn tự rèn bản lĩnh làm bài tự luận.';
    }
  } else if (typeof TOPICS !== 'undefined') {
    const t = TOPICS.find((x) => x.id === topicId);
    if (t) {
      if (headerTitle) headerTitle.textContent = t.shortName;
      if (bannerTitle) bannerTitle.textContent = t.fullName;
      if (bannerDesc) bannerDesc.textContent = t.desc;
    }
  }
}

function switchWorkspaceMode(mode, skipBankRender = false) {
  const target = mode === 'exam-sets' ? 'exam-sets' : 'bank';
  window.activeWorkspaceMode = target;

  const bankView = document.getElementById('bank-workspace-view');
  const setsView = document.getElementById('exam-sets-workspace-view');
  const examSetsNavBtn = document.getElementById('nav-btn-exam-sets');

  document.body.classList.remove('mobile-menu-open');

  if (target === 'exam-sets') {
    if (bankView) bankView.classList.add('hidden');
    if (setsView) setsView.classList.remove('hidden');

    document.querySelectorAll('#topic-list .nav-item').forEach((el) => el.classList.remove('active'));
    const weakBtn = document.getElementById('btn-weakness');
    if (weakBtn) weakBtn.classList.remove('active-weakness');
    if (examSetsNavBtn) examSetsNavBtn.classList.add('active');

    renderExamSetsWorkspace();
    refreshExamSetsBlobAvailability(true);

    const scroller = document.getElementById('workspace-scroll');
    if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    if (setsView) setsView.classList.add('hidden');
    if (bankView) bankView.classList.remove('hidden');
    if (examSetsNavBtn) examSetsNavBtn.classList.remove('active');

    if (!skipBankRender) {
      restoreBankHeaderFromState();
      if (typeof window.renderTopicSidebar === 'function') window.renderTopicSidebar();
      if (typeof window.renderProblems === 'function') window.renderProblems();
      const scroller = document.getElementById('workspace-scroll');
      if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}

function getExamSetsModeLabel(mode) {
  if (mode === 'katex') return 'KaTeX Vector';
  if (mode === 'hybrid') return 'Hybrid (PDF + KaTeX)';
  return 'PDF Gốc';
}

function getFilteredExamsForSet(set) {
  const list = set && Array.isArray(set.exams) ? [...set.exams] : [];
  list.sort((a, b) => (a.order || 0) - (b.order || 0));

  const q = esSearchQuery.trim().toLowerCase();
  return list.filter((ex) => {
    if (esStatusFilter !== 'all' && ex.status !== esStatusFilter) return false;
    if (esTypeFilter !== 'all' && ex.type !== esTypeFilter) return false;
    if (q) {
      const hay = `${ex.order} ${ex.title} ${ex.subtitle} ${ex.note}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function formatExamSourceSummary(ex) {
  if (ex.type === 'katex') {
    const qCount = Array.isArray(ex.questions) ? ex.questions.length : 0;
    return `KaTeX · ${qCount} câu`;
  }
  const parts = ['PDF'];
  if (ex.examPages && ex.examPages.start && ex.examPages.end) {
    const pCount = ex.examPages.end - ex.examPages.start + 1;
    parts.push(`Đề tr.${ex.examPages.start}–${ex.examPages.end} (${pCount} tr)`);
  } else {
    parts.push('Chưa gán trang đề');
  }
  if (ex.answerPages && ex.answerPages.start && ex.answerPages.end) {
    parts.push(`Đáp án tr.${ex.answerPages.start}–${ex.answerPages.end}`);
  }
  return parts.join(' · ');
}

function isSetMissingPdfBlob(set) {
  if (!set) return false;
  const needsPdf =
    set.mode === 'pdf' ||
    set.mode === 'hybrid' ||
    Boolean(set.pdfMeta && set.pdfMeta.blobId) ||
    (Array.isArray(set.exams) && set.exams.some((e) => e.type === 'pdf'));
  if (!needsPdf) return false;

  const blobId = set.pdfMeta && set.pdfMeta.blobId ? set.pdfMeta.blobId : '';
  if (!blobId) return false;
  return !esAvailableBlobIds.has(blobId);
}

function renderExamSetsWorkspace() {
  const container = document.getElementById('exam-sets-workspace-view');
  if (!container) return;

  const sets = typeof window.getVisibleExamSets === 'function' ? window.getVisibleExamSets() : [];
  const activeSet = typeof window.getActiveExamSet === 'function' ? window.getActiveExamSet() : null;

  if (window.activeWorkspaceMode === 'exam-sets') {
    const heading = document.getElementById('workspace-heading');
    const countEl = document.getElementById('showing-count');
    if (heading) heading.textContent = activeSet ? activeSet.name : 'Kho Bộ Đề Riêng';
    if (countEl) {
      const totalInSet = activeSet && Array.isArray(activeSet.exams) ? activeSet.exams.length : 0;
      countEl.textContent = `${totalInSet} đề`;
    }
  }

  // Prune selection to active set
  if (activeSet && Array.isArray(activeSet.exams)) {
    const validIds = new Set(activeSet.exams.map((e) => e.id));
    esSelectedExamIds = new Set([...esSelectedExamIds].filter((id) => validIds.has(id)));
  } else {
    esSelectedExamIds.clear();
  }

  const switcherHTML = `
    <section class="es-switcher-bar">
      <div class="es-switcher-left">
        <div class="es-switcher-label">
          <i class="fa-solid fa-layer-group text-indigo-400"></i>
          <span>Bộ đề (${sets.length})</span>
        </div>
        <div class="es-set-pills">
          ${
            sets.length > 0
              ? sets
                  .map((s) => {
                    const st = computeExamSetStats(s);
                    const isActive = activeSet && s.id === activeSet.id;
                    return `
                      <button type="button" onclick="esSelectSet('${esEsc(s.id)}')" class="es-set-pill ${isActive ? 'active' : ''}">
                        <span class="es-set-pill-name">${esEsc(s.name)}</span>
                        <span class="es-set-pill-count">${st.done}/${st.total}</span>
                      </button>
                    `;
                  })
                  .join('')
              : `<span class="es-empty-pill">Chưa có bộ đề nào</span>`
          }
        </div>
      </div>

      <div class="es-switcher-actions">
        <button type="button" onclick="esTriggerPdfSplitter()" class="btn-primary btn-sm">
          <i class="fa-solid fa-scissors"></i>
          <span>+ Tách PDF bộ đề</span>
        </button>
        <button type="button" onclick="esTriggerKatexImport()" class="btn-ghost btn-sm amber-outline">
          <i class="fa-solid fa-square-root-variable"></i>
          <span>+ Nhập đề KaTeX</span>
        </button>
        <button type="button" onclick="esOpenCreateSetModal()" class="btn-ghost btn-sm accent-outline">
          <i class="fa-solid fa-folder-plus"></i>
          <span>+ Tạo bộ trống</span>
        </button>
      </div>
    </section>
  `;

  if (!activeSet) {
    container.innerHTML = `
      <div class="es-workspace">
        ${switcherHTML}
        <div class="es-empty-workspace">
          <div class="es-empty-icon"><i class="fa-solid fa-box-archive"></i></div>
          <h3>Kho Bộ Đề Riêng đang trống</h3>
          <p>
            Khu vực này tách biệt hoàn toàn với Ngân hàng 6 chuyên đề. Bạn có thể nạp file PDF 30 đề (tách Đề &amp; Đáp án tự động để in không tốn giấy), nhập trọn đề KaTeX, hoặc tạo bộ đề trống để quản lý điểm số từng đề.
          </p>
          <div class="es-empty-actions">
            <button type="button" onclick="esTriggerPdfSplitter()" class="btn-primary">
              <i class="fa-solid fa-scissors"></i> + Tách PDF bộ đề
            </button>
            <button type="button" onclick="esTriggerKatexImport()" class="btn-ghost amber-outline">
              <i class="fa-solid fa-square-root-variable"></i> + Nhập đề KaTeX
            </button>
            <button type="button" onclick="esOpenCreateSetModal()" class="btn-ghost accent-outline">
              <i class="fa-solid fa-folder-plus"></i> + Tạo bộ trống
            </button>
          </div>
        </div>
      </div>
    `;
    return;
  }

  const stats = computeExamSetStats(activeSet);
  const reviewPct = stats.total > 0 ? Math.round((stats.review / stats.total) * 100) : 0;
  const missingBlob = isSetMissingPdfBlob(activeSet);
  const hasPdfMeta = Boolean(activeSet.pdfMeta && activeSet.pdfMeta.blobId);
  const hasReadyPdf = hasPdfMeta && esAvailableBlobIds.has(activeSet.pdfMeta.blobId);

  const progressCardHTML = `
    <section class="es-progress-card">
      <div class="es-progress-top">
        <div class="es-progress-info">
          <div class="es-title-row">
            <h2>${esEsc(activeSet.name)}</h2>
            <span class="badge badge-source">${esEsc(getExamSetsModeLabel(activeSet.mode))}</span>
            ${
              hasReadyPdf
                ? `<span class="badge badge-diagram" title="File PDF đang lưu sẵn trong IndexedDB máy này"><i class="fa-solid fa-hard-drive"></i> Sẵn PDF trên máy</span>`
                : missingBlob
                  ? `<span class="badge badge-mcq"><i class="fa-solid fa-link-slash"></i> Cần gắn lại PDF</span>`
                  : ''
            }
          </div>
          ${
            activeSet.description
              ? `<p class="es-set-desc">${esEsc(activeSet.description)}</p>`
              : `<p class="es-set-desc">Theo dõi tiến độ làm bài, điểm số /20 và ghi chú riêng cho từng đề trong bộ.</p>`
          }
        </div>

        <div class="es-set-tools">
          <button type="button" onclick="esPickRandomExam('${esEsc(activeSet.id)}')" class="btn-primary btn-sm btn-emerald" ${stats.total === 0 ? 'disabled' : ''}>
            <i class="fa-solid fa-dice"></i> Bốc ngẫu nhiên 1 đề chưa làm
          </button>
          ${
            hasPdfMeta || activeSet.exams.some((e) => e.type === 'pdf')
              ? `<button type="button" onclick="esTriggerEditSplit('${esEsc(activeSet.id)}')" class="btn-ghost btn-sm sky-outline" title="Chỉnh lại ranh giới trang Đề & Đáp án (giữ nguyên điểm & tiến độ)">
                   <i class="fa-solid fa-sliders"></i> Chỉnh mốc trang
                 </button>`
              : ''
          }
          <button type="button" onclick="esOpenAddExamModal('${esEsc(activeSet.id)}')" class="btn-ghost btn-sm accent-outline">
            <i class="fa-solid fa-plus"></i> Thêm đề lẻ
          </button>
          <button type="button" onclick="esOpenRenameSetModal('${esEsc(activeSet.id)}')" class="btn-ghost btn-sm" title="Đổi tên & mô tả bộ đề">
            <i class="fa-solid fa-pen"></i> Đổi tên
          </button>
          <button type="button" onclick="esConfirmDeleteSet('${esEsc(activeSet.id)}')" class="btn-danger" title="Xóa bộ đề này">
            <i class="fa-solid fa-trash-can"></i> Xóa bộ
          </button>
        </div>
      </div>

      <div class="es-progress-metrics">
        <div class="es-progress-bar-col">
          <div class="es-bar-head">
            <span>Tiến độ hoàn thành bộ đề</span>
            <span class="es-bar-pct">${stats.done}/${stats.total} đề (${stats.pct}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-bar-done" style="width:${stats.pct}%"></div>
            <div class="progress-bar-review" style="width:${reviewPct}%"></div>
          </div>
        </div>

        <div class="es-stats-pills">
          <button type="button" onclick="esQuickFilterStatus('done')" class="es-stat-chip done ${esStatusFilter === 'done' ? 'active' : ''}">
            <strong>${stats.done}</strong>
            <span>Thành thạo</span>
          </button>
          <button type="button" onclick="esQuickFilterStatus('review')" class="es-stat-chip review ${esStatusFilter === 'review' ? 'active' : ''}">
            <strong>${stats.review}</strong>
            <span>Xem lại</span>
          </button>
          <button type="button" onclick="esQuickFilterStatus('todo')" class="es-stat-chip todo ${esStatusFilter === 'todo' ? 'active' : ''}">
            <strong>${stats.todo}</strong>
            <span>Chưa làm</span>
          </button>
          <div class="es-stat-chip avg" title="Điểm trung bình các đề đã nhập điểm">
            <strong>${stats.avgScore !== null ? `${stats.avgScore}` : '--'}</strong>
            <span>ĐTB (${stats.gradedCount} đề)</span>
          </div>
        </div>
      </div>

      ${
        missingBlob
          ? `
            <div class="es-pdf-missing-banner">
              <div class="es-pdf-missing-text">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <div>
                  <strong>File PDF gốc chưa lưu trên máy này</strong>
                  <span>Bộ đề này được đồng bộ từ đám mây (${stats.total} đề · file: <code>${esEsc(activeSet.pdfMeta?.fileName || 'không rõ')}</code>${activeSet.pdfMeta?.totalPages ? ` · ${activeSet.pdfMeta.totalPages} trang` : ''}). Gắn lại đúng file PDF gốc để xem &amp; xuất PDF ngay.</span>
                </div>
              </div>
              <button type="button" onclick="esTriggerReattachPdf('${esEsc(activeSet.id)}')" class="btn-primary btn-sm btn-amber">
                <i class="fa-solid fa-folder-open"></i> Gắn lại file PDF gốc (1 click)
              </button>
            </div>
          `
          : ''
      }
    </section>
  `;

  const filterBarHTML = `
    <section class="filter-toolbar es-filter-toolbar">
      <div class="search-wrap">
        <i class="fa-solid fa-magnifying-glass"></i>
        <input
          type="text"
          id="es-search-input"
          value="${esEsc(esSearchQuery)}"
          oninput="esOnSearchInput(this.value)"
          placeholder="Tìm theo tên đề (Đề 01, Đề 15...) hoặc ghi chú lỗi sai..."
        />
      </div>
      <div class="filter-controls">
        <select id="es-status-filter" onchange="esOnStatusFilterChange(this.value)">
          <option value="all" ${esStatusFilter === 'all' ? 'selected' : ''}>Tất cả trạng thái</option>
          <option value="todo" ${esStatusFilter === 'todo' ? 'selected' : ''}>⏳ Chưa làm</option>
          <option value="review" ${esStatusFilter === 'review' ? 'selected' : ''}>⚠️ Cần xem lại</option>
          <option value="done" ${esStatusFilter === 'done' ? 'selected' : ''}>✅ Đã thành thạo</option>
        </select>
        <select id="es-type-filter" onchange="esOnTypeFilterChange(this.value)">
          <option value="all" ${esTypeFilter === 'all' ? 'selected' : ''}>Mọi định dạng</option>
          <option value="pdf" ${esTypeFilter === 'pdf' ? 'selected' : ''}>📄 Đề PDF gốc</option>
          <option value="katex" ${esTypeFilter === 'katex' ? 'selected' : ''}>∑ Đề KaTeX</option>
        </select>
      </div>
    </section>

    <section id="es-batch-select-bar" class="es-batch-select-bar"></section>
  `;

  container.innerHTML = `
    <div class="es-workspace">
      ${switcherHTML}
      ${progressCardHTML}
      ${filterBarHTML}
      <div id="es-exams-list-container" class="es-exams-grid"></div>
    </div>
  `;

  renderExamSetsListOnly();
}

function renderExamSetsListOnly() {
  const listContainer = document.getElementById('es-exams-list-container');
  const batchBar = document.getElementById('es-batch-select-bar');
  const activeSet = typeof window.getActiveExamSet === 'function' ? window.getActiveExamSet() : null;
  if (!listContainer || !activeSet) return;

  const filtered = getFilteredExamsForSet(activeSet);
  const countEl = document.getElementById('showing-count');
  if (countEl && window.activeWorkspaceMode === 'exam-sets') {
    countEl.textContent = `${filtered.length}/${activeSet.exams.length} đề`;
  }

  if (batchBar) {
    const selectedCount = esSelectedExamIds.size;
    batchBar.innerHTML = `
      <div class="es-batch-left">
        <span class="es-batch-info">
          <i class="fa-solid fa-check-double text-indigo-400"></i>
          Đã chọn <strong>${selectedCount}</strong> đề (khung in gộp sẵn sàng ở Phase 3)
        </span>
      </div>
      <div class="es-batch-actions">
        <button type="button" onclick="esSelectAllFiltered('${esEsc(activeSet.id)}')" class="btn-ghost btn-sm" ${filtered.length === 0 ? 'disabled' : ''}>
          Chọn tất cả (${filtered.length})
        </button>
        <button type="button" onclick="esClearExamSelection()" class="btn-ghost btn-sm" ${selectedCount === 0 ? 'disabled' : ''}>
          Bỏ chọn
        </button>
      </div>
    `;
  }

  if (activeSet.exams.length === 0) {
    listContainer.innerHTML = `
      <div class="empty-state">
        <i class="fa-regular fa-file-lines text-slate-500" style="font-size:22px;"></i>
        <p class="text-sm font-medium">Bộ đề "${esEsc(activeSet.name)}" chưa có đề nào.</p>
        <p class="text-xs text-slate-400">Bấm <strong>"+ Thêm đề lẻ"</strong> để thêm đề ngay, dùng <strong>"+ Tách PDF bộ đề"</strong> để tách tự động, hoặc <strong>"+ Nhập đề KaTeX"</strong> (Phase 4).</p>
        <div class="flex flex-wrap gap-2 justify-center mt-2">
          <button type="button" onclick="esOpenAddExamModal('${esEsc(activeSet.id)}')" class="btn-primary btn-sm">
            <i class="fa-solid fa-plus"></i> Thêm đề lẻ đầu tiên
          </button>
        </div>
      </div>
    `;
    return;
  }

  if (filtered.length === 0) {
    listContainer.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-magnifying-glass text-slate-500" style="font-size:22px;"></i>
        <p class="text-sm font-medium">Không tìm thấy đề nào khớp bộ lọc hiện tại.</p>
        <button type="button" onclick="esResetFilters()" class="btn-ghost btn-sm accent-outline">Xóa bộ lọc</button>
      </div>
    `;
    return;
  }

  listContainer.innerHTML = filtered
    .map((ex) => {
      const isSelected = esSelectedExamIds.has(ex.id);
      const isPicked = esPickedExamId === ex.id;
      const st = ex.status || 'todo';
      const statusBadge =
        st === 'done'
          ? `<span class="badge status-badge-done"><i class="fa-solid fa-check"></i> Đã làm</span>`
          : st === 'review'
            ? `<span class="badge status-badge-review"><i class="fa-solid fa-rotate"></i> Xem lại</span>`
            : `<span class="badge status-badge-todo">Chưa làm</span>`;

      const scoreVal = ex.score !== null && ex.score !== undefined ? ex.score : '';
      const orderStr = String(ex.order || 1).padStart(2, '0');

      return `
        <article class="es-exam-card ${isSelected ? 'is-selected' : ''} ${isPicked ? 'is-picked' : ''}" data-es-exam-id="${esEsc(ex.id)}">
          <div class="es-exam-top">
            <div class="es-exam-title-wrap">
              <label class="es-check-wrap" title="Chọn để in gộp (Phase 3)">
                <input
                  type="checkbox"
                  class="es-select-cb"
                  ${isSelected ? 'checked' : ''}
                  onchange="esToggleExamSelection('${esEsc(ex.id)}', this.checked)"
                />
              </label>
              <span class="es-order-pill">Đề ${orderStr}</span>
              <div class="es-exam-headings">
                <h3 class="es-exam-title">${esEsc(ex.title)}</h3>
                <div class="es-exam-meta">
                  <span class="badge ${ex.type === 'katex' ? 'badge-custom' : 'badge-tuluan'}">${esEsc(formatExamSourceSummary(ex))}</span>
                  ${ex.subtitle ? `<span class="es-exam-subtitle">${esEsc(ex.subtitle)}</span>` : ''}
                </div>
              </div>
            </div>
            <div class="es-exam-top-right">
              ${statusBadge}
            </div>
          </div>

          <div class="es-exam-controls">
            <div class="status-btn-group">
              <button type="button" onclick="esSetExamStatus('${esEsc(activeSet.id)}', '${esEsc(ex.id)}', 'todo')" class="status-pill-btn ${st === 'todo' ? 'active-todo' : ''}">
                <i class="fa-regular fa-circle"></i> Chưa làm
              </button>
              <button type="button" onclick="esSetExamStatus('${esEsc(activeSet.id)}', '${esEsc(ex.id)}', 'review')" class="status-pill-btn ${st === 'review' ? 'active-review' : ''}">
                <i class="fa-solid fa-triangle-exclamation"></i> Xem lại
              </button>
              <button type="button" onclick="esSetExamStatus('${esEsc(activeSet.id)}', '${esEsc(ex.id)}', 'done')" class="status-pill-btn ${st === 'done' ? 'active-done' : ''}">
                <i class="fa-solid fa-check"></i> Đã làm
              </button>
            </div>

            <div class="es-grade-note-row">
              <label class="es-score-box" title="Điểm đạt được trên thang 20">
                <span>Điểm</span>
                <input
                  type="number"
                  min="0"
                  max="20"
                  step="0.25"
                  value="${esEsc(scoreVal)}"
                  placeholder="--"
                  onchange="esSaveScore('${esEsc(activeSet.id)}', '${esEsc(ex.id)}', this.value)"
                />
                <span class="es-score-max">/20</span>
              </label>

              <input
                type="text"
                class="es-note-input"
                value="${esEsc(ex.note || '')}"
                placeholder="Ghi chú nhanh (câu mất điểm, kinh nghiệm...)"
                oninput="esDebounceSaveNote('${esEsc(activeSet.id)}', '${esEsc(ex.id)}', this.value)"
                onblur="esFlushSaveNote('${esEsc(activeSet.id)}', '${esEsc(ex.id)}', this.value)"
              />
            </div>
          </div>

          <div class="es-exam-footer">
            <div class="es-exam-footer-info">
              ${
                ex.score !== null && ex.score !== undefined
                  ? `<span class="es-graded-tag"><i class="fa-solid fa-award"></i> ${ex.score}/20</span>`
                  : `<span class="es-ungraded-tag">Chưa chấm điểm</span>`
              }
              <span id="es-saved-ind-${esEsc(ex.id)}" class="es-saved-ind hidden">Đã lưu</span>
            </div>

            <div class="es-exam-actions">
              <button type="button" onclick="esOpenExamViewer('${esEsc(activeSet.id)}', '${esEsc(ex.id)}')" class="btn-ghost btn-sm accent-outline">
                <i class="fa-solid fa-book-open-reader"></i> Mở xem đề
              </button>
              <button type="button" onclick="esExportSingleExamPdf('${esEsc(activeSet.id)}', '${esEsc(ex.id)}')" class="btn-ghost btn-sm emerald-outline">
                <i class="fa-solid fa-file-pdf"></i> Xuất PDF Đề
              </button>
              <button type="button" onclick="esConfirmDeleteExam('${esEsc(activeSet.id)}', '${esEsc(ex.id)}')" class="btn-danger" title="Xóa đề này">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

// ================= UI INTERACTION HANDLERS =================
function esSelectSet(setId) {
  esPickedExamId = null;
  esSelectedExamIds.clear();
  if (typeof window.setActiveExamSetId === 'function') {
    window.setActiveExamSetId(setId);
  }
  renderExamSetsWorkspace();
}

function esOnSearchInput(val) {
  esSearchQuery = val || '';
  renderExamSetsListOnly();
}

function esOnStatusFilterChange(val) {
  esStatusFilter = val || 'all';
  renderExamSetsWorkspace();
}

function esOnTypeFilterChange(val) {
  esTypeFilter = val || 'all';
  renderExamSetsListOnly();
}

function esQuickFilterStatus(st) {
  esStatusFilter = esStatusFilter === st ? 'all' : st;
  renderExamSetsWorkspace();
}

function esResetFilters() {
  esSearchQuery = '';
  esStatusFilter = 'all';
  esTypeFilter = 'all';
  renderExamSetsWorkspace();
}

function esToggleExamSelection(examId, checked) {
  if (checked) esSelectedExamIds.add(examId);
  else esSelectedExamIds.delete(examId);
  renderExamSetsListOnly();
}

function esSelectAllFiltered(setId) {
  const set = (typeof window.getVisibleExamSets === 'function' ? window.getVisibleExamSets() : []).find(
    (s) => s.id === setId
  );
  if (!set) return;
  getFilteredExamsForSet(set).forEach((ex) => esSelectedExamIds.add(ex.id));
  renderExamSetsListOnly();
}

function esClearExamSelection() {
  esSelectedExamIds.clear();
  renderExamSetsListOnly();
}

function esSetExamStatus(setId, examId, status) {
  if (typeof window.setExamItemStatus === 'function') {
    window.setExamItemStatus(setId, examId, status);
  }
  renderExamSetsWorkspace();
}

function esSaveScore(setId, examId, val) {
  if (typeof window.setExamItemScoreAndNote === 'function') {
    window.setExamItemScoreAndNote(setId, examId, val, undefined);
  }
  renderExamSetsWorkspace();
  const ind = document.getElementById(`es-saved-ind-${examId}`);
  if (ind) {
    ind.classList.remove('hidden');
    setTimeout(() => ind.classList.add('hidden'), 1500);
  }
}

function esDebounceSaveNote(setId, examId, val) {
  if (esNoteTimers.has(examId)) clearTimeout(esNoteTimers.get(examId));
  const ind = document.getElementById(`es-saved-ind-${examId}`);
  if (ind) {
    ind.textContent = 'Đang lưu...';
    ind.classList.remove('hidden');
  }
  const timer = setTimeout(() => {
    esFlushSaveNote(setId, examId, val);
  }, 450);
  esNoteTimers.set(examId, timer);
}

function esFlushSaveNote(setId, examId, val) {
  if (esNoteTimers.has(examId)) {
    clearTimeout(esNoteTimers.get(examId));
    esNoteTimers.delete(examId);
  }
  if (typeof window.setExamItemScoreAndNote === 'function') {
    window.setExamItemScoreAndNote(setId, examId, undefined, val);
  }
  const ind = document.getElementById(`es-saved-ind-${examId}`);
  if (ind) {
    ind.textContent = 'Đã lưu';
    ind.classList.remove('hidden');
    setTimeout(() => ind.classList.add('hidden'), 1200);
  }
}

function esPickRandomExam(setId) {
  const picked = typeof window.pickRandomTodoExam === 'function' ? window.pickRandomTodoExam(setId) : null;
  if (!picked) {
    esNotify('Bộ đề chưa có đề nào để bốc ngẫu nhiên.', 'warning');
    return;
  }
  esPickedExamId = picked.id;
  esSearchQuery = '';
  esStatusFilter = 'all';
  esTypeFilter = 'all';
  renderExamSetsWorkspace();

  const card = document.querySelector(`[data-es-exam-id="${CSS.escape ? CSS.escape(picked.id) : picked.id}"]`);
  if (card) {
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  if (typeof window.openExamSetViewer === 'function') {
    window.openExamSetViewer(setId, picked.id);
  } else {
    esNotify(`Đã bốc ngẫu nhiên: ${picked.title}`, 'success');
  }
}

// ================= QUICK FORM MODALS (CREATE/RENAME SET & ADD EXAM) =================
function ensureEsQuickModal() {
  let modal = document.getElementById('es-quick-modal');
  if (modal) return modal;

  modal = document.createElement('div');
  modal.id = 'es-quick-modal';
  modal.className = 'modal-backdrop hidden';
  modal.innerHTML = `
    <div class="modal-card modal-md">
      <div class="modal-header">
        <div>
          <h3 id="es-qm-title">Bộ đề</h3>
          <p id="es-qm-sub" class="modal-subtitle"></p>
        </div>
        <button type="button" onclick="esCloseQuickModal()" class="btn-icon" aria-label="Đóng">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <div id="es-qm-body" class="modal-body"></div>
      <div id="es-qm-footer" class="modal-footer"></div>
    </div>
  `;
  modal.addEventListener('click', (e) => {
    if (e.target === modal) esCloseQuickModal();
  });
  document.body.appendChild(modal);
  return modal;
}

function esCloseQuickModal() {
  const modal = document.getElementById('es-quick-modal');
  if (modal) modal.classList.add('hidden');
}

function esOpenCreateSetModal() {
  const modal = ensureEsQuickModal();
  document.getElementById('es-qm-title').textContent = 'Tạo bộ đề mới';
  document.getElementById('es-qm-sub').textContent =
    'Lưu tách biệt trong Kho Bộ Đề Riêng (hsg_exam_sets_v1)';

  document.getElementById('es-qm-body').innerHTML = `
    <div class="es-form-grid">
      <label class="es-field">
        <span>Tên bộ đề *</span>
        <input type="text" id="es-form-set-name" placeholder="VD: Bộ 30 Đề HSG Toán 12 TP.HCM" />
      </label>
      <label class="es-field">
        <span>Mô tả ngắn</span>
        <input type="text" id="es-form-set-desc" placeholder="VD: 30 đề cấu trúc 6 câu · 20 điểm" />
      </label>
      <label class="es-field">
        <span>Loại bộ đề</span>
        <select id="es-form-set-mode">
          <option value="pdf">PDF Gốc (tách từ file PDF)</option>
          <option value="katex">KaTeX (soạn / nhập JSON)</option>
          <option value="hybrid">Hybrid (PDF + KaTeX)</option>
        </select>
      </label>
    </div>
  `;

  document.getElementById('es-qm-footer').innerHTML = `
    <span></span>
    <div class="flex items-center gap-2">
      <button type="button" onclick="esCloseQuickModal()" class="btn-ghost btn-sm">Hủy</button>
      <button type="button" onclick="esSubmitCreateSet()" class="btn-primary btn-sm btn-emerald">
        <i class="fa-solid fa-check"></i> Tạo bộ đề
      </button>
    </div>
  `;

  modal.classList.remove('hidden');
  setTimeout(() => document.getElementById('es-form-set-name')?.focus(), 50);
}

function esSubmitCreateSet() {
  const nameInput = document.getElementById('es-form-set-name');
  const descInput = document.getElementById('es-form-set-desc');
  const modeInput = document.getElementById('es-form-set-mode');
  const name = (nameInput?.value || '').trim();
  if (!name) {
    esNotify('Vui lòng nhập tên bộ đề!', 'warning');
    nameInput?.focus();
    return;
  }
  const created = createExamSet({
    name,
    description: (descInput?.value || '').trim(),
    mode: modeInput?.value || 'pdf',
    exams: []
  });
  esCloseQuickModal();
  renderExamSetsWorkspace();
  esNotify(`Đã tạo bộ đề "${created.name}".`, 'success');
}

function esOpenRenameSetModal(setId) {
  const set = getVisibleExamSets().find((s) => s.id === setId);
  if (!set) return;
  const modal = ensureEsQuickModal();
  document.getElementById('es-qm-title').textContent = 'Đổi tên & mô tả bộ đề';
  document.getElementById('es-qm-sub').textContent = 'Cập nhật thông tin bộ đề đang chọn';

  document.getElementById('es-qm-body').innerHTML = `
    <div class="es-form-grid">
      <label class="es-field">
        <span>Tên bộ đề *</span>
        <input type="text" id="es-form-rename-name" value="${esEsc(set.name)}" />
      </label>
      <label class="es-field">
        <span>Mô tả</span>
        <input type="text" id="es-form-rename-desc" value="${esEsc(set.description || '')}" />
      </label>
    </div>
  `;

  document.getElementById('es-qm-footer').innerHTML = `
    <span></span>
    <div class="flex items-center gap-2">
      <button type="button" onclick="esCloseQuickModal()" class="btn-ghost btn-sm">Hủy</button>
      <button type="button" onclick="esSubmitRenameSet('${esEsc(set.id)}')" class="btn-primary btn-sm">
        <i class="fa-solid fa-check"></i> Lưu thay đổi
      </button>
    </div>
  `;

  modal.classList.remove('hidden');
  setTimeout(() => document.getElementById('es-form-rename-name')?.focus(), 50);
}

function esSubmitRenameSet(setId) {
  const name = (document.getElementById('es-form-rename-name')?.value || '').trim();
  const desc = document.getElementById('es-form-rename-desc')?.value || '';
  if (!name) {
    esNotify('Tên bộ đề không được để trống!', 'warning');
    return;
  }
  renameExamSet(setId, name, desc);
  esCloseQuickModal();
  renderExamSetsWorkspace();
  esNotify('Đã cập nhật thông tin bộ đề.', 'success');
}

function esConfirmDeleteSet(setId) {
  const set = getVisibleExamSets().find((s) => s.id === setId);
  if (!set) return;
  const ok = confirm(`Xóa bộ đề "${set.name}" (${set.exams.length} đề)? Thao tác này sẽ đồng bộ xóa lên đám mây.`);
  if (!ok) return;
  deleteExamSet(setId);
  esSelectedExamIds.clear();
  esPickedExamId = null;
  renderExamSetsWorkspace();
  esNotify(`Đã xóa bộ đề "${set.name}".`, 'info');
}

function esOpenAddExamModal(setId) {
  const set = getVisibleExamSets().find((s) => s.id === setId);
  if (!set) return;
  const nextOrder = set.exams.reduce((m, e) => Math.max(m, Number(e.order) || 0), 0) + 1;
  const modal = ensureEsQuickModal();
  document.getElementById('es-qm-title').textContent = `Thêm đề lẻ vào "${set.name}"`;
  document.getElementById('es-qm-sub').textContent = 'Nhập nhanh thông tin đề để theo dõi tiến độ & điểm số';

  document.getElementById('es-qm-body').innerHTML = `
    <div class="es-form-grid">
      <div class="es-form-row-2">
        <label class="es-field">
          <span>Số thứ tự</span>
          <input type="number" id="es-form-ex-order" min="1" value="${nextOrder}" />
        </label>
        <label class="es-field">
          <span>Định dạng</span>
          <select id="es-form-ex-type">
            <option value="pdf" ${set.mode !== 'katex' ? 'selected' : ''}>PDF Gốc</option>
            <option value="katex" ${set.mode === 'katex' ? 'selected' : ''}>KaTeX</option>
          </select>
        </label>
      </div>
      <label class="es-field">
        <span>Tiêu đề đề *</span>
        <input type="text" id="es-form-ex-title" value="Đề số ${String(nextOrder).padStart(2, '0')}" />
      </label>
      <label class="es-field">
        <span>Mô tả phụ</span>
        <input type="text" id="es-form-ex-subtitle" placeholder="VD: Đề minh họa Sở GD&ĐT TP.HCM" />
      </label>
      <div class="es-form-row-2">
        <label class="es-field">
          <span>Trang Đề (Từ – Đến)</span>
          <div class="es-range-inputs">
            <input type="number" id="es-form-ex-estart" min="1" placeholder="Từ" />
            <span>–</span>
            <input type="number" id="es-form-ex-eend" min="1" placeholder="Đến" />
          </div>
        </label>
        <label class="es-field">
          <span>Trang Đáp Án (Từ – Đến)</span>
          <div class="es-range-inputs">
            <input type="number" id="es-form-ex-astart" min="1" placeholder="Từ" />
            <span>–</span>
            <input type="number" id="es-form-ex-aend" min="1" placeholder="Đến" />
          </div>
        </label>
      </div>
    </div>
  `;

  document.getElementById('es-qm-footer').innerHTML = `
    <span></span>
    <div class="flex items-center gap-2">
      <button type="button" onclick="esCloseQuickModal()" class="btn-ghost btn-sm">Hủy</button>
      <button type="button" onclick="esSubmitAddExam('${esEsc(set.id)}')" class="btn-primary btn-sm btn-emerald">
        <i class="fa-solid fa-plus"></i> Thêm đề
      </button>
    </div>
  `;

  modal.classList.remove('hidden');
  setTimeout(() => document.getElementById('es-form-ex-title')?.focus(), 50);
}

function esSubmitAddExam(setId) {
  const order = parseInt(document.getElementById('es-form-ex-order')?.value || '1', 10) || 1;
  const type = document.getElementById('es-form-ex-type')?.value || 'pdf';
  const title = (document.getElementById('es-form-ex-title')?.value || '').trim();
  const subtitle = (document.getElementById('es-form-ex-subtitle')?.value || '').trim();
  const eStart = parseInt(document.getElementById('es-form-ex-estart')?.value || '', 10);
  const eEnd = parseInt(document.getElementById('es-form-ex-eend')?.value || '', 10);
  const aStart = parseInt(document.getElementById('es-form-ex-astart')?.value || '', 10);
  const aEnd = parseInt(document.getElementById('es-form-ex-aend')?.value || '', 10);

  if (!title) {
    esNotify('Vui lòng nhập tiêu đề đề!', 'warning');
    return;
  }

  const examPages =
    Number.isFinite(eStart) && Number.isFinite(eEnd) && eStart >= 1 && eEnd >= eStart
      ? { start: eStart, end: eEnd }
      : null;
  const answerPages =
    Number.isFinite(aStart) && Number.isFinite(aEnd) && aStart >= 1 && aEnd >= aStart
      ? { start: aStart, end: aEnd }
      : null;

  const added = addExamItemToSet(setId, {
    order,
    title,
    subtitle,
    type,
    examPages,
    answerPages
  });

  esCloseQuickModal();
  if (added) {
    esPickedExamId = added.id;
    renderExamSetsWorkspace();
    esNotify(`Đã thêm "${added.title}".`, 'success');
  }
}

function esConfirmDeleteExam(setId, examId) {
  const set = getVisibleExamSets().find((s) => s.id === setId);
  const ex = set?.exams.find((e) => e.id === examId);
  if (!ex) return;
  if (!confirm(`Xóa "${ex.title}" khỏi bộ đề "${set.name}"?`)) return;
  deleteExamItem(setId, examId);
  esSelectedExamIds.delete(examId);
  renderExamSetsWorkspace();
  esNotify(`Đã xóa "${ex.title}".`, 'info');
}

// ================= HOOKS FOR PHASE 2, 3 & 4 =================
function esTriggerPdfSplitter() {
  if (typeof window.openPdfSplitterModal === 'function') {
    window.openPdfSplitterModal();
  } else {
    esNotify('Trình Tách PDF 30 đề thông minh sẽ được kích hoạt ở Phase 2. Hiện bạn có thể bấm "+ Tạo bộ trống" để thao tác thử.', 'info');
  }
}

function esTriggerKatexImport() {
  if (typeof window.openKatexExamImportModal === 'function') {
    window.openKatexExamImportModal();
  } else {
    esNotify('Trình Nhập Đề KaTeX trọn bộ sẽ được kích hoạt ở Phase 4.', 'info');
  }
}

function esTriggerReattachPdf(setId) {
  if (typeof window.openReattachPdfDialog === 'function') {
    window.openReattachPdfDialog(setId);
  } else {
    esNotify('Flow gắn lại file PDF gốc 1-click sẽ được kích hoạt ở Phase 2.', 'info');
  }
}

function esTriggerEditSplit(setId) {
  if (typeof window.openEditPdfSplitModal === 'function') {
    window.openEditPdfSplitModal(setId);
  } else {
    esNotify('Trình chỉnh mốc trang đang được tải...', 'info');
  }
}

function esOpenExamViewer(setId, examId) {
  if (typeof window.openExamSetViewer === 'function') {
    window.openExamSetViewer(setId, examId);
  } else {
    esNotify('Trình xem Đề/Đáp án trực tiếp trên web sẽ được kích hoạt ở Phase 3.', 'info');
  }
}

function esExportSingleExamPdf(setId, examId) {
  if (typeof window.exportSingleExamSetPdf === 'function') {
    window.exportSingleExamSetPdf(setId, examId, 'exam');
  } else {
    esNotify('Chức năng cắt & xuất PDF riêng phần Đề sẽ được kích hoạt ở Phase 3.', 'info');
  }
}

function initExamSetsUI() {
  if (typeof window.loadExamSets === 'function') {
    window.loadExamSets();
  }
  updateExamSetsSidebarBadge();
  refreshExamSetsBlobAvailability(false);
}

// Expose globals
window.initExamSetsUI = initExamSetsUI;
window.switchWorkspaceMode = switchWorkspaceMode;
window.renderExamSetsWorkspace = renderExamSetsWorkspace;
window.renderExamSetsListOnly = renderExamSetsListOnly;
window.updateExamSetsSidebarBadge = updateExamSetsSidebarBadge;
window.refreshExamSetsBlobAvailability = refreshExamSetsBlobAvailability;
window.esSelectSet = esSelectSet;
window.esOnSearchInput = esOnSearchInput;
window.esOnStatusFilterChange = esOnStatusFilterChange;
window.esOnTypeFilterChange = esOnTypeFilterChange;
window.esQuickFilterStatus = esQuickFilterStatus;
window.esResetFilters = esResetFilters;
window.esToggleExamSelection = esToggleExamSelection;
window.esSelectAllFiltered = esSelectAllFiltered;
window.esClearExamSelection = esClearExamSelection;
window.esSetExamStatus = esSetExamStatus;
window.esSaveScore = esSaveScore;
window.esDebounceSaveNote = esDebounceSaveNote;
window.esFlushSaveNote = esFlushSaveNote;
window.esPickRandomExam = esPickRandomExam;
window.esOpenCreateSetModal = esOpenCreateSetModal;
window.esSubmitCreateSet = esSubmitCreateSet;
window.esOpenRenameSetModal = esOpenRenameSetModal;
window.esSubmitRenameSet = esSubmitRenameSet;
window.esConfirmDeleteSet = esConfirmDeleteSet;
window.esOpenAddExamModal = esOpenAddExamModal;
window.esSubmitAddExam = esSubmitAddExam;
window.esConfirmDeleteExam = esConfirmDeleteExam;
window.esCloseQuickModal = esCloseQuickModal;
window.esTriggerPdfSplitter = esTriggerPdfSplitter;
window.esTriggerKatexImport = esTriggerKatexImport;
window.esTriggerReattachPdf = esTriggerReattachPdf;
window.esTriggerEditSplit = esTriggerEditSplit;
window.esOpenExamViewer = esOpenExamViewer;
window.esExportSingleExamPdf = esExportSingleExamPdf;
window.esGetSelectedExamIds = () => new Set(esSelectedExamIds);
