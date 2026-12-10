/* ============================================================================
   HSG Toán 12 TP.HCM — Exam Sets Store, IndexedDB PDF Blob Store & Sync Bridge
   (Completely isolated from PROBLEMS, problemStatus, and computeHsgTopicSummary)
============================================================================ */

const EXAM_SETS_KEY = 'hsg_exam_sets_v1';
const EXAM_SETS_ACTIVE_KEY = 'hsg_exam_sets_active_id_v1';
const PDF_DB_NAME = 'hsg_exam_sets_pdf_db_v1';
const PDF_STORE_NAME = 'pdfBlobs';

window.examSets = [];
window.activeExamSetId = null;
window.activeWorkspaceMode = 'bank';

// ================= INDEXEDDB PDF BLOB STORE =================
window.HsgPdfBlobStore = (function () {
  let dbPromise = null;

  function open() {
    if (typeof indexedDB === 'undefined') {
      return Promise.resolve(null);
    }
    if (dbPromise) return dbPromise;

    dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(PDF_DB_NAME, 1);
        req.onupgradeneeded = function (e) {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(PDF_STORE_NAME)) {
            db.createObjectStore(PDF_STORE_NAME, { keyPath: 'blobId' });
          }
        };
        req.onsuccess = function (e) {
          const db = e.target.result;
          db.onversionchange = function () {
            db.close();
            dbPromise = null;
          };
          resolve(db);
        };
        req.onerror = function (e) {
          console.warn('HsgPdfBlobStore open error:', e.target?.error);
          dbPromise = null;
          resolve(null);
        };
        req.onblocked = function () {
          console.warn('HsgPdfBlobStore open blocked');
          resolve(null);
        };
      } catch (err) {
        console.warn('HsgPdfBlobStore unavailable:', err);
        dbPromise = null;
        resolve(null);
      }
    });

    return dbPromise;
  }

  async function saveBlob(blobId, blob, meta = {}) {
    if (!blobId || !blob) return false;
    const db = await open();
    if (!db) return false;

    return new Promise((resolve) => {
      try {
        const tx = db.transaction(PDF_STORE_NAME, 'readwrite');
        const store = tx.objectStore(PDF_STORE_NAME);
        const record = {
          blobId: String(blobId),
          blob,
          fileName: String(meta.fileName || ''),
          fileSize: Number(meta.fileSize) || Number(blob.size) || 0,
          totalPages: Number(meta.totalPages) || 0,
          fingerprint: String(meta.fingerprint || ''),
          savedAt: Date.now()
        };
        const req = store.put(record);
        req.onsuccess = () => resolve(true);
        req.onerror = (e) => {
          console.warn('HsgPdfBlobStore saveBlob error:', e.target?.error);
          resolve(false);
        };
      } catch (err) {
        console.warn('HsgPdfBlobStore saveBlob exception:', err);
        resolve(false);
      }
    });
  }

  async function getBlob(blobId) {
    if (!blobId) return null;
    const db = await open();
    if (!db) return null;

    return new Promise((resolve) => {
      try {
        const tx = db.transaction(PDF_STORE_NAME, 'readonly');
        const store = tx.objectStore(PDF_STORE_NAME);
        const req = store.get(String(blobId));
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (err) {
        resolve(null);
      }
    });
  }

  async function hasBlob(blobId) {
    if (!blobId) return false;
    const db = await open();
    if (!db) return false;

    return new Promise((resolve) => {
      try {
        const tx = db.transaction(PDF_STORE_NAME, 'readonly');
        const store = tx.objectStore(PDF_STORE_NAME);
        if (typeof store.getKey === 'function') {
          const req = store.getKey(String(blobId));
          req.onsuccess = () => resolve(req.result !== undefined);
          req.onerror = () => resolve(false);
        } else {
          const req = store.get(String(blobId));
          req.onsuccess = () => resolve(Boolean(req.result));
          req.onerror = () => resolve(false);
        }
      } catch (err) {
        resolve(false);
      }
    });
  }

  async function deleteBlob(blobId) {
    if (!blobId) return false;
    const db = await open();
    if (!db) return false;

    return new Promise((resolve) => {
      try {
        const tx = db.transaction(PDF_STORE_NAME, 'readwrite');
        const store = tx.objectStore(PDF_STORE_NAME);
        const req = store.delete(String(blobId));
        req.onsuccess = () => resolve(true);
        req.onerror = () => resolve(false);
      } catch (err) {
        resolve(false);
      }
    });
  }

  async function listBlobIds() {
    const db = await open();
    if (!db) return new Set();

    return new Promise((resolve) => {
      try {
        const tx = db.transaction(PDF_STORE_NAME, 'readonly');
        const store = tx.objectStore(PDF_STORE_NAME);
        if (typeof store.getAllKeys === 'function') {
          const req = store.getAllKeys();
          req.onsuccess = () => resolve(new Set((req.result || []).map(String)));
          req.onerror = () => resolve(new Set());
        } else {
          const ids = new Set();
          const req = store.openCursor();
          req.onsuccess = (e) => {
            const cursor = e.target.result;
            if (cursor) {
              ids.add(String(cursor.key));
              cursor.continue();
            } else {
              resolve(ids);
            }
          };
          req.onerror = () => resolve(new Set());
        }
      } catch (err) {
        resolve(new Set());
      }
    });
  }

  return {
    open,
    saveBlob,
    getBlob,
    hasBlob,
    deleteBlob,
    listBlobIds
  };
})();

