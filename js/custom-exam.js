/* HSG Toán 12 TP.HCM — Trình soạn đề thủ công: tự chọn ý từ ngân hàng đề cho 6 câu */
// ================= CUSTOM EXAM BUILDER =================
const CE_KEY = 'hsg_custom_exams_v1';
const CE_DRAFT_KEY = 'hsg_custom_exam_draft_v1';
const CE_POINTS = [4, 4, 3, 3, 3, 3];
const CE_TOPIC_ORDER_LABEL = ['Câu 1', 'Câu 2', 'Câu 3', 'Câu 4', 'Câu 5', 'Câu 6'];

let customExams = [];
try { customExams = JSON.parse(localStorage.getItem(CE_KEY) || '[]') || []; } catch (e) { customExams = []; }

function ceNewDraft() {
    return {
        id: 'ce_' + Date.now().toString(36),
        name: 'Đề tự soạn',
        updatedAt: 0,
        questions: Array.from({ length: 6 }, () => ({ items: [] }))
    };
}

let ceDraft = ceNewDraft();
try {
    const rawDraft = localStorage.getItem(CE_DRAFT_KEY);
    if (rawDraft) {
        const d = JSON.parse(rawDraft);
        if (d && Array.isArray(d.questions) && d.questions.length === 6) ceDraft = d;
    }
} catch (e) {}

let ceExpanded = new Set();
let ceVisibleCount = 40;
let ceTargetQ = 0;
window.customExamActive = false;

// ---------- Parsing ----------
const cePartCache = new Map();

function ceEsc(s) {
    return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

// Split a problem's HTML into numbered parts (1., 2., ...) each with a lead and lettered sub-items (a), b), ...)
function parseProblemParts(html) {
    html = html || '';
    if (cePartCache.has(html)) return cePartCache.get(html);
    const doc = new DOMParser().parseFromString('<div id="r">' + html + '</div>', 'text/html');
    const root = doc.getElementById('r');
    const parts = [];
    let cur = null;
    Array.from(root.children).forEach(el => {
        const first = el.firstElementChild;
        let m = null;
        if (el.tagName === 'P' && first && first.tagName === 'STRONG' && el.firstChild === first) {
            m = first.textContent.match(/^\s*(\d+)\s*[.)]\s*$/);
        }
        if (m) {
            cur = { num: parseInt(m[1], 10), lead: [], subs: [] };
            parts.push(cur);
        } else if (!cur) {
            cur = { num: null, lead: [], subs: [] };
            parts.push(cur);
        }
        const sm = (el.textContent || '').match(/^\s*([a-hA-H])\)/);
        if (!m && sm) {
            cur.subs.push({ key: sm[1].toLowerCase(), html: el.outerHTML });
        } else if (m || cur.subs.length === 0) {
            cur.lead.push(el.outerHTML);
        } else {
            cur.subs[cur.subs.length - 1].html += el.outerHTML;
        }
    });
    if (parts.length === 0) parts.push({ num: null, lead: [html], subs: [] });
    cePartCache.set(html, parts);
    return parts;
}

// "Ý 1: ... Ý 2: ..." -> { 1: '...', 2: '...' }
function splitHintByPart(hint) {
    const map = {};
    if (!hint) return map;
    const re = /(?:^|\s)Ý\s*(\d+)\s*:\s*/g;
    const marks = [];
    let m;
    while ((m = re.exec(hint)) !== null) {
        marks.push({ num: parseInt(m[1], 10), start: m.index, bodyStart: re.lastIndex });
    }
    marks.forEach((mk, i) => {
        const end = i + 1 < marks.length ? marks[i + 1].start : hint.length;
        map[mk.num] = hint.slice(mk.bodyStart, end).trim();
    });
    return map;
}

// ---------- Points ----------
function cePointStr(x) {
    return (Math.round(x * 100) / 100).toString().replace('.', ',');
}

function ceItemPoints(qIdx) {
    const items = ceDraft.questions[qIdx].items;
    const total = CE_POINTS[qIdx];
    const manualSum = items.reduce((s, it) => s + (typeof it.pts === 'number' ? it.pts : 0), 0);
    const autoItems = items.filter(it => typeof it.pts !== 'number');
    const remain = Math.max(0, total - manualSum);
    const base = autoItems.length ? Math.floor((remain / autoItems.length) * 4) / 4 : 0;
    let autoSeen = 0;
    return items.map(it => {
        if (typeof it.pts === 'number') return it.pts;
        autoSeen++;
        if (autoSeen === autoItems.length) return Math.round((remain - base * (autoItems.length - 1)) * 100) / 100;
        return base;
    });
}

