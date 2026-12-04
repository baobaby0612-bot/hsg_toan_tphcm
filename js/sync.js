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
const MAX_DOC_BYTES = 850 * 1024;

let auth = null;
let db = null;
let currentUser = null;
let unsubscribers = [];
let pushTimer = null;
let isApplyingRemote = false;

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

async function handleSignIn() {
  if (!isConfigured || !auth) {
    notify('Chưa cấu hình Firebase!', 'error');
    return;
  }
  const provider = new GoogleAuthProvider();
  try {
    setSyncStatus('Đang đăng nhập...', 'syncing');
    await signInWithPopup(auth, provider);
  } catch (err) {
    if (err.code === 'auth/popup-blocked' || err.code === 'auth/popup-closed-by-user') {
      try {
        await signInWithRedirect(auth, provider);
      } catch {
        setSyncStatus('Lỗi đăng nhập', 'error');
        notify('Không thể đăng nhập Google. Kiểm tra Authorized domains trên Firebase.', 'error');
      }
    } else {
      setSyncStatus('Lỗi đăng nhập', 'error');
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
  stopCloudListeners();
  await signOut(auth);
  notify('Đã đăng xuất tài khoản Google.', 'info');
}

// ================= FIRESTORE PATHS & 2-WAY SYNC =================
function getUserDocRef(section) {
  return doc(db, 'users', currentUser.uid, 'studyos', section);
}

function buildProgressPayload(state) {
  return {
    problemStatus: state.problemStatus || {},
    problemNotes: state.problemNotes || {},
    mockExamCounter: state.mockExamCounter || 0,
    customExamsJson: state.customExamsJson || '[]',
    currentMockExamIds: state.currentMockExamIds || [],
    topicSummary: state.topicSummary || null,
    updatedAt: Date.now(),
    clientId: CLIENT_ID
  };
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
  const filtered = items.filter((it) => it && it.inboxId && it.inboxId !== examItem.inboxId);
  filtered.push(examItem);
  const trimmed = filtered.slice(-20);
  await setDoc(ref, {
    items: trimmed,
    updatedAt: Date.now(),
    clientId: CLIENT_ID
  });
  return true;
};

function buildCustomProblemsPayload(state) {
  let list = Array.isArray(state.customProblems) ? state.customProblems : [];
  let payload = {
    customProblems: list,
    updatedAt: Date.now(),
    clientId: CLIENT_ID
  };
  if (new Blob([JSON.stringify(payload)]).size > MAX_DOC_BYTES) {
    payload.customProblems = list.map((p) =>
      p.diagramImg && p.diagramImg.length > 150000 ? { ...p, diagramImg: '' } : p
    );
  }
  return payload;
}

function buildDiagramsPayload(state) {
  const overrides = state.diagramOverrides || {};
  let payload = {
    diagramOverrides: overrides,
    updatedAt: Date.now(),
    clientId: CLIENT_ID
  };
  if (new Blob([JSON.stringify(payload)]).size > MAX_DOC_BYTES) {
    const trimmed = {};
    for (const [k, v] of Object.entries(overrides)) {
      if (v && v.diagramImg && v.diagramImg.length > 150000) {
        trimmed[k] = { ...v, diagramImg: '' };
      } else {
        trimmed[k] = v;
      }
    }
    payload.diagramOverrides = trimmed;
  }
  return payload;
}

async function pushAllToCloud(showDoneToast = false) {
  if (!currentUser || !db || isApplyingRemote) return;
  if (typeof window.getSyncState !== 'function') return;

  const state = window.getSyncState();
  try {
    setSyncStatus('↻ Đang đồng bộ...', 'syncing');
    await Promise.all([
      setDoc(getUserDocRef('hsg_progress'), buildProgressPayload(state)),
      setDoc(getUserDocRef('hsg_custom_problems'), buildCustomProblemsPayload(state)),
      setDoc(getUserDocRef('hsg_diagrams'), buildDiagramsPayload(state))
    ]);
    setSyncStatus('● Đã đồng bộ', 'ok');
    if (showDoneToast) notify('Đã đồng bộ tiến độ HSG Toán lên đám mây!', 'success');
  } catch (err) {
    console.error('Firestore push error:', err);
    setSyncStatus('Lỗi đồng bộ', 'error');
    notify('Lỗi đồng bộ lên Firebase. Kiểm tra kết nối mạng hoặc Firestore Rules.', 'error');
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

function applyRemoteChunk(data) {
  if (!data || typeof window.applyRemoteSyncState !== 'function') return;
  isApplyingRemote = true;
  try {
    window.applyRemoteSyncState(data);
  } finally {
    isApplyingRemote = false;
  }
}

async function startCloudSync() {
  stopCloudListeners();
  setSyncStatus('↻ Đang kết nối...', 'syncing');

  try {
    const [progSnap, customSnap, diagSnap] = await Promise.all([
      getDoc(getUserDocRef('hsg_progress')),
      getDoc(getUserDocRef('hsg_custom_problems')),
      getDoc(getUserDocRef('hsg_diagrams'))
    ]);

    const hasCloudData = progSnap.exists() || customSnap.exists() || diagSnap.exists();

    if (!hasCloudData) {
      await pushAllToCloud(false);
      notify('Đã đồng bộ toàn bộ tiến độ HSG Toán hiện có lên đám mây!', 'success');
    } else {
      if (customSnap.exists()) applyRemoteChunk(customSnap.data());
      if (diagSnap.exists()) applyRemoteChunk(diagSnap.data());
      if (progSnap.exists()) applyRemoteChunk(progSnap.data());
    }

    const listenDoc = (name) =>
      onSnapshot(getUserDocRef(name), (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        if (data.clientId === CLIENT_ID) return;
        applyRemoteChunk(data);
        setSyncStatus('● Đã đồng bộ', 'ok');
      });

    unsubscribers.push(
      listenDoc('hsg_progress'),
      listenDoc('hsg_custom_problems'),
      listenDoc('hsg_diagrams')
    );

    setSyncStatus('● Đã đồng bộ', 'ok');
  } catch (err) {
    console.error('Start HSG sync error:', err);
    setSyncStatus('Lỗi kết nối', 'error');
  }
}

function hookTriggerCloudSave() {
  const originalTrigger = window.triggerCloudSave;
  window.triggerCloudSave = function () {
    if (typeof originalTrigger === 'function') originalTrigger();
    if (!isApplyingRemote) scheduleCloudPush();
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

  getRedirectResult(auth).catch(() => {});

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
      stopCloudListeners();
      outBox?.classList.remove('hidden');
      inBox?.classList.add('hidden');
      setSyncStatus('Chưa đăng nhập', 'muted');
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSyncModule);
} else {
  initSyncModule();
}