// ================= NORMALIZATION & HELPERS =================
function esGenerateId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function esSanitizePageRange(range) {
  if (!range || typeof range !== 'object') return null;
  const start = parseInt(range.start, 10);
  const end = parseInt(range.end, 10);
  if (Number.isFinite(start) && Number.isFinite(end) && start >= 1 && end >= start) {
    return { start, end };
  }
  return null;
}

function esSanitizeScore(val) {
  if (val === '' || val === null || val === undefined) return null;
  const normalized = typeof val === 'string' ? val.trim().replace(',', '.') : val;
  if (normalized === '') return null;
  const num = Number(normalized);
  if (!Number.isFinite(num)) return null;
  const clamped = Math.min(20, Math.max(0, num));
  return Math.round(clamped * 100) / 100;
}

function esNormalizeQuestion(raw, idx = 0) {
  const q = raw && typeof raw === 'object' ? raw : {};
  return {
    label: String(q.label || `Câu ${idx + 1}`),
    points: String(q.points || ''),
    topic: String(q.topic || 'cd1'),
    problem: String(q.problem || ''),
    solution: String(q.solution || ''),
    needsDiagram: Boolean(q.needsDiagram),
    diagramNote: String(q.diagramNote || ''),
    diagramSVG: String(q.diagramSVG || ''),
    diagramImg: String(q.diagramImg || '')
  };
}

function esNormalizePdfMeta(rawMeta) {
  if (!rawMeta || typeof rawMeta !== 'object') return null;
  const blobId = String(rawMeta.blobId || '');
  const fileName = String(rawMeta.fileName || '');
  const fileSize = Number(rawMeta.fileSize) || 0;
  const totalPages = Number(rawMeta.totalPages) || 0;
  const fingerprint = String(rawMeta.fingerprint || '');
  if (!blobId && !fileName && !totalPages) return null;
  return { blobId, fileName, fileSize, totalPages, fingerprint };
}

function normalizeExamItem(raw, fallbackOrder = 1) {
  const e = raw && typeof raw === 'object' ? raw : {};
  const validStatuses = ['todo', 'review', 'done'];
  const status = validStatuses.includes(e.status) ? e.status : 'todo';
  const examPages = esSanitizePageRange(e.examPages);
  const answerPages = esSanitizePageRange(e.answerPages);
  const questions = Array.isArray(e.questions) ? e.questions.map((q, i) => esNormalizeQuestion(q, i)) : [];
  const rawType = e.type === 'katex' || e.type === 'pdf' ? e.type : examPages ? 'pdf' : questions.length > 0 ? 'katex' : 'pdf';
  const orderNum = Number(e.order);
  const order = Number.isFinite(orderNum) && orderNum > 0 ? orderNum : fallbackOrder;
  const now = Date.now();

  return {
    id: String(e.id || esGenerateId('ex')),
    order,
    title: String(e.title || `Đề số ${String(order).padStart(2, '0')}`),
    subtitle: String(e.subtitle || ''),
    type: rawType,
    pdfBlobId: String(e.pdfBlobId || ''),
    examPages,
    answerPages,
    questions,
    status,
    score: esSanitizeScore(e.score),
    note: String(e.note || ''),
    doneAt: status === 'done' ? (Number(e.doneAt) || now) : null,
    updatedAt: Number(e.updatedAt) || now
  };
}