function ceQuestionSum(qIdx) {
    return Math.round(ceItemPoints(qIdx).reduce((a, b) => a + b, 0) * 100) / 100;
}

// ---------- Rendering of a chosen item into exam text ----------
function ceFindProblem(id) {
    return PROBLEMS.find(p => p.id === id) || null;
}

function ceItemHTML(item, number, pts) {
    const p = ceFindProblem(item.srcId);
    if (!p) return '';
    const part = parseProblemParts(p.problem)[item.part];
    if (!part) return '';
    let chosen = part.subs;
    const partial = Array.isArray(item.subs) && item.subs.length > 0;
    if (partial) chosen = part.subs.filter(s => item.subs.includes(s.key));
    const paras = part.lead.concat(chosen.map((s, i) => {
        if (!partial) return s.html;
        const letter = String.fromCharCode(97 + i);
        return s.html.replace(/^(<p[^>]*>\s*)([a-hA-H])\)/, `$1${letter})`);
    }));
    if (paras.length === 0) return '';
    const ptsTag = pts > 0 ? ` <em>(${cePointStr(pts)} điểm)</em>` : '';
    const numTag = `<strong>${number}.</strong>${ptsTag}`;
    let first = paras[0];
    if (/^<p[^>]*>\s*<strong>\s*\d+\s*[.)]\s*<\/strong>/i.test(first)) {
        first = first.replace(/<strong>\s*\d+\s*[.)]\s*<\/strong>/i, numTag);
    } else if (/^<p/i.test(first)) {
        first = first.replace(/^(<p[^>]*>)/i, `$1${numTag} `);
    } else {
        first = `<p>${numTag}</p>` + first;
    }
    if (number > 1 && !/^<p[^>]*class=/i.test(first)) {
        first = first.replace(/^<p/i, '<p class="mt-2"');
    }
    paras[0] = first;
    return paras.join('');
}

function ceItemHintHTML(item, number) {
    const p = ceFindProblem(item.srcId);
    if (!p || !p.hint) return '';
    const part = parseProblemParts(p.problem)[item.part];
    const map = splitHintByPart(p.hint);
    const partNum = part && part.num ? part.num : item.part + 1;
    const text = map[partNum] !== undefined ? map[partNum] : p.hint;
    return `<p><strong>${number}.</strong> ${text}</p>`;
}

function ceItemLabel(item) {
    const p = ceFindProblem(item.srcId);
    const part = p ? parseProblemParts(p.problem)[item.part] : null;
    const partTxt = part && part.num ? `Ý ${part.num}` : 'Cả bài';
    const subTxt = item.subs && item.subs.length ? ` (${item.subs.map(s => s + ')').join(', ')})` : '';
    return `${partTxt}${subTxt}`;
}

function ceProblemHasDiagram(p) {
    if (!p) return false;
    if (typeof hasProblemDiagram === 'function') return hasProblemDiagram(p);
    const ov = (typeof diagramOverrides !== 'undefined' && diagramOverrides[p.id]) || null;
    if (ov) {
        if (ov.diagramCleared) return false;
        if (ov.diagramImg || ov.diagramSVG) return true;
    }
    return Boolean(p.diagramImg || p.diagramSVG || p.diagram);
}

// Resolve whether each item in a question should display its source problem's diagram.
// Defaults to showing each source problem's diagram once (on the item that mentions the figure, or the first item).
function ceResolveItemShowDiagram(items) {
    const defaultOwnerBySrc = new Map();
    const figRegex = /(?:hình\s+(?:vẽ|bên|dưới|sau)|đồ\s+thị|mô\s+hình|sơ\s+đồ)/i;

    items.forEach((it, idx) => {
        const sp = ceFindProblem(it.srcId);
        if (!ceProblemHasDiagram(sp)) return;
        const html = ceItemHTML(it, idx + 1, 0);
        const mentionsFig = figRegex.test(html);
        if (!defaultOwnerBySrc.has(it.srcId)) {
            defaultOwnerBySrc.set(it.srcId, { idx, mentionsFig });
        } else if (mentionsFig && !defaultOwnerBySrc.get(it.srcId).mentionsFig) {
            defaultOwnerBySrc.set(it.srcId, { idx, mentionsFig: true });
        }
    });

    return items.map((it, idx) => {
        const sp = ceFindProblem(it.srcId);
        if (!ceProblemHasDiagram(sp)) return false;
        if (typeof it.showDiagram === 'boolean') return it.showDiagram;
        const owner = defaultOwnerBySrc.get(it.srcId);
        return Boolean(owner && owner.idx === idx);
    });
}

