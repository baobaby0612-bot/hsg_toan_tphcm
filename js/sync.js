/* ============================================================================
   HSG Toán 12 TP.HCM — Firebase Real-Time Cloud Sync & Mobile Drawer
   (Synchronized with StudyOS 2027 Firebase Project & Google Auth UX)
============================================================================ */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  onSnapshot
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

// Exact same Firebase project as StudyOS 2027
const firebaseConfig = {
  apiKey: 'AIzaSyADd6iS8ls9aV4BxUnBVsZKHKUKK2u-G6U',
  authDomain: 'studyos-2027-9e79b.firebaseapp.com',
  projectId: 'studyos-2027-9e79b',
  storageBucket: 'studyos-2027-9e79b.firebasestorage.app',
  messagingSenderId: '811390083997',
  appId: '1:811390083997:web:1edaa570c98171a8788574'
};

const CLIENT_ID = 'hsg_' + Math.random().toString(36).slice(2, 10);
const MAX_DOC_BYTES = 700 * 1024;
const MAX_SINGLE_IMG_BYTES = 450 * 1024;
const MAX_CHUNKS_PER_SECTION = 20;
const MAX_EXAM_SETS_CHUNKS = 120;

function getMaxChunksLimit(rootName) {
  return rootName === 'hsg_exam_sets' ? MAX_EXAM_SETS_CHUNKS : MAX_CHUNKS_PER_SECTION;
}

let auth = null;
let db = null;
let currentUser = null;
let unsubscribers = [];
let pushTimer = null;
let isApplyingRemote = false;
let isPushing = false;
let queuedPush = null;
const lastKnownChunkCount = { hsg_custom_problems: 1, hsg_diagrams: 1, hsg_exam_sets: 1 };
const snapshotSeq = { hsg_custom_problems: 0, hsg_diagrams: 0, hsg_exam_sets: 0 };

const ALL_SYNC_SECTIONS = ['progress', 'customProblems', 'diagrams', 'examSets'];
const DOC_TO_SECTION = {
  hsg_progress: 'progress',
  hsg_custom_problems: 'customProblems',
  hsg_diagrams: 'diagrams',
  hsg_exam_sets: 'examSets'
};
const dirtySections = new Set();
const lastAppliedRemoteStamp = {
  hsg_progress: 0,
  hsg_custom_problems: 0,
  hsg_diagrams: 0,
  hsg_exam_sets: 0,
  studyos_hsg_sets_bridge: 0
};
let hasSyncedInitialCloud = false;

function normalizeSyncSections(sections) {
  if (!sections || sections === 'all') return ALL_SYNC_SECTIONS;
  const rawList = Array.isArray(sections) ? sections : String(sections).split(',');
  const out = [];
  rawList.forEach((s) => {
    const trimmed = String(s || '').trim();
    if (ALL_SYNC_SECTIONS.includes(trimmed) && !out.includes(trimmed)) {
      out.push(trimmed);
    }
  });
  return out.length > 0 ? out : ALL_SYNC_SECTIONS;
}

function resetSyncTracking() {
  dirtySections.clear();
  lastAppliedRemoteStamp.hsg_progress = 0;
  lastAppliedRemoteStamp.hsg_custom_problems = 0;
  lastAppliedRemoteStamp.hsg_diagrams = 0;
  lastAppliedRemoteStamp.hsg_exam_sets = 0;
  lastAppliedRemoteStamp.studyos_hsg_sets_bridge = 0;
  hasSyncedInitialCloud = false;
}

const textEncoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;

const isConfigured =
  firebaseConfig.apiKey && !firebaseConfig.apiKey.includes('DAN_API_KEY');

if (isConfigured) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

function notify(msg, type = 'info') {
  if (typeof window.showToast === 'function') {
    window.showToast(msg, type);
  }
}

// ================= SIDEBAR CLOUD SYNC PANEL (EXACT STUDYOS 2027 UI) =================
function injectSyncPanel() {
  const footer = document.querySelector('.sidebar-footer');
  if (!footer || document.getElementById('cloud-sync-box')) return;

  const box = document.createElement('div');
  box.id = 'cloud-sync-box';
  box.className = 'cloud-sync-box';
  box.innerHTML = `
    <div class="cloud-sync-head">
      <span class="footer-label" style="margin:0;">Đồng bộ đám mây</span>
      <span class="sync-status-dot" id="sync-status-text">Chưa đăng nhập</span>
    </div>
    <div id="sync-logged-out">
      <button type="button" class="btn-primary full-btn btn-sm" id="btn-google-signin">
        Đăng nhập Google để đồng bộ
      </button>
    </div>
    <div id="sync-logged-in" class="hidden">
      <div class="sync-user-row">
        <img id="sync-user-avatar" class="sync-avatar" alt="" />
        <div class="sync-user-info">
          <div id="sync-user-name" class="sync-user-name"></div>
          <div id="sync-user-email" class="sync-user-email"></div>
        </div>
      </div>
      <div class="backup-actions" style="margin-top:6px;">
        <button type="button" class="btn-ghost btn-sm" id="btn-sync-now">↻ Đồng bộ</button>
        <button type="button" class="btn-ghost btn-sm" id="btn-google-signout">Đăng xuất</button>
      </div>
    </div>
    <div id="sync-error-detail" class="sync-error-detail hidden"></div>
  `;

  footer.insertBefore(box, footer.firstChild);

  document.getElementById('btn-google-signin').addEventListener('click', handleSignIn);
  document.getElementById('btn-google-signout').addEventListener('click', handleSignOut);
  document.getElementById('btn-sync-now').addEventListener('click', () => {
    if (!currentUser) return;
    pushAllToCloud(true);
  });
}

function setSyncStatus(text, type = 'muted') {
  const el = document.getElementById('sync-status-text');
  if (!el) return;
  el.textContent = text;
  el.className = `sync-status-dot ${type}`;
}

function showSyncErrorDetail(text) {
  const el = document.getElementById('sync-error-detail');
  if (!el) return;
  el.textContent = text || '';
  el.classList.toggle('hidden', !text);
}

function clearSyncErrorDetail() {
  showSyncErrorDetail('');
}

function describeFirestoreError(err) {
  const code = err?.code || '';
  const msg = err?.message || '';
  if (code === 'permission-denied' || /permission/i.test(msg)) {
    return `Firebase từ chối quyền ghi (${code || 'permission-denied'}). Kiểm tra Firestore Rules cho users/{uid}/studyos.`;
  }
  if (
    code === 'invalid-argument' ||
    /invalid-argument|exceeds the maximum allowed size|nested arrays|Unsupported field value/i.test(msg)
  ) {
    return `Dữ liệu không hợp lệ hoặc vượt giới hạn (${code || 'invalid-argument'}): ${msg || 'vui lòng thử lại'}`;
  }
  if (code === 'unauthenticated') {
    return 'Phiên đăng nhập Google đã hết hạn (unauthenticated). Hãy đăng xuất rồi đăng nhập lại.';
  }
  if (code === 'unavailable' || code === 'deadline-exceeded') {
    return `Không kết nối được máy chủ Firebase (${code}) — kiểm tra mạng, VPN hoặc trình chặn quảng cáo.`;
  }
  if (code === 'resource-exhausted') {
    return 'Đã vượt hạn mức Firebase trong ngày (resource-exhausted).';
  }
  return code ? `${code}: ${msg || 'Lỗi đồng bộ Firebase'}` : msg || 'Lỗi không xác định khi đồng bộ Firebase';
}