function normalizeExamSet(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const now = Date.now();
  const deleted = Boolean(s.deleted || s.deletedAt);
  const validModes = ['pdf', 'katex', 'hybrid'];
  const mode = validModes.includes(s.mode) ? s.mode : 'pdf';
  const rawExams = !deleted && Array.isArray(s.exams) ? s.exams : [];
  const exams = rawExams
    .map((ex, idx) => normalizeExamItem(ex, idx + 1))
    .sort((a, b) => a.order - b.order);

  return {
    id: String(s.id || esGenerateId('set')),
    name: String(s.name || 'Bộ đề mới'),
    description: String(s.description || ''),
    mode,
    pdfMeta: deleted ? null : esNormalizePdfMeta(s.pdfMeta),
    deleted,
    deletedAt: deleted ? (Number(s.deletedAt) || now) : null,
    createdAt: Number(s.createdAt) || now,
    updatedAt: Number(s.updatedAt) || now,
    exams
  };
}

// ================= STORAGE & CRUD =================
function loadExamSets() {
  try {
    const raw = localStorage.getItem(EXAM_SETS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    window.examSets = Array.isArray(parsed) ? parsed.map(normalizeExamSet) : [];
  } catch (e) {
    console.warn('Error loading exam sets:', e);
    window.examSets = [];
  }

  try {
    const savedActive = localStorage.getItem(EXAM_SETS_ACTIVE_KEY);
    window.activeExamSetId = savedActive || null;
  } catch (e) {
    window.activeExamSetId = null;
  }

  const visible = getVisibleExamSets();
  if (!visible.some((s) => s.id === window.activeExamSetId)) {
    window.activeExamSetId = visible.length > 0 ? visible[0].id : null;
  }

  return window.examSets;
}

function saveExamSets(skipCloud = false) {
  try {
    localStorage.setItem(EXAM_SETS_KEY, JSON.stringify(window.examSets));
    if (window.activeExamSetId) {
      localStorage.setItem(EXAM_SETS_ACTIVE_KEY, window.activeExamSetId);
    } else {
      localStorage.removeItem(EXAM_SETS_ACTIVE_KEY);
    }
  } catch (e) {
    console.error('Error saving exam sets:', e);
  }

  if (typeof window.updateExamSetsSidebarBadge === 'function') {
    window.updateExamSetsSidebarBadge();
  }
  if (!skipCloud && typeof window.triggerCloudSave === 'function') {
    window.triggerCloudSave('examSets');
  }
}

function getVisibleExamSets() {
  return (Array.isArray(window.examSets) ? window.examSets : []).filter((s) => s && !s.deleted);
}

function getActiveExamSet() {
  const visible = getVisibleExamSets();
  if (visible.length === 0) {
    window.activeExamSetId = null;
    return null;
  }
  const found = visible.find((s) => s.id === window.activeExamSetId);
  if (found) return found;
  window.activeExamSetId = visible[0].id;
  return visible[0];
}

function setActiveExamSetId(setId) {
  const visible = getVisibleExamSets();
  if (visible.some((s) => s.id === setId)) {
    window.activeExamSetId = setId;
  } else {
    window.activeExamSetId = visible.length > 0 ? visible[0].id : null;
  }
  try {
    if (window.activeExamSetId) {
      localStorage.setItem(EXAM_SETS_ACTIVE_KEY, window.activeExamSetId);
    } else {
      localStorage.removeItem(EXAM_SETS_ACTIVE_KEY);
    }
  } catch (e) {}
}

function createExamSet({ id, name, description = '', mode = 'pdf', pdfMeta = null, exams = [] } = {}) {
  const now = Date.now();
  const normalized = normalizeExamSet({
    id: id || esGenerateId('set'),
    name: name || 'Bộ đề mới',
    description,
    mode,
    pdfMeta,
    deleted: false,
    deletedAt: null,
    createdAt: now,
    updatedAt: now,
    exams
  });

  const existingIdx = window.examSets.findIndex((s) => s.id === normalized.id);
  if (existingIdx >= 0) {
    window.examSets[existingIdx] = normalized;
  } else {
    window.examSets.push(normalized);
  }

  window.activeExamSetId = normalized.id;
  saveExamSets();
  return normalized;
}

function updatePdfSplitExamSet(setId, { name, description, pdfMeta, exams = [] } = {}) {
  const existing = window.examSets.find((s) => s.id === setId && !s.deleted);
  if (!existing) {
    return createExamSet({ id: setId, name, description, mode: 'pdf', pdfMeta, exams });
  }

  const now = Date.now();
  const oldBlobId = existing.pdfMeta && existing.pdfMeta.blobId ? existing.pdfMeta.blobId : '';
  const katexExams = Array.isArray(existing.exams)
    ? existing.exams.filter((e) => e && e.type === 'katex')
    : [];

  const mergedExams = [...exams, ...katexExams].map((ex, idx) =>
    normalizeExamItem(ex, idx + 1)
  );
  mergedExams.sort((a, b) => a.order - b.order);

  const hasPdf = mergedExams.some((e) => e.type === 'pdf');
  const hasKatex = mergedExams.some((e) => e.type === 'katex');
  const nextMode = hasPdf && hasKatex ? 'hybrid' : hasKatex ? 'katex' : 'pdf';

  const updated = normalizeExamSet({
    ...existing,
    name: typeof name === 'string' && name.trim() ? name.trim() : existing.name,
    description: typeof description === 'string' ? description.trim() : existing.description,
    mode: nextMode,
    pdfMeta: pdfMeta || existing.pdfMeta,
    deleted: false,
    deletedAt: null,
    createdAt: existing.createdAt || now,
    updatedAt: now,
    exams: mergedExams
  });

  const idx = window.examSets.findIndex((s) => s.id === setId);
  if (idx >= 0) window.examSets[idx] = updated;
  window.activeExamSetId = updated.id;
  saveExamSets();

  const newBlobId = updated.pdfMeta && updated.pdfMeta.blobId ? updated.pdfMeta.blobId : '';
  if (oldBlobId && oldBlobId !== newBlobId && window.HsgPdfBlobStore) {
    const stillUsed = getVisibleExamSets().some(
      (other) =>
        (other.pdfMeta && other.pdfMeta.blobId === oldBlobId) ||
        other.exams.some((ex) => ex.pdfBlobId === oldBlobId)
    );
    if (!stillUsed) {
      window.HsgPdfBlobStore.deleteBlob(oldBlobId);
    }
  }

  return updated;
}

function updateExamSetPdfMeta(setId, pdfMeta) {
  const set = window.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set) return null;
  set.pdfMeta = esNormalizePdfMeta(pdfMeta);
  if (set.pdfMeta && set.pdfMeta.blobId) {
    set.exams.forEach((ex) => {
      if (ex.type === 'pdf' && !ex.pdfBlobId) {
        ex.pdfBlobId = set.pdfMeta.blobId;
      }
    });
  }
  set.updatedAt = Date.now();
  saveExamSets();
  return set;
}

