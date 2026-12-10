/* ============================================================================
   HSG Toán 12 TP.HCM — State, LocalStorage & JSON Backup/Restore
   (Preserves exact legacy localStorage keys so existing progress is never lost)
============================================================================ */

// Application State
let currentTopic = 'all';
let activeModalProblemId = null;
let problemStatus = {}; // { id: 'todo' | 'review' | 'done' }
let problemNotes = {};  // { id: 'string' }
let weaknessOnly = false;
let hintVisible = false;

// Timer State (120 minutes = 7200 seconds)
let timerSeconds = 120 * 60;
let timerInterval = null;

// Persistence & Backup State
let lastBackupAt = '';
let unsavedBackupChanges = 0;

// Diagram Overrides State
let diagramOverrides = {};
try {
  const rawOverrides = localStorage.getItem('hsg_diagram_overrides_v1');
  if (rawOverrides) diagramOverrides = JSON.parse(rawOverrides);
} catch (e) {
  diagramOverrides = {};
}

function saveDiagramOverrides() {
  try {
    localStorage.setItem('hsg_diagram_overrides_v1', JSON.stringify(diagramOverrides));
  } catch (e) {
    console.error('Error saving diagram overrides:', e);
  }
}

function markProgressDirty() {
  unsavedBackupChanges++;
  saveToLocalStorageFallback();
  updateBackupStatusUI();
}

function updateBackupStatusUI() {
  const dot = document.getElementById('unsaved-backup-dot');
  const pill = document.getElementById('backup-status-pill');
  const timeEl = document.getElementById('last-backup-time');

  if (timeEl) {
    if (lastBackupAt) {
      try {
        const d = new Date(lastBackupAt);
        timeEl.textContent =
          d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) +
          ' ' +
          d.toLocaleDateString('vi-VN');
      } catch (e) {
        timeEl.textContent = lastBackupAt.slice(0, 16).replace('T', ' ');
      }
    } else {
      timeEl.textContent = 'Chưa có';
    }
  }

  if (unsavedBackupChanges > 0) {
    if (dot) dot.classList.remove('hidden');
    if (pill) {
      pill.textContent = `${unsavedBackupChanges} thay đổi mới`;
      pill.className = 'badge badge-mcq';
    }
  } else {
    if (dot) dot.classList.add('hidden');
    if (pill) {
      if (lastBackupAt) {
        pill.textContent = 'Đã sao lưu file';
        pill.className = 'badge badge-diagram';
      } else {
        pill.textContent = 'Lưu trên máy';
        pill.className = 'badge status-badge-todo';
      }
    }
  }
}

