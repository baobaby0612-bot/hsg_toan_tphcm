/* ============================================================================
   HSG Toán 12 TP.HCM — Phase 2: Smart PDF Splitter Wizard, Lazy Thumbnails,
   Scan PDF Tools, Edit Split Mapping & 1-Click PDF Reattach
============================================================================ */

const PDFJS_WORKER_CDN =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

const MAX_THUMB_CACHE = 90;
const THUMB_CONCURRENCY = 2;

const pdfSplitState = {
  editingSetId: null,
  file: null,
  pdfDoc: null,
  pdfMeta: null,
  rows: [],
  activeRowIndex: 0,
  isLikelyScan: false,
  scanToolsOpen: false,
  cancelToken: null,
  isScanning: false,
  needsBlobSave: false,
  zoomPage: 1,
  zoomRenderTask: null,
  thumbObserver: null,
  thumbCache: new Map(), // pageNum -> dataURL (LRU)
  thumbPending: new Set(),
  thumbQueue: [],
  thumbActiveCount: 0,
  thumbActiveTasks: new Map() // pageNum -> renderTask
};

async function ensurePdfJsReady() {
  if (window.HsgLazyLibs && typeof window.HsgLazyLibs.ensurePdfJsLoaded === 'function') {
    return await window.HsgLazyLibs.ensurePdfJsLoaded();
  }
  if (typeof pdfjsLib === 'undefined') {
    throw new Error('Thư viện PDF.js chưa sẵn sàng. Vui lòng kiểm tra kết nối mạng.');
  }
  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_CDN;
  }
  return pdfjsLib;
}

function pdfNotify(msg, type = 'info') {
  if (typeof window.showToast === 'function') {
    window.showToast(msg, type);
  } else {
    console.log(`[${type}] ${msg}`);
  }
}