// Build 6 "virtual problems" so the existing render/PDF pipeline can be reused with per-item diagrams
function buildCustomExamProblems(draft) {
    return draft.questions.map((q, qi) => {
        if (!q.items.length) {
            return { id: 'ce_empty_' + qi, source: 'Chưa chọn', title: 'Câu trống',
                problem: '<p><em>(Câu này chưa có nội dung — hãy thêm ý từ ngân hàng đề)</em></p>',
                hint: '', slotDesc: 'Tự soạn' };
        }
        const pts = (() => {
            const saved = ceDraft;
            ceDraft = draft;
            const r = ceItemPoints(qi);
            ceDraft = saved;
            return r;
        })();
        const diagFlags = ceResolveItemShowDiagram(q.items);
        const customItems = q.items.map((it, i) => ({
            html: ceItemHTML(it, i + 1, pts[i]),
            hintHtml: ceItemHintHTML(it, i + 1),
            srcProb: ceFindProblem(it.srcId),
            showDiagram: diagFlags[i]
        }));
        const problem = customItems.map(ci => ci.html).join('');
        const hint = customItems.map(ci => ci.hintHtml).join('');
        const sources = Array.from(new Set(q.items.map(it => (ceFindProblem(it.srcId) || {}).source).filter(Boolean)));
        const firstWithDiag = customItems.find(ci => ci.showDiagram && ci.srcProb)?.srcProb || null;
        const base = firstWithDiag || ceFindProblem(q.items[0].srcId) || {};
        return {
            id: base.id || ('ce_' + qi),
            source: sources.join('; '),
            title: 'Câu tự soạn',
            problem,
            hint,
            isCustomComposed: true,
            customItems,
            diagram: firstWithDiag ? firstWithDiag.diagram : undefined,
            diagramSVG: firstWithDiag ? firstWithDiag.diagramSVG : undefined,
            diagramImg: firstWithDiag ? firstWithDiag.diagramImg : undefined,
            slotDesc: 'Tự soạn'
        };
    });
}

// ---------- Persistence ----------
function ceSaveDraft() {
    try { localStorage.setItem(CE_DRAFT_KEY, JSON.stringify(ceDraft)); } catch (e) {}
}

function ceSaveList() {
    try { localStorage.setItem(CE_KEY, JSON.stringify(customExams)); } catch (e) {}
    if (window.triggerCloudSave) window.triggerCloudSave('progress');
}

window.getCustomExamsJson = () => JSON.stringify(customExams);
window.mergeCustomExams = (list) => {
    if (!Array.isArray(list)) return;
    list.forEach(ex => {
        if (!ex || !ex.id || !Array.isArray(ex.questions)) return;
        const i = customExams.findIndex(x => x.id === ex.id);
        if (i < 0) customExams.push(ex);
        else if ((ex.updatedAt || 0) > (customExams[i].updatedAt || 0)) customExams[i] = ex;
    });
    try { localStorage.setItem(CE_KEY, JSON.stringify(customExams)); } catch (e) {}
    ceRenderSaved();
};

function ceSave() {
    const nameInput = document.getElementById('ce-name');
    ceDraft.name = (nameInput && nameInput.value.trim()) || 'Đề tự soạn';
    ceDraft.updatedAt = Date.now();
    const copy = JSON.parse(JSON.stringify(ceDraft));
    const i = customExams.findIndex(x => x.id === copy.id);
    if (i < 0) customExams.push(copy); else customExams[i] = copy;
    ceSaveList();
    ceSaveDraft();
    ceRenderSaved();
    showToast(`Đã lưu "${copy.name}"`);
}

