/* ============================================================================
   HSG Toán 12 TP.HCM — Core App Logic & StudyOS 2027 UI Renderer
============================================================================ */

function renderAllMath() {
  if (typeof renderMathInElement === 'function') {
    renderMathInElement(document.body, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true }
      ],
      throwOnError: false
    });
  }
}

function updateCountdown() {
  const examDate = new Date('2027-01-27T07:30:00');
  const now = new Date();
  const diffDays = Math.ceil((examDate - now) / (1000 * 60 * 60 * 24));
  const el = document.getElementById('countdown-days');
  if (!el) return;
  el.textContent = diffDays > 0 ? `${diffDays} ngày` : 'Hôm nay thi!';
}

function toggleTimer() {
  const btn = document.getElementById('timer-btn');
  const vBtn = document.getElementById('es-viewer-timer-btn');
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
    if (btn) btn.textContent = 'Tiếp tục';
    if (vBtn) vBtn.textContent = 'Tiếp tục';
  } else {
    if (btn) btn.textContent = 'Tạm dừng';
    if (vBtn) vBtn.textContent = 'Tạm dừng';
    timerInterval = setInterval(() => {
      if (timerSeconds > 0) {
        timerSeconds--;
        updateTimerDisplay();
      } else {
        clearInterval(timerInterval);
        timerInterval = null;
        if (btn) btn.textContent = 'Hết giờ';
        if (vBtn) vBtn.textContent = 'Hết giờ';
        alert('Hết 120 phút làm bài! Hãy dừng bút và kiểm tra lại phần trình bày tự luận.');
      }
    }, 1000);
  }
}

function resetTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  timerSeconds = 120 * 60;
  updateTimerDisplay();
  const btn = document.getElementById('timer-btn');
  const vBtn = document.getElementById('es-viewer-timer-btn');
  if (btn) btn.textContent = 'Bắt đầu';
  if (vBtn) vBtn.textContent = 'Bắt đầu';
}

function updateTimerDisplay() {
  const mins = Math.floor(timerSeconds / 60);
  const secs = timerSeconds % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const display = document.getElementById('timer-display');
  const vDisplay = document.getElementById('es-viewer-timer-display');
  if (display) display.textContent = formatted;
  if (vDisplay) vDisplay.textContent = formatted;
}

function renderTopicSidebar() {
  const container = document.getElementById('topic-list');
  if (!container) return;

  const isBankMode = window.activeWorkspaceMode !== 'exam-sets';
  const allDone = PROBLEMS.filter((p) => problemStatus[p.id] === 'done').length;
  const allActive = isBankMode && currentTopic === 'all' && !weaknessOnly;

  const allBtn = `
    <button onclick="selectTopic('all')" class="nav-item ${allActive ? 'active' : ''}">
      <span class="nav-item-left">
        <i class="fa-solid fa-layer-group"></i>
        <span class="nav-item-text">Tất cả chuyên đề</span>
      </span>
      <span class="nav-count">${allDone}/${PROBLEMS.length}</span>
    </button>
  `;

  const topicBtns = TOPICS.map((t) => {
    const count = PROBLEMS.filter((p) => p.topic === t.id).length;
    const doneCount = PROBLEMS.filter((p) => p.topic === t.id && problemStatus[p.id] === 'done').length;
    const isActive = isBankMode && currentTopic === t.id && !weaknessOnly;
    return `
      <button onclick="selectTopic('${t.id}')" class="nav-item ${isActive ? 'active' : ''}">
        <span class="nav-item-left">
          <i class="fa-solid ${t.icon}"></i>
          <span class="nav-item-text">${t.shortName}</span>
        </span>
        <span class="nav-count">${doneCount}/${count}</span>
      </button>
    `;
  }).join('');

  container.innerHTML = allBtn + topicBtns;
}