function pdfEsc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatBytesMB(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function suggestSetNameFromFilename(fileName) {
  const raw = String(fileName || '').replace(/\.pdf$/i, '').trim();
  return raw.replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim() || 'Bộ đề PDF mới';
}

// ================= CORE PDF LOADER =================
async function loadPdfDocumentForSplit(file) {
  await ensurePdfJsReady();
  if (!file) throw new Error('Chưa chọn file PDF.');

  const arrayBuffer = await file.arrayBuffer();
  const initialByteLength = arrayBuffer.byteLength || 0;
  const dataCopy = new Uint8Array(arrayBuffer);
  const loadingTask = pdfjsLib.getDocument({ data: dataCopy });
  const pdfDoc = await loadingTask.promise;

  const fileName = String(file.name || 'Bo_De.pdf');
  const fileSize = Number(file.size) || initialByteLength || 0;
  const totalPages = pdfDoc.numPages || 0;
  const fingerprint = `${fileSize}_${totalPages}_${fileName}`;
  const blobId = `blob_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

  return {
    file,
    pdfDoc,
    pdfMeta: {
      blobId,
      fileName,
      fileSize,
      totalPages,
      fingerprint
    }
  };
}

// ================= LINE EXTRACTION & AUTO-DETECT ENGINE =================
function extractLinesFromTextContent(textContent, viewport) {
  const items = Array.isArray(textContent?.items) ? textContent.items : [];
  const viewH = viewport && viewport.height ? viewport.height : 842;
  const positioned = [];

  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const str = (it.str || '').normalize('NFC');
    if (!str.trim()) continue;
    const tx = Array.isArray(it.transform) ? it.transform : [1, 0, 0, 1, 0, 0];
    let vx = tx[4];
    let vy = viewH - tx[5];
    if (viewport && typeof viewport.convertToViewportPoint === 'function') {
      const pt = viewport.convertToViewportPoint(tx[4], tx[5]);
      if (Array.isArray(pt) && pt.length >= 2) {
        vx = pt[0];
        vy = pt[1];
      }
    }
    positioned.push({
      str,
      x: vx,
      y: vy,
      width: Number(it.width) || 0,
      topRatio: Math.max(0, Math.min(1, vy / Math.max(1, viewH)))
    });
  }

  positioned.sort((a, b) => a.y - b.y || a.x - b.x);

  const lines = [];
  const Y_TOL = 4.5;
  for (let i = 0; i < positioned.length; i++) {
    const item = positioned[i];
    const last = lines[lines.length - 1];
    if (last && Math.abs(item.y - last.y) <= Y_TOL) {
      last.parts.push(item);
      last.y = (last.y + item.y) / 2;
      last.topRatio = Math.min(last.topRatio, item.topRatio);
    } else {
      lines.push({
        y: item.y,
        topRatio: item.topRatio,
        parts: [item]
      });
    }
  }

  return lines
    .map((line) => {
      line.parts.sort((a, b) => a.x - b.x);
      let text = '';
      let prevEnd = null;
      for (let i = 0; i < line.parts.length; i++) {
        const p = line.parts[i];
        const seg = p.str.trim();
        if (!seg) continue;
        if (text && prevEnd !== null && p.x - prevEnd > 2.5) {
          text += ' ';
        } else if (text && !text.endsWith(' ') && !seg.startsWith(' ')) {
          text += ' ';
        }
        text += seg;
        prevEnd = p.x + p.width;
      }
      return {
        text: text.replace(/\s+/g, ' ').trim(),
        topRatio: line.topRatio
      };
    })
    .filter((l) => l.text.length > 0);
}

function normalizeHeaderNoiseKey(lineText) {
  return String(lineText || '')
    .toLowerCase()
    .replace(/\d+/g, '#')
    .replace(/\s+/g, ' ')
    .trim();
}

const RE_ANSWER_START =
  /^(?:hướng\s+dẫn\s+chấm|đáp\s+án|lời\s+giải\s+chi\s+tiết|bài\s+giải|hướng\s+dẫn\s+giải)\b/i;

const RE_EXAM_START_1 =
  /^(?:đề\s+(?:thi\s+)?(?:thử\s+)?(?:số|minh\s*họa|luyện|ôn\s*tập)?\s*0*(\d{1,3})\b)/i;

const RE_EXAM_START_2 = /^(?:đề\s*0*(\d{1,3})\s*[-–:.])/i;

const RE_EXAM_START_3 = /^(?:đề\s+kiểm\s+tra.*?\b0*(\d{1,3})\b)/i;

const RE_SO_GD_HCM =
  /SỞ\s+GIÁO\s+DỤC\s+VÀ\s+ĐÀO\s+TẠO.*?(?:THÀNH\s+PHỐ\s+HỒ\s+CHÍ\s+MINH|TP\.?\s*HCM)/i;

const RE_KY_THI_HSG = /KỲ\s+THI\s+CHỌN\s+HỌC\s+SINH\s+GIỎI/i;

function matchExamStartLine(lineText) {
  if (!lineText || RE_ANSWER_START.test(lineText)) return null;
  let m = lineText.match(RE_EXAM_START_1);
  if (m) return { examNum: parseInt(m[1], 10), rawLabel: lineText };
  m = lineText.match(RE_EXAM_START_2);
  if (m) return { examNum: parseInt(m[1], 10), rawLabel: lineText };
  m = lineText.match(RE_EXAM_START_3);
  if (m) return { examNum: parseInt(m[1], 10), rawLabel: lineText };
  return null;
}

async function autoDetectExamBoundaries(pdfDoc, onProgress, cancelToken) {
  const totalPages = pdfDoc.numPages || 0;
  const pageData = [];
  let totalChars = 0;
  let lowTextPages = 0;

  for (let p = 1; p <= totalPages; p++) {
    if (cancelToken && cancelToken.cancelled) {
      return { cancelled: true, rows: [], isLikelyScan: false };
    }

    const page = await pdfDoc.getPage(p);
    const viewport = page.getViewport({ scale: 1 });
    const textContent = await page.getTextContent();
    const lines = extractLinesFromTextContent(textContent, viewport);

    if (typeof page.cleanup === 'function') {
      try {
        page.cleanup();
      } catch (e) {}
    }

    const pageChars = lines.reduce((sum, l) => sum + l.text.replace(/\s+/g, '').length, 0);
    totalChars += pageChars;
    if (pageChars < 25) lowTextPages++;

    pageData.push({ page: p, lines, pageChars });

    if (p % 5 === 0 || p === totalPages) {
      if (typeof onProgress === 'function') {
        onProgress({ page: p, total: totalPages });
      }
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  if (cancelToken && cancelToken.cancelled) {
    return { cancelled: true, rows: [], isLikelyScan: false };
  }

  const avgChars = totalPages > 0 ? totalChars / totalPages : 0;
  const isLikelyScan = totalPages > 0 && (avgChars < 25 || lowTextPages / totalPages > 0.7);

  // 1. Detect repeating headers/footers appearing on >= 30% of pages
  const noiseFreq = new Map();
  pageData.forEach((pd) => {
    const edgeLines = new Set();
    const isStructuralBoundaryLine = (txt) =>
      Boolean(matchExamStartLine(txt)) ||
      RE_ANSWER_START.test(txt) ||
      RE_SO_GD_HCM.test(txt) ||
      RE_KY_THI_HSG.test(txt);

    pd.lines.slice(0, 2).forEach((l) => {
      if (isStructuralBoundaryLine(l.text)) return;
      const k = normalizeHeaderNoiseKey(l.text);
      if (k.length >= 4) edgeLines.add(k);
    });
    pd.lines.slice(-2).forEach((l) => {
      if (isStructuralBoundaryLine(l.text)) return;
      const k = normalizeHeaderNoiseKey(l.text);
      if (k.length >= 4) edgeLines.add(k);
    });
    edgeLines.forEach((k) => {
      noiseFreq.set(k, (noiseFreq.get(k) || 0) + 1);
    });
  });

  const minNoiseCount = totalPages >= 5 ? Math.max(3, Math.ceil(totalPages * 0.3)) : totalPages + 1;
  const repeatingNoise = new Set();
  noiseFreq.forEach((count, key) => {
    if (count >= minNoiseCount) repeatingNoise.add(key);
  });

  // 2. Filter out TOC pages & clean lines
  pageData.forEach((pd) => {
    const filteredLines = pd.lines.filter((l) => !repeatingNoise.has(normalizeHeaderNoiseKey(l.text)));
    pd.cleanLines = filteredLines;

    const fullText = filteredLines.map((l) => l.text).join('\n');
    const examLineCount = filteredLines.reduce(
      (cnt, l) => cnt + (matchExamStartLine(l.text) ? 1 : 0),
      0
    );
    pd.isToc = /mục\s+lục/i.test(fullText) || examLineCount >= 3;
  });

  // 3. Detect Exam Starts
  const examStarts = [];
  for (let i = 0; i < pageData.length; i++) {
    const pd = pageData[i];
    if (pd.isToc) continue;

    const topLines = pd.cleanLines.filter((l) => l.topRatio <= 0.38);
    let matchedExam = null;

    for (let j = 0; j < topLines.length; j++) {
      const hit = matchExamStartLine(topLines[j].text);
      if (hit) {
        matchedExam = hit;
        break;
      }
    }

    if (!matchedExam) {
      const topBlock = pd.cleanLines
        .filter((l) => l.topRatio <= 0.45)
        .map((l) => l.text)
        .join(' ');
      if (RE_SO_GD_HCM.test(topBlock) && RE_KY_THI_HSG.test(topBlock)) {
        const prev = examStarts[examStarts.length - 1];
        if (!prev || pd.page - prev.page > 1) {
          matchedExam = { examNum: examStarts.length + 1, rawLabel: 'Sở GD&ĐT TP.HCM' };
        }
      }
    }

    if (matchedExam) {
      const prev = examStarts[examStarts.length - 1];
      // Avoid duplicate split on consecutive page if same exam number with no answer in between
      if (prev && prev.examNum === matchedExam.examNum && pd.page - prev.page <= 3) {
        const pagesBetween = pageData.slice(prev.page - 1, pd.page - 1);
        const sawAnswer = pagesBetween.some((bp) =>
          bp.cleanLines.some((l) => RE_ANSWER_START.test(l.text))
        );
        if (!sawAnswer) continue;
      }

      examStarts.push({
        page: pd.page,
        examNum: matchedExam.examNum,
        rawLabel: matchedExam.rawLabel
      });
    }
  }

  // 4. Detect Answer Starts inside each [pE .. pNext - 1]
  const rows = examStarts.map((startItem, idx) => {
    const pE = startItem.page;
    const pNext = idx + 1 < examStarts.length ? examStarts[idx + 1].page : totalPages + 1;

    let ansPage = null;
    let samePageWarning = false;

    for (let p = pE; p < pNext; p++) {
      const pd = pageData[p - 1];
      if (!pd || pd.isToc) continue;
      const ansLine = pd.cleanLines.find((l) => RE_ANSWER_START.test(l.text));
      if (ansLine) {
        ansPage = p;
        if (p === pE) {
          samePageWarning = true;
        }
        break;
      }
    }

    let examPages = null;
    let answerPages = null;

    if (ansPage && ansPage > pE) {
      examPages = { start: pE, end: ansPage - 1 };
      answerPages = { start: ansPage, end: pNext - 1 };
    } else if (ansPage && ansPage === pE) {
      examPages = { start: pE, end: pE };
      answerPages = { start: pE, end: pNext - 1 };
      samePageWarning = true;
    } else {
      examPages = { start: pE, end: pNext - 1 };
      answerPages = null;
    }

    const orderNum = idx + 1;
    const numLabel = Number.isFinite(startItem.examNum) ? startItem.examNum : orderNum;

    return {
      rowId: `row_${Date.now().toString(36)}_${idx}`,
      existingId: null,
      order: orderNum,
      title: `Đề số ${String(numLabel).padStart(2, '0')}`,
      examStart: examPages.start,
      examEnd: examPages.end,
      ansStart: answerPages ? answerPages.start : '',
      ansEnd: answerPages ? answerPages.end : '',
      samePageWarning,
      status: 'todo',
      score: null,
      note: '',
      doneAt: null
    };
  });

  return {
    cancelled: false,
    rows,
    isLikelyScan,
    avgChars: Math.round(avgChars),
    detectedCount: rows.length
  };
}

// ================= WIZARD MODAL LIFECYCLE =================
function resetPdfSplitterRuntime(destroyPdfDoc = true) {
  if (pdfSplitState.cancelToken) {
    pdfSplitState.cancelToken.cancelled = true;
    pdfSplitState.cancelToken = null;
  }
  pdfSplitState.isScanning = false;

  if (pdfSplitState.thumbObserver) {
    pdfSplitState.thumbObserver.disconnect();
    pdfSplitState.thumbObserver = null;
  }

  pdfSplitState.thumbActiveTasks.forEach((task) => {
    try {
      if (task && typeof task.cancel === 'function') task.cancel();
    } catch (e) {}
  });
  pdfSplitState.thumbActiveTasks.clear();
  pdfSplitState.thumbQueue = [];
  pdfSplitState.thumbPending.clear();
  pdfSplitState.thumbActiveCount = 0;
  pdfSplitState.thumbCache.clear();

  if (pdfSplitState.zoomRenderTask) {
    try {
      pdfSplitState.zoomRenderTask.cancel();
    } catch (e) {}
    pdfSplitState.zoomRenderTask = null;
  }

  if (destroyPdfDoc && pdfSplitState.pdfDoc) {
    try {
      pdfSplitState.pdfDoc.destroy();
    } catch (e) {}
    pdfSplitState.pdfDoc = null;
  }

  const grid = document.getElementById('es-split-thumb-grid');
  if (grid) grid.innerHTML = '';
}

function bindPdfDropzoneEvents() {
  const dropzone = document.getElementById('es-split-dropzone');
  const input = document.getElementById('es-split-file-input');
  if (!dropzone || !input || dropzone.dataset.bound === '1') return;

  dropzone.dataset.bound = '1';

  dropzone.addEventListener('click', () => {
    input.click();
  });

  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      input.click();
    }
  });

  input.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleSplitterFileChosen(file);
    e.target.value = '';
  });

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('is-dragover');
  });

  dropzone.addEventListener('dragleave', (e) => {
    e.preventDefault();
    dropzone.classList.remove('is-dragover');
  });

  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('is-dragover');
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) handleSplitterFileChosen(file);
  });
}

function showPdfSplitStep(stepNum) {
  const step1 = document.getElementById('es-split-step-1');
  const step2 = document.getElementById('es-split-step-2');
  const badge = document.getElementById('es-split-step-badge');
  const btnBack = document.getElementById('es-split-btn-back');
  const btnSave = document.getElementById('es-split-btn-save');
  const footerHint = document.getElementById('es-split-footer-hint');

  if (stepNum === 2) {
    if (step1) step1.classList.add('hidden');
    if (step2) step2.classList.remove('hidden');
    if (badge) badge.textContent = `Bước 2/2 · Rà soát & Chỉnh mốc (${pdfSplitState.pdfMeta?.totalPages || 0} tr)`;
    if (btnBack) btnBack.classList.remove('hidden');
    if (btnSave) btnSave.classList.remove('hidden');
    if (footerHint) {
      footerHint.textContent = pdfSplitState.editingSetId
        ? 'Lưu ý: Tiến độ, điểm số & ghi chú của các đề cũ sẽ được giữ nguyên.'
        : 'File PDF gốc sẽ được lưu cục bộ vào IndexedDB để xem & in ngay.';
    }
  } else {
    if (step2) step2.classList.add('hidden');
    if (step1) step1.classList.remove('hidden');
    if (badge) badge.textContent = 'Bước 1/2 · Chọn PDF';
    if (btnBack) btnBack.classList.add('hidden');
    if (btnSave) btnSave.classList.add('hidden');
    if (footerHint) {
      footerHint.textContent = 'Chọn file PDF chứa nhiều đề để bắt đầu.';
    }
  }
}

function openPdfSplitterModal() {
  const modal = document.getElementById('pdf-splitter-modal');
  if (!modal) return;

  resetPdfSplitterRuntime(true);
  bindPdfDropzoneEvents();

  pdfSplitState.editingSetId = null;
  pdfSplitState.file = null;
  pdfSplitState.pdfMeta = null;
  pdfSplitState.rows = [];
  pdfSplitState.activeRowIndex = 0;
  pdfSplitState.isLikelyScan = false;
  pdfSplitState.scanToolsOpen = false;
  pdfSplitState.needsBlobSave = true;

  document.getElementById('es-split-modal-title').textContent = 'Trình Tách PDF Bộ Đề Thông Minh';
  document.getElementById('es-split-modal-sub').textContent =
    'Tự động nhận diện ranh giới Đề & Đáp án, hỗ trợ lưới thumbnail tải lười & PDF Scan';

  const nameInput = document.getElementById('es-split-set-name');
  const descInput = document.getElementById('es-split-set-desc');
  if (nameInput) nameInput.value = '';
  if (descInput) descInput.value = '';

  const filePill = document.getElementById('es-split-file-pill');
  if (filePill) {
    filePill.classList.add('hidden');
    filePill.innerHTML = '';
  }

  const prog = document.getElementById('es-split-scan-progress');
  if (prog) prog.classList.add('hidden');

  const btnAuto = document.getElementById('es-split-btn-auto');
  const btnManual = document.getElementById('es-split-btn-manual');
  if (btnAuto) btnAuto.disabled = true;
  if (btnManual) btnManual.disabled = true;

  showPdfSplitStep(1);
  modal.classList.remove('hidden');
  ensurePdfJsReady().catch(() => {});
}

async function openEditPdfSplitModal(setId) {
  const sets = typeof window.getVisibleExamSets === 'function' ? window.getVisibleExamSets() : [];
  const set = sets.find((s) => s.id === setId);
  if (!set) return;

  const blobId = set.pdfMeta && set.pdfMeta.blobId ? set.pdfMeta.blobId : '';
  let blobRecord = null;
  if (blobId && window.HsgPdfBlobStore) {
    blobRecord = await window.HsgPdfBlobStore.getBlob(blobId);
  }

  if (!blobRecord || !blobRecord.blob) {
    const wantsReattach = confirm(
      `File PDF gốc của bộ "${set.name}" chưa có trên thiết bị này. Bạn có muốn gắn lại file PDF gốc ngay bây giờ để chỉnh mốc trang không?`
    );
    if (wantsReattach) {
      openReattachPdfDialog(setId, () => {
        openEditPdfSplitModal(setId);
      });
    }
    return;
  }

  const modal = document.getElementById('pdf-splitter-modal');
  if (!modal) return;

  resetPdfSplitterRuntime(true);
  bindPdfDropzoneEvents();

  pdfNotify('Đang mở file PDF từ bộ nhớ máy để chỉnh mốc trang...', 'info');

  try {
    const fileBlob = blobRecord.blob;
    const loaded = await loadPdfDocumentForSplit({
      name: blobRecord.fileName || set.pdfMeta?.fileName || 'Bo_De.pdf',
      size: blobRecord.fileSize || fileBlob.size || 0,
      arrayBuffer: () => fileBlob.arrayBuffer()
    });

    pdfSplitState.editingSetId = set.id;
    pdfSplitState.file = fileBlob;
    pdfSplitState.pdfDoc = loaded.pdfDoc;
    pdfSplitState.pdfMeta = {
      blobId,
      fileName: blobRecord.fileName || set.pdfMeta?.fileName || 'Bo_De.pdf',
      fileSize: blobRecord.fileSize || fileBlob.size || 0,
      totalPages: loaded.pdfDoc.numPages,
      fingerprint: set.pdfMeta?.fingerprint || loaded.pdfMeta.fingerprint
    };
    pdfSplitState.needsBlobSave = false;
    pdfSplitState.isLikelyScan = false;
    pdfSplitState.scanToolsOpen = false;

    const pdfExams = (set.exams || []).filter((e) => e.type === 'pdf');
    pdfSplitState.rows = pdfExams.map((ex, idx) => ({
      rowId: `row_edit_${idx}_${Date.now().toString(36)}`,
      existingId: ex.id,
      order: ex.order || idx + 1,
      title: ex.title || `Đề số ${String(idx + 1).padStart(2, '0')}`,
      examStart: ex.examPages ? ex.examPages.start : '',
      examEnd: ex.examPages ? ex.examPages.end : '',
      ansStart: ex.answerPages ? ex.answerPages.start : '',
      ansEnd: ex.answerPages ? ex.answerPages.end : '',
      samePageWarning: Boolean(
        ex.examPages && ex.answerPages && ex.answerPages.start <= ex.examPages.end
      ),
      status: ex.status || 'todo',
      score: ex.score ?? null,
      note: ex.note || '',
      doneAt: ex.doneAt || null
    }));

    if (pdfSplitState.rows.length === 0) {
      pdfSplitState.rows.push(createEmptySplitterRow(1, loaded.pdfDoc.numPages));
    }
    pdfSplitState.activeRowIndex = 0;

    document.getElementById('es-split-modal-title').textContent = `Chỉnh mốc trang: ${set.name}`;
    document.getElementById('es-split-modal-sub').textContent =
      'Tiến độ, điểm số và ghi chú của từng đề sẽ được giữ nguyên sau khi lưu';

    const nameInput = document.getElementById('es-split-set-name');
    const descInput = document.getElementById('es-split-set-desc');
    if (nameInput) nameInput.value = set.name || '';
    if (descInput) descInput.value = set.description || '';

    updateStep1FilePill(pdfSplitState.pdfMeta);
    const btnAuto = document.getElementById('es-split-btn-auto');
    const btnManual = document.getElementById('es-split-btn-manual');
    if (btnAuto) btnAuto.disabled = false;
    if (btnManual) btnManual.disabled = false;

    modal.classList.remove('hidden');
    enterPdfSplitStep2();
  } catch (err) {
    console.error('openEditPdfSplitModal error:', err);
    pdfNotify(`Không thể đọc file PDF trong máy: ${err.message}`, 'error');
  }
}

function closePdfSplitterModal() {
  closePdfPageZoomModal();
  resetPdfSplitterRuntime(true);
  const modal = document.getElementById('pdf-splitter-modal');
  if (modal) modal.classList.add('hidden');
}

function updateStep1FilePill(meta) {
  const filePill = document.getElementById('es-split-file-pill');
  if (!filePill || !meta) return;
  filePill.innerHTML = `
    <i class="fa-solid fa-circle-check text-emerald-400"></i>
    <span><strong>${pdfEsc(meta.fileName)}</strong> · ${formatBytesMB(meta.fileSize)} · <strong>${meta.totalPages} trang</strong></span>
  `;
  filePill.classList.remove('hidden');
}

async function handleSplitterFileChosen(file) {
  if (!file) return;
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
  if (!isPdf) {
    pdfNotify('Vui lòng chọn đúng file định dạng .pdf!', 'warning');
    return;
  }

  const filePill = document.getElementById('es-split-file-pill');
  const btnAuto = document.getElementById('es-split-btn-auto');
  const btnManual = document.getElementById('es-split-btn-manual');

  if (filePill) {
    filePill.innerHTML = `<i class="fa-solid fa-spinner fa-spin text-indigo-400"></i> <span>Đang đọc file "${pdfEsc(file.name)}" (${formatBytesMB(file.size)})...</span>`;
    filePill.classList.remove('hidden');
  }
  if (btnAuto) btnAuto.disabled = true;
  if (btnManual) btnManual.disabled = true;

  try {
    resetPdfSplitterRuntime(true);
    const loaded = await loadPdfDocumentForSplit(file);
    pdfSplitState.file = loaded.file;
    pdfSplitState.pdfDoc = loaded.pdfDoc;
    pdfSplitState.pdfMeta = loaded.pdfMeta;
    pdfSplitState.needsBlobSave = true;

    const nameInput = document.getElementById('es-split-set-name');
    if (nameInput && !nameInput.value.trim()) {
      nameInput.value = suggestSetNameFromFilename(file.name);
    }

    updateStep1FilePill(loaded.pdfMeta);
    if (btnAuto) btnAuto.disabled = false;
    if (btnManual) btnManual.disabled = false;
    pdfNotify(`Đã nạp PDF (${loaded.pdfMeta.totalPages} trang). Chọn Quét tự động hoặc Tách thủ công.`, 'success');
  } catch (err) {
    console.error('handleSplitterFileChosen error:', err);
    if (filePill) {
      filePill.innerHTML = `<i class="fa-solid fa-triangle-exclamation text-rose-400"></i> <span>Lỗi đọc PDF: ${pdfEsc(err.message)}</span>`;
    }
    pdfNotify(`Không thể mở file PDF: ${err.message}`, 'error');
  }
}

async function startPdfAutoDetect() {
  if (!pdfSplitState.pdfDoc || pdfSplitState.isScanning) return;

  const progWrap = document.getElementById('es-split-scan-progress');
  const progText = document.getElementById('es-split-progress-text');
  const progBar = document.getElementById('es-split-progress-bar');
  const btnAuto = document.getElementById('es-split-btn-auto');
  const btnManual = document.getElementById('es-split-btn-manual');

  const totalPages = pdfSplitState.pdfDoc.numPages || 0;
  const cancelToken = { cancelled: false };
  pdfSplitState.cancelToken = cancelToken;
  pdfSplitState.isScanning = true;

  if (progWrap) progWrap.classList.remove('hidden');
  if (progText) progText.textContent = `Đang phân tích trang 0 / ${totalPages}...`;
  if (progBar) progBar.style.width = '2%';
  if (btnAuto) btnAuto.disabled = true;
  if (btnManual) btnManual.disabled = true;

  try {
    const result = await autoDetectExamBoundaries(
      pdfSplitState.pdfDoc,
      ({ page, total }) => {
        const pct = total > 0 ? Math.round((page / total) * 100) : 0;
        if (progText) progText.textContent = `Đang phân tích trang ${page} / ${total}...`;
        if (progBar) progBar.style.width = `${pct}%`;
      },
      cancelToken
    );

    pdfSplitState.isScanning = false;
    pdfSplitState.cancelToken = null;
    if (progWrap) progWrap.classList.add('hidden');
    if (btnAuto) btnAuto.disabled = false;
    if (btnManual) btnManual.disabled = false;

    if (result.cancelled) {
      pdfNotify('Đã hủy quét tự động.', 'info');
      return;
    }

    pdfSplitState.isLikelyScan = Boolean(result.isLikelyScan);

    if (result.rows.length > 0) {
      // Preserve existing rows' progress if editing an existing set
      if (pdfSplitState.editingSetId && pdfSplitState.rows.length > 0) {
        const prevByOrder = new Map(pdfSplitState.rows.map((r) => [Number(r.order), r]));
        result.rows.forEach((row) => {
          const old = prevByOrder.get(Number(row.order));
          if (old) {
            row.existingId = old.existingId;
            row.status = old.status;
            row.score = old.score;
            row.note = old.note;
            row.doneAt = old.doneAt;
          }
        });
      }
      pdfSplitState.rows = result.rows;
      pdfSplitState.scanToolsOpen = Boolean(result.isLikelyScan);
      pdfNotify(`Đã tự động nhận diện ${result.rows.length} đề thi! Hãy rà soát lại trên thumbnail.`, 'success');
    } else {
      if (!pdfSplitState.rows.length) {
        pdfSplitState.rows = [createEmptySplitterRow(1, totalPages)];
      }
      pdfSplitState.scanToolsOpen = true;
      if (result.isLikelyScan) {
        pdfNotify('File này có vẻ là PDF ảnh Scan (ít text). Đã mở sẵn Công cụ tách nhanh!', 'warning');
      } else {
        pdfNotify('Không dò được mốc "Đề ..." tự động. Hãy dùng Công cụ tách nhanh hoặc chấm trên Thumbnail.', 'warning');
      }
    }

    pdfSplitState.activeRowIndex = 0;
    enterPdfSplitStep2();
  } catch (err) {
    pdfSplitState.isScanning = false;
    pdfSplitState.cancelToken = null;
    if (progWrap) progWrap.classList.add('hidden');
    if (btnAuto) btnAuto.disabled = false;
    if (btnManual) btnManual.disabled = false;
    console.error('startPdfAutoDetect error:', err);
    pdfNotify(`Lỗi khi quét PDF: ${err.message}`, 'error');
  }
}

function cancelPdfAutoDetect() {
  if (pdfSplitState.cancelToken) {
    pdfSplitState.cancelToken.cancelled = true;
  }
}

function skipScanOpenManualSplit() {
  if (!pdfSplitState.pdfDoc) return;
  const totalPages = pdfSplitState.pdfDoc.numPages || 1;
  pdfSplitState.isLikelyScan = true;
  pdfSplitState.scanToolsOpen = true;
  if (!pdfSplitState.rows || pdfSplitState.rows.length === 0) {
    pdfSplitState.rows = [createEmptySplitterRow(1, totalPages)];
  }
  pdfSplitState.activeRowIndex = 0;
  enterPdfSplitStep2();
}

function backToPdfSplitStep1() {
  if (pdfSplitState.thumbObserver) {
    pdfSplitState.thumbObserver.disconnect();
    pdfSplitState.thumbObserver = null;
  }
  pdfSplitState.thumbActiveTasks.forEach((task) => {
    try {
      task.cancel();
    } catch (e) {}
  });
  pdfSplitState.thumbActiveTasks.clear();
  pdfSplitState.thumbQueue = [];
  pdfSplitState.thumbPending.clear();
  pdfSplitState.thumbActiveCount = 0;
  showPdfSplitStep(1);
}

// ================= STEP 2: 2-COLUMN EDITOR & LAZY THUMBNAILS =================
function createEmptySplitterRow(orderNum, totalPages = 1) {
  return {
    rowId: `row_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
    existingId: null,
    order: orderNum,
    title: `Đề số ${String(orderNum).padStart(2, '0')}`,
    examStart: 1,
    examEnd: Math.min(2, totalPages),
    ansStart: '',
    ansEnd: '',
    samePageWarning: false,
    status: 'todo',
    score: null,
    note: '',
    doneAt: null
  };
}