function renameExamSet(setId, newName, newDesc) {
  const set = window.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set) return null;
  if (typeof newName === 'string' && newName.trim()) {
    set.name = newName.trim();
  }
  if (typeof newDesc === 'string') {
    set.description = newDesc.trim();
  }
  set.updatedAt = Date.now();
  saveExamSets();
  return set;
}

function deleteExamSet(setId) {
  const set = window.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set) return false;

  const blobId = set.pdfMeta && set.pdfMeta.blobId ? set.pdfMeta.blobId : '';
  const now = Date.now();
  set.deleted = true;
  set.deletedAt = now;
  set.updatedAt = now;
  set.exams = [];
  set.pdfMeta = null;

  if (window.activeExamSetId === setId) {
    const nextVisible = getVisibleExamSets();
    window.activeExamSetId = nextVisible.length > 0 ? nextVisible[0].id : null;
  }

  saveExamSets();

  if (blobId) {
    const stillUsed = getVisibleExamSets().some(
      (other) =>
        (other.pdfMeta && other.pdfMeta.blobId === blobId) ||
        other.exams.some((ex) => ex.pdfBlobId === blobId)
    );
    if (!stillUsed && window.HsgPdfBlobStore) {
      window.HsgPdfBlobStore.deleteBlob(blobId);
    }
  }
  return true;
}