function selectTopic(topicId) {
  if (window.activeWorkspaceMode === 'exam-sets' && typeof window.switchWorkspaceMode === 'function') {
    window.switchWorkspaceMode('bank', true);
  }
  currentTopic = topicId;
  weaknessOnly = false;
  const weakBtn = document.getElementById('btn-weakness');
  if (weakBtn) weakBtn.classList.remove('active-weakness');
  document.body.classList.remove('mobile-menu-open');

  const bannerTitle = document.getElementById('banner-title');
  const bannerDesc = document.getElementById('banner-desc');
  const headerTitle = document.getElementById('workspace-heading');

  if (topicId === 'all') {
    if (headerTitle) headerTitle.textContent = 'Ngân hàng đề HSG Toán 12';
    if (bannerTitle) bannerTitle.textContent = `Tất cả chuyên đề chọn lọc (${PROBLEMS.length} bài toán)`;
    if (bannerDesc) {
      bannerDesc.textContent =
        'Đề bài trình bày nguyên văn 100% kèm hình minh họa. Phần định hướng tư duy ẩn mặc định để bạn tự rèn bản lĩnh làm bài tự luận.';
    }
  } else {
    const t = TOPICS.find((x) => x.id === topicId);
    if (t) {
      if (headerTitle) headerTitle.textContent = t.shortName;
      if (bannerTitle) bannerTitle.textContent = t.fullName;
      if (bannerDesc) bannerDesc.textContent = t.desc;
    }
  }

  renderTopicSidebar();
  renderProblems();

  const scroller = document.getElementById('workspace-scroll');
  if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
}

function quickFilterWeakness() {
  const wasExamSets = window.activeWorkspaceMode === 'exam-sets';
  if (wasExamSets && typeof window.switchWorkspaceMode === 'function') {
    window.switchWorkspaceMode('bank', true);
    weaknessOnly = false;
  }
  weaknessOnly = !weaknessOnly;
  const btn = document.getElementById('btn-weakness');
  document.body.classList.remove('mobile-menu-open');

  if (weaknessOnly) {
    currentTopic = 'all';
    if (btn) btn.classList.add('active-weakness');
    const headerTitle = document.getElementById('workspace-heading');
    if (headerTitle) headerTitle.textContent = 'Chế độ Ưu tiên Bứt tốc';
    const bannerTitle = document.getElementById('banner-title');
    const bannerDesc = document.getElementById('banner-desc');
    if (bannerTitle) {
      bannerTitle.textContent = 'Ưu tiên: Xác Suất + Hình Không Gian Thuần Túy + Oxyz';
    }
    if (bannerDesc) {
      bannerDesc.textContent =
        'Tập trung giải quyết 3 mảng phân loại giải Nhất (chiếm 9 - 10/20 điểm trong đề thi HSG TP.HCM).';
    }
  } else {
    if (btn) btn.classList.remove('active-weakness');
    selectTopic('all');
    return;
  }

  renderTopicSidebar();
  renderProblems();

  const scroller = document.getElementById('workspace-scroll');
  if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
}

function quickFilterByStatus(statusValue) {
  const selectEl = document.getElementById('status-filter');
  if (!selectEl) return;
  if (window.activeWorkspaceMode === 'exam-sets' && typeof window.switchWorkspaceMode === 'function') {
    selectEl.value = statusValue;
    window.switchWorkspaceMode('bank', false);
    return;
  }
  selectEl.value = selectEl.value === statusValue ? 'all' : statusValue;
  document.body.classList.remove('mobile-menu-open');
  renderProblems();
}