function ceNew() {
    if (!confirm('Tạo đề mới trống? Phần chưa lưu của đề hiện tại sẽ mất.')) return;
    ceDraft = ceNewDraft();
    ceSaveDraft();
    ceRender();
}

function ceOpenSaved() {
    const sel = document.getElementById('ce-saved-select');
    const ex = customExams.find(x => x.id === (sel && sel.value));
    if (!ex) { showToast('Chưa chọn đề đã lưu nào!', 'warning'); return; }
    ceDraft = JSON.parse(JSON.stringify(ex));
    ceSaveDraft();
    ceRender();
}

function ceDuplicateSaved() {
    const sel = document.getElementById('ce-saved-select');
    const ex = customExams.find(x => x.id === (sel && sel.value));
    if (!ex) { showToast('Chưa chọn đề đã lưu nào!', 'warning'); return; }
    const copy = JSON.parse(JSON.stringify(ex));
    copy.id = 'ce_' + Date.now().toString(36);
    copy.name = ex.name + ' (bản sao)';
    copy.updatedAt = Date.now();
    customExams.push(copy);
    ceSaveList();
    ceRenderSaved(copy.id);
}

function ceDeleteSaved() {
    const sel = document.getElementById('ce-saved-select');
    const ex = customExams.find(x => x.id === (sel && sel.value));
    if (!ex) { showToast('Chưa chọn đề đã lưu nào!', 'warning'); return; }
    if (!confirm(`Xóa đề "${ex.name}"?`)) return;
    customExams = customExams.filter(x => x.id !== ex.id);
    ceSaveList();
    ceRenderSaved();
}

// ---------- Editing ----------
function ceAdd(pi, partIdx, subKey) {
    const p = PROBLEMS[pi];
    if (!p) return;
    const items = ceDraft.questions[ceTargetQ].items;
    if (subKey) {
        const ex = items.find(it => it.srcId === p.id && it.part === partIdx && Array.isArray(it.subs));
        if (ex) {
            if (ex.subs.includes(subKey)) {
                showToast('Ý nhỏ này đã có trong câu đó rồi!', 'warning');
                return;
            }
            ex.subs.push(subKey);
        } else {
            items.push({ srcId: p.id, part: partIdx, subs: [subKey] });
        }
    } else {
        if (items.some(it => it.srcId === p.id && it.part === partIdx && !it.subs)) {
            showToast('Ý này đã có trong câu đó rồi!', 'warning');
            return;
        }
        items.push({ srcId: p.id, part: partIdx, subs: null });
    }
    ceSaveDraft();
    ceRenderExam();
    ceRenderBank();
    showToast(`Đã thêm vào ${CE_TOPIC_ORDER_LABEL[ceTargetQ]}`);
}

function ceToggleDiagram(q, i) {
    const items = ceDraft.questions[q]?.items;
    if (!items || !items[i]) return;
    const flags = ceResolveItemShowDiagram(items);
    items[i].showDiagram = !flags[i];
    ceSaveDraft();
    ceRenderExam();
}

function ceRemove(q, i) {
    ceDraft.questions[q].items.splice(i, 1);
    ceSaveDraft(); ceRenderExam(); ceRenderBank();
}

function ceMove(q, i, dir) {
    const items = ceDraft.questions[q].items;
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    [items[i], items[j]] = [items[j], items[i]];
    ceSaveDraft(); ceRenderExam();
}

function ceSetPts(q, i, val) {
    const it = ceDraft.questions[q].items[i];
    const v = parseFloat(String(val).replace(',', '.'));
    if (val === '' || isNaN(v) || v < 0) delete it.pts; else it.pts = v;
    ceSaveDraft(); ceRenderExam();
}

function ceSetTarget(q) {
    ceTargetQ = parseInt(q, 10) || 0;
    ceRenderExam();
}

function ceToggle(pi) {
    if (ceExpanded.has(pi)) ceExpanded.delete(pi); else ceExpanded.add(pi);
    ceRenderBank();
}

function ceMore() {
    ceVisibleCount += 40;
    ceRenderBank();
}

// ---------- UI ----------
function ceUsageMap() {
    const map = new Map();
    ceDraft.questions.forEach(q => q.items.forEach(it => {
        const k = it.srcId + '|' + it.part;
        if (!map.has(k)) map.set(k, { full: false, subs: new Set() });
        const entry = map.get(k);
        if (!Array.isArray(it.subs) || it.subs.length === 0) {
            entry.full = true;
        } else {
            it.subs.forEach(s => entry.subs.add(s));
        }
    }));
    return map;
}

