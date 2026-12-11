/* ============================================================================
   HSG Toán 12 TP.HCM — Exam Sets Store, IndexedDB PDF Blob Store & Sync Bridge
   (Completely isolated from PROBLEMS, problemStatus, and computeHsgTopicSummary)
============================================================================ */

const EXAM_SETS_KEY = 'hsg_exam_sets_v1';
const EXAM_SETS_ACTIVE_KEY = 'hsg_exam_sets_active_id_v1';
const PDF_DB_NAME = 'hsg_exam_sets_pdf_db_v1';
const PDF_STORE_NAME = 'pdfBlobs';
const HSG_META_BRIDGE_KEY = 'hsg_exam_sets_meta_bridge_v1';
const STUDYOS_BRIDGE_KEY = 'studyos_hsg_sets_bridge_v1';
const TOMBSTONE_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

const _esRoot = typeof window !== 'undefined' ? window : globalThis;

_esRoot.examSets = Array.isArray(_esRoot.examSets) ? _esRoot.examSets : [];
_esRoot.activeExamSetId = _esRoot.activeExamSetId || null;
_esRoot.activeWorkspaceMode = _esRoot.activeWorkspaceMode || 'bank';

const HSG_SCORING_PRESETS = {
  hsg_tphcm_6: {
    key: 'hsg_tphcm_6',
    label: 'HSG TP.HCM 6 câu (4-4-3-3-3-3 = 20đ)',
    maxScore: 20,
    questions: [
      { num: 1, label: 'Câu 1', max: 4 },
      { num: 2, label: 'Câu 2', max: 4 },
      { num: 3, label: 'Câu 3', max: 3 },
      { num: 4, label: 'Câu 4', max: 3 },
      { num: 5, label: 'Câu 5', max: 3 },
      { num: 6, label: 'Câu 6', max: 3 }
    ]
  },
  hsg_5q_20: {
    key: 'hsg_5q_20',
    label: '5 câu tự luận đều (4-4-4-4-4 = 20đ)',
    maxScore: 20,
    questions: [
      { num: 1, label: 'Câu 1', max: 4 },
      { num: 2, label: 'Câu 2', max: 4 },
      { num: 3, label: 'Câu 3', max: 4 },
      { num: 4, label: 'Câu 4', max: 4 },
      { num: 5, label: 'Câu 5', max: 4 }
    ]
  },
  hsg_7q_20: {
    key: 'hsg_7q_20',
    label: '7 câu tự luận (20đ)',
    maxScore: 20,
    questions: [
      { num: 1, label: 'Câu 1', max: 3 },
      { num: 2, label: 'Câu 2', max: 3 },
      { num: 3, label: 'Câu 3', max: 3 },
      { num: 4, label: 'Câu 4', max: 3 },
      { num: 5, label: 'Câu 5', max: 3 },
      { num: 6, label: 'Câu 6', max: 2.5 },
      { num: 7, label: 'Câu 7', max: 2.5 }
    ]
  },
  essay_10_5q: {
    key: 'essay_10_5q',
    label: 'Thang 10 (5 câu x 2đ)',
    maxScore: 10,
    questions: [
      { num: 1, label: 'Câu 1', max: 2 },
      { num: 2, label: 'Câu 2', max: 2 },
      { num: 3, label: 'Câu 3', max: 2 },
      { num: 4, label: 'Câu 4', max: 2 },
      { num: 5, label: 'Câu 5', max: 2 }
    ]
  },
  mixed_20: {
    key: 'mixed_20',
    label: 'TN + Tự luận (20đ: TN 6 + Đ/S 4 + TL 4-3-3)',
    maxScore: 20,
    questions: [
      { num: 1, label: 'Phần I (TN)', max: 6 },
      { num: 2, label: 'Phần II (Đ/S)', max: 4 },
      { num: 3, label: 'Câu 1 (TL)', max: 4 },
      { num: 4, label: 'Câu 2 (TL)', max: 3 },
      { num: 5, label: 'Câu 3 (TL)', max: 3 }
    ]
  },
  tn_10: {
    key: 'tn_10',
    label: 'Thang 10 chuẩn 3 phần (3-4-3)',
    maxScore: 10,
    questions: [
      { num: 1, label: 'Phần I', max: 3 },
      { num: 2, label: 'Phần II', max: 4 },
      { num: 3, label: 'Phần III', max: 3 }
    ]
  }
};