function recomputeExamSetMode(set) {
  if (!set || !Array.isArray(set.exams)) return 'pdf';
  const hasPdf = set.exams.some((e) => e && e.type === 'pdf');
  const hasKatex = set.exams.some((e) => e && e.type === 'katex');
  if (hasPdf && hasKatex) return 'hybrid';
  if (hasKatex) return 'katex';
  if (hasPdf) return 'pdf';
  return set.mode || 'pdf';
}

function addExamItemToSet(setId, examData = {}) {
  const set = window.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set) return null;
  const maxOrder = set.exams.reduce((m, ex) => Math.max(m, Number(ex.order) || 0), 0);
  const item = normalizeExamItem(
    {
      ...examData,
      order: examData.order || maxOrder + 1,
      updatedAt: Date.now()
    },
    maxOrder + 1
  );
  set.exams.push(item);
  set.exams.sort((a, b) => a.order - b.order);
  set.mode = recomputeExamSetMode(set);
  set.updatedAt = Date.now();
  saveExamSets();
  return item;
}

function addKatexExamsToSet(setId, katexExams = []) {
  const set = window.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set || !Array.isArray(katexExams) || katexExams.length === 0) return [];

  const now = Date.now();
  let nextOrder = set.exams.reduce((m, ex) => Math.max(m, Number(ex.order) || 0), 0) + 1;
  const added = [];

  katexExams.forEach((rawEx) => {
    const orderNum = Number(rawEx.order) > 0 ? Number(rawEx.order) : nextOrder;
    nextOrder = Math.max(nextOrder, orderNum) + 1;
    const item = normalizeExamItem(
      {
        ...rawEx,
        id: rawEx.id || esGenerateId('ex'),
        type: 'katex',
        order: orderNum,
        pdfBlobId: '',
        examPages: null,
        answerPages: null,
        updatedAt: now
      },
      orderNum
    );
    set.exams.push(item);
    added.push(item);
  });

  set.exams.sort((a, b) => a.order - b.order);
  set.mode = recomputeExamSetMode(set);
  set.updatedAt = now;
  window.activeExamSetId = set.id;
  saveExamSets();
  return added;
}

function updateKatexExamQuestionMedia(setId, examId, qIdx, mediaPatch = {}) {
  const set = window.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set) return null;
  const exam = set.exams.find((e) => e.id === examId);
  if (!exam || !Array.isArray(exam.questions) || !exam.questions[qIdx]) return null;

  const q = exam.questions[qIdx];
  if (typeof mediaPatch.diagramImg === 'string') {
    q.diagramImg = mediaPatch.diagramImg;
  }
  if (typeof mediaPatch.diagramSVG === 'string') {
    q.diagramSVG = mediaPatch.diagramSVG;
  }
  if (typeof mediaPatch.needsDiagram === 'boolean') {
    q.needsDiagram = mediaPatch.needsDiagram;
  }

  const now = Date.now();
  exam.updatedAt = now;
  set.updatedAt = now;
  saveExamSets();
  return q;
}