function ceIsPartFullyUsed(p, partIdx, part, usageMap) {
    const u = usageMap.get(p.id + '|' + partIdx);
    if (!u) return false;
    if (u.full) return true;
    if (part.subs && part.subs.length > 0 && part.subs.every(s => u.subs.has(s.key))) return true;
    return false;
}

function ceProblemUsageStats(p, usageMap) {
    const parts = parseProblemParts(p.problem);
    let remaining = 0;
    parts.forEach((part, idx) => {
        if (!ceIsPartFullyUsed(p, idx, part, usageMap)) remaining++;
    });
    return { total: parts.length, remaining, parts };
}

const cePlainTextCache = new WeakMap();
let ceSearchTimer = null;

function ceSnippet(html, max) {
    const d = document.createElement('div');
    d.innerHTML = html;
    const t = (d.textContent || '').replace(/\s+/g, ' ').trim();
    return t.length > max ? t.slice(0, max) + '…' : t;
}

function ceGetSearchHaystack(p) {
    if (!p || typeof p !== 'object') return '';
    let cached = cePlainTextCache.get(p);
    if (cached !== undefined) return cached;
    const plain = ceSnippet(p.problem || '', 4000);
    cached = `${p.title || ''} ${p.source || ''} ${p.subtopic || ''} ${plain}`.toLowerCase();
    cePlainTextCache.set(p, cached);
    return cached;
}

function ceDebouncedSearch() {
    clearTimeout(ceSearchTimer);
    ceSearchTimer = setTimeout(() => {
        ceVisibleCount = 40;
        ceRenderBank();
    }, 180);
}

function ceOnFilterToggleChange() {
    const hideDoneEl = document.getElementById('ce-hide-done');
    const hideUsedEl = document.getElementById('ce-hide-used');
    try { localStorage.setItem('hsg_ce_hide_done_v1', hideDoneEl?.checked ? '1' : '0'); } catch (e) {}
    try { localStorage.setItem('hsg_ce_hide_used_v1', hideUsedEl ? (hideUsedEl.checked ? '1' : '0') : '1'); } catch (e) {}
    ceVisibleCount = 40;
    ceRenderBank();
}

function ceRenderMath(el) {
    if (window.renderMathInElement && el) {
        renderMathInElement(el, {
            delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
            throwOnError: false
        });
    }
}