function checkAndShowRestoreBanner() {
  const banner = document.getElementById('restore-progress-banner');
  if (!banner) return;
  if (sessionStorage.getItem('hsg_dismissed_restore_banner') === '1') {
    banner.classList.add('hidden');
    return;
  }
  const hasDoneOrReview = PROBLEMS.some(
    (p) => problemStatus[p.id] === 'done' || problemStatus[p.id] === 'review'
  );
  const hasNotes = Object.values(problemNotes).some(
    (n) => typeof n === 'string' && n.trim().length > 0
  );
  const hasCustom =
    typeof customProblems !== 'undefined' &&
    Array.isArray(customProblems) &&
    customProblems.length > 0;
  const hasDiagOverrides = diagramOverrides && Object.keys(diagramOverrides).length > 0;
  const hasExamSets =
    typeof window.getVisibleExamSets === 'function' && window.getVisibleExamSets().length > 0;

  if (!hasDoneOrReview && !hasNotes && !hasCustom && !hasDiagOverrides && !hasExamSets) {
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

function dismissRestoreBanner() {
  sessionStorage.setItem('hsg_dismissed_restore_banner', '1');
  const banner = document.getElementById('restore-progress-banner');
  if (banner) banner.classList.add('hidden');
}

// Lazy CDN Library Loader (PDF.js & pdf-lib)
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
        if (checkReady()) {
          resolve();
          return;
        }
        existing.addEventListener('load', () => (checkReady() ? resolve() : reject(new Error(`Thư viện chưa khởi tạo: ${src}`))), { once: true });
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
          pdfJsPromise = null;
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

function isExamSetsOnlySection(sections) {
  if (sections === 'examSets') return true;
  if (Array.isArray(sections)) {
    return sections.length === 1 && String(sections[0]).trim() === 'examSets';
  }
  if (typeof sections === 'string') {
    const parts = sections.split(',').map((s) => s.trim()).filter(Boolean);
    return parts.length === 1 && parts[0] === 'examSets';
  }
  return false;
}

// Local Persistence Hook (wrapped by js/sync.js for Cloud Sync)
window.triggerCloudSave = function (sections = 'all') {
  if (!isExamSetsOnlySection(sections)) {
    markProgressDirty();
  }
};

function saveToLocalStorageFallback() {
  try {
    const payload = {
      problemStatus,
      problemNotes,
      mockExamCounter: typeof mockExamCounter === 'number' ? mockExamCounter : 0,
      lastBackupAt,
      unsavedBackupChanges,
      currentMockExamIds:
        typeof currentMockExam !== 'undefined' && Array.isArray(currentMockExam)
          ? currentMockExam.map((p) => p?.id || '')
          : []
    };
    localStorage.setItem('hsg_toan12_tphcm_state_v1', JSON.stringify(payload));
  } catch (e) {
    // Ignore localStorage restrictions
  }
}

function loadFromLocalStorageFallback() {
  try {
    const raw = localStorage.getItem('hsg_toan12_tphcm_state_v1');
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data.problemStatus && typeof data.problemStatus === 'object') {
      Object.assign(problemStatus, data.problemStatus);
    }
    if (data.problemNotes && typeof data.problemNotes === 'object') {
      Object.assign(problemNotes, data.problemNotes);
    }
    if (typeof data.customExamsJson === 'string' && typeof window.mergeCustomExams === 'function') {
    try { window.mergeCustomExams(JSON.parse(data.customExamsJson)); } catch (e) {}
  }

  if (typeof data.mockExamCounter === 'number' && typeof mockExamCounter !== 'undefined') {
      mockExamCounter = data.mockExamCounter;
    }
    if (typeof data.lastBackupAt === 'string') {
      lastBackupAt = data.lastBackupAt;
    }
    if (typeof data.unsavedBackupChanges === 'number') {
      unsavedBackupChanges = data.unsavedBackupChanges;
    }
  } catch (e) {
    // Ignore localStorage restrictions
  }
}

function exportProgressJSON() {
  lastBackupAt = new Date().toISOString();
  unsavedBackupChanges = 0;
  saveToLocalStorageFallback();
  updateBackupStatusUI();

  const data = {
    version: 3,
    problemStatus,
    problemNotes,
    customProblems: typeof customProblems !== 'undefined' ? customProblems : [],
    diagramOverrides,
    mockExamCounter: typeof mockExamCounter === 'number' ? mockExamCounter : 0,
    customExams: typeof customExams !== 'undefined' ? customExams : [],
    examSets: typeof window.getExamSetsSyncPayload === 'function' ? window.getExamSetsSyncPayload() : [],
    exportedAt: lastBackupAt
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `Tien_Do_HSG_Toan_12_TPHCM_${today}.json`;
  a.click();
  URL.revokeObjectURL(url);
  if (typeof showToast === 'function') {
    showToast('Đã tải file sao lưu tiến độ (.json) về máy!', 'success');
  }
}

function importProgressJSON(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const data = JSON.parse(e.target.result);
      if (Array.isArray(data.customExams) && typeof window.mergeCustomExams === 'function') window.mergeCustomExams(data.customExams);
      let restoredStatusCount = 0;
      let restoredCustomCount = 0;
      let restoredDiagCount = 0;
      let restoredExamSetsCount = 0;

      if (Array.isArray(data.examSets) && typeof window.mergeRemoteExamSets === 'function') {
        window.mergeRemoteExamSets(data.examSets, { forceRestoreDeleted: true });
        restoredExamSetsCount = data.examSets.filter((s) => s && !s.deleted).length;
      }

      if (Array.isArray(data.customProblems) && typeof customProblems !== 'undefined') {
        data.customProblems.forEach((cp) => {
          if (!cp || !cp.id) return;
          if (!customProblems.some((x) => x.id === cp.id)) {
            customProblems.push(cp);
            restoredCustomCount++;
          }
          if (!PROBLEMS.some((x) => x.id === cp.id)) {
            PROBLEMS.push(cp);
          }
        });
        if (typeof saveCustomProblems === 'function') saveCustomProblems();
      }

      if (data.diagramOverrides && typeof data.diagramOverrides === 'object') {
        Object.keys(data.diagramOverrides).forEach((k) => {
          diagramOverrides[k] = data.diagramOverrides[k];
          restoredDiagCount++;
        });
        saveDiagramOverrides();
      }

      if (data.problemStatus && typeof data.problemStatus === 'object') {
        Object.keys(data.problemStatus).forEach((k) => {
          problemStatus[k] = data.problemStatus[k];
          if (data.problemStatus[k] === 'done' || data.problemStatus[k] === 'review') {
            restoredStatusCount++;
          }
        });
      }

      if (data.problemNotes && typeof data.problemNotes === 'object') {
        Object.keys(data.problemNotes).forEach((k) => {
          problemNotes[k] = data.problemNotes[k];
        });
      }

      if (typeof data.mockExamCounter === 'number' && typeof mockExamCounter !== 'undefined') {
        mockExamCounter = data.mockExamCounter;
      }

      lastBackupAt = data.exportedAt || new Date().toISOString();
      unsavedBackupChanges = 0;
      saveToLocalStorageFallback();
      updateBackupStatusUI();
      checkAndShowRestoreBanner();

      updateProgressUI();
      renderTopicSidebar();
      renderProblems();
      if (typeof updateCuratedStatsUI === 'function') updateCuratedStatsUI();
      if (typeof window.updateExamSetsSidebarBadge === 'function') window.updateExamSetsSidebarBadge();
      if (window.activeWorkspaceMode === 'exam-sets' && typeof window.renderExamSetsWorkspace === 'function') {
        window.renderExamSetsWorkspace();
      }
      window.triggerCloudSave();

      if (typeof showToast === 'function') {
        const extraSets = restoredExamSetsCount > 0 ? `, ${restoredExamSetsCount} bộ đề riêng` : '';
        showToast(
          `Khôi phục thành công: ${restoredStatusCount} bài tiến độ, ${restoredCustomCount} bài tự thêm, ${restoredDiagCount} hình vẽ${extraSets}!`,
          'success'
        );
      }
    } catch (err) {
      alert('File JSON không hợp lệ hoặc bị hỏng.');
    } finally {
      event.target.value = '';
    }
  };
  reader.readAsText(file);
}