function setExamItemStatus(setId, examId, status) {
  const validStatuses = ['todo', 'review', 'done'];
  if (!validStatuses.includes(status)) return null;
  const set = window.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set) return null;
  const exam = set.exams.find((e) => e.id === examId);
  if (!exam) return null;

  const now = Date.now();
  exam.status = status;
  exam.doneAt = status === 'done' ? (exam.doneAt || now) : null;
  exam.updatedAt = now;
  set.updatedAt = now;
  saveExamSets();
  return exam;
}

function setExamItemScoreAndNote(setId, examId, score, note) {
  const set = window.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set) return null;
  const exam = set.exams.find((e) => e.id === examId);
  if (!exam) return null;

  const now = Date.now();
  if (score !== undefined) {
    exam.score = esSanitizeScore(score);
  }
  if (typeof note === 'string') {
    exam.note = note;
  }
  exam.updatedAt = now;
  set.updatedAt = now;
  saveExamSets();
  return exam;
}

function deleteExamItem(setId, examId) {
  const set = window.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set) return false;
  const before = set.exams.length;
  set.exams = set.exams.filter((e) => e.id !== examId);
  if (set.exams.length === before) return false;
  set.mode = recomputeExamSetMode(set);
  set.updatedAt = Date.now();
  saveExamSets();
  return true;
}

// ================= STATS & RANDOM PICKER =================
function computeExamSetStats(set) {
  const exams = set && !set.deleted && Array.isArray(set.exams) ? set.exams : [];
  const total = exams.length;
  let done = 0;
  let review = 0;
  let todo = 0;
  let gradedCount = 0;
  let scoreSum = 0;

  exams.forEach((ex) => {
    if (ex.status === 'done') done++;
    else if (ex.status === 'review') review++;
    else todo++;

    if (typeof ex.score === 'number' && Number.isFinite(ex.score)) {
      gradedCount++;
      scoreSum += ex.score;
    }
  });

  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const avgScore = gradedCount > 0 ? Math.round((scoreSum / gradedCount) * 100) / 100 : null;

  return { total, done, review, todo, pct, gradedCount, avgScore };
}

function computeAllExamSetsBadgeStats() {
  const visible = getVisibleExamSets();
  let totalExams = 0;
  let doneExams = 0;
  visible.forEach((set) => {
    const st = computeExamSetStats(set);
    totalExams += st.total;
    doneExams += st.done;
  });
  return {
    totalSets: visible.length,
    totalExams,
    doneExams
  };
}

function pickRandomTodoExam(setId) {
  const set = window.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set || !Array.isArray(set.exams) || set.exams.length === 0) return null;

  const todoPool = set.exams.filter((e) => e.status === 'todo');
  const reviewPool = set.exams.filter((e) => e.status === 'review');
  const pool = todoPool.length > 0 ? todoPool : reviewPool.length > 0 ? reviewPool : set.exams;

  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx] || null;
}

// ================= SYNC & BACKUP BRIDGE =================
function stripBinaryFieldsDeep(obj) {
  if (obj === null || obj === undefined) return obj;
  if (Array.isArray(obj)) return obj.map(stripBinaryFieldsDeep);
  if (typeof obj === 'object') {
    const out = {};
    const forbidden = new Set(['blob', 'arrayBuffer', 'pdfDoc', 'file']);
    for (const [k, v] of Object.entries(obj)) {
      if (forbidden.has(k)) continue;
      if (v instanceof Blob || v instanceof ArrayBuffer || ArrayBuffer.isView(v)) continue;
      out[k] = stripBinaryFieldsDeep(v);
    }
    return out;
  }
  return obj;
}

window.getExamSetsSyncPayload = function () {
  return (Array.isArray(window.examSets) ? window.examSets : []).map((set) =>
    stripBinaryFieldsDeep(normalizeExamSet(set))
  );
};