// ================= INDEXEDDB PDF BLOB STORE =================
_esRoot.HsgPdfBlobStore = (function () {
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
function esRound2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function esClamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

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

function esSanitizeScore(val, maxScore = null) {
  if (val === '' || val === null || val === undefined) return null;
  const normalized = typeof val === 'string' ? val.trim().replace(',', '.') : val;
  if (normalized === '') return null;
  const num = Number(normalized);
  if (!Number.isFinite(num)) return null;
  const upper = Number.isFinite(Number(maxScore)) && Number(maxScore) > 0 ? Number(maxScore) : 1000;
  const clamped = esClamp(num, 0, upper);
  return esRound2(clamped);
}

function normalizeScoringTemplate(rawTemplate) {
  const defaultPreset = HSG_SCORING_PRESETS.hsg_tphcm_6;
  if (!rawTemplate || typeof rawTemplate !== 'object') {
    return {
      presetKey: defaultPreset.key,
      maxScore: defaultPreset.maxScore,
      questions: defaultPreset.questions.map((q) => ({ ...q }))
    };
  }

  const presetCandidate =
    typeof rawTemplate.presetKey === 'string' && HSG_SCORING_PRESETS[rawTemplate.presetKey]
      ? HSG_SCORING_PRESETS[rawTemplate.presetKey]
      : null;

  const rawQs = Array.isArray(rawTemplate.questions) && rawTemplate.questions.length > 0
    ? rawTemplate.questions
    : (presetCandidate ? presetCandidate.questions : defaultPreset.questions);

  const questions = rawQs.map((q, idx) => {
    const qObj = q && typeof q === 'object' ? q : {};
    const maxVal = esRound2(esClamp(Number(qObj.max) || 1, 0.25, 100));
    return {
      num: idx + 1,
      label: String(qObj.label || `Câu ${idx + 1}`).trim() || `Câu ${idx + 1}`,
      max: maxVal
    };
  });

  const sumMax = esRound2(questions.reduce((s, q) => s + q.max, 0));
  const presetKey =
    typeof rawTemplate.presetKey === 'string' && rawTemplate.presetKey.trim()
      ? rawTemplate.presetKey.trim()
      : 'custom';

  return {
    presetKey,
    maxScore: sumMax > 0 ? sumMax : defaultPreset.maxScore,
    questions
  };
}

function normalizeExamScoring(rawScoring, fallbackTemplate = null) {
  if (!rawScoring || typeof rawScoring !== 'object') return null;
  const tpl = normalizeScoringTemplate(fallbackTemplate);
  const rawQs = Array.isArray(rawScoring.questions) ? rawScoring.questions : [];
  if (rawQs.length === 0) return null;

  const questions = rawQs.map((q, idx) => {
    const qObj = q && typeof q === 'object' ? q : {};
    const fbQ = tpl.questions[idx];
    const maxVal = esRound2(esClamp(Number(qObj.max) || (fbQ ? fbQ.max : 1), 0.25, 100));
    let scoreVal = null;
    if (qObj.score !== null && qObj.score !== undefined && qObj.score !== '') {
      const parsed = Number(typeof qObj.score === 'string' ? qObj.score.trim().replace(',', '.') : qObj.score);
      if (Number.isFinite(parsed)) {
        scoreVal = esRound2(esClamp(parsed, 0, maxVal));
      }
    }
    return {
      num: idx + 1,
      label: String(qObj.label || (fbQ ? fbQ.label : `Câu ${idx + 1}`)).trim() || `Câu ${idx + 1}`,
      max: maxVal,
      score: scoreVal,
      note: String(qObj.note || '').trim()
    };
  });

  const maxScore = esRound2(questions.reduce((s, q) => s + q.max, 0));
  const hasAnyScore = questions.some((q) => q.score !== null);
  const totalScore = hasAnyScore
    ? esRound2(questions.reduce((s, q) => s + (typeof q.score === 'number' ? q.score : 0), 0))
    : null;

  return {
    mode: typeof rawScoring.mode === 'string' && rawScoring.mode.trim() ? rawScoring.mode.trim() : 'hsg',
    presetKey:
      typeof rawScoring.presetKey === 'string' && rawScoring.presetKey.trim()
        ? rawScoring.presetKey.trim()
        : tpl.presetKey,
    maxScore,
    totalScore,
    questions
  };
}

function esSanitizeStudyOSStats(rawStats) {
  if (!rawStats || typeof rawStats !== 'object') return null;
  return {
    focusSeconds: Math.max(0, Math.round(Number(rawStats.focusSeconds) || 0)),
    pending: Boolean(rawStats.pending),
    reasons: Array.isArray(rawStats.reasons) ? rawStats.reasons.map((r) => String(r || '').trim()).filter(Boolean) : [],
    reasonsCount: Array.isArray(rawStats.reasons) ? rawStats.reasons.length : Math.max(0, Number(rawStats.reasonsCount) || 0),
    mistakes: String(rawStats.mistakes || '').trim(),
    comment: String(rawStats.comment || '').trim(),
    nextScheduledAt: rawStats.nextScheduledAt ? String(rawStats.nextScheduledAt) : '',
    studyosNodeId: String(rawStats.studyosNodeId || ''),
    studyosExamId: String(rawStats.studyosExamId || '')
  };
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

function normalizeExamItem(raw, fallbackOrder = 1, setScoringTemplate = null) {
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

  const tpl = normalizeScoringTemplate(setScoringTemplate);
  const scoring = e.scoring ? normalizeExamScoring(e.scoring, tpl) : null;
  const maxScore = Number(e.maxScore) > 0
    ? esRound2(e.maxScore)
    : (scoring && scoring.maxScore > 0 ? scoring.maxScore : (tpl.maxScore || 20));
  const pending = Boolean(e.pending);
  const durationNum = Number(e.duration);
  const duration = Number.isFinite(durationNum) && durationNum > 0 ? Math.round(durationNum) : 120;
  const sanitizedScore = esSanitizeScore(e.score, maxScore);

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
    pending,
    score: sanitizedScore,
    maxScore,
    scoring,
    note: String(e.note || ''),
    duration,
    doneAt: status === 'done' ? (Number(e.doneAt) || now) : null,
    updatedAt: Number(e.updatedAt) || now,
    lastOrigin: e.lastOrigin === 'studyos' ? 'studyos' : 'hsg',
    studyosStats: esSanitizeStudyOSStats(e.studyosStats)
  };
}

function normalizeExamSet(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const now = Date.now();
  const deleted = Boolean(s.deleted || s.deletedAt);
  const validModes = ['pdf', 'katex', 'hybrid'];
  const mode = validModes.includes(s.mode) ? s.mode : 'pdf';
  const scoringTemplate = normalizeScoringTemplate(s.scoringTemplate);
  const defaultDuration = Math.max(1, Math.round(Number(s.defaultDuration) || 120));
  const rawExams = !deleted && Array.isArray(s.exams) ? s.exams : [];
  const exams = rawExams
    .map((ex, idx) => normalizeExamItem(ex, idx + 1, scoringTemplate))
    .sort((a, b) => a.order - b.order);

  return {
    id: String(s.id || esGenerateId('set')),
    name: String(s.name || 'Bộ đề mới'),
    description: String(s.description || ''),
    mode,
    defaultDuration,
    scoringTemplate,
    pdfMeta: deleted ? null : esNormalizePdfMeta(s.pdfMeta),
    deleted,
    deletedAt: deleted ? (Number(s.deletedAt) || now) : null,
    createdAt: Number(s.createdAt) || now,
    updatedAt: Number(s.updatedAt) || now,
    lastOrigin: s.lastOrigin === 'studyos' ? 'studyos' : 'hsg',
    exams
  };
}

// ================= STORAGE & CRUD =================
function getStorageRef() {
  if (typeof localStorage !== 'undefined') return localStorage;
  if (_esRoot && _esRoot.localStorage) return _esRoot.localStorage;
  return null;
}

function loadExamSets() {
  const ls = getStorageRef();
  try {
    const raw = ls ? ls.getItem(EXAM_SETS_KEY) : null;
    const parsed = raw ? JSON.parse(raw) : [];
    _esRoot.examSets = Array.isArray(parsed) ? parsed.map(normalizeExamSet) : [];
  } catch (e) {
    console.warn('Error loading exam sets:', e);
    _esRoot.examSets = [];
  }

  try {
    const savedActive = ls ? ls.getItem(EXAM_SETS_ACTIVE_KEY) : null;
    _esRoot.activeExamSetId = savedActive || null;
  } catch (e) {
    _esRoot.activeExamSetId = null;
  }

  const visible = getVisibleExamSets();
  if (!visible.some((s) => s.id === _esRoot.activeExamSetId)) {
    _esRoot.activeExamSetId = visible.length > 0 ? visible[0].id : null;
  }

  // Apply any newer local StudyOS bridge updates on startup
  try {
    if (ls) {
      const bridgeRaw = ls.getItem(STUDYOS_BRIDGE_KEY);
      if (bridgeRaw) {
        const bridgeData = JSON.parse(bridgeRaw);
        if (bridgeData && typeof bridgeData === 'object') {
          applyStudyOSBridgeUpdates(bridgeData, { fromLocalMirror: true, skipRender: true });
        }
      }
    }
  } catch (e) {
    console.warn('Startup StudyOS bridge read warning:', e);
  }

  initStudyOSBridgeLocalListener();
  return _esRoot.examSets;
}

function saveExamSets(skipCloud = false, skipMirror = false) {
  const ls = getStorageRef();
  try {
    if (ls) {
      ls.setItem(EXAM_SETS_KEY, JSON.stringify(_esRoot.examSets));
      if (_esRoot.activeExamSetId) {
        ls.setItem(EXAM_SETS_ACTIVE_KEY, _esRoot.activeExamSetId);
      } else {
        ls.removeItem(EXAM_SETS_ACTIVE_KEY);
      }
    }
  } catch (e) {
    console.error('Error saving exam sets:', e);
  }

  if (!skipMirror) {
    writeExamSetsMetaLocalMirror();
  }

  if (typeof _esRoot.updateExamSetsSidebarBadge === 'function') {
    _esRoot.updateExamSetsSidebarBadge();
  }
  if (!skipCloud && typeof _esRoot.triggerCloudSave === 'function') {
    _esRoot.triggerCloudSave('examSets');
  }
}

function getVisibleExamSets() {
  return (Array.isArray(_esRoot.examSets) ? _esRoot.examSets : []).filter((s) => s && !s.deleted);
}

function getActiveExamSet() {
  const visible = getVisibleExamSets();
  if (visible.length === 0) {
    _esRoot.activeExamSetId = null;
    return null;
  }
  const found = visible.find((s) => s.id === _esRoot.activeExamSetId);
  if (found) return found;
  _esRoot.activeExamSetId = visible[0].id;
  return visible[0];
}

function setActiveExamSetId(setId) {
  const visible = getVisibleExamSets();
  if (visible.some((s) => s.id === setId)) {
    _esRoot.activeExamSetId = setId;
  } else {
    _esRoot.activeExamSetId = visible.length > 0 ? visible[0].id : null;
  }
  const ls = getStorageRef();
  try {
    if (ls) {
      if (_esRoot.activeExamSetId) {
        ls.setItem(EXAM_SETS_ACTIVE_KEY, _esRoot.activeExamSetId);
      } else {
        ls.removeItem(EXAM_SETS_ACTIVE_KEY);
      }
    }
  } catch (e) {}
}

function createExamSet({
  id,
  name,
  description = '',
  mode = 'pdf',
  defaultDuration = 120,
  scoringTemplate = null,
  pdfMeta = null,
  exams = [],
  lastOrigin = 'hsg',
  skipCloud = false
} = {}) {
  const now = Date.now();
  const normalized = normalizeExamSet({
    id: id || esGenerateId('set'),
    name: name || 'Bộ đề mới',
    description,
    mode,
    defaultDuration,
    scoringTemplate,
    pdfMeta,
    deleted: false,
    deletedAt: null,
    createdAt: now,
    updatedAt: now,
    lastOrigin,
    exams
  });

  const existingIdx = _esRoot.examSets.findIndex((s) => s.id === normalized.id);
  if (existingIdx >= 0) {
    _esRoot.examSets[existingIdx] = normalized;
  } else {
    _esRoot.examSets.push(normalized);
  }

  _esRoot.activeExamSetId = normalized.id;
  saveExamSets(skipCloud);
  return normalized;
}

function updatePdfSplitExamSet(setId, { name, description, pdfMeta, exams = [] } = {}) {
  const existing = _esRoot.examSets.find((s) => s.id === setId && !s.deleted);
  if (!existing) {
    return createExamSet({ id: setId, name, description, mode: 'pdf', pdfMeta, exams });
  }

  const now = Date.now();
  const oldBlobId = existing.pdfMeta && existing.pdfMeta.blobId ? existing.pdfMeta.blobId : '';
  const katexExams = Array.isArray(existing.exams)
    ? existing.exams.filter((e) => e && e.type === 'katex')
    : [];

  const mergedExams = [...exams, ...katexExams].map((ex, idx) =>
    normalizeExamItem(ex, idx + 1, existing.scoringTemplate)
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
    lastOrigin: 'hsg',
    exams: mergedExams
  });

  const idx = _esRoot.examSets.findIndex((s) => s.id === setId);
  if (idx >= 0) _esRoot.examSets[idx] = updated;
  _esRoot.activeExamSetId = updated.id;
  saveExamSets();

  const newBlobId = updated.pdfMeta && updated.pdfMeta.blobId ? updated.pdfMeta.blobId : '';
  if (oldBlobId && oldBlobId !== newBlobId && _esRoot.HsgPdfBlobStore) {
    const stillUsed = getVisibleExamSets().some(
      (other) =>
        (other.pdfMeta && other.pdfMeta.blobId === oldBlobId) ||
        other.exams.some((ex) => ex.pdfBlobId === oldBlobId)
    );
    if (!stillUsed) {
      _esRoot.HsgPdfBlobStore.deleteBlob(oldBlobId);
    }
  }

  return updated;
}

function updateExamSetPdfMeta(setId, pdfMeta) {
  const set = _esRoot.examSets.find((s) => s.id === setId && !s.deleted);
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
  set.lastOrigin = 'hsg';
  saveExamSets();
  return set;
}

function renameExamSet(setId, newName, newDesc) {
  const set = _esRoot.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set) return null;
  if (typeof newName === 'string' && newName.trim()) {
    set.name = newName.trim();
  }
  if (typeof newDesc === 'string') {
    set.description = newDesc.trim();
  }
  set.updatedAt = Date.now();
  set.lastOrigin = 'hsg';
  saveExamSets();
  return set;
}