// Compute 6-topic HSG progress summary for StudyOS 2027 cross-app sync
function computeHsgTopicSummary() {
  if (typeof TOPICS === 'undefined' || typeof PROBLEMS === 'undefined') return null;
  const topics = TOPICS.map((t) => {
    const list = PROBLEMS.filter((p) => p.topic === t.id);
    const done = list.filter((p) => problemStatus[p.id] === 'done').length;
    const review = list.filter((p) => problemStatus[p.id] === 'review').length;
    return { id: t.id, shortName: t.shortName, done, review, total: list.length };
  });
  const totalDone = PROBLEMS.filter((p) => problemStatus[p.id] === 'done').length;
  const totalReview = PROBLEMS.filter((p) => problemStatus[p.id] === 'review').length;
  return { totalDone, totalReview, totalProblems: PROBLEMS.length, topics };
}

// Expose bridge for js/sync.js (Firebase Cloud Sync)
window.computeHsgTopicSummary = computeHsgTopicSummary;
window.saveToLocalStorageFallback = saveToLocalStorageFallback;
window.getSyncState = () => ({
  problemStatus: { ...problemStatus },
  problemNotes: { ...problemNotes },
  customProblems: typeof customProblems !== 'undefined' ? [...customProblems] : [],
  diagramOverrides: { ...diagramOverrides },
  mockExamCounter: typeof mockExamCounter === 'number' ? mockExamCounter : 0,
  customExamsJson: typeof window.getCustomExamsJson === 'function' ? window.getCustomExamsJson() : '[]',
  currentMockExamIds:
    typeof currentMockExam !== 'undefined' && Array.isArray(currentMockExam)
      ? currentMockExam.map((p) => p?.id || '')
      : [],
  examSets: typeof window.getExamSetsSyncPayload === 'function' ? window.getExamSetsSyncPayload() : [],
  topicSummary: computeHsgTopicSummary()
});