async function handleSignIn() {
  if (!isConfigured || !auth) {
    notify('Chưa cấu hình Firebase!', 'error');
    return;
  }
  const provider = new GoogleAuthProvider();
  clearSyncErrorDetail();
  try {
    setSyncStatus('Đang đăng nhập...', 'syncing');
    await signInWithPopup(auth, provider);
  } catch (err) {
    if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') {
      setSyncStatus('Chưa đăng nhập', 'muted');
      notify('Bạn đã đóng cửa sổ đăng nhập Google.', 'info');
    } else if (
      err.code === 'auth/popup-blocked' ||
      err.code === 'auth/operation-not-supported-in-this-environment'
    ) {
      try {
        await signInWithRedirect(auth, provider);
      } catch (redirErr) {
        const detail = describeFirestoreError(redirErr);
        setSyncStatus('Lỗi đăng nhập', 'error');
        showSyncErrorDetail(detail);
        notify('Không thể đăng nhập Google. Kiểm tra Authorized domains trên Firebase.', 'error');
      }
    } else {
      const detail = describeFirestoreError(err);
      setSyncStatus('Lỗi đăng nhập', 'error');
      showSyncErrorDetail(detail);
      notify(`Lỗi đăng nhập: ${err.code || err.message}`, 'error');
    }
  }
}

async function handleSignOut() {
  if (!auth) return;
  const ok = confirm(
    'Đăng xuất tài khoản Google? Dữ liệu hiện tại vẫn được giữ trên máy này nhưng sẽ tạm ngừng đồng bộ.'
  );
  if (!ok) return;
  clearTimeout(pushTimer);
  pushTimer = null;
  queuedPush = null;
  stopCloudListeners();
  clearSyncErrorDetail();
  await signOut(auth);
  notify('Đã đăng xuất tài khoản Google.', 'info');
}

// ================= DATA SANITIZATION, DEDUPLICATION & AUTO-CHUNKING =================
function utf8ByteSize(value) {
  const str = typeof value === 'string' ? value : JSON.stringify(value);
  if (!str) return 0;
  if (textEncoder) return textEncoder.encode(str).length;
  if (typeof Blob !== 'undefined') return new Blob([str]).size;
  return unescape(encodeURIComponent(str)).length;
}

function sanitizeForFirestore(value, insideArray = false) {
  if (value === null || value === undefined) return insideArray ? null : undefined;
  const t = typeof value;
  if (t === 'boolean' || t === 'string') return value;
  if (t === 'number') return Number.isFinite(value) ? value : 0;
  if (t === 'function' || t === 'symbol') return insideArray ? null : undefined;

  if (Array.isArray(value)) {
    const arr = [];
    for (let i = 0; i < value.length; i++) {
      const rawEl = value[i];
      if (rawEl === undefined || typeof rawEl === 'function' || typeof rawEl === 'symbol') {
        continue;
      }
      if (Array.isArray(rawEl)) {
        const cleanNested = sanitizeForFirestore(rawEl, false);
        arr.push(JSON.stringify(cleanNested));
      } else {
        const cleanEl = sanitizeForFirestore(rawEl, false);
        if (cleanEl !== undefined) arr.push(cleanEl);
      }
    }
    return arr;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (t === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (!k || v === undefined || typeof v === 'function' || typeof v === 'symbol') continue;
      const cleanVal = sanitizeForFirestore(v, false);
      if (cleanVal !== undefined) out[k] = cleanVal;
    }
    return out;
  }

  return String(value);
}

async function recompressDataUrlIfOversized(dataUrl, maxBytes = MAX_SINGLE_IMG_BYTES) {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    return {
      dataUrl: typeof dataUrl === 'string' ? dataUrl : '',
      compressed: false,
      dropped: false
    };
  }
  if (
    dataUrl.length <= maxBytes &&
    (dataUrl.includes(';base64,') || dataUrl.length * 3 <= maxBytes)
  ) {
    return { dataUrl, compressed: false, dropped: false };
  }
  if (utf8ByteSize(dataUrl) <= maxBytes) {
    return { dataUrl, compressed: false, dropped: false };
  }
  if (typeof Image === 'undefined' || typeof document === 'undefined') {
    return { dataUrl: '', compressed: false, dropped: true };
  }

  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image decode error'));
      el.src = dataUrl;
    });

    const steps = [
      { maxDim: 760, q: 0.74 },
      { maxDim: 640, q: 0.62 },
      { maxDim: 520, q: 0.50 },
      { maxDim: 420, q: 0.40 }
    ];

    for (const step of steps) {
      let w = img.naturalWidth || img.width || 800;
      let h = img.naturalHeight || img.height || 600;
      if (w > step.maxDim || h > step.maxDim) {
        if (w > h) {
          h = Math.max(1, Math.round((h * step.maxDim) / w));
          w = step.maxDim;
        } else {
          w = Math.max(1, Math.round((w * step.maxDim) / h));
          h = step.maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) break;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const out = canvas.toDataURL('image/jpeg', step.q);
      if (utf8ByteSize(out) <= maxBytes) {
        return { dataUrl: out, compressed: true, dropped: false };
      }
    }
  } catch (err) {
    console.warn('Recompress oversized image warning:', err);
  }

  return { dataUrl: '', compressed: false, dropped: true };
}

async function cleanCustomProblemsForCloud(rawList) {
  const list = Array.isArray(rawList) ? rawList : [];
  const cleaned = [];
  let compressedCount = 0;
  let droppedMediaCount = 0;

  for (const rawItem of list) {
    if (!rawItem || typeof rawItem !== 'object' || !rawItem.id) continue;
    const p = { ...rawItem };

    if (typeof p.diagram === 'string' && p.diagram) {
      const d = p.diagram.trim();
      if (d.startsWith('data:image') || d.startsWith('http')) {
        if (!p.diagramImg) p.diagramImg = d;
        p.diagram = '';
      } else if (d.includes('<svg')) {
        if (!p.diagramSVG) p.diagramSVG = d;
        p.diagram = '';
      } else if (d === p.diagramImg || d === p.diagramSVG) {
        p.diagram = '';
      }
    }

    if (typeof p.diagramImg === 'string' && p.diagramImg) {
      const res = await recompressDataUrlIfOversized(p.diagramImg, MAX_SINGLE_IMG_BYTES);
      p.diagramImg = res.dataUrl;
      if (res.compressed) compressedCount++;
      if (res.dropped) droppedMediaCount++;
    }

    const safeObj = sanitizeForFirestore(p);
    if (safeObj && safeObj.id) cleaned.push(safeObj);
  }

  return { items: cleaned, compressedCount, droppedMediaCount };
}

async function cleanDiagramOverridesForCloud(rawOverrides, cleanedCustomProblems) {
  const overrides = rawOverrides && typeof rawOverrides === 'object' ? rawOverrides : {};
  const customMap = new Map();
  if (Array.isArray(cleanedCustomProblems)) {
    cleanedCustomProblems.forEach((cp) => {
      if (cp && cp.id) customMap.set(cp.id, cp);
    });
  }

  const cleaned = {};
  let compressedCount = 0;
  let droppedMediaCount = 0;

  for (const [k, rawVal] of Object.entries(overrides)) {
    if (!k || !rawVal || typeof rawVal !== 'object') continue;
    const val = { ...rawVal };

    const cp = customMap.get(k);
    if (cp && !val.diagramCleared) {
      const sameImg = (val.diagramImg || '') === (cp.diagramImg || '');
      const sameSvg = (val.diagramSVG || '') === (cp.diagramSVG || '');
      if (sameImg && sameSvg) {
        continue;
      }
    }

    if (typeof val.diagramImg === 'string' && val.diagramImg) {
      const res = await recompressDataUrlIfOversized(val.diagramImg, MAX_SINGLE_IMG_BYTES);
      val.diagramImg = res.dataUrl;
      if (res.compressed) compressedCount++;
      if (res.dropped) droppedMediaCount++;
    }

    const safeVal = sanitizeForFirestore(val);
    if (safeVal && typeof safeVal === 'object') {
      cleaned[k] = safeVal;
    }
  }

  return { map: cleaned, compressedCount, droppedMediaCount };
}