function enterPdfSplitStep2() {
  showPdfSplitStep(2);

  const scanFlag = document.getElementById('es-split-scan-flag');
  if (scanFlag) {
    scanFlag.classList.toggle('hidden', !pdfSplitState.isLikelyScan);
  }

  const toolsEl = document.getElementById('es-split-scan-tools');
  if (toolsEl) {
    toolsEl.classList.toggle('hidden', !pdfSplitState.scanToolsOpen);
  }

  const totalPages = pdfSplitState.pdfMeta?.totalPages || 0;
  const totalLabel = document.getElementById('es-split-total-pages-label');
  if (totalLabel) totalLabel.textContent = `${totalPages} trang`;

  const jumpInput = document.getElementById('es-split-jump-input');
  if (jumpInput) jumpInput.max = String(Math.max(1, totalPages));

  const evenCountInput = document.getElementById('es-even-count');
  if (evenCountInput && totalPages > 0 && pdfSplitState.rows.length <= 1) {
    const suggested = Math.max(1, Math.min(30, Math.floor(totalPages / 6) || 1));
    evenCountInput.value = String(suggested);
  }

  renderSplitterRows();
  buildLazyThumbnailGrid();
  refreshThumbnailBadges();
}

function toggleSplitScanTools() {
  pdfSplitState.scanToolsOpen = !pdfSplitState.scanToolsOpen;
  const toolsEl = document.getElementById('es-split-scan-tools');
  if (toolsEl) toolsEl.classList.toggle('hidden', !pdfSplitState.scanToolsOpen);
}

function analyzeRowIssues(rows, totalPages) {
  const pageExamOwners = new Map();
  const pageAnsOwners = new Map();

  rows.forEach((row, idx) => {
    const eS = parseInt(row.examStart, 10);
    const eE = parseInt(row.examEnd, 10);
    if (Number.isFinite(eS) && Number.isFinite(eE) && eS >= 1 && eE >= eS && eE <= totalPages) {
      for (let p = eS; p <= eE; p++) {
        if (!pageExamOwners.has(p)) pageExamOwners.set(p, []);
        pageExamOwners.get(p).push(idx);
      }
    }
    const aS = parseInt(row.ansStart, 10);
    const aE = parseInt(row.ansEnd, 10);
    if (Number.isFinite(aS) && Number.isFinite(aE) && aS >= 1 && aE >= aS && aE <= totalPages) {
      for (let p = aS; p <= aE; p++) {
        if (!pageAnsOwners.has(p)) pageAnsOwners.set(p, []);
        pageAnsOwners.get(p).push(idx);
      }
    }
  });

  return rows.map((row, idx) => {
    const issues = [];
    const eS = parseInt(row.examStart, 10);
    const eE = parseInt(row.examEnd, 10);
    const hasAStart = String(row.ansStart ?? '').trim() !== '';
    const hasAEnd = String(row.ansEnd ?? '').trim() !== '';
    const aS = parseInt(row.ansStart, 10);
    const aE = parseInt(row.ansEnd, 10);

    if (!Number.isFinite(eS) || !Number.isFinite(eE) || eS < 1 || eE < eS || eE > totalPages) {
      issues.push('Trang Đề không hợp lệ');
    } else {
      let overlapOther = false;
      for (let p = eS; p <= eE; p++) {
        if ((pageExamOwners.get(p) || []).length > 1) {
          overlapOther = true;
          break;
        }
      }
      if (overlapOther) issues.push('Trùng trang Đề');
    }

    if (hasAStart || hasAEnd) {
      if (!Number.isFinite(aS) || !Number.isFinite(aE) || aS < 1 || aE < aS || aE > totalPages) {
        issues.push('Trang Đáp án không hợp lệ');
      } else {
        if (Number.isFinite(eS) && Number.isFinite(eE) && aS <= eE && aE >= eS) {
          issues.push('Đề & Đáp án chung trang');
        }
        let overlapAns = false;
        for (let p = aS; p <= aE; p++) {
          if ((pageAnsOwners.get(p) || []).length > 1) {
            overlapAns = true;
            break;
          }
        }
        if (overlapAns) issues.push('Trùng trang Đáp án');
      }
    } else if (row.samePageWarning) {
      issues.push('Cần kiểm tra cùng trang');
    }

    return issues;
  });
}

function updateActiveRowHeaderLabel() {
  const lbl = document.getElementById('es-split-active-row-label');
  if (!lbl) return;
  const row = pdfSplitState.rows[pdfSplitState.activeRowIndex];
  if (!row) {
    lbl.textContent = 'Chưa chọn';
  } else {
    lbl.textContent = `${row.title || `Đề ${pdfSplitState.activeRowIndex + 1}`}`;
  }
}