window.mergeRemoteExamSets = function (remoteList, options = {}) {
  if (!Array.isArray(remoteList)) return false;
  const forceRestoreDeleted = Boolean(options && options.forceRestoreDeleted);

  const localMap = new Map();
  (Array.isArray(window.examSets) ? window.examSets : []).forEach((s) => {
    const norm = normalizeExamSet(s);
    localMap.set(norm.id, norm);
  });

  remoteList.forEach((rawRemote) => {
    if (!rawRemote || typeof rawRemote !== 'object' || !rawRemote.id) return;
    const remote = normalizeExamSet(rawRemote);
    const local = localMap.get(remote.id);

    if (!local) {
      localMap.set(remote.id, remote);
      return;
    }

    if (remote.deleted && !local.deleted) {
      if (remote.updatedAt >= local.updatedAt) {
        localMap.set(remote.id, remote);
      }
      return;
    }

    if (local.deleted && !remote.deleted) {
      if (forceRestoreDeleted || remote.updatedAt > local.updatedAt) {
        localMap.set(remote.id, { ...remote, updatedAt: Math.max(remote.updatedAt, Date.now()) });
      }
      return;
    }

    if (local.deleted && remote.deleted) {
      localMap.set(remote.id, remote.updatedAt >= local.updatedAt ? remote : local);
      return;
    }

    const metaFromRemote = remote.updatedAt > local.updatedAt;
    const mergedExamMap = new Map();

    local.exams.forEach((ex) => mergedExamMap.set(ex.id, ex));
    remote.exams.forEach((rEx) => {
      const lEx = mergedExamMap.get(rEx.id);
      if (!lEx) {
        mergedExamMap.set(rEx.id, rEx);
      } else {
        mergedExamMap.set(rEx.id, rEx.updatedAt > lEx.updatedAt ? rEx : lEx);
      }
    });

    const mergedExams = Array.from(mergedExamMap.values()).sort((a, b) => a.order - b.order);

    localMap.set(remote.id, {
      id: remote.id,
      name: metaFromRemote ? remote.name : local.name,
      description: metaFromRemote ? remote.description : local.description,
      mode: metaFromRemote ? remote.mode : local.mode,
      pdfMeta: metaFromRemote ? (remote.pdfMeta || local.pdfMeta) : (local.pdfMeta || remote.pdfMeta),
      deleted: false,
      deletedAt: null,
      createdAt: Math.min(local.createdAt, remote.createdAt),
      updatedAt: Math.max(local.updatedAt, remote.updatedAt),
      exams: mergedExams
    });
  });

  window.examSets = Array.from(localMap.values());
  const visible = getVisibleExamSets();
  if (!visible.some((s) => s.id === window.activeExamSetId)) {
    window.activeExamSetId = visible.length > 0 ? visible[0].id : null;
  }

  saveExamSets(true);

  if (typeof window.updateExamSetsSidebarBadge === 'function') {
    window.updateExamSetsSidebarBadge();
  }
  if (window.activeWorkspaceMode === 'exam-sets' && typeof window.renderExamSetsWorkspace === 'function') {
    window.renderExamSetsWorkspace();
  }
  return true;
};

// Expose globals
window.loadExamSets = loadExamSets;
window.saveExamSets = saveExamSets;
window.getVisibleExamSets = getVisibleExamSets;
window.getActiveExamSet = getActiveExamSet;
window.setActiveExamSetId = setActiveExamSetId;
window.createExamSet = createExamSet;
window.updatePdfSplitExamSet = updatePdfSplitExamSet;
window.updateExamSetPdfMeta = updateExamSetPdfMeta;
window.renameExamSet = renameExamSet;
window.deleteExamSet = deleteExamSet;
window.addExamItemToSet = addExamItemToSet;
window.recomputeExamSetMode = recomputeExamSetMode;
window.addKatexExamsToSet = addKatexExamsToSet;
window.updateKatexExamQuestionMedia = updateKatexExamQuestionMedia;
window.setExamItemStatus = setExamItemStatus;
window.setExamItemScoreAndNote = setExamItemScoreAndNote;
window.deleteExamItem = deleteExamItem;
window.computeExamSetStats = computeExamSetStats;
window.computeAllExamSetsBadgeStats = computeAllExamSetsBadgeStats;
window.pickRandomTodoExam = pickRandomTodoExam;
window.normalizeExamSet = normalizeExamSet;
window.normalizeExamItem = normalizeExamItem;