function stripBinaryPropsFromObject(obj) {
  if (obj === null || obj === undefined) return obj;
  if (Array.isArray(obj)) return obj.map(stripBinaryPropsFromObject);
  if (typeof obj === 'object') {
    const out = {};
    const forbidden = new Set(['blob', 'arrayBuffer', 'pdfDoc', 'file']);
    for (const [k, v] of Object.entries(obj)) {
      if (forbidden.has(k)) continue;
      if (typeof Blob !== 'undefined' && v instanceof Blob) continue;
      if (typeof ArrayBuffer !== 'undefined' && (v instanceof ArrayBuffer || ArrayBuffer.isView(v))) continue;
      out[k] = stripBinaryPropsFromObject(v);
    }
    return out;
  }
  return obj;
}

async function cleanExamSetsForCloud(rawSets) {
  const list = Array.isArray(rawSets) ? rawSets : [];
  const cleaned = [];
  let compressedCount = 0;
  let droppedMediaCount = 0;

  for (const rawSet of list) {
    if (!rawSet || typeof rawSet !== 'object' || !rawSet.id) continue;
    const setObj = stripBinaryPropsFromObject(rawSet);

    if (!setObj.deleted && Array.isArray(setObj.exams)) {
      const cleanExams = [];
      for (const ex of setObj.exams) {
        if (!ex || typeof ex !== 'object' || !ex.id) continue;
        const exCopy = { ...ex };
        if (Array.isArray(exCopy.questions)) {
          const cleanQs = [];
          for (const q of exCopy.questions) {
            if (!q || typeof q !== 'object') continue;
            const qCopy = { ...q };
            if (typeof qCopy.diagramImg === 'string' && qCopy.diagramImg) {
              const res = await recompressDataUrlIfOversized(qCopy.diagramImg, MAX_SINGLE_IMG_BYTES);
              qCopy.diagramImg = res.dataUrl;
              if (res.compressed) compressedCount++;
              if (res.dropped) droppedMediaCount++;
            }
            cleanQs.push(qCopy);
          }
          exCopy.questions = cleanQs;
        }
        cleanExams.push(exCopy);
      }
      setObj.exams = cleanExams;
    } else if (setObj.deleted) {
      setObj.exams = [];
      setObj.pdfMeta = null;
    }

    const safeSet = sanitizeForFirestore(setObj);
    if (safeSet && safeSet.id) cleaned.push(safeSet);
  }

  return { items: cleaned, compressedCount, droppedMediaCount };
}

function packExamSetsChunks(items, meta, maxBytes = MAX_DOC_BYTES) {
  const list = Array.isArray(items) ? items : [];
  const safeLimit = Math.max(16 * 1024, maxBytes - 512);
  const expanded = [];
  let droppedMediaCount = 0;
  let skippedCount = 0;

  const makeSingleDoc = (item) =>
    buildChunkSkeleton('examSets', [item], 0, MAX_EXAM_SETS_CHUNKS, meta);
  const wrapperSkeletonBytes = utf8ByteSize(
    buildChunkSkeleton('examSets', [], MAX_EXAM_SETS_CHUNKS, MAX_EXAM_SETS_CHUNKS, meta)
  );

  for (const setItem of list) {
    if (!setItem || typeof setItem !== 'object') continue;
    const setBytes = utf8ByteSize(setItem);
    if (wrapperSkeletonBytes + setBytes <= safeLimit) {
      expanded.push(setItem);
      continue;
    }

    // Split large ExamSet across exam slices if a single set exceeds safeLimit
    const baseSet = { ...setItem, exams: [], examSlicePart: true };
    const exams = Array.isArray(setItem.exams) ? setItem.exams : [];
    if (exams.length === 0) {
      skippedCount++;
      continue;
    }

    const baseSetDocBytes = utf8ByteSize(makeSingleDoc(baseSet));
    let currentSlice = [];
    let sliceBytes = baseSetDocBytes;

    const flushCurrentSlice = () => {
      if (currentSlice.length > 0) {
        expanded.push({ ...baseSet, exams: currentSlice });
        currentSlice = [];
        sliceBytes = baseSetDocBytes;
      }
    };

    for (const rawEx of exams) {
      const ex = rawEx;
      const exBytes = utf8ByteSize(ex);
      if (baseSetDocBytes + exBytes <= safeLimit) {
        const addedExBytes = currentSlice.length > 0 ? exBytes + 1 : exBytes;
        if (currentSlice.length > 0 && sliceBytes + addedExBytes > safeLimit) {
          flushCurrentSlice();
        }
        currentSlice.push(ex);
        sliceBytes += currentSlice.length > 1 ? exBytes + 1 : exBytes;
        continue;
      }

      // Single exam exceeds safeLimit (e.g., multiple Base64 images in 1 KaTeX exam) -> split at question level
      flushCurrentSlice();
      const rawQuestions = Array.isArray(ex.questions) ? ex.questions : [];
      if (rawQuestions.length === 0) {
        skippedCount++;
        continue;
      }

      const exBase = { ...ex, questions: [], questionSlicePart: true };
      const exBaseDocBytes = utf8ByteSize(makeSingleDoc({ ...baseSet, exams: [exBase] }));
      let qSlice = [];
      let qSliceBytes = exBaseDocBytes;

      for (let qIdx = 0; qIdx < rawQuestions.length; qIdx++) {
        let qEntry = { ...rawQuestions[qIdx], qIdx };
        let qBytes = utf8ByteSize(qEntry);
        if (exBaseDocBytes + qBytes > safeLimit) {
          const strippedQ = { ...qEntry };
          if (strippedQ.diagramImg) {
            strippedQ.diagramImg = '';
            droppedMediaCount++;
          }
          qBytes = utf8ByteSize(strippedQ);
          if (exBaseDocBytes + qBytes > safeLimit && strippedQ.diagramSVG) {
            strippedQ.diagramSVG = '';
            droppedMediaCount++;
            qBytes = utf8ByteSize(strippedQ);
          }
          if (exBaseDocBytes + qBytes > safeLimit) {
            skippedCount++;
            continue;
          }
          qEntry = strippedQ;
        }

        const addedQBytes = qSlice.length > 0 ? qBytes + 1 : qBytes;
        if (qSlice.length > 0 && qSliceBytes + addedQBytes > safeLimit) {
          expanded.push({ ...baseSet, exams: [{ ...exBase, questions: qSlice }] });
          qSlice = [];
          qSliceBytes = exBaseDocBytes;
        }
        qSlice.push(qEntry);
        qSliceBytes += qSlice.length > 1 ? qBytes + 1 : qBytes;
      }

      if (qSlice.length > 0) {
        expanded.push({ ...baseSet, exams: [{ ...exBase, questions: qSlice }] });
      }
    }

    flushCurrentSlice();
  }

  const packed = packArrayChunks(expanded, 'examSets', meta, maxBytes, MAX_EXAM_SETS_CHUNKS);
  return {
    chunks: packed.chunks,
    droppedMediaCount: packed.droppedMediaCount + droppedMediaCount,
    skippedCount: packed.skippedCount + skippedCount
  };
}

