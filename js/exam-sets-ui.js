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
let esInsertBlankForDuplex = true;
let esRangeFrom = '';
let esRangeTo = '';
let esViewerNoteTimer = null;

const esViewerState = {
  setId: null,
  examId: null,
  activeTab: 'exam', // 'exam' | 'answer'
  zoomScale: 1.0,
  fitWidth: true,
  lastEffectiveScale: 1.0
};

let esStudyOSTarget = {
  setId: null,
  examId: null
};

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
    const nextIds = await window.HsgPdfBlobStore.listBlobIds();
    let changed = nextIds.size !== esAvailableBlobIds.size;
    if (!changed) {
      for (const id of nextIds) {
        if (!esAvailableBlobIds.has(id)) {
          changed = true;
          break;
        }
      }
    }
    esAvailableBlobIds = nextIds;
    if (rerenderIfInExamSets && changed && window.activeWorkspaceMode === 'exam-sets') {
      renderExamSetsWorkspace();
    }
  } catch (e) {
    if (esAvailableBlobIds.size > 0) {
      esAvailableBlobIds = new Set();
      if (rerenderIfInExamSets && window.activeWorkspaceMode === 'exam-sets') {
        renderExamSetsWorkspace();
      }
    }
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
  const weakBtn = document.getElementById('btn-weakness');

  if (typeof weaknessOnly !== 'undefined' && weaknessOnly) {
    if (weakBtn) weakBtn.classList.add('active-weakness');
    if (headerTitle) headerTitle.textContent = 'Chế độ Ưu tiên Bứt tốc';
    if (bannerTitle) bannerTitle.textContent = 'Ưu tiên: Xác Suất + Hình Không Gian Thuần Túy + Oxyz';
    if (bannerDesc) {
      bannerDesc.textContent =
        'Tập trung giải quyết 3 mảng phân loại giải Nhất (chiếm 9 - 10/20 điểm trong đề thi HSG TP.HCM).';
    }
    return;
  }

  if (weakBtn) weakBtn.classList.remove('active-weakness');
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
  const prevMode = window.activeWorkspaceMode === 'exam-sets' ? 'exam-sets' : 'bank';
  window.activeWorkspaceMode = target;

  const bankView = document.getElementById('bank-workspace-view');
  const setsView = document.getElementById('exam-sets-workspace-view');
  const examSetsNavBtn = document.getElementById('nav-btn-exam-sets');
  const scroller = document.getElementById('workspace-scroll');

  document.body.classList.remove('mobile-menu-open');

  if (target === 'exam-sets') {
    if (prevMode !== 'exam-sets' && scroller) {
      window.__bankScrollTop = scroller.scrollTop;
    }
    if (bankView) bankView.classList.add('hidden');
    if (setsView) setsView.classList.remove('hidden');

    document.querySelectorAll('#topic-list .nav-item').forEach((el) => el.classList.remove('active'));
    const weakBtn = document.getElementById('btn-weakness');
    if (weakBtn) weakBtn.classList.remove('active-weakness');
    if (examSetsNavBtn) examSetsNavBtn.classList.add('active');

    renderExamSetsWorkspace();
    refreshExamSetsBlobAvailability(true);

    if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    if (setsView) setsView.classList.add('hidden');
    if (bankView) bankView.classList.remove('hidden');
    if (examSetsNavBtn) examSetsNavBtn.classList.remove('active');

    const viewerModal = document.getElementById('exam-set-viewer-modal');
    if ((!viewerModal || viewerModal.classList.contains('hidden')) && typeof window.destroyViewerPdfRuntime === 'function') {
      window.destroyViewerPdfRuntime();
    }

    if (!skipBankRender) {
      restoreBankHeaderFromState();
      if (typeof window.renderTopicSidebar === 'function') window.renderTopicSidebar();
      const hasBankDom = Boolean(
        document.querySelector('#problems-container .problem-card, #problems-container .empty-state')
      );
      if (window.__bankNeedsRender === true || !hasBankDom) {
        if (typeof window.renderProblems === 'function') window.renderProblems();
      } else {
        if (typeof window.syncBankShowingCount === 'function') window.syncBankShowingCount();
        if (scroller && typeof window.__bankScrollTop === 'number') {
          scroller.scrollTop = window.__bankScrollTop;
        }
      }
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
    <section id="es-batch-action-bar" class="es-batch-action-bar hidden"></section>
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

function renderBatchToolbars(activeSet, filtered) {
  const selectBar = document.getElementById('es-batch-select-bar');
  const actionBar = document.getElementById('es-batch-action-bar');
  if (!activeSet) return;

  const selectedCount = esSelectedExamIds.size;
  const maxOrder = (activeSet.exams || []).reduce((m, e) => Math.max(m, Number(e.order) || 0), 0);

  if (selectBar) {
    selectBar.innerHTML = `
      <div class="es-batch-range-group">
        <span class="es-batch-info">
          <i class="fa-solid fa-check-double text-indigo-400"></i>
          Chọn in gộp:
        </span>
        <div class="es-range-picker">
          <span>Từ đề</span>
          <input
            type="number"
            id="es-range-from"
            min="1"
            max="${Math.max(1, maxOrder)}"
            value="${esEsc(esRangeFrom)}"
            placeholder="1"
            oninput="esRangeFrom = this.value"
            onkeydown="if(event.key==='Enter') esSelectExamRange('${esEsc(activeSet.id)}')"
          />
          <span>đến</span>
          <input
            type="number"
            id="es-range-to"
            min="1"
            max="${Math.max(1, maxOrder)}"
            value="${esEsc(esRangeTo)}"
            placeholder="${Math.min(5, Math.max(1, maxOrder))}"
            oninput="esRangeTo = this.value"
            onkeydown="if(event.key==='Enter') esSelectExamRange('${esEsc(activeSet.id)}')"
          />
          <button type="button" onclick="esSelectExamRange('${esEsc(activeSet.id)}')" class="btn-ghost btn-sm accent-outline" ${activeSet.exams.length === 0 ? 'disabled' : ''}>
            Chọn khoảng
          </button>
        </div>
      </div>

      <div class="es-batch-actions">
        <button type="button" onclick="esSelectNextTodoExams('${esEsc(activeSet.id)}', 5)" class="btn-ghost btn-sm emerald-outline" ${activeSet.exams.length === 0 ? 'disabled' : ''}>
          <i class="fa-solid fa-forward-step"></i> Chọn 5 đề chưa làm tiếp theo
        </button>
        <button type="button" onclick="esSelectAllFiltered('${esEsc(activeSet.id)}')" class="btn-ghost btn-sm" ${filtered.length === 0 ? 'disabled' : ''}>
          Chọn tất cả (${filtered.length})
        </button>
        <button type="button" onclick="esClearExamSelection()" class="btn-ghost btn-sm" ${selectedCount === 0 ? 'disabled' : ''}>
          Bỏ chọn
        </button>
      </div>
    `;
  }

  if (actionBar) {
    if (selectedCount === 0) {
      actionBar.classList.add('hidden');
      actionBar.innerHTML = '';
      return;
    }

    const selectedExams = (activeSet.exams || [])
      .filter((ex) => esSelectedExamIds.has(ex.id))
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    const plan =
      typeof window.computeBatchPdfPlan === 'function'
        ? window.computeBatchPdfPlan(selectedExams, {
            part: 'exam',
            insertBlankForDuplex: esInsertBlankForDuplex,
            totalPdfPages: activeSet.pdfMeta?.totalPages || 0
          })
        : {
            includedCount: selectedExams.length,
            totalExamPages: 0,
            blankPagesAdded: 0,
            totalOutputPages: 0,
            sheetsA4: 0,
            katexExams: [],
            missingRangePdfExams: []
          };

    const hasPdfValid = plan.validPdfEntries && plan.validPdfEntries.length > 0;
    const hasKatex = plan.katexExams && plan.katexExams.length > 0;
    const noticeParts = [];
    if (hasPdfValid && hasKatex) {
      noticeParts.push(
        `Chế độ Hybrid: xuất file PDF gộp cho ${plan.validPdfEntries.length} đề PDF và mở in PDF Vector cho ${plan.katexExams.length} đề KaTeX`
      );
    }
    if (plan.missingRangePdfExams.length > 0) {
      noticeParts.push(`${plan.missingRangePdfExams.length} đề PDF chưa gán trang`);
    }

    const summaryLineHTML =
      !hasPdfValid && hasKatex
        ? `
          <div class="es-batch-summary-line">
            <i class="fa-solid fa-square-root-variable text-amber-400"></i>
            <span>
              Đã chọn <strong>${plan.katexExams.length}</strong> đề KaTeX ·
              Xuất / In <strong>PDF Vector A4</strong> chuẩn Sở GD&amp;ĐT TP.HCM
              ${esInsertBlankForDuplex ? ' (ngắt trang lẻ/chẵn in 2 mặt)' : ''}
            </span>
          </div>
        `
        : `
          <div class="es-batch-summary-line">
            <i class="fa-solid fa-layer-group text-emerald-400"></i>
            <span>
              Đã chọn <strong>${selectedCount}</strong> đề${hasPdfValid ? ` · <strong>${plan.totalExamPages}</strong> trang đề PDF + <strong>${plan.blankPagesAdded}</strong> trang trắng = <strong class="text-emerald-400">${plan.totalOutputPages} trang</strong> (<strong>${plan.sheetsA4}</strong> tờ giấy A4 khi in 2 mặt)` : ''}
              ${hasKatex ? ` + <strong>${plan.katexExams.length}</strong> đề KaTeX Vector` : ''}
            </span>
          </div>
        `;

    actionBar.classList.remove('hidden');
    actionBar.innerHTML = `
      <div class="es-batch-action-top">
        <div class="es-batch-summary-block">
          ${summaryLineHTML}
          ${
            noticeParts.length > 0
              ? `<div class="es-batch-mixed-note"><i class="fa-solid fa-circle-info"></i> ${esEsc(noticeParts.join(' · '))}</div>`
              : ''
          }
          <label class="es-duplex-toggle">
            <input
              type="checkbox"
              id="es-duplex-blank-cb"
              ${esInsertBlankForDuplex ? 'checked' : ''}
              onchange="esToggleDuplexBlank(this.checked)"
            />
            <span>Tự chèn trang trắng sau đề lẻ trang (in 2 mặt không dính đề)</span>
          </label>
        </div>

        <div class="es-batch-export-btns">
          <button type="button" onclick="esRunBatchExport('${esEsc(activeSet.id)}', 'exam', 'download')" class="btn-primary btn-sm btn-emerald">
            <i class="fa-solid fa-file-pdf"></i> Xuất PDF gộp (Chỉ Đề)
          </button>
          <button type="button" onclick="esRunBatchExport('${esEsc(activeSet.id)}', 'exam', 'print')" class="btn-ghost btn-sm sky-outline">
            <i class="fa-solid fa-print"></i> In gộp ngay (Chỉ Đề)
          </button>
          <button type="button" onclick="esRunBatchExport('${esEsc(activeSet.id)}', 'answer', 'download')" class="btn-ghost btn-sm">
            <i class="fa-solid fa-key"></i> Xuất PDF gộp (Chỉ Đáp án)
          </button>
        </div>
      </div>
    `;
  }
}

function renderExamSetsListOnly() {
  const listContainer = document.getElementById('es-exams-list-container');
  const activeSet = typeof window.getActiveExamSet === 'function' ? window.getActiveExamSet() : null;
  if (!listContainer || !activeSet) return;

  const filtered = getFilteredExamsForSet(activeSet);
  const countEl = document.getElementById('showing-count');
  if (countEl && window.activeWorkspaceMode === 'exam-sets') {
    countEl.textContent = `${filtered.length}/${activeSet.exams.length} đề`;
  }

  renderBatchToolbars(activeSet, filtered);

  if (activeSet.exams.length === 0) {
    listContainer.innerHTML = `
      <div class="empty-state">
        <i class="fa-regular fa-file-lines text-slate-500" style="font-size:22px;"></i>
        <p class="text-sm font-medium">Bộ đề "${esEsc(activeSet.name)}" chưa có đề nào.</p>
        <p class="text-xs text-slate-400">Bấm <strong>"+ Thêm đề lẻ"</strong> để thêm đề ngay, dùng <strong>"+ Tách PDF bộ đề"</strong> để tách tự động, hoặc <strong>"+ Nhập đề KaTeX"</strong> từ Gemini/JSON.</p>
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
              <label class="es-check-wrap" title="Chọn đề để xuất / in gộp">
                <input
                  type="checkbox"
                  class="es-select-cb"
                  ${isSelected ? 'checked' : ''}
                  onchange="esToggleExamSelection('${esEsc(ex.id)}', this.checked)"
                />
              </label>
              <span class="es-order-pill">Đề ${orderStr}</span>
              <div class="es-exam-headings">
                <h3 class="es-exam-title es-exam-title-clickable" onclick="esOpenExamViewer('${esEsc(activeSet.id)}', '${esEsc(ex.id)}')">${esEsc(ex.title)}</h3>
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
              <button type="button" onclick="esOpenExamViewer('${esEsc(activeSet.id)}', '${esEsc(ex.id)}')" class="btn-primary btn-sm">
                <i class="fa-solid fa-book-open-reader"></i> Mở làm bài
              </button>
              <button type="button" onclick="esExportSingleExamPdf('${esEsc(activeSet.id)}', '${esEsc(ex.id)}', 'download')" class="btn-ghost btn-sm emerald-outline" title="Cắt và tải PDF chỉ riêng phần Đề">
                <i class="fa-solid fa-file-pdf"></i> Tải PDF Đề
              </button>
              <button type="button" onclick="esExportSingleExamPdf('${esEsc(activeSet.id)}', '${esEsc(ex.id)}', 'print')" class="btn-ghost btn-sm sky-outline" title="In chỉ riêng phần Đề">
                <i class="fa-solid fa-print"></i> In Đề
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
  esRangeFrom = '';
  esRangeTo = '';
  if (typeof window.setActiveExamSetId === 'function') {
    window.setActiveExamSetId(setId);
  }
  renderExamSetsWorkspace();
}

let esSearchTimer = null;

function esOnSearchInput(val) {
  esSearchQuery = val || '';
  clearTimeout(esSearchTimer);
  esSearchTimer = setTimeout(() => {
    renderExamSetsListOnly();
  }, 150);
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
  clearTimeout(esSearchTimer);
  esSearchQuery = '';
  esStatusFilter = 'all';
  esTypeFilter = 'all';
  renderExamSetsWorkspace();
}

function esToggleExamSelection(examId, checked) {
  if (checked) esSelectedExamIds.add(examId);
  else esSelectedExamIds.delete(examId);
  const safeId = typeof CSS !== 'undefined' && typeof CSS.escape === 'function' ? CSS.escape(examId) : examId;
  const card = document.querySelector(`.es-exam-card[data-es-exam-id="${safeId}"]`);
  if (card) {
    card.classList.toggle('is-selected', Boolean(checked));
    const activeSet = typeof window.getActiveExamSet === 'function' ? window.getActiveExamSet() : null;
    if (activeSet) renderBatchToolbars(activeSet, getFilteredExamsForSet(activeSet));
    return;
  }
  renderExamSetsListOnly();
}

function esSelectExamRange(setId) {
  const set = (typeof window.getVisibleExamSets === 'function' ? window.getVisibleExamSets() : []).find(
    (s) => s.id === setId
  );
  if (!set || !Array.isArray(set.exams) || set.exams.length === 0) return;

  const fromInput = document.getElementById('es-range-from');
  const toInput = document.getElementById('es-range-to');
  const rawFrom = parseInt(fromInput?.value || esRangeFrom || '1', 10);
  const rawTo = parseInt(toInput?.value || esRangeTo || String(rawFrom || 5), 10);

  if (!Number.isFinite(rawFrom) || !Number.isFinite(rawTo) || rawFrom < 1 || rawTo < 1) {
    esNotify('Nhập số thứ tự đề hợp lệ (VD: Từ 1 đến 5).', 'warning');
    return;
  }

  const lo = Math.min(rawFrom, rawTo);
  const hi = Math.max(rawFrom, rawTo);
  esRangeFrom = String(lo);
  esRangeTo = String(hi);

  esSelectedExamIds.clear();
  let count = 0;
  set.exams.forEach((ex) => {
    const ord = Number(ex.order) || 0;
    if (ord >= lo && ord <= hi) {
      esSelectedExamIds.add(ex.id);
      count++;
    }
  });

  renderExamSetsListOnly();
  if (count > 0) {
    esNotify(`Đã chọn ${count} đề (từ Đề ${lo} đến Đề ${hi}).`, 'success');
  } else {
    esNotify(`Không có đề nào nằm trong khoảng ${lo}–${hi}.`, 'warning');
  }
}

function esSelectNextTodoExams(setId, limit = 5) {
  const set = (typeof window.getVisibleExamSets === 'function' ? window.getVisibleExamSets() : []).find(
    (s) => s.id === setId
  );
  if (!set || !Array.isArray(set.exams) || set.exams.length === 0) return;

  const sorted = [...set.exams].sort((a, b) => (a.order || 0) - (b.order || 0));
  const todos = sorted.filter((e) => (e.status || 'todo') === 'todo');
  if (todos.length === 0) {
    esNotify('Tất cả đề trong bộ này đã làm hoặc đang ở trạng thái Xem lại!', 'info');
    return;
  }

  const picked = todos.slice(0, limit);
  esSelectedExamIds = new Set(picked.map((e) => e.id));
  renderExamSetsListOnly();
  esNotify(`Đã chọn ${picked.length} đề chưa làm tiếp theo.`, 'success');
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

function esToggleDuplexBlank(checked) {
  esInsertBlankForDuplex = Boolean(checked);
  renderExamSetsListOnly();
}

async function esRunBatchExport(setId, part = 'exam', mode = 'download') {
  const sets = typeof window.getVisibleExamSets === 'function' ? window.getVisibleExamSets() : [];
  const set = sets.find((s) => s.id === setId);
  if (!set) return;

  const selectedExams = (set.exams || [])
    .filter((ex) => esSelectedExamIds.has(ex.id))
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  if (selectedExams.length === 0) {
    esNotify('Chưa chọn đề nào để xuất gộp.', 'warning');
    return;
  }

  const pdfExams = selectedExams.filter((ex) => ex.type !== 'katex');
  const katexExams = selectedExams.filter((ex) => ex.type === 'katex');

  // Case 1: Pure KaTeX batch export (Vector PDF)
  if (pdfExams.length === 0 && katexExams.length > 0) {
    if (typeof window.exportBatchKatexExamsVectorPDF !== 'function') {
      esNotify('Trình xuất PDF Vector KaTeX chưa sẵn sàng.', 'error');
      return;
    }
    await window.exportBatchKatexExamsVectorPDF(set, katexExams, {
      mode: part === 'answer' ? 'answer' : 'exam',
      insertBlankForDuplex: esInsertBlankForDuplex
    });
    return;
  }

  // Case 2: Pure PDF batch export
  if (katexExams.length === 0) {
    if (typeof window.exportBatchExamSetsPdf !== 'function') {
      esNotify('Chức năng gộp PDF chưa sẵn sàng.', 'error');
      return;
    }
    await window.exportBatchExamSetsPdf(setId, Array.from(esSelectedExamIds), {
      part,
      insertBlankForDuplex: esInsertBlankForDuplex,
      mode
    });
    return;
  }

  // Case 3: Hybrid Mixed (both PDF + KaTeX selected together) -> transparent 2-step export
  const pdfIds = pdfExams.map((ex) => ex.id);
  let pdfOk = false;
  if (typeof window.exportBatchExamSetsPdf === 'function') {
    pdfOk = await window.exportBatchExamSetsPdf(setId, pdfIds, {
      part,
      insertBlankForDuplex: esInsertBlankForDuplex,
      mode: 'download'
    });
  }

  if (typeof window.exportBatchKatexExamsVectorPDF === 'function') {
    if (pdfOk) {
      await new Promise((r) => setTimeout(r, 350));
    }
    await window.exportBatchKatexExamsVectorPDF(set, katexExams, {
      mode: part === 'answer' ? 'answer' : 'exam',
      insertBlankForDuplex: esInsertBlankForDuplex
    });
  }

  esNotify(
    `Chế độ Hybrid: đã xuất file gộp cho ${pdfExams.length} đề PDF và mở hộp thoại in PDF Vector cho ${katexExams.length} đề KaTeX!`,
    'info'
  );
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
    esNotify('Trình Tách PDF 30 đề thông minh đang được tải...', 'info');
  }
}

function esTriggerKatexImport() {
  if (typeof window.openKatexExamImportModal === 'function') {
    window.openKatexExamImportModal();
  } else {
    esNotify('Trình Nhập Đề KaTeX đang được tải...', 'info');
  }
}

function esTriggerReattachPdf(setId) {
  if (typeof window.openReattachPdfDialog === 'function') {
    window.openReattachPdfDialog(setId);
  } else {
    esNotify('Flow gắn lại file PDF gốc 1-click đang được tải...', 'info');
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
  openExamSetViewer(setId, examId);
}

function esExportSingleExamPdf(setId, examId, mode = 'download', part = 'exam') {
  const sets = typeof window.getVisibleExamSets === 'function' ? window.getVisibleExamSets() : [];
  const set = sets.find((s) => s.id === setId);
  const exam = set?.exams?.find((e) => e.id === examId);
  if (exam && exam.type === 'katex') {
    if (typeof window.exportKatexExamVectorPDF === 'function') {
      window.exportKatexExamVectorPDF(set, exam, part);
    } else {
      esNotify('Trình xuất PDF Vector KaTeX chưa sẵn sàng.', 'error');
    }
    return;
  }

  if (typeof window.exportSingleExamSetPdf === 'function') {
    window.exportSingleExamSetPdf(setId, examId, part, mode);
  } else {
    esNotify('Chức năng cắt & xuất PDF riêng phần Đề đang được tải...', 'error');
  }
}

// ================= PHASE 3: EXAM VIEWER MODAL CONTROLLER =================
function esGetViewerContext() {
  const sets = typeof window.getVisibleExamSets === 'function' ? window.getVisibleExamSets() : [];
  const set = sets.find((s) => s.id === esViewerState.setId) || null;
  const exam = set && Array.isArray(set.exams) ? set.exams.find((e) => e.id === esViewerState.examId) || null : null;
  return { set, exam };
}

function esSyncViewerTimerPill() {
  const disp = document.getElementById('es-viewer-timer-display');
  const btn = document.getElementById('es-viewer-timer-btn');
  const secs = typeof timerSeconds === 'number' ? timerSeconds : 120 * 60;
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  if (disp) disp.textContent = `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  if (btn) {
    if (typeof timerInterval !== 'undefined' && timerInterval) {
      btn.textContent = 'Tạm dừng';
    } else if (secs <= 0) {
      btn.textContent = 'Hết giờ';
    } else if (secs < 120 * 60) {
      btn.textContent = 'Tiếp tục';
    } else {
      btn.textContent = 'Bắt đầu';
    }
  }
}

function esUpdateViewerPracticeBar(exam) {
  const st = (exam && exam.status) || 'todo';
  ['todo', 'review', 'done'].forEach((key) => {
    const btn = document.getElementById(`es-viewer-status-${key}`);
    if (!btn) return;
    btn.className = `status-pill-btn ${st === key ? `active-${key}` : ''}`;
  });

  const scoreInput = document.getElementById('es-viewer-score-input');
  if (scoreInput && document.activeElement !== scoreInput) {
    scoreInput.value = exam && exam.score !== null && exam.score !== undefined ? exam.score : '';
  }

  const noteInput = document.getElementById('es-viewer-note-input');
  if (noteInput && document.activeElement !== noteInput) {
    noteInput.value = (exam && exam.note) || '';
  }
}

function esUpdateViewerZoomUI() {
  const zoomLabel = document.getElementById('es-viewer-zoom-label');
  const fitBtn = document.getElementById('es-viewer-fit-btn');
  if (zoomLabel) {
    const pct = esViewerState.fitWidth
      ? Math.round((esViewerState.lastEffectiveScale || 1) * 100)
      : Math.round((esViewerState.zoomScale || 1) * 100);
    zoomLabel.textContent = `${pct}%`;
  }
  if (fitBtn) {
    fitBtn.classList.toggle('active-fit', Boolean(esViewerState.fitWidth));
  }
}

async function openExamSetViewer(setId, examId) {
  const modal = document.getElementById('exam-set-viewer-modal');
  if (!modal) return;

  if (typeof window.cancelViewerPdfIdleCleanup === 'function') {
    window.cancelViewerPdfIdleCleanup();
  }

  esViewerState.setId = setId;
  esViewerState.examId = examId;
  esViewerState.activeTab = 'exam';
  esViewerState.fitWidth = true;
  esViewerState.zoomScale = 1.0;

  const { set, exam } = esGetViewerContext();
  if (!set || !exam) {
    esNotify('Không tìm thấy đề thi để mở.', 'error');
    return;
  }

  const orderBadge = document.getElementById('es-viewer-order-badge');
  const titleEl = document.getElementById('es-viewer-title');
  const subEl = document.getElementById('es-viewer-subtitle');
  if (orderBadge) orderBadge.textContent = `Đề ${String(exam.order || 1).padStart(2, '0')}`;
  if (titleEl) titleEl.textContent = exam.title || 'Đề thi';
  if (subEl) subEl.textContent = `${set.name}${exam.subtitle ? ` · ${exam.subtitle}` : ''}`;

  const savedBadge = document.getElementById('es-viewer-saved-ind');
  if (savedBadge) savedBadge.classList.add('hidden');

  esSyncViewerTimerPill();
  esUpdateViewerPracticeBar(exam);
  modal.classList.remove('hidden');

  await renderActiveViewerContent();
}

function closeExamSetViewer() {
  if (esViewerNoteTimer) {
    clearTimeout(esViewerNoteTimer);
    esViewerNoteTimer = null;
  }
  if (typeof window.cancelViewerPdfRender === 'function') {
    window.cancelViewerPdfRender();
  }
  const pagesEl = document.getElementById('es-viewer-pages-container');
  if (pagesEl) {
    if (typeof window.releaseViewerCanvasMemory === 'function') {
      window.releaseViewerCanvasMemory(pagesEl);
    }
    pagesEl.innerHTML = '';
  }
  if (typeof window.scheduleViewerPdfIdleCleanup === 'function') {
    window.scheduleViewerPdfIdleCleanup(60000);
  }
  const modal = document.getElementById('exam-set-viewer-modal');
  if (modal) modal.classList.add('hidden');
}

async function esSwitchViewerTab(tab) {
  const nextTab = tab === 'answer' ? 'answer' : 'exam';
  if (esViewerState.activeTab === nextTab) return;
  esViewerState.activeTab = nextTab;
  const stageEl = document.getElementById('es-viewer-stage');
  if (stageEl) stageEl.scrollTop = 0;
  await renderActiveViewerContent();
}

async function esViewerZoom(delta) {
  esViewerState.fitWidth = false;
  esViewerState.zoomScale = Math.max(0.5, Math.min(2.5, Math.round((esViewerState.zoomScale + delta) * 100) / 100));
  esUpdateViewerZoomUI();
  await renderActiveViewerContent();
}

async function esViewerResetZoom() {
  esViewerState.fitWidth = false;
  esViewerState.zoomScale = 1.0;
  esUpdateViewerZoomUI();
  await renderActiveViewerContent();
}

async function esToggleViewerFit() {
  esViewerState.fitWidth = !esViewerState.fitWidth;
  esUpdateViewerZoomUI();
  await renderActiveViewerContent();
}

function esViewerExportPdf(part = 'exam', mode = 'download') {
  const { set, exam } = esGetViewerContext();
  if (!set || !exam) return;
  if (exam.type === 'katex') {
    if (typeof window.exportKatexExamVectorPDF === 'function') {
      window.exportKatexExamVectorPDF(set, exam, part);
    } else {
      esNotify('Trình xuất PDF Vector KaTeX chưa sẵn sàng.', 'error');
    }
    return;
  }
  if (typeof window.exportSingleExamSetPdf === 'function') {
    window.exportSingleExamSetPdf(set.id, exam.id, part, mode);
  }
}

function esReattachFromViewer() {
  const { set, exam } = esGetViewerContext();
  if (!set || !exam || typeof window.openReattachPdfDialog !== 'function') return;
  window.openReattachPdfDialog(set.id, () => {
    renderActiveViewerContent();
  });
}

function esEditSplitFromViewer() {
  const { set } = esGetViewerContext();
  if (!set) return;
  closeExamSetViewer();
  esTriggerEditSplit(set.id);
}

async function renderActiveViewerContent() {
  const { set, exam } = esGetViewerContext();
  const stageEl = document.getElementById('es-viewer-stage');
  const pagesEl = document.getElementById('es-viewer-pages-container');
  const indicatorEl = document.getElementById('es-viewer-page-indicator');
  const tabExam = document.getElementById('es-viewer-tab-exam');
  const tabAns = document.getElementById('es-viewer-tab-answer');
  const btnDlExam = document.getElementById('es-viewer-btn-dl-exam');
  const btnPrintExam = document.getElementById('es-viewer-btn-print-exam');
  const btnDlAns = document.getElementById('es-viewer-btn-dl-ans');

  if (!set || !exam || !pagesEl) return;

  const isAnswer = esViewerState.activeTab === 'answer';
  if (tabExam) tabExam.classList.toggle('active', !isAnswer);
  if (tabAns) tabAns.classList.toggle('active', isAnswer);

  if (exam.type === 'katex') {
    if (typeof window.cancelViewerPdfRender === 'function') window.cancelViewerPdfRender();
    const qCount = Array.isArray(exam.questions) ? exam.questions.length : 0;
    if (btnDlExam) btnDlExam.disabled = qCount === 0;
    if (btnPrintExam) btnPrintExam.disabled = qCount === 0;
    if (btnDlAns) {
      btnDlAns.classList.toggle('hidden', !isAnswer);
      btnDlAns.disabled = qCount === 0;
    }

    if (indicatorEl) {
      indicatorEl.textContent = `${isAnswer ? 'Đáp án KaTeX (Vector A4)' : 'Đề thi KaTeX (Vector A4)'} · ${qCount} câu`;
    }

    if (typeof window.renderKatexExamInViewer === 'function') {
      const renderRes = window.renderKatexExamInViewer(set, exam, esViewerState.activeTab, pagesEl, {
        stageEl,
        zoomScale: esViewerState.zoomScale,
        fitWidth: esViewerState.fitWidth
      });
      if (renderRes && renderRes.effectiveScale) {
        esViewerState.lastEffectiveScale = renderRes.effectiveScale;
      }
    } else {
      pagesEl.innerHTML = `
        <div class="es-viewer-empty-card">
          <i class="fa-solid fa-square-root-variable text-indigo-400" style="font-size:28px;"></i>
          <h4>Đề KaTeX (${qCount} câu)</h4>
          <p>Không tải được module hiển thị KaTeX.</p>
        </div>
      `;
    }
    esUpdateViewerZoomUI();
    return;
  }

  const examRange = typeof window.getValidatedPdfRange === 'function' ? window.getValidatedPdfRange(exam, 'exam') : exam.examPages;
  const ansRange = typeof window.getValidatedPdfRange === 'function' ? window.getValidatedPdfRange(exam, 'answer') : exam.answerPages;
  const activeRange = isAnswer ? ansRange : examRange;

  if (btnDlExam) btnDlExam.disabled = !examRange;
  if (btnPrintExam) btnPrintExam.disabled = !examRange;
  if (btnDlAns) {
    btnDlAns.classList.toggle('hidden', !isAnswer);
    btnDlAns.disabled = !ansRange;
  }

  if (indicatorEl) {
    if (activeRange) {
      const count = activeRange.end - activeRange.start + 1;
      indicatorEl.textContent = isAnswer
        ? `Đang xem trang Đáp án: tr. ${activeRange.start}–${activeRange.end} (${count} trang)`
        : `Đang xem trang Đề: tr. ${activeRange.start}–${activeRange.end} (${count} trang)`;
    } else {
      indicatorEl.textContent = isAnswer ? 'Chưa gán khoảng trang Đáp án' : 'Chưa gán khoảng trang Đề';
    }
  }

  if (!activeRange) {
    if (typeof window.cancelViewerPdfRender === 'function') window.cancelViewerPdfRender();
    pagesEl.innerHTML = `
      <div class="es-viewer-empty-card">
        <i class="fa-regular fa-file-lines text-amber-400" style="font-size:28px;"></i>
        <h4>${isAnswer ? 'Đề này chưa được gán trang Đáp án' : 'Đề này chưa được gán trang Đề'}</h4>
        <p>Bạn có thể mở <strong>Chỉnh mốc trang</strong> để gán nhanh ranh giới trang từ file PDF gốc.</p>
        <button type="button" onclick="esEditSplitFromViewer()" class="btn-ghost btn-sm sky-outline">
          <i class="fa-solid fa-sliders"></i> Chỉnh mốc trang ngay
        </button>
      </div>
    `;
    esUpdateViewerZoomUI();
    return;
  }

  pagesEl.innerHTML = `
    <div class="es-viewer-empty-card">
      <i class="fa-solid fa-spinner fa-spin text-indigo-400" style="font-size:24px;"></i>
      <p>Đang nạp file PDF từ IndexedDB...</p>
    </div>
  `;

  try {
    const bufRes = await window.getPdfArrayBufferForSet(set, exam);
    if (bufRes.status !== 'ok' || !bufRes.arrayBuffer) {
      pagesEl.innerHTML = `
        <div class="es-viewer-empty-card is-warning">
          <i class="fa-solid fa-link-slash text-amber-400" style="font-size:28px;"></i>
          <h4>File PDF gốc chưa có trên thiết bị này</h4>
          <p>
            Bộ đề <strong>${esEsc(set.name)}</strong> (${esEsc(set.pdfMeta?.fileName || 'PDF gốc')}) được đồng bộ metadata từ đám mây hoặc bộ nhớ PDF cục bộ đã bị xóa.
            Gắn lại đúng file PDF gốc để xem &amp; in toàn bộ đề ngay.
          </p>
          <button type="button" onclick="esReattachFromViewer()" class="btn-primary btn-sm btn-amber">
            <i class="fa-solid fa-folder-open"></i> Gắn lại file PDF gốc (1 click)
          </button>
        </div>
      `;
      esUpdateViewerZoomUI();
      return;
    }

    await window.ensureViewerPdfLoaded(bufRes.blobId, bufRes.arrayBuffer);
    const res = await window.renderViewerPdfRange(pagesEl, stageEl, activeRange, {
      zoomScale: esViewerState.zoomScale,
      fitWidth: esViewerState.fitWidth
    });
    if (res && res.effectiveScale) {
      esViewerState.lastEffectiveScale = res.effectiveScale;
    }
    esUpdateViewerZoomUI();
  } catch (err) {
    console.error('renderActiveViewerContent error:', err);
    pagesEl.innerHTML = `
      <div class="es-viewer-empty-card is-warning">
        <i class="fa-solid fa-triangle-exclamation text-rose-400" style="font-size:26px;"></i>
        <h4>Không thể hiển thị PDF</h4>
        <p>${esEsc(err.message)}</p>
      </div>
    `;
  }
}

function esViewerSetStatus(status) {
  const { set, exam } = esGetViewerContext();
  if (!set || !exam) return;
  if (typeof window.setExamItemStatus === 'function') {
    window.setExamItemStatus(set.id, exam.id, status);
  }
  const updated = esGetViewerContext();
  esUpdateViewerPracticeBar(updated.exam);
  renderExamSetsWorkspace();
}

function esViewerSaveScore(val) {
  const { set, exam } = esGetViewerContext();
  if (!set || !exam) return;
  if (typeof window.setExamItemScoreAndNote === 'function') {
    window.setExamItemScoreAndNote(set.id, exam.id, val, undefined);
  }
  const ind = document.getElementById('es-viewer-saved-ind');
  if (ind) {
    ind.textContent = 'Đã lưu';
    ind.classList.remove('hidden');
    setTimeout(() => ind.classList.add('hidden'), 1400);
  }
  renderExamSetsWorkspace();
}

function esViewerDebounceNote(val) {
  const { set, exam } = esGetViewerContext();
  if (!set || !exam) return;
  if (esViewerNoteTimer) clearTimeout(esViewerNoteTimer);
  const ind = document.getElementById('es-viewer-saved-ind');
  if (ind) {
    ind.textContent = 'Đang lưu...';
    ind.classList.remove('hidden');
  }
  esViewerNoteTimer = setTimeout(() => {
    esViewerFlushNote(val);
  }, 450);
}

function esViewerFlushNote(val) {
  if (esViewerNoteTimer) {
    clearTimeout(esViewerNoteTimer);
    esViewerNoteTimer = null;
  }
  const { set, exam } = esGetViewerContext();
  if (!set || !exam) return;
  if (typeof window.setExamItemScoreAndNote === 'function') {
    window.setExamItemScoreAndNote(set.id, exam.id, undefined, val);
  }
  const ind = document.getElementById('es-viewer-saved-ind');
  if (ind) {
    ind.textContent = 'Đã lưu';
    ind.classList.remove('hidden');
    setTimeout(() => ind.classList.add('hidden'), 1200);
  }
  renderExamSetsListOnly();
}

// ================= ISOLATED STUDYOS 2027 BRIDGE (NO MOCK EXAM / BANK SIDE EFFECTS) =================
function esGetLocalISODate() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function esEncodeStudyOSUrlPayload(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function distributeScoreToSixSlots(totalScore, comment = '') {
  const maxes = [4, 4, 3, 3, 3, 3];
  const clamped = Math.min(20, Math.max(0, Number(totalScore) || 0));
  let remaining = Math.round(clamped * 100) / 100;

  return maxes.map((mx, idx) => {
    let sc;
    if (idx === maxes.length - 1) {
      sc = Math.round(Math.min(mx, Math.max(0, remaining)) * 100) / 100;
    } else {
      sc = Math.round(Math.min(mx, Math.max(0, (clamped * mx) / 20)) * 100) / 100;
    }
    remaining = Math.round((remaining - sc) * 100) / 100;
    return {
      num: idx + 1,
      max: mx,
      score: sc,
      note: idx === 0 && comment ? comment : ''
    };
  });
}

function ensureEsSendStudyOSModal() {
  let modal = document.getElementById('es-send-studyos-modal');
  if (modal) return modal;

  modal = document.createElement('div');
  modal.id = 'es-send-studyos-modal';
  modal.className = 'modal-backdrop z-top hidden';
  modal.innerHTML = `
    <div class="modal-card modal-md">
      <div class="modal-header">
        <div>
          <h3><i class="fa-solid fa-paper-plane text-sky-400 mr-1"></i>Gửi kết quả đề sang StudyOS 2027</h3>
          <p class="modal-subtitle">Đồng bộ kết quả từ Kho Bộ Đề Riêng sang Bảng luyện đề StudyOS (không ảnh hưởng Ngân hàng 6 chuyên đề)</p>
        </div>
        <button type="button" onclick="esCloseSendToStudyOSModal()" class="btn-icon" aria-label="Đóng">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div class="modal-body">
        <div id="es-sos-mode-pill" class="es-sos-mode-pill"></div>

        <div class="es-form-grid">
          <label class="es-field">
            <span>Tên đề thi *</span>
            <input type="text" id="es-sos-name" placeholder="Bộ 30 Đề HSG Toán 12 - Đề số 01" />
          </label>

          <div class="es-form-row-2">
            <label class="es-field">
              <span>Ngày làm</span>
              <input type="date" id="es-sos-date" />
            </label>
            <label class="es-field">
              <span>Thời gian làm (phút)</span>
              <input type="number" id="es-sos-duration" min="1" max="300" value="120" />
            </label>
          </div>

          <div class="es-sos-pending-bar">
            <label class="es-sos-pending-check">
              <input type="checkbox" id="es-sos-pending" onchange="esToggleStudyOSPendingUI()" />
              <span>Chưa có điểm — Chờ chấm ở StudyOS</span>
            </label>
          </div>

          <div id="es-sos-score-wrap" class="es-field">
            <span>Điểm tổng đạt được (/ 20) *</span>
            <input type="number" id="es-sos-score" min="0" max="20" step="0.25" placeholder="VD: 17.5" />
          </div>

          <div id="es-sos-est-wrap" class="es-field hidden">
            <span>Tự ước lượng (không bắt buộc, / 20)</span>
            <input type="number" id="es-sos-est" min="0" max="20" step="0.25" placeholder="VD: 16.5" />
          </div>

          <label class="es-field">
            <span>Nhận xét chung / Lỗi sai cần lưu ý</span>
            <textarea id="es-sos-comment" rows="3" placeholder="VD: Trình bày tốt Câu 1–4, mất điểm ở Câu 5 Oxyz..."></textarea>
          </label>
        </div>
      </div>

      <div class="modal-footer">
        <button type="button" onclick="esCloseSendToStudyOSModal()" class="btn-ghost btn-sm">Hủy</button>
        <button type="button" id="es-sos-submit-btn" onclick="esSubmitExamSetToStudyOS()" class="btn-primary btn-sm">
          <i class="fa-solid fa-paper-plane"></i> Gửi sang StudyOS 2027
        </button>
      </div>
    </div>
  `;

  modal.addEventListener('click', (e) => {
    if (e.target === modal) esCloseSendToStudyOSModal();
  });
  document.body.appendChild(modal);
  return modal;
}

function esToggleStudyOSPendingUI() {
  const isPending = Boolean(document.getElementById('es-sos-pending')?.checked);
  document.getElementById('es-sos-score-wrap')?.classList.toggle('hidden', isPending);
  document.getElementById('es-sos-est-wrap')?.classList.toggle('hidden', !isPending);
}

function esOpenSendToStudyOSModal(setId = null, examId = null) {
  const targetSetId = setId || esViewerState.setId;
  const targetExamId = examId || esViewerState.examId;
  const sets = typeof window.getVisibleExamSets === 'function' ? window.getVisibleExamSets() : [];
  const set = sets.find((s) => s.id === targetSetId);
  const exam = set?.exams?.find((e) => e.id === targetExamId);
  if (!set || !exam) {
    esNotify('Không xác định được đề thi để gửi sang StudyOS.', 'warning');
    return;
  }

  esStudyOSTarget = { setId: set.id, examId: exam.id };
  const modal = ensureEsSendStudyOSModal();

  let defaultDuration = 120;
  if (typeof timerSeconds === 'number' && timerSeconds >= 0 && timerSeconds < 7200) {
    defaultDuration = Math.max(1, Math.round((7200 - timerSeconds) / 60));
  }

  const hasScore = exam.score !== null && exam.score !== undefined && exam.score !== '';
  document.getElementById('es-sos-name').value = `${set.name} - ${exam.title}`;
  document.getElementById('es-sos-date').value = esGetLocalISODate();
  document.getElementById('es-sos-duration').value = String(defaultDuration);
  document.getElementById('es-sos-pending').checked = !hasScore;
  document.getElementById('es-sos-score').value = hasScore ? String(exam.score) : '';
  document.getElementById('es-sos-est').value = '';
  document.getElementById('es-sos-comment').value = exam.note || '';

  const signedIn = typeof window.isHsgCloudSignedIn === 'function' && window.isHsgCloudSignedIn();
  const modePill = document.getElementById('es-sos-mode-pill');
  if (modePill) {
    modePill.innerHTML = signedIn
      ? '<i class="fa-solid fa-cloud-arrow-up"></i> <strong>Đồng bộ đám mây đang bật:</strong> Kết quả sẽ đẩy trực tiếp vào hộp thư <code>hsg_exam_inbox</code> của StudyOS 2027.'
      : '<i class="fa-solid fa-arrow-up-right-from-square"></i> <strong>Chưa đăng nhập Google:</strong> Bấm gửi sẽ mở StudyOS 2027 kèm sẵn dữ liệu để bạn bấm Lưu.';
  }

  esToggleStudyOSPendingUI();
  modal.classList.remove('hidden');
}

function esCloseSendToStudyOSModal() {
  document.getElementById('es-send-studyos-modal')?.classList.add('hidden');
}

function buildExamSetStudyOSPayload() {
  const name = (document.getElementById('es-sos-name')?.value || '').trim() || 'Đề HSG Toán TP.HCM (Bộ đề riêng)';
  const date = (document.getElementById('es-sos-date')?.value || '').trim() || esGetLocalISODate();
  const duration = Math.max(1, Number(document.getElementById('es-sos-duration')?.value) || 120);
  const pending = Boolean(document.getElementById('es-sos-pending')?.checked);
  const rawScore = (document.getElementById('es-sos-score')?.value || '').trim().replace(',', '.');
  const rawEst = (document.getElementById('es-sos-est')?.value || '').trim().replace(',', '.');
  const comment = (document.getElementById('es-sos-comment')?.value || '').trim();

  const totalScore =
    !pending && rawScore !== '' && Number.isFinite(Number(rawScore))
      ? Math.round(Math.min(20, Math.max(0, Number(rawScore))) * 100) / 100
      : null;

  const estimatedScore =
    pending && rawEst !== '' && Number.isFinite(Number(rawEst))
      ? Math.round(Math.min(20, Math.max(0, Number(rawEst))) * 100) / 100
      : null;

  const questions = pending
    ? [4, 4, 3, 3, 3, 3].map((mx, idx) => ({ num: idx + 1, max: mx, score: mx, note: '' }))
    : distributeScoreToSixSlots(totalScore ?? 0, comment);

  return {
    inboxId: 'hsgexp_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
    createdAt: Date.now(),
    sourceType: 'exam-set',
    name,
    date,
    duration,
    pending,
    estimatedScore,
    questions,
    topics: 'HSG Toán 12 TP.HCM (Bộ đề riêng)',
    comment
  };
}

async function esSubmitExamSetToStudyOS() {
  const pending = Boolean(document.getElementById('es-sos-pending')?.checked);
  const rawScore = (document.getElementById('es-sos-score')?.value || '').trim().replace(',', '.');
  if (!pending && (rawScore === '' || !Number.isFinite(Number(rawScore)))) {
    esNotify('Vui lòng nhập điểm /20 hoặc tích "Chưa có điểm — Chờ chấm ở StudyOS".', 'warning');
    document.getElementById('es-sos-score')?.focus();
    return;
  }

  const payload = buildExamSetStudyOSPayload();
  const btn = document.getElementById('es-sos-submit-btn');

  // Sync score & note ONLY inside isolated examSets store (never touch problemStatus or currentMockExam)
  if (esStudyOSTarget.setId && esStudyOSTarget.examId && typeof window.setExamItemScoreAndNote === 'function') {
    const scoreToSave = pending ? undefined : Number(rawScore);
    window.setExamItemScoreAndNote(esStudyOSTarget.setId, esStudyOSTarget.examId, scoreToSave, payload.comment);
    if (
      esViewerState.setId === esStudyOSTarget.setId &&
      esViewerState.examId === esStudyOSTarget.examId
    ) {
      const ctx = esGetViewerContext();
      if (ctx.exam) esUpdateViewerPracticeBar(ctx.exam);
    }
    renderExamSetsWorkspace();
  }

  const signedIn = typeof window.isHsgCloudSignedIn === 'function' && window.isHsgCloudSignedIn();
  if (signedIn && typeof window.pushExamToStudyOSInbox === 'function') {
    try {
      if (btn) btn.disabled = true;
      await window.pushExamToStudyOSInbox(payload);
      esCloseSendToStudyOSModal();
      esNotify('Đã gửi kết quả sang StudyOS 2027!', 'success');
      return;
    } catch (err) {
      console.error('esSubmitExamSetToStudyOS cloud error:', err);
      esNotify('Không đẩy được lên Cloud, chuyển sang mở trực tiếp StudyOS...', 'warning');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  const urlPayload = {
    name: payload.name,
    date: payload.date,
    duration: payload.duration,
    pending: payload.pending,
    estimatedScore: payload.estimatedScore,
    questions: payload.questions,
    topics: payload.topics,
    comment: payload.comment
  };
  const encoded = esEncodeStudyOSUrlPayload(urlPayload);
  const baseUrl = window.STUDYOS_TARGET_URL || 'https://baobaby0612-bot.github.io/studyos-2027/';
  const destUrl = `${baseUrl}?quickAdd=exam&data=${encodeURIComponent(encoded)}`;
  window.open(destUrl, '_blank', 'noopener,noreferrer');
  esCloseSendToStudyOSModal();
  esNotify('Đã mở StudyOS 2027 kèm sẵn kết quả đề thi!', 'info');
}

let esViewerResizeTimer = null;

function initExamSetsUI() {
  if (typeof window.loadExamSets === 'function') {
    window.loadExamSets();
  }
  updateExamSetsSidebarBadge();
  refreshExamSetsBlobAvailability(false);

  if (!window.__esViewerResizeBound) {
    window.__esViewerResizeBound = true;
    window.addEventListener('resize', () => {
      const modal = document.getElementById('exam-set-viewer-modal');
      if (!modal || modal.classList.contains('hidden') || !esViewerState.fitWidth) return;
      clearTimeout(esViewerResizeTimer);
      esViewerResizeTimer = setTimeout(() => {
        renderActiveViewerContent();
      }, 150);
    });
  }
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
window.esSelectExamRange = esSelectExamRange;
window.esSelectNextTodoExams = esSelectNextTodoExams;
window.esSelectAllFiltered = esSelectAllFiltered;
window.esClearExamSelection = esClearExamSelection;
window.esToggleDuplexBlank = esToggleDuplexBlank;
window.esRunBatchExport = esRunBatchExport;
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
window.openExamSetViewer = openExamSetViewer;
window.closeExamSetViewer = closeExamSetViewer;
window.esSwitchViewerTab = esSwitchViewerTab;
window.esViewerZoom = esViewerZoom;
window.esViewerResetZoom = esViewerResetZoom;
window.esToggleViewerFit = esToggleViewerFit;
window.esViewerExportPdf = esViewerExportPdf;
window.esReattachFromViewer = esReattachFromViewer;
window.esEditSplitFromViewer = esEditSplitFromViewer;
window.esViewerSetStatus = esViewerSetStatus;
window.esViewerSaveScore = esViewerSaveScore;
window.esViewerDebounceNote = esViewerDebounceNote;
window.esViewerFlushNote = esViewerFlushNote;
window.esOpenSendToStudyOSModal = esOpenSendToStudyOSModal;
window.esCloseSendToStudyOSModal = esCloseSendToStudyOSModal;
window.esToggleStudyOSPendingUI = esToggleStudyOSPendingUI;
window.buildExamSetStudyOSPayload = buildExamSetStudyOSPayload;
window.esSubmitExamSetToStudyOS = esSubmitExamSetToStudyOS;
window.renderActiveViewerContent = renderActiveViewerContent;
window.esGetSelectedExamIds = () => new Set(esSelectedExamIds);