function getExamEffectiveMaxScore(set, exam) {
  if (exam && Number(exam.maxScore) > 0) return esRound2(exam.maxScore);
  if (exam && exam.scoring && Number(exam.scoring.maxScore) > 0) return esRound2(exam.scoring.maxScore);
  if (set && set.scoringTemplate && Number(set.scoringTemplate.maxScore) > 0) {
    return esRound2(set.scoringTemplate.maxScore);
  }
  return 20;
}

function setExamSetScoringTemplate(setId, template, applyToUnstartedExams = true, defaultDuration = null) {
  const set = _esRoot.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set) return null;
  const normalizedTpl = normalizeScoringTemplate(template);
  const now = Date.now();
  set.scoringTemplate = normalizedTpl;
  if (Number.isFinite(Number(defaultDuration)) && Number(defaultDuration) > 0) {
    set.defaultDuration = Math.max(1, Math.round(Number(defaultDuration)));
  }
  set.updatedAt = now;
  set.lastOrigin = 'hsg';

  if (applyToUnstartedExams && Array.isArray(set.exams)) {
    set.exams.forEach((ex) => {
      if (!ex) return;
      const isUnstarted = ex.status === 'todo' && ex.score === null && !ex.pending && !ex.scoring;
      if (isUnstarted) {
        ex.maxScore = normalizedTpl.maxScore;
        if (Number.isFinite(Number(defaultDuration)) && Number(defaultDuration) > 0) {
          ex.duration = set.defaultDuration;
        }
        ex.updatedAt = now;
        ex.lastOrigin = 'hsg';
      }
    });
  }

  saveExamSets();
  return set;
}