function buildChunkSkeleton(fieldName, emptyVal, index, totalPlaceholder, meta) {
  return {
    [fieldName]: emptyVal,
    chunkIndex: index,
    chunkCount: totalPlaceholder,
    syncVersion: 2,
    updatedAt: meta.updatedAt,
    clientId: meta.clientId
  };
}

function packArrayChunks(items, fieldName, meta, maxBytes = MAX_DOC_BYTES, maxChunks = MAX_CHUNKS_PER_SECTION) {
  const list = Array.isArray(items) ? items : [];
  const safeLimit = Math.max(16 * 1024, maxBytes - 512);
  const chunks = [];
  let current = [];
  let droppedMediaCount = 0;
  let skippedCount = 0;

  const makeDoc = (arr, idx, count) =>
    buildChunkSkeleton(fieldName, arr, idx, count, meta);

  const skeletonBytes = utf8ByteSize(makeDoc([], maxChunks, maxChunks));
  let runningBytes = skeletonBytes;

  for (let i = 0; i < list.length; i++) {
    let item = list[i];
    if (!item || typeof item !== 'object') continue;

    let itemBytes = utf8ByteSize(item);
    if (skeletonBytes + itemBytes > safeLimit) {
      const stripped = { ...item };
      if (stripped.diagramImg) {
        stripped.diagramImg = '';
        droppedMediaCount++;
      }
      itemBytes = utf8ByteSize(stripped);
      if (skeletonBytes + itemBytes > safeLimit && stripped.diagramSVG) {
        stripped.diagramSVG = '';
        droppedMediaCount++;
        itemBytes = utf8ByteSize(stripped);
      }
      if (skeletonBytes + itemBytes > safeLimit) {
        skippedCount++;
        continue;
      }
      item = stripped;
    }

    const addedBytes = current.length > 0 ? itemBytes + 1 : itemBytes;
    if (current.length > 0 && runningBytes + addedBytes > safeLimit) {
      chunks.push(current);
      current = [];
      runningBytes = skeletonBytes;
      if (chunks.length >= maxChunks) {
        skippedCount += list.length - i;
        break;
      }
    }

    current.push(item);
    runningBytes += current.length > 1 ? itemBytes + 1 : itemBytes;
  }

  if (current.length > 0 || chunks.length === 0) {
    if (chunks.length < maxChunks) {
      chunks.push(current);
    } else {
      skippedCount += current.length;
    }
  }

  const total = chunks.length;
  const docs = chunks.map((arr, idx) => makeDoc(arr, idx, total));
  return { chunks: docs, droppedMediaCount, skippedCount };
}

function packMapChunks(mapObj, fieldName, meta, maxBytes = MAX_DOC_BYTES) {
  const entries = Object.entries(mapObj && typeof mapObj === 'object' ? mapObj : {});
  const safeLimit = Math.max(16 * 1024, maxBytes - 512);
  const chunks = [];
  let current = {};
  let currentLen = 0;
  let droppedMediaCount = 0;
  let skippedCount = 0;

  const makeDoc = (obj, idx, count) =>
    buildChunkSkeleton(fieldName, obj, idx, count, meta);

  const skeletonBytes = utf8ByteSize(makeDoc({}, MAX_CHUNKS_PER_SECTION, MAX_CHUNKS_PER_SECTION));
  let runningBytes = skeletonBytes;

  for (let i = 0; i < entries.length; i++) {
    const [key, rawVal] = entries[i];
    if (!key || !rawVal || typeof rawVal !== 'object') continue;
    let val = rawVal;

    let entryBytes = utf8ByteSize({ [key]: val }) - 2;
    if (skeletonBytes + entryBytes > safeLimit) {
      const stripped = { ...val };
      if (stripped.diagramImg) {
        stripped.diagramImg = '';
        droppedMediaCount++;
      }
      entryBytes = utf8ByteSize({ [key]: stripped }) - 2;
      if (skeletonBytes + entryBytes > safeLimit && stripped.diagramSVG) {
        stripped.diagramSVG = '';
        droppedMediaCount++;
        entryBytes = utf8ByteSize({ [key]: stripped }) - 2;
      }
      if (skeletonBytes + entryBytes > safeLimit) {
        skippedCount++;
        continue;
      }
      val = stripped;
    }

    const addedBytes = currentLen > 0 ? entryBytes + 1 : entryBytes;
    if (currentLen > 0 && runningBytes + addedBytes > safeLimit) {
      chunks.push(current);
      current = {};
      currentLen = 0;
      runningBytes = skeletonBytes;
      if (chunks.length >= MAX_CHUNKS_PER_SECTION) {
        skippedCount += entries.length - i;
        break;
      }
    }

    current[key] = val;
    currentLen++;
    runningBytes += currentLen > 1 ? entryBytes + 1 : entryBytes;
  }

  if (currentLen > 0 || chunks.length === 0) {
    if (chunks.length < MAX_CHUNKS_PER_SECTION) {
      chunks.push(current);
    } else {
      skippedCount += currentLen;
    }
  }

  const total = chunks.length;
  const docs = chunks.map((obj, idx) => makeDoc(obj, idx, total));
  return { chunks: docs, droppedMediaCount, skippedCount };
}

// ================= FIRESTORE PATHS & 2-WAY SYNC =================
function getUserDocRef(section) {
  return doc(db, 'users', currentUser.uid, 'studyos', section);
}

function buildProgressPayload(state, updatedAt = Date.now()) {
  const raw = {
    problemStatus: state.problemStatus || {},
    problemNotes: state.problemNotes || {},
    mockExamCounter: state.mockExamCounter || 0,
    customExamsJson: state.customExamsJson || '[]',
    currentMockExamIds: state.currentMockExamIds || [],
    topicSummary: state.topicSummary || null,
    updatedAt,
    clientId: CLIENT_ID
  };
  const payload = sanitizeForFirestore(raw);

  if (utf8ByteSize(payload) > MAX_DOC_BYTES) {
    payload.customExamsJson = '[]';
    if (utf8ByteSize(payload) > MAX_DOC_BYTES && payload.problemNotes) {
      const trimmedNotes = {};
      for (const [k, v] of Object.entries(payload.problemNotes)) {
        if (typeof v === 'string' && v.trim()) {
          trimmedNotes[k] = v.slice(0, 2000);
        }
      }
      payload.problemNotes = trimmedNotes;
    }
  }
  return payload;
}

// ================= CROSS-APP BRIDGE TO STUDYOS 2027 (hsg_exam_inbox) =================
window.isHsgCloudSignedIn = () => Boolean(currentUser && db);

window.pushExamToStudyOSInbox = async (examItem) => {
  if (!currentUser || !db) {
    throw new Error('Chưa đăng nhập Google Cloud Sync');
  }
  const ref = getUserDocRef('hsg_exam_inbox');
  let items = [];
  try {
    const snap = await getDoc(ref);
    if (snap.exists() && Array.isArray(snap.data()?.items)) {
      items = snap.data().items;
    }
  } catch (err) {
    console.warn('Read hsg_exam_inbox warning:', err);
  }
  const cleanItem = sanitizeForFirestore(examItem);
  const filtered = items
    .filter((it) => it && it.inboxId && it.inboxId !== cleanItem.inboxId)
    .map((it) => sanitizeForFirestore(it));
  filtered.push(cleanItem);
  const trimmed = filtered.slice(-20);
  await setDoc(ref, {
    items: trimmed,
    updatedAt: Date.now(),
    clientId: CLIENT_ID
  });
  return true;
};