function ceRenderBank() {
    const box = document.getElementById('ce-bank-list');
    if (!box) return;
    const q = (document.getElementById('ce-search')?.value || '').toLowerCase().trim();
    const topic = document.getElementById('ce-topic')?.value || 'all';
    const onlyKey = document.getElementById('ce-only-key')?.checked;
    const hideDoneEl = document.getElementById('ce-hide-done');
    const hideDone = !!hideDoneEl?.checked;
    const hideUsedEl = document.getElementById('ce-hide-used');
    const hideUsed = hideUsedEl ? !!hideUsedEl.checked : true;
    const usageMap = ceUsageMap();
    const rows = [];
    PROBLEMS.forEach((p, pi) => {
        if (topic !== 'all' && p.topic !== topic) return;
        if (onlyKey && !p.isKey) return;
        const isDone = typeof problemStatus !== 'undefined' && problemStatus[p.id] === 'done';
        if (hideDone && isDone) return;
        const stats = ceProblemUsageStats(p, usageMap);
        if (hideUsed && stats.remaining === 0) return;
        if (q && !ceGetSearchHaystack(p).includes(q)) return;
        rows.push({ pi, stats });
    });
    const shown = rows.slice(0, ceVisibleCount);
    const cnt = document.getElementById('ce-bank-count');
    if (cnt) cnt.textContent = `${rows.length} bài`;
    if (rows.length === 0) {
        box.innerHTML = '<div class="ce-empty">Không có bài nào khớp bộ lọc hiện tại.</div>';
        return;
    }
    let hasTitleMath = false;
    box.innerHTML = shown.map(({ pi, stats }) => {
        const p = PROBLEMS[pi];
        if ((p.title || '').includes('$')) hasTitleMath = true;
        const open = ceExpanded.has(pi);
        const isDone = typeof problemStatus !== 'undefined' && problemStatus[p.id] === 'done';
        const hasDiag = ceProblemHasDiagram(p);
        const partialBadge = stats.remaining < stats.total && stats.remaining > 0
            ? ` · còn ${stats.remaining}/${stats.total} ý`
            : (stats.remaining === 0 ? ' · đã chọn hết' : '');
        let body = '';
        if (open) {
            const parts = stats.parts;
            body = '<div class="ce-parts">' + parts.map((part, idx) => {
                const isFullyUsed = ceIsPartFullyUsed(p, idx, part, usageMap);
                if (hideUsed && isFullyUsed) return '';
                const u = usageMap.get(p.id + '|' + idx);
                const subBtns = part.subs.map(s => {
                    const subUsed = Boolean(u && (u.full || u.subs.has(s.key)));
                    if (hideUsed && subUsed) return '';
                    return `<button class="ce-mini ${subUsed ? 'ce-diag-off' : ''}" onclick="ceAdd(${pi},${idx},'${s.key}')" title="Chỉ thêm ý ${s.key})">+ ${s.key})${subUsed ? ' ✓' : ''}</button>`;
                }).join('');
                return `<div class="ce-part ${isFullyUsed ? 'ce-used' : ''}">
                    <div class="ce-part-text">${part.lead.join('')}${part.subs.map(s => s.html).join('')}</div>
                    <div class="ce-part-actions">
                        <button class="ce-mini ce-mini-main" onclick="ceAdd(${pi},${idx},null)">+ ${part.num ? 'Ý ' + part.num : 'Cả bài'} → ${CE_TOPIC_ORDER_LABEL[ceTargetQ]}</button>
                        ${subBtns}${isFullyUsed ? '<span class="ce-tag">đã chọn</span>' : ''}
                    </div></div>`;
            }).join('') + '</div>';
        }
        return `<div class="ce-prob">
            <div class="ce-prob-head" onclick="ceToggle(${pi})">
                <i class="fa-solid ${open ? 'fa-chevron-down' : 'fa-chevron-right'}"></i>
                <div><div class="ce-prob-title">${ceEsc(p.title || p.id)}</div>
                <div class="ce-prob-meta">${ceEsc(p.source || '')} · ${ceEsc(p.topic || '')}${p.isKey ? ' · ★' : ''}${hasDiag ? ' · 🖼' : ''}${isDone ? ' · ✅ Thành thạo' : ''}${partialBadge}</div></div>
            </div>${body}</div>`;
    }).join('') + (rows.length > shown.length
        ? `<button class="btn-ghost btn-sm" style="margin:8px auto;display:block" onclick="ceMore()">Hiện thêm (${rows.length - shown.length})</button>` : '');
    if (ceExpanded.size > 0 || hasTitleMath) {
        ceRenderMath(box);
    }
}