function deleteExamSet(setId) {
  const set = _esRoot.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set) return false;

  const blobId = set.pdfMeta && set.pdfMeta.blobId ? set.pdfMeta.blobId : '';
  const now = Date.now();
  set.deleted = true;
  set.deletedAt = now;
  set.updatedAt = now;
  set.lastOrigin = 'hsg';
  set.exams = [];
  set.pdfMeta = null;

  if (_esRoot.activeExamSetId === setId) {
    const nextVisible = getVisibleExamSets();
    _esRoot.activeExamSetId = nextVisible.length > 0 ? nextVisible[0].id : null;
  }

  saveExamSets();

  if (blobId) {
    const stillUsed = getVisibleExamSets().some(
      (other) =>
        (other.pdfMeta && other.pdfMeta.blobId === blobId) ||
        other.exams.some((ex) => ex.pdfBlobId === blobId)
    );
    if (!stillUsed && _esRoot.HsgPdfBlobStore) {
      _esRoot.HsgPdfBlobStore.deleteBlob(blobId);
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

function addExamItemToSet(setId, examData = {}, skipCloud = false) {
  const set = _esRoot.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set) return null;
  const maxOrder = set.exams.reduce((m, ex) => Math.max(m, Number(ex.order) || 0), 0);
  const now = Date.now();
  const item = normalizeExamItem(
    {
      ...examData,
      order: examData.order || maxOrder + 1,
      duration: examData.duration || set.defaultDuration || 120,
      updatedAt: Number(examData.updatedAt) || now
    },
    maxOrder + 1,
    set.scoringTemplate
  );
  set.exams.push(item);
  set.exams.sort((a, b) => a.order - b.order);
  set.mode = recomputeExamSetMode(set);
  set.updatedAt = now;
  set.lastOrigin = item.lastOrigin || 'hsg';
  saveExamSets(skipCloud);
  return item;
}

function addKatexExamsToSet(setId, katexExams = []) {
  const set = _esRoot.examSets.find((s) => s.id === setId && !s.deleted);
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
        duration: rawEx.duration || set.defaultDuration || 120,
        updatedAt: now
      },
      orderNum,
      set.scoringTemplate
    );
    set.exams.push(item);
    added.push(item);
  });

  set.exams.sort((a, b) => a.order - b.order);
  set.mode = recomputeExamSetMode(set);
  set.updatedAt = now;
  set.lastOrigin = 'hsg';
  _esRoot.activeExamSetId = set.id;
  saveExamSets();
  return added;
}

function updateKatexExamQuestionMedia(setId, examId, qIdx, mediaPatch = {}) {
  const set = _esRoot.examSets.find((s) => s.id === setId && !s.deleted);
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
  exam.lastOrigin = 'hsg';
  set.updatedAt = now;
  saveExamSets();
  return q;
}

function setExamItemStatus(setId, examId, status) {
  const validStatuses = ['todo', 'review', 'done'];
  if (!validStatuses.includes(status)) return null;
  const set = _esRoot.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set) return null;
  const exam = set.exams.find((e) => e.id === examId);
  if (!exam) return null;

  const now = Date.now();
  exam.status = status;
  if (status === 'done') {
    exam.pending = false;
    exam.doneAt = exam.doneAt || now;
  } else {
    exam.doneAt = null;
  }
  exam.updatedAt = now;
  exam.lastOrigin = 'hsg';
  set.updatedAt = now;
  saveExamSets();
  return exam;
}

function setExamItemScoreAndNote(setId, examId, score, note) {
  const set = _esRoot.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set) return null;
  const exam = set.exams.find((e) => e.id === examId);
  if (!exam) return null;

  const now = Date.now();
  const effMax = getExamEffectiveMaxScore(set, exam);
  if (score !== undefined) {
    exam.maxScore = effMax;
    exam.score = esSanitizeScore(score, effMax);
    if (exam.score !== null) {
      exam.pending = false;
    }
  }
  if (typeof note === 'string') {
    exam.note = note;
  }
  exam.updatedAt = now;
  exam.lastOrigin = 'hsg';
  set.updatedAt = now;
  saveExamSets();
  return exam;
}