async function writeChunkedSection(rootName, chunks) {
  if (!Array.isArray(chunks) || chunks.length === 0) return;

  // Write overflow chunks 1..N-1 first so remote listeners on root doc never race missing chunks
  if (chunks.length > 1) {
    for (let start = 1; start < chunks.length; start += 4) {
      const batch = chunks.slice(start, start + 4);
      await Promise.all(
        batch.map((chunkDoc, offset) =>
          setDoc(getUserDocRef(`${rootName}_c${start + offset}`), chunkDoc)
        )
      );
    }
  }

  await setDoc(getUserDocRef(rootName), chunks[0]);

  const prevCount = lastKnownChunkCount[rootName] || 1;
  if (prevCount > chunks.length) {
    const cleanupOps = [];
    for (let i = chunks.length; i < prevCount; i++) {
      cleanupOps.push(deleteDoc(getUserDocRef(`${rootName}_c${i}`)).catch(() => {}));
    }
    if (cleanupOps.length) await Promise.all(cleanupOps);
  }
  lastKnownChunkCount[rootName] = chunks.length;
}

async function loadSectionWithChunks(rootName, rootData, readDocFn = null) {
  if (!rootData || typeof rootData !== 'object') return rootData;
  const maxAllowedChunks = getMaxChunksLimit(rootName);
  const chunkCount = Math.max(1, Number(rootData.chunkCount) || 1);
  lastKnownChunkCount[rootName] = Math.max(lastKnownChunkCount[rootName] || 1, chunkCount);

  if (chunkCount <= 1) return rootData;

  const getter = readDocFn || ((name) => getDoc(getUserDocRef(name)));
  const extraIndices = [];
  for (let i = 1; i < chunkCount && i < maxAllowedChunks; i++) {
    extraIndices.push(i);
  }

  const extraSnaps = await Promise.all(extraIndices.map((idx) => getter(`${rootName}_c${idx}`)));

  if (rootName === 'hsg_custom_problems') {
    const mergedMap = new Map();
    const addList = (arr) => {
      if (!Array.isArray(arr)) return;
      arr.forEach((item) => {
        if (item && item.id) mergedMap.set(item.id, item);
      });
    };
    addList(rootData.customProblems);
    extraSnaps.forEach((snap) => {
      if (snap && snap.exists && snap.exists()) {
        addList(snap.data()?.customProblems);
      }
    });
    return {
      ...rootData,
      customProblems: Array.from(mergedMap.values())
    };
  }

  if (rootName === 'hsg_diagrams') {
    const mergedOverrides = {};
    const addMap = (obj) => {
      if (!obj || typeof obj !== 'object') return;
      Object.entries(obj).forEach(([k, v]) => {
        if (k && v && typeof v === 'object') mergedOverrides[k] = v;
      });
    };
    addMap(rootData.diagramOverrides);
    extraSnaps.forEach((snap) => {
      if (snap && snap.exists && snap.exists()) {
        addMap(snap.data()?.diagramOverrides);
      }
    });
    return {
      ...rootData,
      diagramOverrides: mergedOverrides
    };
  }

  if (rootName === 'hsg_exam_sets') {
    const mergedSetMap = new Map();
    const sanitizeExamSliceProps = (ex) => {
      if (!ex || typeof ex !== 'object') return ex;
      const copy = { ...ex };
      delete copy.questionSlicePart;
      if (Array.isArray(copy.questions)) {
        copy.questions = copy.questions.map((q) => {
          if (!q || typeof q !== 'object') return q;
          const qCopy = { ...q };
          delete qCopy.qIdx;
          return qCopy;
        });
      }
      return copy;
    };

    const addExamSets = (arr) => {
      if (!Array.isArray(arr)) return;
      arr.forEach((setItem) => {
        if (!setItem || typeof setItem !== 'object' || !setItem.id) return;
        const cleanSet = { ...setItem };
        delete cleanSet.examSlicePart;
        const existing = mergedSetMap.get(cleanSet.id);
        if (!existing) {
          const initExams = (Array.isArray(cleanSet.exams) ? cleanSet.exams : []).map((ex) => ({ ...ex }));
          mergedSetMap.set(cleanSet.id, { ...cleanSet, exams: initExams });
        } else {
          const examMap = new Map();
          (Array.isArray(existing.exams) ? existing.exams : []).forEach((ex) => {
            if (ex && ex.id) examMap.set(ex.id, ex);
          });
          (Array.isArray(cleanSet.exams) ? cleanSet.exams : []).forEach((ex) => {
            if (!ex || !ex.id) return;
            const prevEx = examMap.get(ex.id);
            if (!prevEx) {
              examMap.set(ex.id, { ...ex });
              return;
            }
            const hasQuestionParts = Boolean(ex.questionSlicePart || prevEx.questionSlicePart);
            if (hasQuestionParts) {
              const qMap = new Map();
              const putQs = (qs) => {
                if (!Array.isArray(qs)) return;
                qs.forEach((q, idx) => {
                  if (!q || typeof q !== 'object') return;
                  const key = Number.isFinite(Number(q.qIdx)) ? Number(q.qIdx) : idx;
                  qMap.set(key, { ...q });
                });
              };
              putQs(prevEx.questions);
              putQs(ex.questions);
              const mergedQs = Array.from(qMap.entries())
                .sort((a, b) => a[0] - b[0])
                .map((entry) => entry[1]);
              const baseEx =
                (Number(ex.updatedAt) || 0) >= (Number(prevEx.updatedAt) || 0)
                  ? { ...ex }
                  : { ...prevEx };
              baseEx.questions = mergedQs;
              baseEx.questionSlicePart = true;
              examMap.set(ex.id, baseEx);
            } else if ((Number(ex.updatedAt) || 0) >= (Number(prevEx.updatedAt) || 0)) {
              examMap.set(ex.id, { ...ex });
            }
          });
          const pickNewer = (Number(cleanSet.updatedAt) || 0) >= (Number(existing.updatedAt) || 0);
          mergedSetMap.set(cleanSet.id, {
            ...(pickNewer ? cleanSet : existing),
            exams: Array.from(examMap.values())
          });
        }
      });
    };

    addExamSets(rootData.examSets);
    extraSnaps.forEach((snap) => {
      if (snap && snap.exists && snap.exists()) {
        addExamSets(snap.data()?.examSets);
      }
    });

    const finalizedSets = Array.from(mergedSetMap.values()).map((setItem) => ({
      ...setItem,
      exams: (Array.isArray(setItem.exams) ? setItem.exams : [])
        .map(sanitizeExamSliceProps)
        .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
    }));

    return {
      ...rootData,
      examSets: finalizedSets
    };
  }

  return rootData;
}