function renderSplitterRows() {
  const container = document.getElementById('es-split-rows-container');
  const summaryPill = document.getElementById('es-split-summary-pill');
  if (!container) return;

  const totalPages = pdfSplitState.pdfMeta?.totalPages || 0;
  const rows = pdfSplitState.rows;
  if (pdfSplitState.activeRowIndex >= rows.length) {
    pdfSplitState.activeRowIndex = Math.max(0, rows.length - 1);
  }

  if (summaryPill) {
    summaryPill.textContent = `${rows.length} đề · ${totalPages} trang`;
  }
  updateActiveRowHeaderLabel();

  if (rows.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p class="text-xs">Chưa có dòng đề nào. Bấm <strong>"+ Thêm đề"</strong> hoặc dùng <strong>Công cụ tách nhanh</strong> ở trên.</p>
      </div>
    `;
    return;
  }

  const allIssues = analyzeRowIssues(rows, totalPages);

  container.innerHTML = rows
    .map((row, idx) => {
      const isActive = idx === pdfSplitState.activeRowIndex;
      const eS = parseInt(row.examStart, 10);
      const eE = parseInt(row.examEnd, 10);
      const eCount = Number.isFinite(eS) && Number.isFinite(eE) && eE >= eS ? eE - eS + 1 : 0;

      const aS = parseInt(row.ansStart, 10);
      const aE = parseInt(row.ansEnd, 10);
      const aCount = Number.isFinite(aS) && Number.isFinite(aE) && aE >= aS ? aE - aS + 1 : 0;

      const issues = allIssues[idx] || [];
      const hasIssues = issues.length > 0;

      return `
        <div class="es-split-row ${isActive ? 'is-active' : ''} ${hasIssues ? 'has-warning' : ''}"
             data-row-idx="${idx}"
             onclick="selectSplitterRow(${idx})">
          <div class="es-split-row-head">
            <span class="es-order-pill">Đề ${String(idx + 1).padStart(2, '0')}</span>
            <input
              type="text"
              class="es-split-title-input"
              value="${pdfEsc(row.title)}"
              onclick="event.stopPropagation(); selectSplitterRow(${idx})"
              oninput="onSplitterRowFieldChange(${idx}, 'title', this.value)"
              placeholder="Tên đề..."
            />
            <div class="es-split-row-btns" onclick="event.stopPropagation()">
              <button type="button" onclick="jumpToThumbnailPage(${eS || 1})" class="btn-ghost btn-sm" title="Nhảy thumbnail tới trang đầu đề">
                <i class="fa-solid fa-crosshairs"></i>
              </button>
              <button type="button" onclick="insertSplitterRowAfter(${idx})" class="btn-ghost btn-sm accent-outline" title="Chèn thêm đề ngay sau dòng này">
                <i class="fa-solid fa-plus"></i>
              </button>
              <button type="button" onclick="deleteSplitterRow(${idx})" class="btn-danger btn-sm" title="Xóa dòng đề này">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </div>

          <div class="es-split-ranges" onclick="event.stopPropagation(); selectSplitterRow(${idx})">
            <div class="es-split-range-group">
              <span class="es-range-lbl exam">Đề <strong id="es-row-ecount-${idx}">${eCount > 0 ? `${eCount} tr` : '--'}</strong></span>
              <input type="number" min="1" max="${totalPages}" value="${pdfEsc(row.examStart)}" placeholder="Từ"
                     oninput="onSplitterRowFieldChange(${idx}, 'examStart', this.value)" />
              <span>–</span>
              <input type="number" min="1" max="${totalPages}" value="${pdfEsc(row.examEnd)}" placeholder="Đến"
                     oninput="onSplitterRowFieldChange(${idx}, 'examEnd', this.value)" />
            </div>

            <div class="es-split-range-group">
              <span class="es-range-lbl ans">Đ.án <strong id="es-row-acount-${idx}">${aCount > 0 ? `${aCount} tr` : 'trống'}</strong></span>
              <input type="number" min="1" max="${totalPages}" value="${pdfEsc(row.ansStart)}" placeholder="Từ"
                     oninput="onSplitterRowFieldChange(${idx}, 'ansStart', this.value)" />
              <span>–</span>
              <input type="number" min="1" max="${totalPages}" value="${pdfEsc(row.ansEnd)}" placeholder="Đến"
                     oninput="onSplitterRowFieldChange(${idx}, 'ansEnd', this.value)" />
            </div>
          </div>

          <div id="es-row-warn-${idx}" class="es-split-row-warn ${hasIssues ? '' : 'hidden'}">
            <i class="fa-solid fa-triangle-exclamation"></i>
            <span>${pdfEsc(issues.join(' · '))}</span>
          </div>
        </div>
      `;
    })
    .join('');
}

function selectSplitterRow(idx) {
  if (idx < 0 || idx >= pdfSplitState.rows.length) return;
  if (pdfSplitState.activeRowIndex === idx) return;
  pdfSplitState.activeRowIndex = idx;

  document.querySelectorAll('#es-split-rows-container .es-split-row').forEach((el) => {
    el.classList.toggle('is-active', Number(el.dataset.rowIdx) === idx);
  });
  updateActiveRowHeaderLabel();
}

function onSplitterRowFieldChange(idx, field, value) {
  const row = pdfSplitState.rows[idx];
  if (!row) return;
  row[field] = field === 'title' ? value : value === '' ? '' : parseInt(value, 10) || '';
  if (field !== 'title') {
    row.samePageWarning = false;
  }

  if (field === 'title') {
    if (idx === pdfSplitState.activeRowIndex) updateActiveRowHeaderLabel();
    return;
  }

  const totalPages = pdfSplitState.pdfMeta?.totalPages || 0;
  const allIssues = analyzeRowIssues(pdfSplitState.rows, totalPages);

  pdfSplitState.rows.forEach((r, rIdx) => {
    const eS = parseInt(r.examStart, 10);
    const eE = parseInt(r.examEnd, 10);
    const eCount = Number.isFinite(eS) && Number.isFinite(eE) && eE >= eS ? eE - eS + 1 : 0;
    const eEl = document.getElementById(`es-row-ecount-${rIdx}`);
    if (eEl) eEl.textContent = eCount > 0 ? `${eCount} tr` : '--';

    const aS = parseInt(r.ansStart, 10);
    const aE = parseInt(r.ansEnd, 10);
    const aCount = Number.isFinite(aS) && Number.isFinite(aE) && aE >= aS ? aE - aS + 1 : 0;
    const aEl = document.getElementById(`es-row-acount-${rIdx}`);
    if (aEl) aEl.textContent = aCount > 0 ? `${aCount} tr` : 'trống';

    const issues = allIssues[rIdx] || [];
    const warnEl = document.getElementById(`es-row-warn-${rIdx}`);
    const rowEl = document.querySelector(`#es-split-rows-container .es-split-row[data-row-idx="${rIdx}"]`);
    if (warnEl) {
      warnEl.classList.toggle('hidden', issues.length === 0);
      const span = warnEl.querySelector('span');
      if (span) span.textContent = issues.join(' · ');
    }
    if (rowEl) {
      rowEl.classList.toggle('has-warning', issues.length > 0);
    }
  });

  refreshThumbnailBadges();
}

function addSplitterRow() {
  const totalPages = pdfSplitState.pdfMeta?.totalPages || 1;
  const rows = pdfSplitState.rows;
  const last = rows[rows.length - 1];
  const lastEnd = last
    ? Math.max(parseInt(last.ansEnd, 10) || 0, parseInt(last.examEnd, 10) || 0)
    : 0;
  const nextStart = Math.min(totalPages, lastEnd + 1);
  const nextOrder = rows.length + 1;
  rows.push({
    rowId: `row_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
    existingId: null,
    order: nextOrder,
    title: `Đề số ${String(nextOrder).padStart(2, '0')}`,
    examStart: nextStart,
    examEnd: Math.min(totalPages, nextStart + 1),
    ansStart: '',
    ansEnd: '',
    samePageWarning: false,
    status: 'todo',
    score: null,
    note: '',
    doneAt: null
  });
  pdfSplitState.activeRowIndex = rows.length - 1;
  renderSplitterRows();
  refreshThumbnailBadges();
}

function insertSplitterRowAfter(idx) {
  const totalPages = pdfSplitState.pdfMeta?.totalPages || 1;
  const cur = pdfSplitState.rows[idx];
  const refEnd = cur
    ? Math.max(parseInt(cur.ansEnd, 10) || 0, parseInt(cur.examEnd, 10) || 0)
    : 0;
  const nextStart = Math.min(totalPages, Math.max(1, refEnd + 1));
  const newOrder = idx + 2;
  const newRow = {
    rowId: `row_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
    existingId: null,
    order: newOrder,
    title: `Đề bổ sung ${String(newOrder).padStart(2, '0')}`,
    examStart: nextStart,
    examEnd: nextStart,
    ansStart: '',
    ansEnd: '',
    samePageWarning: false,
    status: 'todo',
    score: null,
    note: '',
    doneAt: null
  };
  pdfSplitState.rows.splice(idx + 1, 0, newRow);
  pdfSplitState.rows.forEach((r, i) => {
    r.order = i + 1;
  });
  pdfSplitState.activeRowIndex = idx + 1;
  renderSplitterRows();
  refreshThumbnailBadges();
}

function deleteSplitterRow(idx) {
  if (pdfSplitState.rows.length <= 1) {
    pdfNotify('Bộ đề cần giữ lại ít nhất 1 dòng đề.', 'warning');
    return;
  }
  pdfSplitState.rows.splice(idx, 1);
  pdfSplitState.rows.forEach((r, i) => {
    r.order = i + 1;
  });
  if (pdfSplitState.activeRowIndex >= pdfSplitState.rows.length) {
    pdfSplitState.activeRowIndex = Math.max(0, pdfSplitState.rows.length - 1);
  }
  renderSplitterRows();
  refreshThumbnailBadges();
}

// ================= SCAN / BATCH QUICK SPLIT TOOLS =================
function applyEvenPageSplit() {
  const totalPages = pdfSplitState.pdfMeta?.totalPages || 0;
  if (!totalPages) return;

  const startPage = Math.max(1, parseInt(document.getElementById('es-even-start')?.value || '1', 10) || 1);
  const count = Math.max(1, parseInt(document.getElementById('es-even-count')?.value || '1', 10) || 1);
  const examLen = Math.max(1, parseInt(document.getElementById('es-even-exam-len')?.value || '2', 10) || 2);
  const ansLen = Math.max(0, parseInt(document.getElementById('es-even-ans-len')?.value || '0', 10) || 0);

  if (startPage > totalPages) {
    pdfNotify(`Trang bắt đầu (${startPage}) vượt quá tổng số trang (${totalPages}).`, 'warning');
    return;
  }

  const prevByOrder = new Map(pdfSplitState.rows.map((r, i) => [i + 1, r]));
  const newRows = [];
  let cursor = startPage;

  for (let i = 0; i < count; i++) {
    if (cursor > totalPages) break;
    const eStart = cursor;
    const eEnd = Math.min(totalPages, eStart + examLen - 1);
    cursor = eEnd + 1;

    let aStart = '';
    let aEnd = '';
    if (ansLen > 0 && cursor <= totalPages) {
      aStart = cursor;
      aEnd = Math.min(totalPages, aStart + ansLen - 1);
      cursor = aEnd + 1;
    }

    const old = prevByOrder.get(i + 1);
    newRows.push({
      rowId: `row_even_${i}_${Date.now().toString(36)}`,
      existingId: old ? old.existingId : null,
      order: i + 1,
      title: `Đề số ${String(i + 1).padStart(2, '0')}`,
      examStart: eStart,
      examEnd: eEnd,
      ansStart: aStart,
      ansEnd: aEnd,
      samePageWarning: false,
      status: old ? old.status : 'todo',
      score: old ? old.score : null,
      note: old ? old.note : '',
      doneAt: old ? old.doneAt : null
    });
  }

  pdfSplitState.rows = newRows;
  pdfSplitState.activeRowIndex = 0;
  renderSplitterRows();
  refreshThumbnailBadges();
  pdfNotify(`Đã chia đều thành ${newRows.length} đề (từ trang ${startPage}).`, 'success');
}

function applyBulkRangeList() {
  const totalPages = pdfSplitState.pdfMeta?.totalPages || 0;
  const raw = document.getElementById('es-bulk-ranges-input')?.value || '';
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    pdfNotify('Hãy nhập ít nhất 1 dòng dạng "1-2 | 3-6" hoặc "1-2".', 'warning');
    return;
  }

  const prevByOrder = new Map(pdfSplitState.rows.map((r, i) => [i + 1, r]));
  const parsedRows = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const parts = line.split(/[|,;]/).map((s) => s.trim());
    const examMatch = (parts[0] || '').match(/(\d+)\s*(?:[-–to]+\s*(\d+))?/i);
    if (!examMatch) {
      pdfNotify(`Dòng ${i + 1} không đúng định dạng ("${line}"). Ví dụ đúng: 1-2 | 3-6`, 'error');
      return;
    }
    const eStart = parseInt(examMatch[1], 10);
    const eEnd = examMatch[2] ? parseInt(examMatch[2], 10) : eStart;

    let aStart = '';
    let aEnd = '';
    if (parts[1]) {
      const ansMatch = parts[1].match(/(\d+)\s*(?:[-–to]+\s*(\d+))?/i);
      if (!ansMatch) {
        pdfNotify(`Phần đáp án dòng ${i + 1} không hợp lệ ("${parts[1]}").`, 'error');
        return;
      }
      aStart = parseInt(ansMatch[1], 10);
      aEnd = ansMatch[2] ? parseInt(ansMatch[2], 10) : aStart;
    }

    const old = prevByOrder.get(i + 1);
    parsedRows.push({
      rowId: `row_bulk_${i}_${Date.now().toString(36)}`,
      existingId: old ? old.existingId : null,
      order: i + 1,
      title: `Đề số ${String(i + 1).padStart(2, '0')}`,
      examStart: Math.min(totalPages || eStart, eStart),
      examEnd: Math.min(totalPages || eEnd, eEnd),
      ansStart: aStart,
      ansEnd: aEnd,
      samePageWarning: false,
      status: old ? old.status : 'todo',
      score: old ? old.score : null,
      note: old ? old.note : '',
      doneAt: old ? old.doneAt : null
    });
  }

  pdfSplitState.rows = parsedRows;
  pdfSplitState.activeRowIndex = 0;
  renderSplitterRows();
  refreshThumbnailBadges();
  pdfNotify(`Đã nạp ${parsedRows.length} đề từ danh sách khoảng trang.`, 'success');
}

// ================= LAZY THUMBNAIL GRID (INTERSECTION OBSERVER) =================
function buildLazyThumbnailGrid() {
  const grid = document.getElementById('es-split-thumb-grid');
  if (!grid || !pdfSplitState.pdfDoc) return;

  if (pdfSplitState.thumbObserver) {
    pdfSplitState.thumbObserver.disconnect();
    pdfSplitState.thumbObserver = null;
  }
  pdfSplitState.thumbActiveTasks.forEach((task) => {
    try {
      task.cancel();
    } catch (e) {}
  });
  pdfSplitState.thumbActiveTasks.clear();
  pdfSplitState.thumbQueue = [];
  pdfSplitState.thumbPending.clear();
  pdfSplitState.thumbActiveCount = 0;

  const totalPages = pdfSplitState.pdfDoc.numPages || 0;
  const fragment = document.createDocumentFragment();

  for (let p = 1; p <= totalPages; p++) {
    const card = document.createElement('div');
    card.className = 'es-thumb-card';
    card.dataset.page = String(p);
    card.innerHTML = `
      <div class="es-thumb-top">
        <span class="es-thumb-pnum">Tr. ${p}</span>
        <span class="es-thumb-role-badge" id="es-thumb-badge-${p}"></span>
        <button type="button" class="es-thumb-zoom-btn" onclick="openPdfPageZoomModal(${p})" title="Xem phóng to trang ${p}">
          <i class="fa-solid fa-magnifying-glass-plus"></i>
        </button>
      </div>
      <div class="es-thumb-media" onclick="openPdfPageZoomModal(${p})" title="Bấm để xem phóng to trang ${p}">
        <div class="es-thumb-placeholder" id="es-thumb-ph-${p}">
          <i class="fa-regular fa-file-pdf"></i>
          <span>Trang ${p}</span>
        </div>
        <img class="es-thumb-img hidden" id="es-thumb-img-${p}" alt="Trang ${p}" />
      </div>
      <div class="es-thumb-actions">
        <button type="button" onclick="markThumbnailPage(${p}, 'exam')" class="es-thumb-mark-btn exam" title="Đặt trang ${p} làm Đầu Đề cho hàng đang chọn">
          Đầu Đề
        </button>
        <button type="button" onclick="markThumbnailPage(${p}, 'answer')" class="es-thumb-mark-btn ans" title="Đặt trang ${p} làm Đầu Đáp án cho hàng đang chọn">
          Đầu Đ.án
        </button>
      </div>
    `;
    fragment.appendChild(card);
  }

  grid.innerHTML = '';
  grid.appendChild(fragment);

  if (typeof IntersectionObserver !== 'undefined') {
    pdfSplitState.thumbObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const p = parseInt(entry.target.dataset.page || '0', 10);
          if (!p) return;
          if (entry.isIntersecting) {
            enqueueThumbnailRender(p);
          } else {
            cancelOffscreenThumbnail(p);
          }
        });
      },
      {
        root: grid,
        rootMargin: '280px 0px',
        threshold: 0.01
      }
    );

    grid.querySelectorAll('.es-thumb-card').forEach((card) => {
      pdfSplitState.thumbObserver.observe(card);
    });
  } else {
    const limit = Math.min(totalPages, 24);
    for (let p = 1; p <= limit; p++) enqueueThumbnailRender(p);
  }
}