window.applyRemoteSyncState = (data, meta = {}) => {
  if (!data || typeof data !== 'object') return;

  let examSetsTouched = false;
  let bankTouched = false;

  if (Array.isArray(data.examSets) && typeof window.mergeRemoteExamSets === 'function') {
    window.mergeRemoteExamSets(data.examSets);
    examSetsTouched = true;
  }

  if (Array.isArray(data.customProblems) && typeof customProblems !== 'undefined') {
    let customListChanged = false;
    data.customProblems.forEach((rawCp) => {
      if (!rawCp || !rawCp.id) return;
      const cp = { ...rawCp };
      if (typeof cp.diagram === 'string' && cp.diagram) {
        const d = cp.diagram.trim();
        if (d.startsWith('data:image') || d.startsWith('http')) {
          if (!cp.diagramImg) cp.diagramImg = d;
          cp.diagram = '';
        } else if (d.includes('<svg')) {
          if (!cp.diagramSVG) cp.diagramSVG = d;
          cp.diagram = '';
        } else if (d === cp.diagramImg || d === cp.diagramSVG) {
          cp.diagram = '';
        }
      }

      const localIdx = customProblems.findIndex((x) => x.id === cp.id);
      if (localIdx < 0) {
        customProblems.push(cp);
        customListChanged = true;
      } else {
        const prev = customProblems[localIdx];
        const merged = { ...prev, ...cp };
        if (!cp.diagramCleared) {
          if (!cp.diagramImg && prev.diagramImg) merged.diagramImg = prev.diagramImg;
          if (!cp.diagramSVG && prev.diagramSVG) merged.diagramSVG = prev.diagramSVG;
        }
        customProblems[localIdx] = merged;
        customListChanged = true;
      }

      const targetCp = customProblems.find((x) => x.id === cp.id) || cp;
      const bankIdx = PROBLEMS.findIndex((x) => x.id === cp.id);
      if (bankIdx < 0) {
        PROBLEMS.push(targetCp);
      } else {
        PROBLEMS[bankIdx] = targetCp;
      }
    });
    if (customListChanged) {
      if (typeof saveCustomProblems === 'function') saveCustomProblems();
      bankTouched = true;
    }
  }

  if (data.diagramOverrides && typeof data.diagramOverrides === 'object') {
    let diagChanged = false;
    Object.keys(data.diagramOverrides).forEach((k) => {
      if (!k) return;
      const val = data.diagramOverrides[k];
      if (!val || typeof val !== 'object') return;
      const prev = diagramOverrides[k];
      const merged = { ...val };
      if (!val.diagramCleared && prev && typeof prev === 'object') {
        if (!val.diagramImg && prev.diagramImg) merged.diagramImg = prev.diagramImg;
        if (!val.diagramSVG && prev.diagramSVG) merged.diagramSVG = prev.diagramSVG;
      }
      diagramOverrides[k] = merged;
      diagChanged = true;
    });
    if (diagChanged) {
      saveDiagramOverrides();
      bankTouched = true;
    }
  }

  if (data.problemStatus && typeof data.problemStatus === 'object') {
    const keys = Object.keys(data.problemStatus);
    if (keys.length > 0) bankTouched = true;
    keys.forEach((k) => {
      problemStatus[k] = data.problemStatus[k];
    });
  }

  if (data.problemNotes && typeof data.problemNotes === 'object') {
    const keys = Object.keys(data.problemNotes);
    if (keys.length > 0) bankTouched = true;
    keys.forEach((k) => {
      problemNotes[k] = data.problemNotes[k];
    });
  }

  if (typeof data.customExamsJson === 'string' && typeof window.mergeCustomExams === 'function') {
    try {
      const parsedExams = JSON.parse(data.customExamsJson);
      window.mergeCustomExams(parsedExams);
      if (Array.isArray(parsedExams) && parsedExams.length > 0) bankTouched = true;
    } catch (e) {
      console.warn('Error merging remote custom exams:', e);
    }
  }

  if (typeof data.mockExamCounter === 'number' && typeof mockExamCounter !== 'undefined') {
    if (mockExamCounter !== data.mockExamCounter) bankTouched = true;
    mockExamCounter = data.mockExamCounter;
  }

  if (
    Array.isArray(data.currentMockExamIds) &&
    data.currentMockExamIds.length > 0 &&
    typeof EXAM_SLOTS !== 'undefined'
  ) {
    const restoredExam = data.currentMockExamIds
      .map((id) => PROBLEMS.find((p) => p.id === id))
      .filter(Boolean);
    if (restoredExam.length === EXAM_SLOTS.length) {
      currentMockExam = restoredExam;
      bankTouched = true;
    }
  }

  if (examSetsTouched) {
    if (typeof window.updateExamSetsSidebarBadge === 'function') window.updateExamSetsSidebarBadge();
    if (window.activeWorkspaceMode === 'exam-sets' && typeof window.renderExamSetsWorkspace === 'function') {
      window.renderExamSetsWorkspace();
    }
    if (!bankTouched) {
      checkAndShowRestoreBanner();
    }
  }

  if (bankTouched) {
    saveToLocalStorageFallback();
    updateProgressUI();
    renderTopicSidebar();
    if (window.activeWorkspaceMode !== 'exam-sets') {
      renderProblems();
    } else {
      window.__bankNeedsRender = true;
    }
    if (typeof updateCuratedStatsUI === 'function') updateCuratedStatsUI();
    checkAndShowRestoreBanner();

    if (activeModalProblemId) {
      updateModalStatusButtons();
      const noteInput = document.getElementById('modal-user-note');
      if (noteInput && document.activeElement !== noteInput) {
        noteInput.value = problemNotes[activeModalProblemId] || '';
      }
    }
  }
};