async function pushAllToCloud(showDoneToast = false, sectionsOverride = null) {
  clearTimeout(pushTimer);
  pushTimer = null;

  if (!currentUser || !db || isApplyingRemote) {
    return { ok: false, skipped: true, failed: [] };
  }
  if (typeof window.getSyncState !== 'function') {
    return { ok: false, skipped: true, failed: [] };
  }

  if (isPushing) {
    const nextOverride =
      sectionsOverride === 'all' || queuedPush?.sectionsOverride === 'all'
        ? 'all'
        : null;
    queuedPush = {
      showDoneToast: Boolean(queuedPush?.showDoneToast || showDoneToast),
      sectionsOverride: nextOverride
    };
    return { ok: true, queued: true, failed: [] };
  }

  const forceAll =
    Boolean(showDoneToast) || sectionsOverride === 'all' || !hasSyncedInitialCloud;
  const sectionsToPush = forceAll
    ? ALL_SYNC_SECTIONS
    : sectionsOverride
      ? normalizeSyncSections(sectionsOverride)
      : dirtySections.size > 0
        ? Array.from(dirtySections)
        : ALL_SYNC_SECTIONS;

  const targetSet = new Set(sectionsToPush);
  sectionsToPush.forEach((sec) => dirtySections.delete(sec));

  isPushing = true;
  const syncBtn = document.getElementById('btn-sync-now');
  if (syncBtn) syncBtn.disabled = true;

  const state = window.getSyncState();
  const meta = { updatedAt: Date.now(), clientId: CLIENT_ID };

  try {
    setSyncStatus('↻ Đang đồng bộ...', 'syncing');

    const jobs = [];
    let progressPayload = null;
    let customCleaned = { items: [], compressedCount: 0, droppedMediaCount: 0 };
    let diagCleaned = { map: {}, compressedCount: 0, droppedMediaCount: 0 };
    let examSetsCleaned = { items: [], compressedCount: 0, droppedMediaCount: 0 };
    let customPacked = { chunks: [], droppedMediaCount: 0, skippedCount: 0 };
    let diagPacked = { chunks: [], droppedMediaCount: 0, skippedCount: 0 };
    let examSetsPacked = { chunks: [], droppedMediaCount: 0, skippedCount: 0 };

    if (targetSet.has('progress')) {
      progressPayload = buildProgressPayload(state, meta.updatedAt);
      jobs.push({
        name: 'hsg_progress',
        section: 'progress',
        label: 'Tiến độ',
        bytes: utf8ByteSize(progressPayload),
        chunks: 1,
        run: () => setDoc(getUserDocRef('hsg_progress'), progressPayload)
      });
    }

    if (targetSet.has('customProblems')) {
      customCleaned = await cleanCustomProblemsForCloud(state.customProblems);
      customPacked = packArrayChunks(
        customCleaned.items,
        'customProblems',
        meta,
        MAX_DOC_BYTES
      );
      jobs.push({
        name: 'hsg_custom_problems',
        section: 'customProblems',
        label: 'Bài tự thêm',
        bytes: customPacked.chunks.reduce((s, c) => s + utf8ByteSize(c), 0),
        chunks: customPacked.chunks.length,
        run: () => writeChunkedSection('hsg_custom_problems', customPacked.chunks)
      });
    }

    if (targetSet.has('diagrams')) {
      const customRefList = targetSet.has('customProblems')
        ? customCleaned.items
        : state.customProblems;
      diagCleaned = await cleanDiagramOverridesForCloud(
        state.diagramOverrides,
        customRefList
      );
      diagPacked = packMapChunks(
        diagCleaned.map,
        'diagramOverrides',
        meta,
        MAX_DOC_BYTES
      );
      jobs.push({
        name: 'hsg_diagrams',
        section: 'diagrams',
        label: 'Hình minh họa',
        bytes: diagPacked.chunks.reduce((s, c) => s + utf8ByteSize(c), 0),
        chunks: diagPacked.chunks.length,
        run: () => writeChunkedSection('hsg_diagrams', diagPacked.chunks)
      });
    }

    if (targetSet.has('examSets')) {
      examSetsCleaned = await cleanExamSetsForCloud(state.examSets);
      examSetsPacked = packExamSetsChunks(
        examSetsCleaned.items,
        meta,
        MAX_DOC_BYTES
      );
      jobs.push({
        name: 'hsg_exam_sets',
        section: 'examSets',
        label: 'Kho Bộ Đề Riêng',
        bytes: examSetsPacked.chunks.reduce((s, c) => s + utf8ByteSize(c), 0),
        chunks: examSetsPacked.chunks.length,
        run: () => writeChunkedSection('hsg_exam_sets', examSetsPacked.chunks)
      });

      if (typeof window.buildExamSetsMetaPayload === 'function') {
        const metaPayload = sanitizeForFirestore({
          ...window.buildExamSetsMetaPayload(),
          clientId: CLIENT_ID
        });
        jobs.push({
          name: 'hsg_exam_sets_meta',
          section: 'examSets',
          label: 'Cầu nối StudyOS',
          bytes: utf8ByteSize(metaPayload),
          chunks: 1,
          run: () => setDoc(getUserDocRef('hsg_exam_sets_meta'), metaPayload)
        });
      }
    }

    const results = await Promise.allSettled(jobs.map((j) => j.run()));
    const failed = [];
    results.forEach((res, idx) => {
      const job = jobs[idx];
      if (res.status === 'rejected') {
        console.error(`Firestore push error [${job.name}]:`, res.reason);
        if (job.section) dirtySections.add(job.section);
        failed.push({
          name: job.name,
          label: job.label,
          reason: res.reason,
          detail: describeFirestoreError(res.reason)
        });
      } else {
        lastAppliedRemoteStamp[job.name] = meta.updatedAt;
      }
    });

    const totalCompressed =
      customCleaned.compressedCount +
      diagCleaned.compressedCount +
      examSetsCleaned.compressedCount;
    const totalDropped =
      customCleaned.droppedMediaCount +
      diagCleaned.droppedMediaCount +
      examSetsCleaned.droppedMediaCount +
      customPacked.droppedMediaCount +
      diagPacked.droppedMediaCount +
      examSetsPacked.droppedMediaCount;
    const totalSkipped =
      customPacked.skippedCount +
      diagPacked.skippedCount +
      examSetsPacked.skippedCount;

    if (failed.length === 0) {
      hasSyncedInitialCloud = true;
      clearSyncErrorDetail();
      setSyncStatus('● Đã đồng bộ', 'ok');

      const totalChunks = jobs.reduce((s, j) => s + j.chunks, 0);
      const totalBytes = jobs.reduce((s, j) => s + j.bytes, 0);
      const statusEl = document.getElementById('sync-status-text');
      if (statusEl) {
        statusEl.title = `Đã đồng bộ ${Math.round(totalBytes / 1024)} KB (${totalChunks} gói tài liệu)`;
      }

      if (showDoneToast) {
        if (totalDropped > 0 || totalSkipped > 0) {
          notify(
            `Đã đồng bộ lên đám mây (${totalCompressed} ảnh đã tối ưu, ${totalDropped} ảnh quá lớn không thể nén thêm).`,
            'warning'
          );
        } else if (
          customPacked.chunks.length > 1 ||
          diagPacked.chunks.length > 1 ||
          examSetsPacked.chunks.length > 1
        ) {
          notify(
            `Đã đồng bộ trọn vẹn tiến độ & kho bộ đề lên đám mây (chia ${totalChunks} gói an toàn)!`,
            'success'
          );
        } else {
          notify('Đã đồng bộ tiến độ HSG Toán lên đám mây!', 'success');
        }
      }
      return { ok: true, failed: [], pushedSections: Array.from(targetSet) };
    }

    const progressOk = !failed.some((f) => f.name === 'hsg_progress');
    setSyncStatus(progressOk ? 'Lỗi 1 phần' : 'Lỗi đồng bộ', 'error');
    const summaryMsg = failed.map((f) => `${f.label}: ${f.detail}`).join(' | ');
    showSyncErrorDetail(summaryMsg);
    notify(`Đồng bộ thất bại (${failed.map((f) => f.label).join(', ')}): ${failed[0].detail}`, 'error');
    return { ok: false, failed, pushedSections: Array.from(targetSet) };
  } catch (err) {
    sectionsToPush.forEach((sec) => dirtySections.add(sec));
    console.error('Firestore push unexpected error:', err);
    const detail = describeFirestoreError(err);
    setSyncStatus('Lỗi đồng bộ', 'error');
    showSyncErrorDetail(detail);
    notify(`Lỗi đồng bộ: ${detail}`, 'error');
    return { ok: false, failed: [{ name: 'sync', label: 'Đồng bộ', reason: err, detail }] };
  } finally {
    isPushing = false;
    if (syncBtn) syncBtn.disabled = false;
    if (queuedPush) {
      const next = queuedPush;
      queuedPush = null;
      pushAllToCloud(next.showDoneToast, next.sectionsOverride);
    }
  }
}