function setThumbnailCache(pageNum, dataUrl) {
  const cache = pdfSplitState.thumbCache;
  if (cache.has(pageNum)) cache.delete(pageNum);
  cache.set(pageNum, dataUrl);

  while (cache.size > MAX_THUMB_CACHE) {
    const oldestKey = cache.keys().next().value;
    cache.delete(oldestKey);
    const imgEl = document.getElementById(`es-thumb-img-${oldestKey}`);
    const phEl = document.getElementById(`es-thumb-ph-${oldestKey}`);
    if (imgEl) {
      imgEl.removeAttribute('src');
      imgEl.classList.add('hidden');
    }
    if (phEl) phEl.classList.remove('hidden');
  }
}

function enqueueThumbnailRender(pageNum) {
  const imgEl = document.getElementById(`es-thumb-img-${pageNum}`);
  const phEl = document.getElementById(`es-thumb-ph-${pageNum}`);

  if (pdfSplitState.thumbCache.has(pageNum)) {
    const dataUrl = pdfSplitState.thumbCache.get(pageNum);
    pdfSplitState.thumbCache.delete(pageNum);
    pdfSplitState.thumbCache.set(pageNum, dataUrl);
    if (imgEl && imgEl.getAttribute('src') !== dataUrl) {
      imgEl.src = dataUrl;
      imgEl.classList.remove('hidden');
    }
    if (phEl) phEl.classList.add('hidden');
    return;
  }

  if (pdfSplitState.thumbPending.has(pageNum)) return;
  pdfSplitState.thumbPending.add(pageNum);
  pdfSplitState.thumbQueue.push(pageNum);
  pumpThumbnailQueue();
}

function cancelOffscreenThumbnail(pageNum) {
  const qIdx = pdfSplitState.thumbQueue.indexOf(pageNum);
  if (qIdx >= 0) {
    pdfSplitState.thumbQueue.splice(qIdx, 1);
    pdfSplitState.thumbPending.delete(pageNum);
  }
  const activeTask = pdfSplitState.thumbActiveTasks.get(pageNum);
  if (activeTask && typeof activeTask.cancel === 'function') {
    try {
      activeTask.cancel();
    } catch (e) {}
  }
}

async function pumpThumbnailQueue() {
  if (!pdfSplitState.pdfDoc) return;
  while (
    pdfSplitState.thumbActiveCount < THUMB_CONCURRENCY &&
    pdfSplitState.thumbQueue.length > 0
  ) {
    const pageNum = pdfSplitState.thumbQueue.shift();
    if (!pdfSplitState.pdfDoc) break;

    pdfSplitState.thumbActiveCount++;
    renderSingleThumbnail(pageNum).finally(() => {
      pdfSplitState.thumbPending.delete(pageNum);
      pdfSplitState.thumbActiveTasks.delete(pageNum);
      pdfSplitState.thumbActiveCount--;
      pumpThumbnailQueue();
    });
  }
}

async function renderSingleThumbnail(pageNum) {
  if (!pdfSplitState.pdfDoc) return;
  let canvas = null;
  let page = null;
  try {
    page = await pdfSplitState.pdfDoc.getPage(pageNum);
    if (!pdfSplitState.pdfDoc) return;

    const viewport = page.getViewport({ scale: 0.28 });
    canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d', { alpha: false });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const renderTask = page.render({ canvasContext: ctx, viewport });
    pdfSplitState.thumbActiveTasks.set(pageNum, renderTask);
    await renderTask.promise;

    const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
    setThumbnailCache(pageNum, dataUrl);

    const imgEl = document.getElementById(`es-thumb-img-${pageNum}`);
    const phEl = document.getElementById(`es-thumb-ph-${pageNum}`);
    if (imgEl) {
      imgEl.src = dataUrl;
      imgEl.classList.remove('hidden');
    }
    if (phEl) phEl.classList.add('hidden');
  } catch (err) {
    if (err && err.name !== 'RenderingCancelledException') {
      // Ignore expected cancellation when scrolling fast
    }
  } finally {
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
      canvas = null;
    }
    if (page && typeof page.cleanup === 'function') {
      try {
        page.cleanup();
      } catch (e) {}
    }
  }
}

function refreshThumbnailBadges() {
  const totalPages = pdfSplitState.pdfMeta?.totalPages || 0;
  const rows = pdfSplitState.rows;

  const pageMeta = new Map();
  rows.forEach((row, idx) => {
    const orderLabel = String(idx + 1).padStart(2, '0');
    const eS = parseInt(row.examStart, 10);
    const eE = parseInt(row.examEnd, 10);
    const aS = parseInt(row.ansStart, 10);
    const aE = parseInt(row.ansEnd, 10);

    if (Number.isFinite(eS) && eS >= 1 && eS <= totalPages) {
      const end = Number.isFinite(eE) && eE >= eS ? Math.min(totalPages, eE) : eS;
      for (let p = eS; p <= end; p++) {
        if (!pageMeta.has(p)) pageMeta.set(p, { role: '', label: '' });
        const cur = pageMeta.get(p);
        if (p === eS) {
          cur.role = 'exam-start';
          cur.label = `Đầu Đề ${orderLabel}`;
        } else if (!cur.role) {
          cur.role = 'exam-body';
          cur.label = `Đề ${orderLabel}`;
        }
      }
    }

    if (Number.isFinite(aS) && aS >= 1 && aS <= totalPages) {
      const end = Number.isFinite(aE) && aE >= aS ? Math.min(totalPages, aE) : aS;
      for (let p = aS; p <= end; p++) {
        if (!pageMeta.has(p)) pageMeta.set(p, { role: '', label: '' });
        const cur = pageMeta.get(p);
        if (p === aS) {
          cur.role = cur.role === 'exam-start' ? 'both-start' : 'ans-start';
          cur.label = cur.role === 'both-start' ? `Đề+Đ.án ${orderLabel}` : `Đầu Đ.án ${orderLabel}`;
        } else if (!cur.role) {
          cur.role = 'ans-body';
          cur.label = `Đ.án ${orderLabel}`;
        }
      }
    }
  });

  for (let p = 1; p <= totalPages; p++) {
    const card = document.querySelector(`#es-split-thumb-grid .es-thumb-card[data-page="${p}"]`);
    const badge = document.getElementById(`es-thumb-badge-${p}`);
    if (!card || !badge) continue;
    const info = pageMeta.get(p);

    card.classList.remove('is-exam-start', 'is-ans-start', 'is-exam-body', 'is-ans-body', 'is-both-start');
    if (info && info.role) {
      card.classList.add(`is-${info.role}`);
      badge.textContent = info.label;
      badge.className = `es-thumb-role-badge role-${info.role}`;
    } else {
      badge.textContent = '';
      badge.className = 'es-thumb-role-badge';
    }
  }
}

function jumpToThumbnailPage(pageNum) {
  const totalPages = pdfSplitState.pdfMeta?.totalPages || 1;
  const target = Math.max(1, Math.min(totalPages, parseInt(pageNum, 10) || 1));
  const card = document.querySelector(`#es-split-thumb-grid .es-thumb-card[data-page="${target}"]`);
  if (card) {
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card.classList.add('is-flash');
    setTimeout(() => card.classList.remove('is-flash'), 1100);
  }
}

function jumpToThumbnailPageInput() {
  const input = document.getElementById('es-split-jump-input');
  if (!input) return;
  const val = parseInt(input.value, 10);
  if (!Number.isFinite(val)) return;
  jumpToThumbnailPage(val);
}

function markThumbnailPage(pageNum, role) {
  const rows = pdfSplitState.rows;
  if (!rows.length) return;
  const idx = Math.max(0, Math.min(rows.length - 1, pdfSplitState.activeRowIndex));
  const row = rows[idx];
  const prev = idx > 0 ? rows[idx - 1] : null;
  const next = idx + 1 < rows.length ? rows[idx + 1] : null;
  const totalPages = pdfSplitState.pdfMeta?.totalPages || pageNum;

  if (role === 'exam') {
    row.examStart = pageNum;
    row.samePageWarning = false;

    if (prev && pageNum > 1) {
      const pAnsStart = parseInt(prev.ansStart, 10);
      const pExamStart = parseInt(prev.examStart, 10);
      if (Number.isFinite(pAnsStart) && pAnsStart < pageNum) {
        prev.ansEnd = pageNum - 1;
      } else if (Number.isFinite(pExamStart) && pExamStart < pageNum) {
        prev.examEnd = pageNum - 1;
      }
    }

    const curAnsStart = parseInt(row.ansStart, 10);
    const curExamEnd = parseInt(row.examEnd, 10);
    const nextExamStart = next ? parseInt(next.examStart, 10) : NaN;
    if (Number.isFinite(curAnsStart) && curAnsStart > pageNum) {
      row.examEnd = curAnsStart - 1;
    } else if (!Number.isFinite(curExamEnd) || curExamEnd < pageNum) {
      row.examEnd = Number.isFinite(nextExamStart) && nextExamStart > pageNum
        ? nextExamStart - 1
        : Math.min(totalPages, pageNum);
    }

    pdfNotify(`Đã đặt trang ${pageNum} làm Đầu Đề cho "${row.title}".`, 'success');
  } else if (role === 'answer') {
    row.ansStart = pageNum;
    const curExamStart = parseInt(row.examStart, 10);
    if (Number.isFinite(curExamStart) && pageNum > curExamStart) {
      row.examEnd = pageNum - 1;
      row.samePageWarning = false;
    } else if (Number.isFinite(curExamStart) && pageNum === curExamStart) {
      row.samePageWarning = true;
    }

    const nextExamStart = next ? parseInt(next.examStart, 10) : NaN;
    const curAnsEnd = parseInt(row.ansEnd, 10);
    if (Number.isFinite(nextExamStart) && nextExamStart > pageNum) {
      row.ansEnd = nextExamStart - 1;
    } else if (!Number.isFinite(curAnsEnd) || curAnsEnd < pageNum) {
      row.ansEnd = pageNum;
    }

    pdfNotify(`Đã đặt trang ${pageNum} làm Đầu Đáp án cho "${row.title}".`, 'success');
  }

  renderSplitterRows();
  refreshThumbnailBadges();
}

// ================= ZOOM PAGE PREVIEW MODAL =================
async function openPdfPageZoomModal(pageNum) {
  const modal = document.getElementById('pdf-page-zoom-modal');
  if (!modal || !pdfSplitState.pdfDoc) return;

  const totalPages = pdfSplitState.pdfDoc.numPages || 1;
  const p = Math.max(1, Math.min(totalPages, parseInt(pageNum, 10) || 1));
  pdfSplitState.zoomPage = p;

  const titleEl = document.getElementById('es-zoom-modal-title');
  const subEl = document.getElementById('es-zoom-modal-sub');
  const prevBtn = document.getElementById('es-zoom-prev-btn');
  const nextBtn = document.getElementById('es-zoom-next-btn');
  const activeRow = pdfSplitState.rows[pdfSplitState.activeRowIndex];

  if (titleEl) titleEl.textContent = `Xem phóng to Trang ${p} / ${totalPages}`;
  if (subEl) {
    subEl.textContent = activeRow
      ? `Hàng đang chọn: ${activeRow.title} · Bấm nút bên dưới để gán nhanh`
      : 'Kiểm tra nội dung trang trước khi gán ranh giới';
  }
  if (prevBtn) prevBtn.disabled = p <= 1;
  if (nextBtn) nextBtn.disabled = p >= totalPages;

  modal.classList.remove('hidden');

  if (pdfSplitState.zoomRenderTask) {
    try {
      pdfSplitState.zoomRenderTask.cancel();
    } catch (e) {}
    pdfSplitState.zoomRenderTask = null;
  }

  let page = null;
  try {
    page = await pdfSplitState.pdfDoc.getPage(p);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.8);
    const viewport = page.getViewport({ scale: 1.35 * dpr });
    const cssViewport = page.getViewport({ scale: 1.35 });
    const canvas = document.getElementById('es-zoom-canvas');
    if (!canvas) return;

    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    canvas.style.width = `${Math.floor(cssViewport.width)}px`;
    canvas.style.maxWidth = '100%';
    canvas.style.height = 'auto';

    const ctx = canvas.getContext('2d', { alpha: false });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const task = page.render({ canvasContext: ctx, viewport });
    pdfSplitState.zoomRenderTask = task;
    await task.promise;
    pdfSplitState.zoomRenderTask = null;
  } catch (err) {
    if (err && err.name !== 'RenderingCancelledException') {
      pdfNotify(`Không thể hiển thị trang ${p}: ${err.message}`, 'error');
    }
  } finally {
    if (page && typeof page.cleanup === 'function') {
      try {
        page.cleanup();
      } catch (e) {}
    }
  }
}