function setExamItemDetailedScoring(
  setId,
  examId,
  { pending, scoring, maxScore, score, note, status, duration } = {}
) {
  const set = _esRoot.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set) return null;
  const exam = set.exams.find((e) => e.id === examId);
  if (!exam) return null;

  const now = Date.now();
  let nextScoring = exam.scoring;
  if (scoring !== undefined) {
    nextScoring = scoring ? normalizeExamScoring(scoring, set.scoringTemplate) : null;
  }

  let nextMax = getExamEffectiveMaxScore(set, exam);
  if (nextScoring && nextScoring.maxScore > 0) {
    nextMax = nextScoring.maxScore;
  } else if (Number(maxScore) > 0) {
    nextMax = esRound2(Number(maxScore));
  }
  exam.maxScore = nextMax;
  exam.scoring = nextScoring;

  if (typeof pending === 'boolean') {
    exam.pending = pending;
  }

  if (score !== undefined) {
    exam.score = esSanitizeScore(score, nextMax);
  } else if (nextScoring && typeof nextScoring.totalScore === 'number') {
    exam.score = esSanitizeScore(nextScoring.totalScore, nextMax);
  }

  if (typeof note === 'string') {
    exam.note = note;
  }
  if (Number.isFinite(Number(duration)) && Number(duration) > 0) {
    exam.duration = Math.round(Number(duration));
  }

  if (status && ['todo', 'review', 'done'].includes(status)) {
    exam.status = status;
  } else {
    exam.status = exam.pending ? 'review' : exam.score !== null ? 'done' : exam.status;
  }
  exam.doneAt = exam.status === 'done' ? (exam.doneAt || now) : null;
  exam.updatedAt = now;
  exam.lastOrigin = 'hsg';
  set.updatedAt = now;
  saveExamSets();
  return exam;
}

function deleteExamItem(setId, examId) {
  const set = _esRoot.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set) return false;
  const before = set.exams.length;
  set.exams = set.exams.filter((e) => e.id !== examId);
  if (set.exams.length === before) return false;
  set.mode = recomputeExamSetMode(set);
  set.updatedAt = Date.now();
  set.lastOrigin = 'hsg';
  saveExamSets();
  return true;
}

// ================= STATS & RANDOM PICKER =================
function computeExamSetStats(set) {
  const exams = set && !set.deleted && Array.isArray(set.exams) ? set.exams : [];
  const total = exams.length;
  const tplMax = set?.scoringTemplate?.maxScore > 0 ? esRound2(set.scoringTemplate.maxScore) : 20;
  let done = 0;
  let review = 0;
  let todo = 0;
  let gradedCount = 0;
  let scoreSum = 0;
  let pctSum = 0;
  const maxSet = new Set();

  exams.forEach((ex) => {
    if (ex.status === 'done') done++;
    else if (ex.status === 'review') review++;
    else todo++;

    const exMax = getExamEffectiveMaxScore(set, ex);
    maxSet.add(esRound2(exMax));

    if (!ex.pending && typeof ex.score === 'number' && Number.isFinite(ex.score)) {
      gradedCount++;
      scoreSum += ex.score;
      pctSum += (ex.score / exMax) * 100;
    }
  });

  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const avgScore = gradedCount > 0 ? esRound2(scoreSum / gradedCount) : null;
  const avgPct = gradedCount > 0 ? esRound2(pctSum / gradedCount) : null;
  const commonMaxScore = maxSet.size === 1 ? Array.from(maxSet)[0] : null;
  const hasMixedScales = maxSet.size > 1;
  const primaryMaxScore = commonMaxScore || tplMax;

  return {
    total,
    done,
    review,
    todo,
    pct,
    gradedCount,
    avgScore,
    avgPct,
    commonMaxScore,
    hasMixedScales,
    primaryMaxScore
  };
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
  const set = _esRoot.examSets.find((s) => s.id === setId && !s.deleted);
  if (!set || !Array.isArray(set.exams) || set.exams.length === 0) return null;

  const todoPool = set.exams.filter((e) => e.status === 'todo');
  const reviewPool = set.exams.filter((e) => e.status === 'review');
  const pool = todoPool.length > 0 ? todoPool : reviewPool.length > 0 ? reviewPool : set.exams;

  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx] || null;
}

// ================= SYNC, METADATA BRIDGE & SAME-ORIGIN MIRROR =================
function stripBinaryFieldsDeep(obj) {
  if (obj === null || obj === undefined) return obj;
  if (Array.isArray(obj)) return obj.map(stripBinaryFieldsDeep);
  if (typeof obj === 'object') {
    const out = {};
    const forbidden = new Set(['blob', 'arrayBuffer', 'pdfDoc', 'file']);
    for (const [k, v] of Object.entries(obj)) {
      if (forbidden.has(k)) continue;
      if (typeof Blob !== 'undefined' && v instanceof Blob) continue;
      if (typeof ArrayBuffer !== 'undefined' && (v instanceof ArrayBuffer || ArrayBuffer.isView(v))) continue;
      out[k] = stripBinaryFieldsDeep(v);
    }
    return out;
  }
  return obj;
}