function scheduleCloudPush() {
  if (!currentUser || !db || isApplyingRemote) return;
  clearTimeout(pushTimer);
  setSyncStatus('↻ Chờ lưu...', 'syncing');
  pushTimer = setTimeout(() => pushAllToCloud(false), 700);
}

function stopCloudListeners() {
  unsubscribers.forEach((fn) => {
    try {
      fn();
    } catch {}
  });
  unsubscribers = [];
}

function applyRemoteChunk(data, meta = {}) {
  if (!data || typeof window.applyRemoteSyncState !== 'function') return;
  isApplyingRemote = true;
  try {
    window.applyRemoteSyncState(data, meta);
  } finally {
    isApplyingRemote = false;
  }
}

async function handleRemoteStudyOSBridge(bridgeData) {
  if (!bridgeData || typeof bridgeData !== 'object') return;
  const incomingStamp = Number(bridgeData.updatedAt) || 0;
  if (incomingStamp > 0 && incomingStamp <= lastAppliedRemoteStamp.studyos_hsg_sets_bridge) {
    return;
  }
  lastAppliedRemoteStamp.studyos_hsg_sets_bridge = incomingStamp || Date.now();
  if (typeof window.applyStudyOSBridgeUpdates !== 'function') return;

  isApplyingRemote = true;
  let res = null;
  try {
    res = window.applyStudyOSBridgeUpdates(bridgeData, { fromCloud: true });
  } finally {
    isApplyingRemote = false;
  }

  // Nếu StudyOS tạo mới bộ đề/đề bên đó, đẩy nhẹ hsg_exam_sets 1 lần (giữ nguyên updatedAt)
  if (res && res.createdFromStudyOS && currentUser && db && typeof window.getSyncState === 'function') {
    try {
      const state = window.getSyncState();
      const meta = { updatedAt: incomingStamp || Date.now(), clientId: CLIENT_ID };
      const cleaned = await cleanExamSetsForCloud(state.examSets);
      const packed = packExamSetsChunks(cleaned.items, meta, MAX_DOC_BYTES);
      await writeChunkedSection('hsg_exam_sets', packed.chunks);
      if (typeof window.buildExamSetsMetaPayload === 'function') {
        const metaPayload = sanitizeForFirestore({
          ...window.buildExamSetsMetaPayload(),
          clientId: CLIENT_ID
        });
        await setDoc(getUserDocRef('hsg_exam_sets_meta'), metaPayload);
      }
      lastAppliedRemoteStamp.hsg_exam_sets = meta.updatedAt;
    } catch (err) {
      console.warn('Push StudyOS-created examSet to hsg_exam_sets warning:', err);
    }
  }
}