function navigateZoomPreviewPage(delta) {
  if (!pdfSplitState.pdfDoc) return;
  const totalPages = pdfSplitState.pdfDoc.numPages || 1;
  const nextPage = Math.max(1, Math.min(totalPages, pdfSplitState.zoomPage + delta));
  if (nextPage !== pdfSplitState.zoomPage) {
    openPdfPageZoomModal(nextPage);
  }
}

function markZoomedPageAs(role) {
  markThumbnailPage(pdfSplitState.zoomPage, role);
  closePdfPageZoomModal();
}

function closePdfPageZoomModal() {
  if (pdfSplitState.zoomRenderTask) {
    try {
      pdfSplitState.zoomRenderTask.cancel();
    } catch (e) {}
    pdfSplitState.zoomRenderTask = null;
  }
  const modal = document.getElementById('pdf-page-zoom-modal');
  if (modal) modal.classList.add('hidden');
}

// ================= STEP 3: VALIDATE & COMMIT TO INDEXEDDB + STORE =================
async function commitPdfSplitSet() {
  if (!pdfSplitState.pdfMeta) {
    pdfNotify('Chưa có file PDF hợp lệ.', 'error');
    return;
  }

  const name = (document.getElementById('es-split-set-name')?.value || '').trim();
  const description = (document.getElementById('es-split-set-desc')?.value || '').trim();
  if (!name) {
    pdfNotify('Vui lòng nhập Tên Bộ Đề!', 'warning');
    document.getElementById('es-split-set-name')?.focus();
    return;
  }

  const rows = pdfSplitState.rows;
  if (!Array.isArray(rows) || rows.length === 0) {
    pdfNotify('Cần có ít nhất 1 đề thi trong bảng tách.', 'warning');
    return;
  }

  const totalPages = pdfSplitState.pdfMeta.totalPages || 0;
  const hardErrors = [];
  const warnings = [];
  const examOwner = new Map();

  const preparedExams = [];

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const label = r.title?.trim() || `Đề số ${String(i + 1).padStart(2, '0')}`;
    const eS = parseInt(r.examStart, 10);
    const eE = parseInt(r.examEnd, 10);

    if (!Number.isFinite(eS) || !Number.isFinite(eE) || eS < 1 || eE < eS || eE > totalPages) {
      hardErrors.push(`${label}: khoảng trang Đề không hợp lệ (${r.examStart}–${r.examEnd}, tổng ${totalPages} tr).`);
      continue;
    }

    for (let p = eS; p <= eE; p++) {
      if (examOwner.has(p)) {
        warnings.push(`Trang ${p} bị trùng phần Đề giữa "${examOwner.get(p)}" và "${label}".`);
      } else {
        examOwner.set(p, label);
      }
    }

    const hasAStart = String(r.ansStart ?? '').trim() !== '';
    const hasAEnd = String(r.ansEnd ?? '').trim() !== '';
    let answerPages = null;

    if (hasAStart || hasAEnd) {
      const aS = parseInt(r.ansStart, 10);
      const aE = parseInt(r.ansEnd, 10);
      if (!Number.isFinite(aS) || !Number.isFinite(aE) || aS < 1 || aE < aS || aE > totalPages) {
        hardErrors.push(`${label}: khoảng trang Đáp án không hợp lệ (${r.ansStart}–${r.ansEnd}).`);
        continue;
      }
      answerPages = { start: aS, end: aE };
      if (aS <= eE && aE >= eS) {
        warnings.push(`${label}: phần Đề (${eS}–${eE}) và Đáp án (${aS}–${aE}) có trang trùng nhau.`);
      }
    }

    const examPageCount = eE - eS + 1;
    const ansPageCount = answerPages ? answerPages.end - answerPages.start + 1 : 0;
    const subtitle = ansPageCount > 0
      ? `${examPageCount} trang đề · ${ansPageCount} trang đáp án`
      : `${examPageCount} trang đề`;

    preparedExams.push({
      id: r.existingId || undefined,
      order: i + 1,
      title: label,
      subtitle,
      type: 'pdf',
      pdfBlobId: pdfSplitState.pdfMeta.blobId,
      examPages: { start: eS, end: eE },
      answerPages,
      questions: [],
      status: r.status || 'todo',
      score: r.score ?? null,
      note: r.note || '',
      doneAt: r.doneAt || null
    });
  }

  if (hardErrors.length > 0) {
    alert(`Không thể lưu vì có lỗi ở các dòng sau:\n\n• ${hardErrors.slice(0, 8).join('\n• ')}`);
    return;
  }

  if (warnings.length > 0) {
    const ok = confirm(
      `Phát hiện ${warnings.length} cảnh báo trùng/chung trang:\n\n• ${warnings.slice(0, 6).join('\n• ')}\n\nBạn vẫn muốn lưu cấu hình tách đề này chứ?`
    );
    if (!ok) return;
  }

  const saveBtn = document.getElementById('es-split-btn-save');
  if (saveBtn) saveBtn.disabled = true;

  try {
    if (pdfSplitState.needsBlobSave && pdfSplitState.file && window.HsgPdfBlobStore) {
      const savedBlob = await window.HsgPdfBlobStore.saveBlob(
        pdfSplitState.pdfMeta.blobId,
        pdfSplitState.file,
        pdfSplitState.pdfMeta
      );
      if (!savedBlob) {
        pdfNotify('Cảnh báo: Không lưu được binary PDF vào IndexedDB (có thể trình duyệt chặn hoặc hết dung lượng).', 'warning');
      }
    }

    let savedSet = null;
    if (pdfSplitState.editingSetId && typeof window.updatePdfSplitExamSet === 'function') {
      savedSet = window.updatePdfSplitExamSet(pdfSplitState.editingSetId, {
        name,
        description,
        pdfMeta: pdfSplitState.pdfMeta,
        exams: preparedExams
      });
    } else if (typeof window.createExamSet === 'function') {
      savedSet = window.createExamSet({
        name,
        description,
        mode: 'pdf',
        pdfMeta: pdfSplitState.pdfMeta,
        exams: preparedExams
      });
    }

    closePdfSplitterModal();

    if (typeof window.refreshExamSetsBlobAvailability === 'function') {
      await window.refreshExamSetsBlobAvailability(false);
    }
    if (savedSet && typeof window.setActiveExamSetId === 'function') {
      window.setActiveExamSetId(savedSet.id);
    }
    if (typeof window.switchWorkspaceMode === 'function') {
      window.switchWorkspaceMode('exam-sets');
    } else if (typeof window.renderExamSetsWorkspace === 'function') {
      window.renderExamSetsWorkspace();
    }

    pdfNotify(
      `Đã lưu bộ "${name}" (${preparedExams.length} đề) và lưu file PDF vào bộ nhớ máy!`,
      'success'
    );
  } catch (err) {
    console.error('commitPdfSplitSet error:', err);
    pdfNotify(`Lỗi khi lưu bộ đề: ${err.message}`, 'error');
  } finally {
    if (saveBtn) saveBtn.disabled = false;
  }
}

// ================= 1-CLICK REATTACH PDF FLOW =================
let reattachInputEl = null;

async function reattachPdfToExamSet(setId, file) {
  if (!setId || !file) return false;
  const sets = typeof window.getVisibleExamSets === 'function' ? window.getVisibleExamSets() : [];
  const set = sets.find((s) => s.id === setId);
  if (!set) return false;

  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
  if (!isPdf) {
    pdfNotify('Vui lòng chọn file định dạng .pdf!', 'warning');
    return false;
  }

  let pdfDoc = null;
  try {
    pdfNotify(`Đang kiểm tra file "${file.name}"...`, 'info');
    const loaded = await loadPdfDocumentForSplit(file);
    pdfDoc = loaded.pdfDoc;

    const expectedPages = set.pdfMeta && Number(set.pdfMeta.totalPages) ? Number(set.pdfMeta.totalPages) : 0;
    if (expectedPages > 0 && loaded.pdfMeta.totalPages !== expectedPages) {
      const ok = confirm(
        `File PDF bạn chọn ("${file.name}") có ${loaded.pdfMeta.totalPages} trang, khác với file gốc đã tách (${expectedPages} trang: "${set.pdfMeta?.fileName || ''}").\n\nBạn có chắc chắn muốn gắn file này cho bộ "${set.name}" không?`
      );
      if (!ok) return false;
    }

    const targetBlobId =
      (set.pdfMeta && set.pdfMeta.blobId) || loaded.pdfMeta.blobId;

    const metaToSave = {
      blobId: targetBlobId,
      fileName: file.name || set.pdfMeta?.fileName || 'Bo_De.pdf',
      fileSize: file.size || loaded.pdfMeta.fileSize,
      totalPages: loaded.pdfMeta.totalPages,
      fingerprint: loaded.pdfMeta.fingerprint
    };

    if (!window.HsgPdfBlobStore) {
      throw new Error('IndexedDB không khả dụng trên trình duyệt này.');
    }

    const okSaved = await window.HsgPdfBlobStore.saveBlob(targetBlobId, file, metaToSave);
    if (!okSaved) {
      throw new Error('Không thể ghi file PDF vào IndexedDB.');
    }

    if (
      (!set.pdfMeta || !set.pdfMeta.blobId || set.pdfMeta.totalPages !== metaToSave.totalPages) &&
      typeof window.updateExamSetPdfMeta === 'function'
    ) {
      window.updateExamSetPdfMeta(setId, metaToSave);
    }

    if (typeof window.refreshExamSetsBlobAvailability === 'function') {
      await window.refreshExamSetsBlobAvailability(true);
    } else if (typeof window.renderExamSetsWorkspace === 'function') {
      window.renderExamSetsWorkspace();
    }

    pdfNotify(
      `Đã gắn lại PDF gốc thành công! Toàn bộ ${set.exams.length} đề đã sẵn sàng xem & in.`,
      'success'
    );
    return true;
  } catch (err) {
    console.error('reattachPdfToExamSet error:', err);
    pdfNotify(`Gắn file PDF thất bại: ${err.message}`, 'error');
    return false;
  } finally {
    if (pdfDoc) {
      try {
        pdfDoc.destroy();
      } catch (e) {}
    }
  }
}

function openReattachPdfDialog(setId, onAfterAttached = null) {
  if (!reattachInputEl) {
    reattachInputEl = document.createElement('input');
    reattachInputEl.type = 'file';
    reattachInputEl.accept = '.pdf,application/pdf';
    reattachInputEl.className = 'hidden';
    document.body.appendChild(reattachInputEl);
  }

  reattachInputEl.onchange = async function (e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const ok = await reattachPdfToExamSet(setId, file);
    if (ok && typeof onAfterAttached === 'function') {
      onAfterAttached();
    }
  };

  reattachInputEl.click();
}

// ================= PHASE 3: PDF SLICE, DUPLEX BATCH MERGE & VIEWER ENGINE =================
const viewerPdfState = {
  blobId: '',
  pdfDoc: null,
  arrayBuffer: null,
  renderToken: 0,
  activeTasks: new Set()
};
let viewerPdfIdleTimer = null;

function cancelViewerPdfIdleCleanup() {
  if (viewerPdfIdleTimer) {
    clearTimeout(viewerPdfIdleTimer);
    viewerPdfIdleTimer = null;
  }
}

function scheduleViewerPdfIdleCleanup(delayMs = 60000) {
  cancelViewerPdfIdleCleanup();
  viewerPdfIdleTimer = setTimeout(() => {
    viewerPdfIdleTimer = null;
    const modal = document.getElementById('exam-set-viewer-modal');
    if (!modal || modal.classList.contains('hidden')) {
      destroyViewerPdfRuntime();
    }
  }, delayMs);
}

function releaseViewerCanvasMemory(containerEl) {
  if (!containerEl) return;
  containerEl.querySelectorAll('canvas').forEach((canvas) => {
    canvas.width = 0;
    canvas.height = 0;
  });
}

function buildSafePdfFilename(rawName, suffix = '') {
  const combine = suffix ? `${rawName || 'Bo_De'}_${suffix}` : `${rawName || 'Bo_De'}`;
  const normalized = String(combine)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
  const base = normalized || 'De_Thi_HSG';
  return base.toLowerCase().endsWith('.pdf') ? base : `${base}.pdf`;
}