function ceRenderExam() {
    const box = document.getElementById('ce-exam-cards');
    if (!box) return;
    let total = 0;
    box.innerHTML = ceDraft.questions.map((q, qi) => {
        const pts = ceItemPoints(qi);
        const sum = ceQuestionSum(qi);
        total += q.items.length ? CE_POINTS[qi] : 0;
        const bad = q.items.length && Math.abs(sum - CE_POINTS[qi]) > 0.001;
        const diagFlags = ceResolveItemShowDiagram(q.items);
        const items = q.items.map((it, i) => {
            const p = ceFindProblem(it.srcId);
            const missing = !p;
            const hasDiag = !missing && ceProblemHasDiagram(p);
            const showDiag = diagFlags[i];
            const diagBtn = hasDiag
                ? `<button class="ce-mini ${showDiag ? 'ce-diag-on' : 'ce-diag-off'}" onclick="ceToggleDiagram(${qi},${i})" title="${showDiag ? 'Đang hiện hình minh họa (bấm để ẩn)' : 'Đang ẩn hình minh họa (bấm để hiện)'}"><i class="fa-regular fa-image"></i></button>`
                : '';
            return `<div class="ce-item">
                <div class="ce-item-main">
                    <div class="ce-item-title">${i + 1}. ${missing ? '<span style="color:#f87171">Bài không còn tồn tại</span>' : ceEsc(p.source || p.id)} — ${ceEsc(ceItemLabel(it))}</div>
                    <div class="ce-item-snip">${missing ? '' : ceEsc(ceSnippet(ceItemHTML(it, i + 1, 0), 110))}</div>
                </div>
                ${diagBtn}
                <input class="ce-pts" type="text" value="${typeof it.pts === 'number' ? it.pts : ''}" placeholder="${cePointStr(pts[i])}"
                    title="Điểm (để trống = tự chia)" onchange="ceSetPts(${qi},${i},this.value)" />
                <button class="ce-mini" onclick="ceMove(${qi},${i},-1)">↑</button>
                <button class="ce-mini" onclick="ceMove(${qi},${i},1)">↓</button>
                <button class="ce-mini ce-danger" onclick="ceRemove(${qi},${i})">✕</button>
            </div>`;
        }).join('') || '<div class="ce-empty">Chưa có ý nào — chọn bài ở cột trái</div>';
        return `<div class="ce-card ${qi === ceTargetQ ? 'ce-target' : ''}">
            <div class="ce-card-head" onclick="ceSetTarget(${qi})">
                <strong>${CE_TOPIC_ORDER_LABEL[qi]}</strong> <span>(${cePointStr(CE_POINTS[qi])} điểm)</span>
                ${qi === ceTargetQ ? '<span class="ce-tag">đang thêm vào đây</span>' : ''}
                ${bad ? `<span class="ce-warn">Tổng ý = ${cePointStr(sum)} ≠ ${cePointStr(CE_POINTS[qi])}</span>` : ''}
            </div>${items}</div>`;
    }).join('');
    const tot = document.getElementById('ce-total');
    if (tot) tot.textContent = `${ceDraft.questions.filter(q => q.items.length).length}/6 câu có nội dung · tổng ${cePointStr(total)}/20 điểm`;
    ceRenderMath(box);
}

function ceRenderSaved(selectId) {
    const sel = document.getElementById('ce-saved-select');
    if (!sel) return;
    sel.innerHTML = '<option value="">— Đề đã lưu —</option>' + customExams.map(ex =>
        `<option value="${ceEsc(ex.id)}" ${ex.id === selectId ? 'selected' : ''}>${ceEsc(ex.name)}</option>`).join('');
}

function ceRender() {
    const nameInput = document.getElementById('ce-name');
    if (nameInput) nameInput.value = ceDraft.name || 'Đề tự soạn';
    const topicSel = document.getElementById('ce-topic');
    if (topicSel && topicSel.options.length <= 1 && typeof TOPICS !== 'undefined') {
        topicSel.innerHTML = '<option value="all">Tất cả chuyên đề</option>' +
            TOPICS.map(t => `<option value="${t.id}">${ceEsc(t.shortName)}</option>`).join('');
    }
    const hideDoneEl = document.getElementById('ce-hide-done');
    if (hideDoneEl) {
        try {
            const savedHide = localStorage.getItem('hsg_ce_hide_done_v1');
            if (savedHide !== null) hideDoneEl.checked = savedHide === '1';
        } catch (e) {}
    }
    const hideUsedEl = document.getElementById('ce-hide-used');
    if (hideUsedEl) {
        try {
            const savedHideUsed = localStorage.getItem('hsg_ce_hide_used_v1');
            hideUsedEl.checked = savedHideUsed === null ? true : savedHideUsed === '1';
        } catch (e) {}
    }
    ceRenderSaved();
    ceRenderBank();
    ceRenderExam();
}

function openCustomExamBuilder() {
    document.getElementById('custom-exam-modal').classList.remove('hidden');
    ceRender();
}

function closeCustomExamBuilder() {
    document.getElementById('custom-exam-modal').classList.add('hidden');
}

function cePreviewCustomExam() {
    if (!ceDraft.questions.some(q => q.items.length)) {
        showToast('Hãy thêm ít nhất một ý vào đề trước khi xem trước!', 'warning');
        return;
    }
    const nameInput = document.getElementById('ce-name');
    if (nameInput) ceDraft.name = nameInput.value.trim() || 'Đề tự soạn';
    ceSaveDraft();
    currentMockExam = buildCustomExamProblems(ceDraft);
    window.customExamActive = true;
    closeCustomExamBuilder();
    openExamGeneratorModal();
}