async function startCloudSync() {
  stopCloudListeners();
  clearSyncErrorDetail();
  setSyncStatus('↻ Đang kết nối...', 'syncing');
  lastAppliedRemoteStamp.hsg_progress = 0;
  lastAppliedRemoteStamp.hsg_custom_problems = 0;
  lastAppliedRemoteStamp.hsg_diagrams = 0;
  lastAppliedRemoteStamp.hsg_exam_sets = 0;
  lastAppliedRemoteStamp.studyos_hsg_sets_bridge = 0;

  try {
    const [progSnap, customSnap, diagSnap, examSetsSnap, examSetsMetaSnap, studyosBridgeSnap] = await Promise.all([
      getDoc(getUserDocRef('hsg_progress')),
      getDoc(getUserDocRef('hsg_custom_problems')),
      getDoc(getUserDocRef('hsg_diagrams')),
      getDoc(getUserDocRef('hsg_exam_sets')),
      getDoc(getUserDocRef('hsg_exam_sets_meta')),
      getDoc(getUserDocRef('studyos_hsg_sets_bridge'))
    ]);

    const hasCloudData =
      progSnap.exists() ||
      customSnap.exists() ||
      diagSnap.exists() ||
      examSetsSnap.exists();
    let initialSyncOk = true;

    if (!hasCloudData) {
      const pushRes = await pushAllToCloud(false, 'all');
      initialSyncOk = Boolean(pushRes && pushRes.ok);
      if (initialSyncOk) {
        notify('Đã đồng bộ toàn bộ tiến độ HSG Toán hiện có lên đám mây!', 'success');
      }
    } else {
      hasSyncedInitialCloud = true;
      const [customData, diagData, examSetsData] = await Promise.all([
        customSnap.exists() ? loadSectionWithChunks('hsg_custom_problems', customSnap.data()) : null,
        diagSnap.exists() ? loadSectionWithChunks('hsg_diagrams', diagSnap.data()) : null,
        examSetsSnap.exists() ? loadSectionWithChunks('hsg_exam_sets', examSetsSnap.data()) : null
      ]);

      const combinedRemote = {};
      const sections = [];

      if (customData) {
        if (Array.isArray(customData.customProblems)) {
          combinedRemote.customProblems = customData.customProblems;
        }
        sections.push('customProblems');
        lastAppliedRemoteStamp.hsg_custom_problems =
          Number(customData.updatedAt) || Number(customSnap.data()?.updatedAt) || Date.now();
      }

      if (diagData) {
        if (diagData.diagramOverrides && typeof diagData.diagramOverrides === 'object') {
          combinedRemote.diagramOverrides = diagData.diagramOverrides;
        }
        sections.push('diagrams');
        lastAppliedRemoteStamp.hsg_diagrams =
          Number(diagData.updatedAt) || Number(diagSnap.data()?.updatedAt) || Date.now();
      }

      if (examSetsData) {
        if (Array.isArray(examSetsData.examSets)) {
          combinedRemote.examSets = examSetsData.examSets;
        }
        sections.push('examSets');
        lastAppliedRemoteStamp.hsg_exam_sets =
          Number(examSetsData.updatedAt) || Number(examSetsSnap.data()?.updatedAt) || Date.now();
      }

      if (progSnap.exists()) {
        const progData = progSnap.data() || {};
        if (progData.problemStatus && typeof progData.problemStatus === 'object') {
          combinedRemote.problemStatus = progData.problemStatus;
        }
        if (progData.problemNotes && typeof progData.problemNotes === 'object') {
          combinedRemote.problemNotes = progData.problemNotes;
        }
        if (typeof progData.mockExamCounter === 'number') {
          combinedRemote.mockExamCounter = progData.mockExamCounter;
        }
        if (typeof progData.customExamsJson === 'string') {
          combinedRemote.customExamsJson = progData.customExamsJson;
        }
        if (Array.isArray(progData.currentMockExamIds)) {
          combinedRemote.currentMockExamIds = progData.currentMockExamIds;
        }
        sections.push('progress');
        lastAppliedRemoteStamp.hsg_progress = Number(progData.updatedAt) || Date.now();
      }

      if (sections.length > 0) {
        applyRemoteChunk(combinedRemote, { sections });
      }

      // Seed hsg_exam_sets_meta nếu người dùng cũ đã có hsg_exam_sets nhưng chưa có doc cầu nối
      if (!examSetsMetaSnap.exists() && typeof window.buildExamSetsMetaPayload === 'function') {
        const metaPayload = sanitizeForFirestore({
          ...window.buildExamSetsMetaPayload(),
          clientId: CLIENT_ID
        });
        setDoc(getUserDocRef('hsg_exam_sets_meta'), metaPayload).catch(() => {});
      }
    }

    if (studyosBridgeSnap.exists()) {
      await handleRemoteStudyOSBridge(studyosBridgeSnap.data());
    }

    const listenDoc = (name) =>
      onSnapshot(
        getUserDocRef(name),
        async (snap) => {
          if (!snap.exists()) return;
          const data = snap.data();
          if (!data || data.clientId === CLIENT_ID) return;

          const incomingStamp = Number(data.updatedAt) || 0;
          if (incomingStamp > 0 && incomingStamp <= lastAppliedRemoteStamp[name]) {
            return;
          }

          if (name === 'studyos_hsg_sets_bridge') {
            await handleRemoteStudyOSBridge(data);
            clearSyncErrorDetail();
            setSyncStatus('● Đã đồng bộ', 'ok');
            return;
          }

          const secKey = DOC_TO_SECTION[name] || 'progress';

          if (
            name === 'hsg_custom_problems' ||
            name === 'hsg_diagrams' ||
            name === 'hsg_exam_sets'
          ) {
            const mySeq = ++snapshotSeq[name];
            try {
              const fullData = await loadSectionWithChunks(name, data);
              if (mySeq !== snapshotSeq[name]) return;
              if (incomingStamp > 0 && incomingStamp <= lastAppliedRemoteStamp[name]) {
                return;
              }
              lastAppliedRemoteStamp[name] = incomingStamp || Date.now();
              applyRemoteChunk(fullData, { sections: [secKey] });
            } catch (chunkErr) {
              console.error(`Load chunks error [${name}]:`, chunkErr);
              const detail = describeFirestoreError(chunkErr);
              setSyncStatus('Lỗi tải mảnh', 'error');
              showSyncErrorDetail(`${name}: ${detail}`);
              return;
            }
          } else {
            lastAppliedRemoteStamp[name] = incomingStamp || Date.now();
            applyRemoteChunk(data, { sections: [secKey] });
          }
          clearSyncErrorDetail();
          setSyncStatus('● Đã đồng bộ', 'ok');
        },
        (listenErr) => {
          console.error(`Snapshot listener error [${name}]:`, listenErr);
          const detail = describeFirestoreError(listenErr);
          setSyncStatus('Lỗi kết nối', 'error');
          showSyncErrorDetail(`${name}: ${detail}`);
        }
      );

    unsubscribers.push(
      listenDoc('hsg_progress'),
      listenDoc('hsg_custom_problems'),
      listenDoc('hsg_diagrams'),
      listenDoc('hsg_exam_sets'),
      listenDoc('studyos_hsg_sets_bridge')
    );

    if (initialSyncOk) {
      clearSyncErrorDetail();
      setSyncStatus('● Đã đồng bộ', 'ok');
    }
  } catch (err) {
    console.error('Start HSG sync error:', err);
    const detail = describeFirestoreError(err);
    setSyncStatus('Lỗi kết nối', 'error');
    showSyncErrorDetail(detail);
    notify(`Lỗi kết nối Cloud Sync: ${detail}`, 'error');
  }
}

function hookTriggerCloudSave() {
  const originalTrigger = window.triggerCloudSave;
  window.triggerCloudSave = function (sections = 'all') {
    if (typeof originalTrigger === 'function') originalTrigger(sections);
    if (!isApplyingRemote) {
      normalizeSyncSections(sections).forEach((sec) => dirtySections.add(sec));
      scheduleCloudPush();
    }
  };
}

// ================= MOBILE NAVIGATION DRAWER (EXACT STUDYOS 2027) =================
function initMobileNavigation() {
  if (document.getElementById('mobile-menu-fab')) return;

  const backdrop = document.createElement('div');
  backdrop.id = 'mobile-sidebar-backdrop';
  backdrop.className = 'mobile-sidebar-backdrop';
  backdrop.addEventListener('click', () => {
    document.body.classList.remove('mobile-menu-open');
  });
  document.body.appendChild(backdrop);

  const menuBtn = document.createElement('button');
  menuBtn.id = 'mobile-menu-fab';
  menuBtn.className = 'mobile-menu-fab';
  menuBtn.title = 'Mở menu chuyên đề';
  menuBtn.innerHTML = '☰';
  menuBtn.addEventListener('click', () => {
    document.body.classList.toggle('mobile-menu-open');
  });
  document.body.appendChild(menuBtn);
}

function initSyncModule() {
  injectSyncPanel();
  hookTriggerCloudSave();
  initMobileNavigation();

  if (!isConfigured || !auth) {
    setSyncStatus('Chưa cấu hình', 'muted');
    return;
  }

  getRedirectResult(auth).catch((err) => {
    console.warn('Redirect sign-in error:', err);
    const detail = describeFirestoreError(err);
    setSyncStatus('Lỗi đăng nhập', 'error');
    showSyncErrorDetail(detail);
  });

  onAuthStateChanged(auth, (user) => {
    currentUser = user;
    const outBox = document.getElementById('sync-logged-out');
    const inBox = document.getElementById('sync-logged-in');

    if (user) {
      outBox?.classList.add('hidden');
      inBox?.classList.remove('hidden');
      const av = document.getElementById('sync-user-avatar');
      if (av) av.src = user.photoURL || '';
      const nm = document.getElementById('sync-user-name');
      if (nm) nm.textContent = user.displayName || 'Tài khoản Google';
      const em = document.getElementById('sync-user-email');
      if (em) em.textContent = user.email || '';
      startCloudSync();
    } else {
      clearTimeout(pushTimer);
      pushTimer = null;
      queuedPush = null;
      resetSyncTracking();
      stopCloudListeners();
      clearSyncErrorDetail();
      outBox?.classList.remove('hidden');
      inBox?.classList.add('hidden');
      setSyncStatus('Chưa đăng nhập', 'muted');
    }
  });
}

window.HsgExamSetsSyncDebug = {
  cleanExamSetsForCloud,
  packExamSetsChunks,
  packArrayChunks,
  packMapChunks,
  recompressDataUrlIfOversized,
  loadSectionWithChunks,
  sanitizeForFirestore,
  utf8ByteSize,
  normalizeSyncSections,
  buildExamSetsMetaPayload: (...args) => window.buildExamSetsMetaPayload?.(...args),
  applyStudyOSBridgeUpdates: (...args) => window.applyStudyOSBridgeUpdates?.(...args),
  dirtySections,
  lastAppliedRemoteStamp,
  MAX_DOC_BYTES,
  MAX_SINGLE_IMG_BYTES,
  MAX_EXAM_SETS_CHUNKS
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSyncModule);
} else {
  initSyncModule();
}