function buildExamSetsMetaPayload() {
  const now = Date.now();
  const list = Array.isArray(_esRoot.examSets) ? _esRoot.examSets : [];
  let maxUpdated = 0;

  const sets = [];
  list.forEach((rawSet) => {
    if (!rawSet || !rawSet.id) return;
    const s = normalizeExamSet(rawSet);
    if (s.deleted) {
      const delAge = now - (Number(s.deletedAt) || Number(s.updatedAt) || 0);
      if (delAge > TOMBSTONE_RETENTION_MS) return;
      maxUpdated = Math.max(maxUpdated, s.updatedAt || 0);
      sets.push({
        id: s.id,
        name: s.name,
        deleted: true,
        deletedAt: s.deletedAt || s.updatedAt,
        updatedAt: s.updatedAt,
        lastOrigin: s.lastOrigin || 'hsg',
        exams: []
      });
      return;
    }

    maxUpdated = Math.max(maxUpdated, s.updatedAt || 0);
    const metaExams = (Array.isArray(s.exams) ? s.exams : []).map((ex) => {
      maxUpdated = Math.max(maxUpdated, ex.updatedAt || 0);
      return {
        id: ex.id,
        order: ex.order,
        title: ex.title,
        subtitle: ex.subtitle || '',
        type: ex.type,
        examPages: ex.examPages ? { start: ex.examPages.start, end: ex.examPages.end } : null,
        answerPages: ex.answerPages ? { start: ex.answerPages.start, end: ex.answerPages.end } : null,
        questionCount: Array.isArray(ex.questions) && ex.questions.length > 0
          ? ex.questions.length
          : (s.scoringTemplate?.questions?.length || 6),
        status: ex.status,
        pending: Boolean(ex.pending),
        score: ex.score,
        maxScore: ex.maxScore,
        scoring: ex.scoring ? {
          mode: ex.scoring.mode || 'hsg',
          presetKey: ex.scoring.presetKey || s.scoringTemplate?.presetKey || 'custom',
          maxScore: ex.scoring.maxScore,
          totalScore: ex.scoring.totalScore,
          questions: ex.scoring.questions.map((q) => ({
            num: q.num,
            label: q.label,
            max: q.max,
            score: q.score,
            note: q.note || ''
          }))
        } : null,
        note: ex.note || '',
        duration: ex.duration || s.defaultDuration || 120,
        doneAt: ex.doneAt || null,
        updatedAt: ex.updatedAt,
        lastOrigin: ex.lastOrigin || 'hsg'
      };
    });

    sets.push({
      id: s.id,
      name: s.name,
      description: s.description || '',
      mode: s.mode,
      deleted: false,
      deletedAt: null,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
      defaultDuration: s.defaultDuration,
      scoringTemplate: s.scoringTemplate,
      pdfMeta: s.pdfMeta ? {
        fileName: s.pdfMeta.fileName || '',
        totalPages: Number(s.pdfMeta.totalPages) || 0
      } : null,
      lastOrigin: s.lastOrigin || 'hsg',
      exams: metaExams
    });
  });

  return {
    schemaVersion: 1,
    updatedAt: maxUpdated || now,
    sets
  };
}