function getValidatedPdfRange(examItem, part = 'exam', maxPages = Infinity) {
  if (!examItem) return null;
  const raw = part === 'answer' ? examItem.answerPages : examItem.examPages;
  if (!raw || typeof raw !== 'object') return null;
  const start = parseInt(raw.start, 10);
  const end = parseInt(raw.end, 10);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 1 || end < start) {
    return null;
  }
  const safeMax = Number.isFinite(maxPages) && maxPages > 0 ? maxPages : end;
  if (start > safeMax) return null;
  const clampedEnd = Math.min(safeMax, end);
  if (clampedEnd < start) return null;
  return { start, end: clampedEnd, count: clampedEnd - start + 1 };
}

async function sliceExamPdfBytes(pdfArrayBuffer, examItem, part = 'exam', setName = '') {
  if (window.HsgLazyLibs && typeof window.HsgLazyLibs.ensurePdfLibLoaded === 'function') {
    await window.HsgLazyLibs.ensurePdfLibLoaded();
  }
  if (typeof PDFLib === 'undefined' || !PDFLib.PDFDocument) {
    throw new Error('Thư viện pdf-lib chưa sẵn sàng. Vui lòng kiểm tra kết nối mạng.');
  }
  if (!pdfArrayBuffer) {
    throw new Error('Không có dữ liệu PDF nguồn.');
  }
  const rawRange = getValidatedPdfRange(examItem, part);
  if (!rawRange) {
    throw new Error(
      part === 'answer'
        ? `Đề "${examItem?.title || ''}" chưa được gán khoảng trang Đáp án.`
        : `Đề "${examItem?.title || ''}" chưa được gán khoảng trang Đề.`
    );
  }

  const srcDoc = await PDFLib.PDFDocument.load(pdfArrayBuffer);
  const pageCount = srcDoc.getPageCount();
  const safeRange = getValidatedPdfRange(examItem, part, pageCount);
  if (!safeRange) {
    throw new Error(
      `Khoảng trang (${rawRange.start}–${rawRange.end}) vượt quá tổng số trang PDF (${pageCount} trang).`
    );
  }

  const indices = [];
  for (let p = safeRange.start; p <= safeRange.end; p++) {
    indices.push(p - 1);
  }

  const outDoc = await PDFLib.PDFDocument.create();
  const copied = await outDoc.copyPages(srcDoc, indices);
  copied.forEach((page) => outDoc.addPage(page));

  const titlePrefix = part === 'answer' ? 'Dap_An' : 'De_Thi';
  const docTitle = buildSafePdfFilename(
    `${setName || 'Bo_De'}_${examItem?.title || 'De'}`,
    titlePrefix
  ).replace(/\.pdf$/i, '');
  outDoc.setTitle(docTitle);

  return await outDoc.save();
}

function computeBatchPdfPlan(examItems = [], options = {}) {
  const part = options.part === 'answer' ? 'answer' : 'exam';
  const insertBlankForDuplex = options.insertBlankForDuplex !== false;
  const totalPdfPages = Number(options.totalPdfPages) || 0;

  const sorted = (Array.isArray(examItems) ? [...examItems] : []).sort(
    (a, b) => (Number(a?.order) || 0) - (Number(b?.order) || 0)
  );

  const validPdfEntries = [];
  const katexExams = [];
  const missingRangePdfExams = [];

  sorted.forEach((ex) => {
    if (!ex) return;
    if (ex.type === 'katex') {
      katexExams.push(ex);
      return;
    }
    const range = getValidatedPdfRange(
      ex,
      part,
      totalPdfPages > 0 ? totalPdfPages : Infinity
    );
    if (!range) {
      missingRangePdfExams.push(ex);
      return;
    }
    validPdfEntries.push({ exam: ex, range });
  });

  let totalExamPages = 0;
  let blankPagesAdded = 0;

  validPdfEntries.forEach((entry, idx) => {
    const addedCount = entry.range.count;
    totalExamPages += addedCount;
    const isLast = idx === validPdfEntries.length - 1;
    if (insertBlankForDuplex && addedCount % 2 === 1 && !isLast) {
      blankPagesAdded++;
    }
  });

  const totalOutputPages = totalExamPages + blankPagesAdded;
  const sheetsA4 = Math.ceil(totalOutputPages / 2);
  const skippedExams = [...missingRangePdfExams, ...katexExams];

  return {
    part,
    insertBlankForDuplex,
    includedCount: validPdfEntries.length,
    validPdfEntries,
    skippedExams,
    katexExams,
    missingRangePdfExams,
    totalExamPages,
    blankPagesAdded,
    totalOutputPages,
    sheetsA4
  };
}

async function buildBatchMergedPdfBytes(pdfArrayBuffer, examItems, options = {}) {
  if (window.HsgLazyLibs && typeof window.HsgLazyLibs.ensurePdfLibLoaded === 'function') {
    await window.HsgLazyLibs.ensurePdfLibLoaded();
  }
  if (typeof PDFLib === 'undefined' || !PDFLib.PDFDocument) {
    throw new Error('Thư viện pdf-lib chưa sẵn sàng. Vui lòng kiểm tra kết nối mạng.');
  }
  if (!pdfArrayBuffer) {
    throw new Error('Không có dữ liệu PDF nguồn.');
  }

  const part = options.part === 'answer' ? 'answer' : 'exam';
  const insertBlankForDuplex = options.insertBlankForDuplex !== false;

  const srcDoc = await PDFLib.PDFDocument.load(pdfArrayBuffer);
  const pageCount = srcDoc.getPageCount();
  const plan = computeBatchPdfPlan(examItems, {
    part,
    insertBlankForDuplex,
    totalPdfPages: pageCount
  });

  if (plan.validPdfEntries.length === 0) {
    throw new Error(
      part === 'answer'
        ? 'Không có đề PDF nào có khoảng trang Đáp án hợp lệ để gộp.'
        : 'Không có đề PDF nào có khoảng trang Đề hợp lệ để gộp.'
    );
  }

  const outDoc = await PDFLib.PDFDocument.create();
  let totalExamPages = 0;
  let blankPagesAdded = 0;

  for (let idx = 0; idx < plan.validPdfEntries.length; idx++) {
    const entry = plan.validPdfEntries[idx];
    const indices = [];
    for (let p = entry.range.start; p <= entry.range.end; p++) {
      indices.push(p - 1);
    }

    const copied = await outDoc.copyPages(srcDoc, indices);
    copied.forEach((page) => outDoc.addPage(page));

    const addedCount = copied.length;
    totalExamPages += addedCount;
    const lastPage = copied[copied.length - 1];
    const isLastValid = idx === plan.validPdfEntries.length - 1;

    if (insertBlankForDuplex && addedCount % 2 === 1 && !isLastValid && lastPage) {
      const { width, height } = lastPage.getSize();
      outDoc.addPage([width, height]);
      blankPagesAdded++;
    }
  }

  if (options.title) {
    outDoc.setTitle(String(options.title));
  } else {
    outDoc.setTitle(
      part === 'answer'
        ? `Gop_${plan.validPdfEntries.length}_Dap_An`
        : `Gop_${plan.validPdfEntries.length}_De_Thi`
    );
  }

  const bytes = await outDoc.save();
  return {
    bytes,
    includedCount: plan.validPdfEntries.length,
    skippedExams: plan.skippedExams,
    katexExams: plan.katexExams,
    missingRangePdfExams: plan.missingRangePdfExams,
    totalExamPages,
    blankPagesAdded,
    totalOutputPages: totalExamPages + blankPagesAdded,
    sheetsA4: Math.ceil((totalExamPages + blankPagesAdded) / 2)
  };
}

function downloadPdfBytes(bytes, filename) {
  const safeName = buildSafePdfFilename(filename || 'De_Thi_HSG.pdf');
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeName;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    if (a.parentNode) a.parentNode.removeChild(a);
  }, 200);
  setTimeout(() => {
    try {
      URL.revokeObjectURL(url);
    } catch (e) {}
  }, 30000);
}

function printPdfBytes(bytes, title = 'In Đề Thi HSG Toán') {
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);

  const isMobileLike =
    typeof navigator !== 'undefined' &&
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '');

  if (isMobileLike) {
    const opened = window.open(url, '_blank', 'noopener');
    if (opened) {
      pdfNotify('Đã mở PDF ở tab mới — bấm Chia sẻ / In để in ngay.', 'info');
    } else {
      downloadPdfBytes(bytes, `${title}.pdf`);
      pdfNotify('Trình duyệt chặn mở tab in — đã tự động tải file PDF về máy.', 'warning');
    }
    setTimeout(() => {
      try {
        URL.revokeObjectURL(url);
      } catch (e) {}
    }, 60000);
    return;
  }

  const oldIframe = document.getElementById('es-pdf-print-iframe');
  if (oldIframe && oldIframe.parentNode) {
    oldIframe.parentNode.removeChild(oldIframe);
  }

  const iframe = document.createElement('iframe');
  iframe.id = 'es-pdf-print-iframe';
  iframe.style.cssText =
    'position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;';

  const originalTitle = document.title;
  if (title) {
    document.title = String(title).replace(/\.pdf$/i, '');
  }

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    document.title = originalTitle;
    if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    setTimeout(() => {
      try {
        URL.revokeObjectURL(url);
      } catch (e) {}
    }, 30000);
  };

  iframe.onload = () => {
    setTimeout(() => {
      try {
        const win = iframe.contentWindow;
        if (!win) throw new Error('Print window unavailable');
        try {
          win.onafterprint = cleanup;
        } catch (e) {}
        win.focus();
        win.print();
        setTimeout(cleanup, 60000);
      } catch (err) {
        console.warn('Iframe PDF print fallback:', err);
        cleanup();
        window.open(url, '_blank', 'noopener');
        pdfNotify('Đã mở file PDF ở tab mới — nhấn Ctrl+P (hoặc nút In) để in ngay.', 'info');
      }
    }, 180);
  };

  iframe.onerror = () => {
    cleanup();
    window.open(url, '_blank', 'noopener');
    pdfNotify('Đã mở file PDF ở tab mới — nhấn Ctrl+P để in.', 'info');
  };

  iframe.src = url;
  document.body.appendChild(iframe);
}

// ================= VIEWER PDF RENDERER (PDF.JS) =================
function cancelViewerPdfRender() {
  viewerPdfState.renderToken++;
  viewerPdfState.activeTasks.forEach((task) => {
    try {
      if (task && typeof task.cancel === 'function') task.cancel();
    } catch (e) {}
  });
  viewerPdfState.activeTasks.clear();
}

function destroyViewerPdfRuntime() {
  cancelViewerPdfIdleCleanup();
  cancelViewerPdfRender();
  if (viewerPdfState.pdfDoc) {
    try {
      viewerPdfState.pdfDoc.destroy();
    } catch (e) {}
  }
  viewerPdfState.pdfDoc = null;
  viewerPdfState.arrayBuffer = null;
  viewerPdfState.blobId = '';
}

async function getPdfArrayBufferForSet(set, exam = null) {
  const blobId = (exam && exam.pdfBlobId) || (set && set.pdfMeta && set.pdfMeta.blobId) || '';
  if (!blobId) {
    return { status: 'no-blob-id', blobId: '', arrayBuffer: null };
  }
  if (
    viewerPdfState.blobId === blobId &&
    viewerPdfState.arrayBuffer &&
    viewerPdfState.arrayBuffer.byteLength > 0
  ) {
    return { status: 'ok', blobId, arrayBuffer: viewerPdfState.arrayBuffer };
  }
  if (!window.HsgPdfBlobStore || typeof window.HsgPdfBlobStore.getBlob !== 'function') {
    return { status: 'no-idb', blobId, arrayBuffer: null };
  }
  const record = await window.HsgPdfBlobStore.getBlob(blobId);
  if (!record || !record.blob) {
    return { status: 'missing-blob', blobId, arrayBuffer: null };
  }
  const ab = await record.blob.arrayBuffer();
  return { status: 'ok', blobId, arrayBuffer: ab, record };
}

async function ensureViewerPdfLoaded(blobId, arrayBuffer) {
  cancelViewerPdfIdleCleanup();
  await ensurePdfJsReady();
  if (viewerPdfState.blobId === blobId && viewerPdfState.pdfDoc) {
    if (
      (!viewerPdfState.arrayBuffer || viewerPdfState.arrayBuffer.byteLength === 0) &&
      arrayBuffer &&
      arrayBuffer.byteLength > 0
    ) {
      viewerPdfState.arrayBuffer = arrayBuffer;
    }
    return viewerPdfState.pdfDoc;
  }
  destroyViewerPdfRuntime();
  // Clone once before handing to PDF.js because PDF.js transfers & detaches the buffer in its Web Worker
  const workerData = new Uint8Array(arrayBuffer.slice(0));
  const loadingTask = pdfjsLib.getDocument({ data: workerData });
  const pdfDoc = await loadingTask.promise;
  viewerPdfState.blobId = blobId;
  viewerPdfState.arrayBuffer = arrayBuffer;
  viewerPdfState.pdfDoc = pdfDoc;
  return pdfDoc;
}