function getFilteredProblems() {
  const query = (document.getElementById('search-input')?.value || '').trim().toLowerCase();
  const statusFilter = document.getElementById('status-filter')?.value || 'all';
  const typeFilter = document.getElementById('type-filter')?.value || 'all';

  return PROBLEMS.filter((p) => {
    if (weaknessOnly && p.topic !== 'cd4' && p.topic !== 'cd5' && p.topic !== 'cd6') return false;
    if (!weaknessOnly && currentTopic !== 'all' && p.topic !== currentTopic) return false;
    if (statusFilter !== 'all' && problemStatus[p.id] !== statusFilter) return false;
    if (typeFilter === 'key' && !p.isKey) return false;
    if (typeFilter === 'tuluan' && !p.isTuLuan) return false;
    if (typeFilter === 'custom' && !p.isCustom) return false;

    if (query) {
      const haystack = `${p.source} ${p.title} ${p.problem} ${p.subtopic}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

// ================= DIAGRAM & SVG VECTOR HELPERS =================
function detectIfProblemNeedsDiagram(p) {
  if (!p) return false;
  if (p.needsDiagram !== undefined && p.needsDiagram !== null) return Boolean(p.needsDiagram);
  if (p.diagramImg && p.diagramImg.trim()) return true;
  if (p.diagramSVG && p.diagramSVG.trim()) return true;
  if (p.diagram && DIAGRAMS[p.diagram]) return true;
  if (p.diagram && (p.diagram.includes('<svg') || p.diagram.startsWith('http') || p.diagram.startsWith('data:image'))) {
    return true;
  }
  if (p.topic === 'cd5') return true;

  const combined = ((p.title || '') + ' ' + (p.problem || '') + ' ' + (p.subtopic || '')).toLowerCase();
  const keywords = [
    'hình chóp', 'tứ diện', 'lăng trụ', 'hình nón', 'hình trụ', 'mặt cầu',
    'đồ thị', 'hình vẽ', 'thiết diện', 'góc nhị diện', 'đường cong',
    'parabol', 'elip', 'hình phẳng', 'cắt mặt phẳng', 'tiếp xúc',
    'hình thang', 'hình vuông', 'đáy là tam giác', 'vuông góc với đáy',
    'trọng tâm tam giác', 'khối đa diện', 'mặt cắt'
  ];
  return keywords.some((k) => combined.includes(k));
}

function hasProblemDiagram(p) {
  if (!p) return false;
  const override = diagramOverrides && diagramOverrides[p.id];
  if (override) {
    if (override.diagramImg && override.diagramImg.trim()) return true;
    if (override.diagramSVG && override.diagramSVG.trim()) return true;
    if (override.diagramCleared) return false;
  }
  if (p.diagramImg && p.diagramImg.trim()) return true;
  if (p.diagramSVG && p.diagramSVG.trim()) return true;
  if (p.diagram && DIAGRAMS[p.diagram]) return true;
  if (p.diagram && (p.diagram.includes('<svg') || p.diagram.startsWith('http') || p.diagram.startsWith('data:image'))) {
    return true;
  }
  return false;
}

function getProblemDiagramHTML(p) {
  if (!p) return '';
  let svgContent = '';
  let imgContent = '';

  const override = diagramOverrides && diagramOverrides[p.id];
  if (override && override.diagramCleared) return '';

  const diagImg = (override && override.diagramImg) || p.diagramImg || '';
  const diagSVG = (override && override.diagramSVG) || p.diagramSVG || '';

  if (diagImg && diagImg.trim()) {
    imgContent = `<img src="${diagImg}" alt="Hình minh họa chuẩn từ đề gốc">`;
  } else if (p.diagram && (p.diagram.startsWith('http') || p.diagram.startsWith('data:image'))) {
    imgContent = `<img src="${p.diagram}" alt="Hình minh họa chuẩn từ đề gốc">`;
  } else if (diagSVG && diagSVG.trim()) {
    svgContent = diagSVG;
  } else if (p.diagram && DIAGRAMS[p.diagram]) {
    svgContent = DIAGRAMS[p.diagram];
  } else if (p.diagram && p.diagram.includes('<svg')) {
    svgContent = p.diagram;
  }

  if (imgContent) {
    return `
      <div class="problem-diagram-wrap">
        ${imgContent}
        <span class="problem-diagram-caption"><i class="fa-solid fa-circle-check text-emerald-400 mr-1"></i>Ảnh chụp đề gốc</span>
      </div>
    `;
  }

  if (svgContent) {
    let sanitized = svgContent;
    if (!sanitized.includes('overflow=')) {
      sanitized = sanitized.replace(/<svg /i, '<svg overflow="visible" ');
    }
    if (!sanitized.includes('style=')) {
      sanitized = sanitized.replace(
        /<svg /i,
        '<svg style="overflow:visible; font-family:Inter,system-ui,sans-serif;" '
      );
    }
    return `
      <div class="problem-diagram-wrap diagram-box">
        <div class="w-full max-w-md flex justify-center">${sanitized}</div>
      </div>
    `;
  }
  return '';
}

function renderProblems() {
  const filtered = getFilteredProblems();
  const countEl = document.getElementById('showing-count');
  if (countEl) countEl.textContent = `${filtered.length} câu`;

  const container = document.getElementById('problems-container');
  if (!container) return;

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-magnifying-glass text-slate-500" style="font-size:22px;"></i>
        <p class="text-sm font-medium">Không tìm thấy câu hỏi nào khớp với bộ lọc hiện tại.</p>
        <button onclick="resetFilters()" class="btn-ghost btn-sm accent-outline">Xóa bộ lọc tìm kiếm</button>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered
    .map((p) => {
      const st = problemStatus[p.id];
      let statusBadge = '';
      if (st === 'done') {
        statusBadge = `<span class="badge status-badge-done"><i class="fa-solid fa-check"></i>Thành thạo</span>`;
      } else if (st === 'review') {
        statusBadge = `<span class="badge status-badge-review"><i class="fa-solid fa-rotate"></i>Xem lại</span>`;
      } else {
        statusBadge = `<span class="badge status-badge-todo">Chưa làm</span>`;
      }

      const hasNote = problemNotes[p.id] && problemNotes[p.id].trim().length > 0;
      const diagramHTML = getProblemDiagramHTML(p);
      const hasDiagram = hasProblemDiagram(p);

      return `
        <article class="problem-card">
          <div class="problem-card-top">
            <div class="problem-badges">
              <span class="badge badge-source">${p.source}</span>
              <span class="badge-subtopic">${p.subtopic}</span>
              ${p.isKey ? `<span class="badge badge-key"><i class="fa-solid fa-star"></i>Sát đề HCM</span>` : ''}
              ${p.isCustom ? `<span class="badge badge-custom"><i class="fa-solid fa-wand-magic-sparkles"></i>Thẩm định (${p.matchScore || 85}đ)</span>` : ''}
              ${p.isConvertedFromMCQ ? `<span class="badge badge-mcq"><i class="fa-solid fa-arrows-rotate"></i>Chuyển từ ${p.originalFormat || 'Trắc nghiệm'}</span>` : ''}
              ${p.isTuLuan ? `<span class="badge badge-tuluan">Tự luận gốc</span>` : ''}
              ${
                hasDiagram
                  ? `<span class="badge badge-diagram"><i class="fa-regular fa-image"></i>Có hình vẽ</span>`
                  : p.needsDiagram || detectIfProblemNeedsDiagram(p)
                    ? `<span onclick="openDiagramEditModal('${p.id}')" class="badge badge-need-diagram" title="Bấm để dán ảnh chụp đề gốc bằng Snipping Tool"><i class="fa-solid fa-camera"></i>Cần dán hình</span>`
                    : ''
              }
            </div>
            ${statusBadge}
          </div>

          <h3 onclick="openDetailModal('${p.id}')" class="problem-title">${p.title}</h3>

          <div class="problem-statement-box math-content">
            ${p.problem}
            ${diagramHTML}
            ${
              p.diagramNote && !hasDiagram
                ? `
                  <div class="mt-3 p-3 rounded-lg bg-sky-500/15 border flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span class="text-sky-300"><i class="fa-solid fa-circle-info mr-1"></i><strong>Hình trong đề gốc:</strong> ${p.diagramNote}</span>
                    <button type="button" onclick="openDiagramEditModal('${p.id}')" class="btn-ghost btn-sm sky-outline">
                      <i class="fa-solid fa-camera"></i> Dán ảnh (Ctrl+V)
                    </button>
                  </div>
                `
                : ''
            }
          </div>

          <div>
            <button type="button" onclick="toggleCardHint('${p.id}')" class="card-hint-toggle">
              <span class="flex items-center gap-2">
                <i id="card-hint-icon-${p.id}" class="fa-solid fa-eye text-indigo-400"></i>
                <span id="card-hint-label-${p.id}">Hiện định hướng giải & Bẫy tự luận</span>
              </span>
              <span class="badge status-badge-todo">Ẩn để tự làm trước</span>
            </button>
            <div id="card-hint-box-${p.id}" class="hidden card-hint-box math-content">
              <strong class="hint-label"><i class="fa-solid fa-lightbulb mr-1"></i>Định hướng giải & Bẫy tự luận:</strong>
              <div>${p.hint}</div>
            </div>
          </div>

          <div class="problem-card-footer">
            <div class="status-btn-group">
              <button onclick="quickSetStatus('${p.id}', 'todo')" class="status-pill-btn ${st === 'todo' ? 'active-todo' : ''}">
                <i class="fa-regular fa-circle"></i> Chưa làm
              </button>
              <button onclick="quickSetStatus('${p.id}', 'review')" class="status-pill-btn ${st === 'review' ? 'active-review' : ''}">
                <i class="fa-solid fa-triangle-exclamation"></i> Xem lại
              </button>
              <button onclick="quickSetStatus('${p.id}', 'done')" class="status-pill-btn ${st === 'done' ? 'active-done' : ''}">
                <i class="fa-solid fa-check"></i> Thành thạo
              </button>
              ${hasNote ? `<span class="badge badge-custom"><i class="fa-solid fa-note-sticky"></i>Có ghi chú</span>` : ''}
            </div>

            <div class="problem-card-actions">
              ${
                p.sourceFile || p.sourceLocation || p.sourceExcerpt
                  ? `
                    <button onclick="openSourceInspectorModal(PROBLEMS.find(prob => prob.id === '${p.id}'))" class="btn-ghost btn-sm sky-outline" title="Xem đối chiếu đề gốc">
                      <i class="fa-solid fa-file-pdf"></i> Nguồn gốc
                    </button>
                  `
                  : ''
              }
              <button onclick="openDiagramEditModal('${p.id}')" class="btn-ghost btn-sm" title="Dán ảnh đề gốc (Ctrl+V) hoặc sửa hình vẽ">
                <i class="fa-solid fa-camera text-indigo-400"></i> ${hasDiagram ? 'Đổi ảnh' : 'Thêm ảnh'}
              </button>
              <button onclick="openDetailModal('${p.id}')" class="btn-ghost btn-sm accent-outline">
                <i class="fa-solid fa-pen-to-square"></i> Làm bài chi tiết
              </button>
              ${
                p.isCustom
                  ? `
                    <button onclick="deleteCustomProblem('${p.id}', event)" class="btn-danger" title="Xóa bài này">
                      <i class="fa-solid fa-trash-can"></i>
                    </button>
                  `
                  : ''
              }
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  renderAllMath();
  window.__bankNeedsRender = false;
}

function resetFilters() {
  const s = document.getElementById('search-input');
  const sf = document.getElementById('status-filter');
  const tf = document.getElementById('type-filter');
  if (s) s.value = '';
  if (sf) sf.value = 'all';
  if (tf) tf.value = 'all';
  selectTopic('all');
}

function quickSetStatus(id, status) {
  problemStatus[id] = status;
  updateProgressUI();
  renderTopicSidebar();
  renderProblems();
  window.triggerCloudSave('progress');
}

function updateProgressUI() {
  const total = PROBLEMS.length || 1;
  let done = 0;
  let review = 0;
  let todo = 0;
  PROBLEMS.forEach((p) => {
    if (problemStatus[p.id] === 'done') done++;
    else if (problemStatus[p.id] === 'review') review++;
    else todo++;
  });

  const pct = Math.round((done / total) * 100);
  const reviewPct = Math.round((review / total) * 100);

  const pctEl = document.getElementById('progress-percentage');
  const barDone = document.getElementById('bar-done');
  const barReview = document.getElementById('bar-review');
  if (pctEl) pctEl.textContent = `${pct}%`;
  if (barDone) barDone.style.width = `${pct}%`;
  if (barReview) barReview.style.width = `${reviewPct}%`;

  const cDone = document.getElementById('count-done');
  const cReview = document.getElementById('count-review');
  const cTodo = document.getElementById('count-todo');
  if (cDone) cDone.textContent = done;
  if (cReview) cReview.textContent = review;
  if (cTodo) cTodo.textContent = todo;
}

// ================= DETAIL & ROADMAP MODALS =================
function openDetailModal(id) {
  activeModalProblemId = id;
  const p = PROBLEMS.find((x) => x.id === id);
  if (!p) return;

  document.getElementById('modal-source').textContent = p.source;
  document.getElementById('modal-subtopic').textContent = p.subtopic;
  document.getElementById('modal-title').textContent = p.title;
  document.getElementById('modal-problem-text').innerHTML = p.problem;
  document.getElementById('modal-hint-text').innerHTML = p.hint;
  document.getElementById('modal-user-note').value = problemNotes[id] || '';
  document.getElementById('note-saved-badge').classList.add('hidden');

  const diagContainer = document.getElementById('modal-diagram-container');
  const diagBox = document.getElementById('modal-diagram-box');
  const diagHTML = getProblemDiagramHTML(p);
  if (diagHTML) {
    diagBox.innerHTML = diagHTML;
    diagContainer.classList.remove('hidden');
  } else {
    diagBox.innerHTML = '';
    diagContainer.classList.add('hidden');
  }

  hintVisible = false;
  document.getElementById('modal-hint-wrapper').classList.add('hidden');
  document.getElementById('hint-eye-icon').className = 'fa-solid fa-eye';
  document.getElementById('hint-btn-label').textContent =
    'Hiện định hướng tư duy & Lưu ý trình bày Tự luận TP.HCM';

  const tagsEl = document.getElementById('modal-tags');
  tagsEl.innerHTML = `
    ${p.isKey ? `<span class="badge badge-key">⭐ Cực sát cấu trúc TP.HCM</span>` : ''}
    ${p.isCustom ? `<span class="badge badge-custom">✨ Bài nạp từ kho (${p.matchScore || 85}đ)</span>` : ''}
    ${
      p.isTuLuan
        ? `<span class="badge badge-tuluan">✍️ Bài gốc Tự luận</span>`
        : `<span class="badge badge-custom">🔄 Cần trình bày lại dạng Tự luận</span>`
    }
  `;

  updateModalStatusButtons();
  document.getElementById('detail-modal').classList.remove('hidden');
  renderAllMath();
}

function toggleModalHint() {
  hintVisible = !hintVisible;
  const wrapper = document.getElementById('modal-hint-wrapper');
  const icon = document.getElementById('hint-eye-icon');
  const label = document.getElementById('hint-btn-label');

  if (hintVisible) {
    wrapper.classList.remove('hidden');
    icon.className = 'fa-solid fa-eye-slash';
    label.textContent = 'Ẩn định hướng tư duy';
    renderAllMath();
  } else {
    wrapper.classList.add('hidden');
    icon.className = 'fa-solid fa-eye';
    label.textContent = 'Hiện định hướng tư duy & Lưu ý trình bày Tự luận TP.HCM';
  }
}

function closeDetailModal() {
  document.getElementById('detail-modal').classList.add('hidden');
  activeModalProblemId = null;
}

function setModalStatus(status) {
  if (!activeModalProblemId) return;
  problemStatus[activeModalProblemId] = status;
  updateModalStatusButtons();
  updateProgressUI();
  renderTopicSidebar();
  renderProblems();
  window.triggerCloudSave('progress');
}

function updateModalStatusButtons() {
  const st = problemStatus[activeModalProblemId];
  const btnTodo = document.getElementById('modal-btn-todo');
  const btnReview = document.getElementById('modal-btn-review');
  const btnDone = document.getElementById('modal-btn-done');
  if (!btnTodo || !btnReview || !btnDone) return;

  btnTodo.className = `status-pill-btn ${st === 'todo' ? 'active-todo' : ''}`;
  btnReview.className = `status-pill-btn ${st === 'review' ? 'active-review' : ''}`;
  btnDone.className = `status-pill-btn ${st === 'done' ? 'active-done' : ''}`;
}

let noteSaveTimeout = null;
function saveCurrentNote() {
  if (!activeModalProblemId) return;
  problemNotes[activeModalProblemId] = document.getElementById('modal-user-note').value;
  const badge = document.getElementById('note-saved-badge');
  badge.textContent = 'Đang lưu tự động...';
  badge.classList.remove('hidden');
  renderProblems();

  if (noteSaveTimeout) clearTimeout(noteSaveTimeout);
  noteSaveTimeout = setTimeout(() => {
    window.triggerCloudSave('progress');
    badge.textContent = 'Đã lưu';
  }, 500);
}

function copyPromptForAI() {
  if (!activeModalProblemId) return;
  const p = PROBLEMS.find((x) => x.id === activeModalProblemId);
  const userNote = problemNotes[activeModalProblemId]?.trim();
  let promptText = `Hãy hướng dẫn mình giải chi tiết và trình bày chuẩn Tự luận HSG TP.HCM cho bài toán sau: [${p.source}] - ${p.title}.`;
  if (userNote) {
    promptText += `\nHướng làm / đáp số hiện tại của mình là: "${userNote}". Hãy kiểm tra giúp mình xem đã chặt chẽ chưa và có bị mất điểm trình bày ở bước nào không.`;
  }

  const textarea = document.createElement('textarea');
  textarea.value = promptText;
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);

  const btn = document.getElementById('copy-ai-btn');
  const originalHTML = btn.innerHTML;
  btn.innerHTML = `<i class="fa-solid fa-check"></i> Đã copy prompt!`;
  btn.classList.add('btn-emerald');
  setTimeout(() => {
    btn.innerHTML = originalHTML;
    btn.classList.remove('btn-emerald');
  }, 2200);
}

function openRoadmapModal() {
  document.body.classList.remove('mobile-menu-open');
  document.getElementById('roadmap-modal').classList.remove('hidden');
  renderAllMath();
}

function closeRoadmapModal() {
  document.getElementById('roadmap-modal').classList.add('hidden');
}

function scrollWorkspaceToTop() {
  const scroller = document.getElementById('workspace-scroll');
  if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
}

function initApp() {
  if (typeof loadCustomProblems === 'function') loadCustomProblems();

  PROBLEMS.forEach((p) => {
    if (!problemStatus[p.id]) problemStatus[p.id] = 'todo';
    if (problemNotes[p.id] === undefined) problemNotes[p.id] = '';
  });

  loadFromLocalStorageFallback();
  if (typeof window.initExamSetsUI === 'function') window.initExamSetsUI();

  updateCountdown();
  renderTopicSidebar();
  renderProblems();
  updateProgressUI();
  if (typeof updateCuratedStatsUI === 'function') updateCuratedStatsUI();
  updateBackupStatusUI();
  checkAndShowRestoreBanner();

  const scroller = document.getElementById('workspace-scroll');
  if (scroller) {
    scroller.addEventListener('scroll', () => {
      const btn = document.getElementById('back-to-top-btn');
      if (!btn) return;
      btn.classList.toggle('hidden', scroller.scrollTop <= 420);
    });
  }

  if (typeof renderMathInElement !== 'function') {
    window.addEventListener('load', () => renderAllMath(), { once: true });
  }
}

window.PROBLEMS = PROBLEMS;
window.updateProgressUI = updateProgressUI;
window.renderTopicSidebar = renderTopicSidebar;
window.renderProblems = renderProblems;
window.updateModalStatusButtons = updateModalStatusButtons;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