function writeExamSetsMetaLocalMirror() {
  const ls = getStorageRef();
  if (!ls) return;
  try {
    const payload = buildExamSetsMetaPayload();
    ls.setItem(HSG_META_BRIDGE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn('writeExamSetsMetaLocalMirror warning:', e);
  }
}

function stableExamBridgeSignature(ex) {
  if (!ex || typeof ex !== 'object') return '';
  return JSON.stringify({
    title: ex.title || '',
    status: ex.status || 'todo',
    pending: Boolean(ex.pending),
    score: ex.score === undefined ? null : ex.score,
    maxScore: Number(ex.maxScore) || 20,
    scoring: ex.scoring ? {
      maxScore: ex.scoring.maxScore,
      questions: (ex.scoring.questions || []).map((q) => [q.num, q.label, q.max, q.score, q.note || ''])
    } : null,
    note: ex.note || '',
    duration: Number(ex.duration) || 120,
    doneAt: ex.doneAt || null
  });
}

function stableSetBridgeSignature(s) {
  if (!s || typeof s !== 'object') return '';
  return JSON.stringify({
    name: s.name || '',
    description: s.description || '',
    defaultDuration: Number(s.defaultDuration) || 120,
    scoringTemplate: s.scoringTemplate || null
  });
}

function applyStudyOSBridgeUpdates(bridgeData, opts = {}) {
  if (!bridgeData || typeof bridgeData !== 'object') {
    return { changed: false, createdFromStudyOS: false };
  }

  const setPatches = bridgeData.setPatches && typeof bridgeData.setPatches === 'object' ? bridgeData.setPatches : {};
  const examPatches = bridgeData.examPatches && typeof bridgeData.examPatches === 'object' ? bridgeData.examPatches : {};
  let contentChanged = false;
  let statsChanged = false;
  let createdFromStudyOS = false;

  // 1. Apply Set patches
  Object.values(setPatches).forEach((patch) => {
    if (!patch || typeof patch !== 'object' || !patch.setId) return;
    let existing = _esRoot.examSets.find((s) => s.id === patch.setId);

    if (!existing) {
      if (patch.createdFromStudyOS && !patch.deletedInHsg) {
        const created = normalizeExamSet({
          id: patch.setId,
          name: patch.name || 'Bộ đề StudyOS',
          description: patch.description || '',
          mode: 'katex',
          defaultDuration: patch.defaultDuration || 120,
          scoringTemplate: patch.scoringTemplate,
          createdAt: Number(patch.updatedAt) || Date.now(),
          updatedAt: Number(patch.updatedAt) || Date.now(),
          lastOrigin: 'studyos',
          exams: []
        });
        _esRoot.examSets.push(created);
        contentChanged = true;
        createdFromStudyOS = true;
      }
      return;
    }

    if (existing.deleted) return;
    const patchStamp = Number(patch.updatedAt) || 0;
    if (patchStamp > (Number(existing.updatedAt) || 0)) {
      const candidate = {
        name: typeof patch.name === 'string' && patch.name.trim() ? patch.name.trim() : existing.name,
        description: typeof patch.description === 'string' ? patch.description : existing.description,
        defaultDuration: Number(patch.defaultDuration) > 0 ? Math.round(Number(patch.defaultDuration)) : existing.defaultDuration,
        scoringTemplate: patch.scoringTemplate ? normalizeScoringTemplate(patch.scoringTemplate) : existing.scoringTemplate
      };
      if (stableSetBridgeSignature(candidate) !== stableSetBridgeSignature(existing)) {
        existing.name = candidate.name;
        existing.description = candidate.description;
        existing.defaultDuration = candidate.defaultDuration;
        existing.scoringTemplate = candidate.scoringTemplate;
        existing.updatedAt = patchStamp;
        existing.lastOrigin = 'studyos';
        contentChanged = true;
      }
    }
  });

  // 2. Apply Exam patches
  Object.values(examPatches).forEach((patch) => {
    if (!patch || typeof patch !== 'object' || !patch.setId || !patch.examId) return;
    const set = _esRoot.examSets.find((s) => s.id === patch.setId && !s.deleted);
    if (!set) return;

    let ex = set.exams.find((e) => e.id === patch.examId);
    if (!ex) {
      if (patch.createdFromStudyOS) {
        const nextOrder = Number(patch.order) > 0
          ? Number(patch.order)
          : (set.exams.reduce((m, it) => Math.max(m, Number(it.order) || 0), 0) + 1);
        ex = normalizeExamItem(
          {
            id: patch.examId,
            order: nextOrder,
            title: patch.title || `Đề số ${String(nextOrder).padStart(2, '0')}`,
            type: 'katex',
            status: patch.status || 'todo',
            pending: Boolean(patch.pending),
            score: patch.score,
            maxScore: patch.maxScore || set.scoringTemplate?.maxScore || 20,
            scoring: patch.scoring || null,
            note: patch.note || '',
            duration: patch.duration || set.defaultDuration || 120,
            doneAt: patch.doneAt || null,
            updatedAt: Number(patch.updatedAt) || Date.now(),
            lastOrigin: 'studyos'
          },
          nextOrder,
          set.scoringTemplate
        );
        set.exams.push(ex);
        set.exams.sort((a, b) => a.order - b.order);
        set.mode = recomputeExamSetMode(set);
        set.updatedAt = Math.max(Number(set.updatedAt) || 0, ex.updatedAt);
        contentChanged = true;
        createdFromStudyOS = true;
      } else {
        return;
      }
    }

    // Always sync pure display studyosStats without bumping updatedAt
    const nextStats = esSanitizeStudyOSStats({
      focusSeconds: patch.focusSeconds,
      pending: patch.pending,
      reasons: patch.reasons,
      mistakes: patch.mistakes,
      comment: patch.comment,
      nextScheduledAt: patch.nextScheduledAt,
      studyosNodeId: patch.studyosNodeId,
      studyosExamId: patch.studyosExamId
    });
    if (JSON.stringify(ex.studyosStats) !== JSON.stringify(nextStats)) {
      ex.studyosStats = nextStats;
      statsChanged = true;
    }

    // Content fields: only update if incoming timestamp is strictly newer AND content differs
    const patchStamp = Number(patch.updatedAt) || 0;
    if (patchStamp > (Number(ex.updatedAt) || 0)) {
      const nextScoring = patch.scoring !== undefined
        ? (patch.scoring ? normalizeExamScoring(patch.scoring, set.scoringTemplate) : null)
        : ex.scoring;
      const nextMax = Number(patch.maxScore) > 0
        ? esRound2(Number(patch.maxScore))
        : (nextScoring && nextScoring.maxScore > 0 ? nextScoring.maxScore : ex.maxScore);
      const nextScore = patch.score !== undefined ? esSanitizeScore(patch.score, nextMax) : ex.score;
      const nextStatus = ['todo', 'review', 'done'].includes(patch.status) ? patch.status : ex.status;
      const nextPending = typeof patch.pending === 'boolean' ? patch.pending : ex.pending;
      const nextTitle = typeof patch.title === 'string' && patch.title.trim() ? patch.title.trim() : ex.title;
      const nextNote = typeof patch.note === 'string' ? patch.note : ex.note;
      const nextDuration = Number(patch.duration) > 0 ? Math.round(Number(patch.duration)) : ex.duration;
      const nextDoneAt = nextStatus === 'done' ? (Number(patch.doneAt) || ex.doneAt || patchStamp) : null;

      const candidate = {
        title: nextTitle,
        status: nextStatus,
        pending: nextPending,
        score: nextScore,
        maxScore: nextMax,
        scoring: nextScoring,
        note: nextNote,
        duration: nextDuration,
        doneAt: nextDoneAt
      };

      if (stableExamBridgeSignature(candidate) !== stableExamBridgeSignature(ex)) {
        ex.title = nextTitle;
        ex.status = nextStatus;
        ex.pending = nextPending;
        ex.score = nextScore;
        ex.maxScore = nextMax;
        ex.scoring = nextScoring;
        ex.note = nextNote;
        ex.duration = nextDuration;
        ex.doneAt = nextDoneAt;
        ex.updatedAt = patchStamp;
        ex.lastOrigin = 'studyos';
        set.updatedAt = Math.max(Number(set.updatedAt) || 0, patchStamp);
        contentChanged = true;
      }
    }
  });

  if (contentChanged || statsChanged) {
    // skipCloud = true to prevent ping-pong loop; skipMirror = !contentChanged so pure stats don't rewrite meta mirror
    saveExamSets(true, !contentChanged);
    if (!opts.skipRender && _esRoot.activeWorkspaceMode === 'exam-sets' && typeof _esRoot.renderExamSetsWorkspace === 'function') {
      _esRoot.renderExamSetsWorkspace();
    }
  }

  if (
    createdFromStudyOS &&
    _esRoot.__pendingExamSetDeepLink &&
    typeof _esRoot.tryResolvePendingExamSetDeepLink === 'function'
  ) {
    setTimeout(() => _esRoot.tryResolvePendingExamSetDeepLink(), 30);
  }

  return { changed: contentChanged || statsChanged, contentChanged, createdFromStudyOS };
}

let studyOSBridgeListenerBound = false;
function initStudyOSBridgeLocalListener() {
  if (studyOSBridgeListenerBound) return;
  if (typeof _esRoot.addEventListener !== 'function') return;
  studyOSBridgeListenerBound = true;
  _esRoot.addEventListener('storage', (e) => {
    if (!e || e.key !== STUDYOS_BRIDGE_KEY || !e.newValue) return;
    try {
      const data = JSON.parse(e.newValue);
      if (data && typeof data === 'object') {
        applyStudyOSBridgeUpdates(data, { fromLocalMirror: true });
      }
    } catch (err) {
      console.warn('StudyOS bridge storage event error:', err);
    }
  });
}

_esRoot.getExamSetsSyncPayload = function () {
  return (Array.isArray(_esRoot.examSets) ? _esRoot.examSets : []).map((set) =>
    stripBinaryFieldsDeep(normalizeExamSet(set))
  );
};

_esRoot.mergeRemoteExamSets = function (remoteList, options = {}) {
  if (!Array.isArray(remoteList)) return false;
  const forceRestoreDeleted = Boolean(options && options.forceRestoreDeleted);

  const localMap = new Map();
  (Array.isArray(_esRoot.examSets) ? _esRoot.examSets : []).forEach((s) => {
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
        const chosen = rEx.updatedAt > lEx.updatedAt ? rEx : lEx;
        const other = chosen === rEx ? lEx : rEx;
        mergedExamMap.set(rEx.id, {
          ...chosen,
          studyosStats: chosen.studyosStats || other.studyosStats || null
        });
      }
    });

    const mergedExams = Array.from(mergedExamMap.values()).sort((a, b) => a.order - b.order);

    localMap.set(remote.id, {
      id: remote.id,
      name: metaFromRemote ? remote.name : local.name,
      description: metaFromRemote ? remote.description : local.description,
      mode: metaFromRemote ? remote.mode : local.mode,
      defaultDuration: metaFromRemote ? remote.defaultDuration : local.defaultDuration,
      scoringTemplate: metaFromRemote ? remote.scoringTemplate : local.scoringTemplate,
      pdfMeta: metaFromRemote ? (remote.pdfMeta || local.pdfMeta) : (local.pdfMeta || remote.pdfMeta),
      deleted: false,
      deletedAt: null,
      createdAt: Math.min(local.createdAt, remote.createdAt),
      updatedAt: Math.max(local.updatedAt, remote.updatedAt),
      lastOrigin: metaFromRemote ? remote.lastOrigin : local.lastOrigin,
      exams: mergedExams
    });
  });

  _esRoot.examSets = Array.from(localMap.values());
  const visible = getVisibleExamSets();
  if (!visible.some((s) => s.id === _esRoot.activeExamSetId)) {
    _esRoot.activeExamSetId = visible.length > 0 ? visible[0].id : null;
  }

  saveExamSets(true);

  if (typeof _esRoot.updateExamSetsSidebarBadge === 'function') {
    _esRoot.updateExamSetsSidebarBadge();
  }
  if (_esRoot.activeWorkspaceMode === 'exam-sets' && typeof _esRoot.renderExamSetsWorkspace === 'function') {
    _esRoot.renderExamSetsWorkspace();
  }
  if (_esRoot.__pendingExamSetDeepLink && typeof _esRoot.tryResolvePendingExamSetDeepLink === 'function') {
    setTimeout(() => _esRoot.tryResolvePendingExamSetDeepLink(), 30);
  }
  return true;
};