async function renderViewerPdfRange(containerEl, stageEl, range, options = {}) {
  if (!containerEl || !viewerPdfState.pdfDoc) {
    return { rendered: 0, effectiveScale: 1 };
  }

  cancelViewerPdfRender();
  const myToken = viewerPdfState.renderToken;

  const pdfDoc = viewerPdfState.pdfDoc;
  const totalPdfPages = pdfDoc.numPages || 1;
  const start = Math.max(1, Math.min(totalPdfPages, parseInt(range.start, 10) || 1));
  const end = Math.max(start, Math.min(totalPdfPages, parseInt(range.end, 10) || start));

  const fitWidth = Boolean(options.fitWidth);
  const zoomScale = Math.max(0.5, Math.min(2.6, Number(options.zoomScale) || 1.0));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const stageWidth = stageEl ? Math.max(260, stageEl.clientWidth - 28) : 820;
  const targetFitWidth = Math.min(880, stageWidth);

  releaseViewerCanvasMemory(containerEl);
  containerEl.innerHTML = '';

  let firstEffectiveScale = zoomScale;
  let rendered = 0;

  for (let p = start; p <= end; p++) {
    if (myToken !== viewerPdfState.renderToken || !viewerPdfState.pdfDoc) break;

    const pageWrap = document.createElement('div');
    pageWrap.className = 'es-viewer-page-card';
    pageWrap.innerHTML = `
      <div class="es-viewer-page-tag">Trang ${p} / ${totalPdfPages}</div>
      <div class="es-viewer-canvas-holder">
        <div class="es-viewer-page-loading"><i class="fa-solid fa-spinner fa-spin"></i> Đang kết xuất trang ${p}...</div>
      </div>
    `;
    containerEl.appendChild(pageWrap);
    const holder = pageWrap.querySelector('.es-viewer-canvas-holder');

    let page = null;
    try {
      page = await pdfDoc.getPage(p);
      if (myToken !== viewerPdfState.renderToken) break;

      const baseVp = page.getViewport({ scale: 1 });
      const cssScale = fitWidth
        ? Math.max(0.45, Math.min(2.2, targetFitWidth / Math.max(1, baseVp.width)))
        : zoomScale * (stageWidth < 680 ? Math.min(1, targetFitWidth / Math.max(1, baseVp.width)) : 1.15);

      if (p === start) firstEffectiveScale = cssScale;

      const cssVp = page.getViewport({ scale: cssScale });
      const renderVp = page.getViewport({ scale: cssScale * dpr });

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.floor(renderVp.width));
      canvas.height = Math.max(1, Math.floor(renderVp.height));
      canvas.style.width = `${Math.floor(cssVp.width)}px`;
      canvas.style.maxWidth = fitWidth ? '100%' : 'none';
      canvas.style.height = 'auto';
      canvas.className = 'es-viewer-canvas';

      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const renderTask = page.render({ canvasContext: ctx, viewport: renderVp });
      viewerPdfState.activeTasks.add(renderTask);
      await renderTask.promise;
      viewerPdfState.activeTasks.delete(renderTask);

      if (myToken !== viewerPdfState.renderToken) break;

      holder.innerHTML = '';
      holder.appendChild(canvas);
      rendered++;
    } catch (err) {
      if (err && err.name !== 'RenderingCancelledException') {
        holder.innerHTML = `<div class="es-viewer-page-error">Không thể hiển thị trang ${p}: ${pdfEsc(err.message)}</div>`;
      }
    } finally {
      if (page && typeof page.cleanup === 'function') {
        try {
          page.cleanup();
        } catch (e) {}
      }
    }
  }

  return { rendered, effectiveScale: firstEffectiveScale, start, end, totalPdfPages };
}

// ================= HIGH-LEVEL SINGLE & BATCH EXPORT ACTIONS =================
async function exportSingleExamSetPdf(setId, examId, part = 'exam', mode = 'download') {
  const sets = typeof window.getVisibleExamSets === 'function' ? window.getVisibleExamSets() : [];
  const set = sets.find((s) => s.id === setId);
  const exam = set?.exams?.find((e) => e.id === examId);
  if (!set || !exam) {
    pdfNotify('Không tìm thấy đề cần xuất.', 'error');
    return false;
  }

  if (exam.type === 'katex') {
    if (typeof window.exportKatexExamVectorPDF === 'function') {
      return await window.exportKatexExamVectorPDF(set, exam, part);
    }
    pdfNotify('Trình xuất PDF Vector KaTeX chưa sẵn sàng.', 'warning');
    return false;
  }

  const range = getValidatedPdfRange(exam, part);
  if (!range) {
    pdfNotify(
      part === 'answer'
        ? `Đề "${exam.title}" chưa được gán khoảng trang Đáp án.`
        : `Đề "${exam.title}" chưa được gán khoảng trang Đề.`,
      'warning'
    );
    return false;
  }

  try {
    const bufRes = await getPdfArrayBufferForSet(set, exam);
    if (bufRes.status !== 'ok' || !bufRes.arrayBuffer) {
      const wantsReattach = confirm(
        `File PDF gốc của bộ "${set.name}" chưa có trên máy này.\n\nBạn có muốn gắn lại file PDF gốc ngay bây giờ (1 click) để ${mode === 'print' ? 'in' : 'tải'} "${exam.title}" không?`
      );
      if (wantsReattach) {
        openReattachPdfDialog(set.id, () => {
          exportSingleExamSetPdf(setId, examId, part, mode);
        });
      }
      return false;
    }

    const bytes = await sliceExamPdfBytes(bufRes.arrayBuffer, exam, part, set.name);
    const partLabel = part === 'answer' ? 'Dap_An' : 'De';
    const orderTag = String(exam.order || 1).padStart(2, '0');
    const fileTitle = buildSafePdfFilename(`${set.name}_${partLabel}_${orderTag}`);

    if (mode === 'print') {
      printPdfBytes(bytes, fileTitle.replace(/\.pdf$/i, ''));
      pdfNotify(`Đang chuẩn bị in ${part === 'answer' ? 'Đáp án' : 'Đề'}: ${exam.title} (${range.count} trang).`, 'success');
    } else {
      downloadPdfBytes(bytes, fileTitle);
      pdfNotify(`Đã tải ${fileTitle} (${range.count} trang ${part === 'answer' ? 'đáp án' : 'đề'}).`, 'success');
    }
    return true;
  } catch (err) {
    console.error('exportSingleExamSetPdf error:', err);
    pdfNotify(`Lỗi xử lý PDF: ${err.message}`, 'error');
    return false;
  }
}

async function exportBatchExamSetsPdf(setId, examIds, options = {}) {
  const sets = typeof window.getVisibleExamSets === 'function' ? window.getVisibleExamSets() : [];
  const set = sets.find((s) => s.id === setId);
  if (!set) return false;

  const idSet = new Set(Array.isArray(examIds) ? examIds : [...(examIds || [])]);
  const selectedExams = (set.exams || [])
    .filter((ex) => idSet.has(ex.id))
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  if (selectedExams.length === 0) {
    pdfNotify('Chưa chọn đề nào để xuất PDF gộp.', 'warning');
    return false;
  }

  const part = options.part === 'answer' ? 'answer' : 'exam';
  const insertBlankForDuplex = options.insertBlankForDuplex !== false;
  const mode = options.mode === 'print' ? 'print' : 'download';

  const prePlan = computeBatchPdfPlan(selectedExams, {
    part,
    insertBlankForDuplex,
    totalPdfPages: set.pdfMeta?.totalPages || 0
  });

  if (prePlan.validPdfEntries.length === 0) {
    if (prePlan.katexExams.length > 0 && prePlan.missingRangePdfExams.length === 0) {
      if (typeof window.exportBatchKatexExamsVectorPDF === 'function') {
        return await window.exportBatchKatexExamsVectorPDF(set, prePlan.katexExams, {
          mode: part,
          insertBlankForDuplex
        });
      }
      pdfNotify('Trình xuất PDF Vector KaTeX chưa sẵn sàng.', 'warning');
    } else {
      pdfNotify(
        part === 'answer'
          ? 'Không có đề PDF nào trong lựa chọn có khoảng trang Đáp án hợp lệ.'
          : 'Không có đề PDF nào trong lựa chọn có khoảng trang Đề hợp lệ.',
        'warning'
      );
    }
    return false;
  }

  try {
    const firstValidExam = prePlan.validPdfEntries[0].exam;
    const bufRes = await getPdfArrayBufferForSet(set, firstValidExam);
    if (bufRes.status !== 'ok' || !bufRes.arrayBuffer) {
      const wantsReattach = confirm(
        `File PDF gốc của bộ "${set.name}" chưa có trên máy này.\n\nBạn có muốn gắn lại file PDF gốc ngay bây giờ (1 click) để xuất gộp không?`
      );
      if (wantsReattach) {
        openReattachPdfDialog(set.id, () => {
          exportBatchExamSetsPdf(setId, examIds, options);
        });
      }
      return false;
    }

    const partTag = part === 'answer' ? 'Gop_Dap_An' : 'Gop_De';
    const fileTitle = buildSafePdfFilename(
      `${set.name}_${partTag}_${prePlan.validPdfEntries.length}_De${insertBlankForDuplex ? '_2Mat' : ''}`
    );

    const res = await buildBatchMergedPdfBytes(bufRes.arrayBuffer, selectedExams, {
      part,
      insertBlankForDuplex,
      title: fileTitle.replace(/\.pdf$/i, '')
    });

    if (mode === 'print') {
      printPdfBytes(res.bytes, fileTitle.replace(/\.pdf$/i, ''));
    } else {
      downloadPdfBytes(res.bytes, fileTitle);
    }

    let msg = `${mode === 'print' ? 'Đang in' : 'Đã xuất'} ${res.includedCount} đề PDF (${res.totalExamPages} trang ${part === 'answer' ? 'đáp án' : 'đề'} + ${res.blankPagesAdded} trang trắng = ${res.totalOutputPages} trang · ${res.sheetsA4} tờ A4).`;
    if (res.katexExams.length > 0) {
      msg += ` Đã tách ${res.katexExams.length} đề KaTeX sang luồng in PDF Vector.`;
    }
    if (res.missingRangePdfExams.length > 0) {
      msg += ` Bỏ qua ${res.missingRangePdfExams.length} đề chưa gán trang.`;
    }
    pdfNotify(msg, res.skippedExams.length > 0 ? 'warning' : 'success');
    return res;
  } catch (err) {
    console.error('exportBatchExamSetsPdf error:', err);
    pdfNotify(`Lỗi khi gộp PDF: ${err.message}`, 'error');
    return false;
  }
}

// Expose globals
window.loadPdfDocumentForSplit = loadPdfDocumentForSplit;
window.autoDetectExamBoundaries = autoDetectExamBoundaries;
window.openPdfSplitterModal = openPdfSplitterModal;
window.openEditPdfSplitModal = openEditPdfSplitModal;
window.closePdfSplitterModal = closePdfSplitterModal;
window.startPdfAutoDetect = startPdfAutoDetect;
window.cancelPdfAutoDetect = cancelPdfAutoDetect;
window.skipScanOpenManualSplit = skipScanOpenManualSplit;
window.backToPdfSplitStep1 = backToPdfSplitStep1;
window.toggleSplitScanTools = toggleSplitScanTools;
window.selectSplitterRow = selectSplitterRow;
window.onSplitterRowFieldChange = onSplitterRowFieldChange;
window.addSplitterRow = addSplitterRow;
window.insertSplitterRowAfter = insertSplitterRowAfter;
window.deleteSplitterRow = deleteSplitterRow;
window.applyEvenPageSplit = applyEvenPageSplit;
window.applyBulkRangeList = applyBulkRangeList;
window.jumpToThumbnailPage = jumpToThumbnailPage;
window.jumpToThumbnailPageInput = jumpToThumbnailPageInput;
window.markThumbnailPage = markThumbnailPage;
window.openPdfPageZoomModal = openPdfPageZoomModal;
window.navigateZoomPreviewPage = navigateZoomPreviewPage;
window.markZoomedPageAs = markZoomedPageAs;
window.closePdfPageZoomModal = closePdfPageZoomModal;
window.commitPdfSplitSet = commitPdfSplitSet;
window.reattachPdfToExamSet = reattachPdfToExamSet;
window.openReattachPdfDialog = openReattachPdfDialog;

// Phase 3 exports
window.buildSafePdfFilename = buildSafePdfFilename;
window.getValidatedPdfRange = getValidatedPdfRange;
window.sliceExamPdfBytes = sliceExamPdfBytes;
window.computeBatchPdfPlan = computeBatchPdfPlan;
window.buildBatchMergedPdfBytes = buildBatchMergedPdfBytes;
window.downloadPdfBytes = downloadPdfBytes;
window.printPdfBytes = printPdfBytes;
window.getPdfArrayBufferForSet = getPdfArrayBufferForSet;
window.ensureViewerPdfLoaded = ensureViewerPdfLoaded;
window.renderViewerPdfRange = renderViewerPdfRange;
window.releaseViewerCanvasMemory = releaseViewerCanvasMemory;
window.cancelViewerPdfRender = cancelViewerPdfRender;
window.destroyViewerPdfRuntime = destroyViewerPdfRuntime;
window.scheduleViewerPdfIdleCleanup = scheduleViewerPdfIdleCleanup;
window.cancelViewerPdfIdleCleanup = cancelViewerPdfIdleCleanup;
window.exportSingleExamSetPdf = exportSingleExamSetPdf;
window.exportBatchExamSetsPdf = exportBatchExamSetsPdf;