// Expose globals
_esRoot.HSG_SCORING_PRESETS = HSG_SCORING_PRESETS;
_esRoot.HSG_META_BRIDGE_KEY = HSG_META_BRIDGE_KEY;
_esRoot.STUDYOS_BRIDGE_KEY = STUDYOS_BRIDGE_KEY;
_esRoot.loadExamSets = loadExamSets;
_esRoot.saveExamSets = saveExamSets;
_esRoot.getVisibleExamSets = getVisibleExamSets;
_esRoot.getActiveExamSet = getActiveExamSet;
_esRoot.setActiveExamSetId = setActiveExamSetId;
_esRoot.createExamSet = createExamSet;
_esRoot.updatePdfSplitExamSet = updatePdfSplitExamSet;
_esRoot.updateExamSetPdfMeta = updateExamSetPdfMeta;
_esRoot.renameExamSet = renameExamSet;
_esRoot.getExamEffectiveMaxScore = getExamEffectiveMaxScore;
_esRoot.setExamSetScoringTemplate = setExamSetScoringTemplate;
_esRoot.deleteExamSet = deleteExamSet;
_esRoot.addExamItemToSet = addExamItemToSet;
_esRoot.recomputeExamSetMode = recomputeExamSetMode;
_esRoot.addKatexExamsToSet = addKatexExamsToSet;
_esRoot.updateKatexExamQuestionMedia = updateKatexExamQuestionMedia;
_esRoot.setExamItemStatus = setExamItemStatus;
_esRoot.setExamItemScoreAndNote = setExamItemScoreAndNote;
_esRoot.setExamItemDetailedScoring = setExamItemDetailedScoring;
_esRoot.deleteExamItem = deleteExamItem;
_esRoot.computeExamSetStats = computeExamSetStats;
_esRoot.computeAllExamSetsBadgeStats = computeAllExamSetsBadgeStats;
_esRoot.pickRandomTodoExam = pickRandomTodoExam;
_esRoot.normalizeExamSet = normalizeExamSet;
_esRoot.normalizeExamItem = normalizeExamItem;
_esRoot.normalizeScoringTemplate = normalizeScoringTemplate;
_esRoot.normalizeExamScoring = normalizeExamScoring;
_esRoot.esSanitizeScore = esSanitizeScore;
_esRoot.buildExamSetsMetaPayload = buildExamSetsMetaPayload;
_esRoot.writeExamSetsMetaLocalMirror = writeExamSetsMetaLocalMirror;
_esRoot.applyStudyOSBridgeUpdates = applyStudyOSBridgeUpdates;
_esRoot.initStudyOSBridgeLocalListener = initStudyOSBridgeLocalListener;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    HSG_SCORING_PRESETS,
    HSG_META_BRIDGE_KEY,
    STUDYOS_BRIDGE_KEY,
    loadExamSets,
    saveExamSets,
    getVisibleExamSets,
    getActiveExamSet,
    setActiveExamSetId,
    createExamSet,
    updatePdfSplitExamSet,
    updateExamSetPdfMeta,
    renameExamSet,
    getExamEffectiveMaxScore,
    setExamSetScoringTemplate,
    deleteExamSet,
    addExamItemToSet,
    recomputeExamSetMode,
    addKatexExamsToSet,
    updateKatexExamQuestionMedia,
    setExamItemStatus,
    setExamItemScoreAndNote,
    setExamItemDetailedScoring,
    deleteExamItem,
    computeExamSetStats,
    computeAllExamSetsBadgeStats,
    pickRandomTodoExam,
    normalizeExamSet,
    normalizeExamItem,
    normalizeScoringTemplate,
    normalizeExamScoring,
    esSanitizeScore,
    buildExamSetsMetaPayload,
    writeExamSetsMetaLocalMirror,
    applyStudyOSBridgeUpdates,
    initStudyOSBridgeLocalListener,
    getExamSetsSyncPayload: _esRoot.getExamSetsSyncPayload,
    mergeRemoteExamSets: _esRoot.mergeRemoteExamSets
  };
}

