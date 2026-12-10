/* HSG Toán 12 TP.HCM — Trình chỉnh sửa hình minh họa, đối chiếu PDF gốc & dán ảnh Ctrl+V */
// ================= DIAGRAM EDIT & MODAL CONTROLLERS =================
let activeDiagramTarget = null; // { type: 'bank', id: string } or { type: 'candidate', index: number }
let tempEditingDiagramImg = '';
let tempEditingDiagramSVG = '';
let activeDiagramEditTab = 'image';

function switchDiagramEditTab(tab) {
    activeDiagramEditTab = tab;
    const tabImg = document.getElementById('diagram-tab-image');
    const tabSVG = document.getElementById('diagram-tab-svg');
    const btnImg = document.getElementById('tab-btn-diagram-img');
    const btnSVG = document.getElementById('tab-btn-diagram-svg');

    if (tabImg) tabImg.classList.toggle('hidden', tab !== 'image');
    if (tabSVG) tabSVG.classList.toggle('hidden', tab !== 'svg');
    if (btnImg) btnImg.className = tab === 'image' ? 'tab-btn active' : 'tab-btn';
    if (btnSVG) btnSVG.className = tab === 'svg' ? 'tab-btn active' : 'tab-btn';
}

function compressImageFile(file, callback) {
    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            const canvas = document.createElement('canvas');
            let w = img.width;
            let h = img.height;
            const maxDim = 800;
            if (w > maxDim || h > maxDim) {
                if (w > h) {
                    h = Math.round((h * maxDim) / w);
                    w = maxDim;
                } else {
                    w = Math.round((w * maxDim) / h);
                    h = maxDim;
                }
            }
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.80);
            const sizeKb = Math.round(compressedDataUrl.length * 3 / 4 / 1024);
            callback(compressedDataUrl, `${w}×${h} px, ~${sizeKb} KB`);
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function updateDiagramModalUI() {
    const previewWrapper = document.getElementById('diagram-image-preview-wrapper');
    const previewImg = document.getElementById('diagram-image-preview');
    const imageInfo = document.getElementById('diagram-image-info');
    const svgInput = document.getElementById('diagram-svg-input');

    if (tempEditingDiagramImg) {
        if (previewImg) previewImg.src = tempEditingDiagramImg;
        if (previewWrapper) previewWrapper.classList.remove('hidden');
        if (imageInfo) {
            const sizeKb = Math.round(tempEditingDiagramImg.length * 3 / 4 / 1024);
            imageInfo.textContent = `Ảnh chụp đề gốc (~${sizeKb} KB)`;
        }
    } else {
        if (previewWrapper) previewWrapper.classList.add('hidden');
        if (previewImg) previewImg.src = '';
    }

    if (svgInput) svgInput.value = tempEditingDiagramSVG || '';
    previewDiagramSVGInput();
}


// ================= SOURCE INSPECTOR & PDF VIEWER CONTROLLERS =================
let currentSourcePDFDoc = null;
let currentSourcePDFPageNum = 1;

function openSourceInspectorModal(data) {
    if (!data) return;
    const titleEl = document.getElementById('source-modal-subtitle');
    const filenameEl = document.getElementById('source-modal-filename');
    const locationEl = document.getElementById('source-modal-location');
    const excerptEl = document.getElementById('source-modal-excerpt');
    const formatBadgeEl = document.getElementById('source-modal-format-badge');
    const convBox = document.getElementById('source-modal-conversion-box');
    const convDesc = document.getElementById('source-modal-conversion-desc');

    if (titleEl) titleEl.textContent = `${data.source || ''} - ${data.title || ''}`;
    if (filenameEl) filenameEl.textContent = data.sourceFile || data.source || 'Tài liệu đề thi đính kèm';
    if (locationEl) locationEl.textContent = data.sourceLocation || `Trang ${data.sourcePage || 1}`;
    if (excerptEl) {
        excerptEl.textContent = data.sourceExcerpt ? `"${data.sourceExcerpt}"` : `"${(data.problem || '').replace(/<[^>]+>/g, ' ').slice(0, 150)}..."`;
    }

    if (data.isConvertedFromMCQ) {
        if (formatBadgeEl) {
            formatBadgeEl.textContent = `Chuyển từ ${data.originalFormat || 'Trắc nghiệm'} sang Tự Luận`;
            formatBadgeEl.className = 'text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30';
        }
        if (convBox) convBox.classList.remove('hidden');
        if (convDesc) convDesc.textContent = `Bài toán gốc ở dạng [${data.originalFormat || 'Trắc nghiệm / Đúng Sai'}]. Đã được biên soạn lại thành bài toán Tự Luận hoàn chỉnh gồm các ý dẫn dắt, biểu điểm chi tiết phù hợp với barem chấm thi của Sở GD&ĐT TP.HCM.`;
    } else {
        if (formatBadgeEl) {
            formatBadgeEl.textContent = 'Tự luận gốc chuẩn';
            formatBadgeEl.className = 'text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
        }
        if (convBox) convBox.classList.add('hidden');
    }

    // Target page
    currentSourcePDFPageNum = parseInt(data.sourcePage) || 1;
    const pageIndicator = document.getElementById('source-pdf-page-indicator');
    if (pageIndicator) {
        pageIndicator.textContent = currentSourcePDFDoc
            ? `Trang ${currentSourcePDFPageNum} / ${currentSourcePDFDoc.numPages}`
            : `Trang ${currentSourcePDFPageNum}`;
    }

    const modal = document.getElementById('source-inspector-modal');
    if (modal) modal.classList.remove('hidden');

    // If a PDF document was already loaded in this session, render the target page immediately
    if (currentSourcePDFDoc) {
        const wrapper = document.getElementById('source-canvas-wrapper');
        if (wrapper) wrapper.classList.remove('hidden');
        if (currentSourcePDFPageNum > currentSourcePDFDoc.numPages) {
            currentSourcePDFPageNum = 1;
        }
        renderSourcePDFPage(currentSourcePDFPageNum);
    }
}

function closeSourceInspectorModal() {
    const modal = document.getElementById('source-inspector-modal');
    if (modal) modal.classList.add('hidden');
}

async function loadSourcePDFFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    const wrapper = document.getElementById('source-canvas-wrapper');
    const pageIndicator = document.getElementById('source-pdf-page-indicator');

    try {
        if (window.HsgLazyLibs && typeof window.HsgLazyLibs.ensurePdfJsLoaded === 'function') {
            await window.HsgLazyLibs.ensurePdfJsLoaded();
        }
        if (typeof pdfjsLib === 'undefined') {
            throw new Error("Thư viện PDF.js chưa sẵn sàng!");
        }
        if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        }

        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        currentSourcePDFDoc = await loadingTask.promise;

        if (wrapper) wrapper.classList.remove('hidden');

        if (currentSourcePDFPageNum > currentSourcePDFDoc.numPages || currentSourcePDFPageNum < 1) {
            currentSourcePDFPageNum = 1;
        }
        if (pageIndicator) {
            pageIndicator.textContent = `Trang ${currentSourcePDFPageNum} / ${currentSourcePDFDoc.numPages}`;
        }

        await renderSourcePDFPage(currentSourcePDFPageNum);
        showToast(`Đã nạp file PDF (${currentSourcePDFDoc.numPages} trang). Đang hiển thị trang ${currentSourcePDFPageNum}.`, "success");
    } catch (err) {
        console.error("Lỗi đọc PDF:", err);
        showToast("Không thể hiển thị PDF: " + err.message, "error");
    } finally {
        event.target.value = '';
    }
}

async function renderSourcePDFPage(num) {
    if (!currentSourcePDFDoc) return;
    const canvas = document.getElementById('source-pdf-canvas');
    const wrapper = document.getElementById('source-canvas-wrapper');
    const pageIndicator = document.getElementById('source-pdf-page-indicator');
    if (!canvas) return;

    if (wrapper) wrapper.classList.remove('hidden');

    const page = await currentSourcePDFDoc.getPage(num);
    const container = canvas.parentElement;
    const targetWidth = container.clientWidth > 100 ? container.clientWidth - 20 : 650;
    const unscaledViewport = page.getViewport({ scale: 1 });
    const scale = Math.min(2.0, Math.max(0.8, targetWidth / unscaledViewport.width));
    const viewport = page.getViewport({ scale: scale });

    canvas.height = viewport.height;
    canvas.width = viewport.width;
    canvas.classList.remove('hidden');

    const renderContext = {
        canvasContext: canvas.getContext('2d'),
        viewport: viewport
    };
    await page.render(renderContext).promise;
    if (pageIndicator) {
        pageIndicator.textContent = `Trang ${num} / ${currentSourcePDFDoc.numPages}`;
    }
}

function changeSourcePDFPage(delta) {
    if (!currentSourcePDFDoc) return;
    let target = currentSourcePDFPageNum + delta;
    if (target < 1) target = 1;
    if (target > currentSourcePDFDoc.numPages) target = currentSourcePDFDoc.numPages;
    currentSourcePDFPageNum = target;
    renderSourcePDFPage(target);
}

// ================= CANDIDATE SELECTION HELPERS =================
function toggleCandidateSelection(index, checked) {
    if (!pastedCandidates || !pastedCandidates[index]) return;
    pastedCandidates[index].selected = checked;
    updateCandidateSelectionUI();
}

function selectCandidatesByFilter(filterType) {
    if (!pastedCandidates || pastedCandidates.length === 0) return;
    pastedCandidates.forEach((c, idx) => {
        if (filterType === 'all') c.selected = true;
        else if (filterType === 'none') c.selected = false;
        else if (filterType === 'nodup') c.selected = !(c.duplicateInfo && c.duplicateInfo.isDuplicate);
    });
    renderPastedPreviewCards();
}

function updateCandidateSelectionUI() {
    const selectedCount = pastedCandidates.filter(c => c.selected !== false).length;
    const totalCount = pastedCandidates.length;

    const selectedCountEl = document.getElementById('paste-selected-count');
    if (selectedCountEl) selectedCountEl.textContent = selectedCount;

    const btnCommit = document.getElementById('btn-commit-paste');
    const countCommit = document.getElementById('paste-commit-count');
    if (btnCommit) {
        btnCommit.disabled = selectedCount === 0;
    }
    if (countCommit) countCommit.textContent = selectedCount;
}

function commitSingleCandidate(index) {
    if (!pastedCandidates || !pastedCandidates[index]) return;
    const cand = pastedCandidates[index];
    const cleanProblem = {
        id: cand.id || `custom_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        topic: cand.topic,
        subtopic: cand.subtopic,
        source: cand.source,
        sourceFile: cand.sourceFile || '',
        sourceLocation: cand.sourceLocation || '',
        sourcePage: cand.sourcePage || 1,
        sourceExcerpt: cand.sourceExcerpt || '',
        isConvertedFromMCQ: cand.isConvertedFromMCQ || false,
        originalFormat: cand.originalFormat || '',
        title: cand.title,
        isKey: cand.isKey,
        isTuLuan: cand.isTuLuan,
        isCustom: true,
        needsDiagram: cand.needsDiagram,
        diagramNote: cand.diagramNote,
        problem: cand.problem,
        hint: cand.hint,
        diagramSVG: cand.diagramSVG || '',
        diagramImg: cand.diagramImg || '',
        diagram: (!cand.diagramImg && !cand.diagramSVG && cand.diagram && !cand.diagram.startsWith('data:') && !cand.diagram.includes('<svg')) ? cand.diagram : ''
    };

    if (!PROBLEMS.some(x => x.id === cleanProblem.id)) {
        PROBLEMS.push(cleanProblem);
    }
    if (typeof customProblems !== 'undefined' && Array.isArray(customProblems)) {
        if (!customProblems.some(x => x.id === cleanProblem.id)) {
            customProblems.push(cleanProblem);
        }
    }
    if (typeof problemStatus !== 'undefined' && !problemStatus[cleanProblem.id]) {
        problemStatus[cleanProblem.id] = 'todo';
    }
    if (typeof problemNotes !== 'undefined' && problemNotes[cleanProblem.id] === undefined) {
        problemNotes[cleanProblem.id] = '';
    }
    if (typeof saveCustomProblems === 'function') {
        saveCustomProblems();
    }
    if (typeof saveToLocalStorageFallback === 'function') {
        saveToLocalStorageFallback();
    }

    pastedCandidates.splice(index, 1);
    showToast(`Đã thêm thành công câu: "${cleanProblem.title}" vào Ngân Hàng!`, "success");

    if (pastedCandidates.length === 0) {
        closeCuratorModal();
    } else {
        renderPastedPreviewCards();
    }
    if (typeof renderProblems === 'function') renderProblems();
    if (typeof updateProgressUI === 'function') updateProgressUI();
    if (typeof renderTopicSidebar === 'function') renderTopicSidebar();
    if (typeof updateCuratedStatsUI === 'function') updateCuratedStatsUI();
    if (typeof renderCustomProblemsManageList === 'function') renderCustomProblemsManageList();
    if (typeof window.triggerCloudSave === 'function') window.triggerCloudSave('customProblems,progress');
}

function removeCandidate(index) {
    if (!pastedCandidates || !pastedCandidates[index]) return;
    const title = pastedCandidates[index].title;
    pastedCandidates.splice(index, 1);
    showToast(`Đã loại bỏ câu: "${title}" khỏi danh sách duyệt!`, "info");
    renderPastedPreviewCards();
}

function openDiagramEditModal(problemId) {
    activeDiagramTarget = { type: 'bank', id: problemId };
    const p = PROBLEMS.find(x => x.id === problemId);
    if (!p) return;

    const subtitleEl = document.getElementById('diagram-modal-subtitle');
    if (subtitleEl) subtitleEl.textContent = `${p.source} - ${p.title}`;

    const override = diagramOverrides && diagramOverrides[problemId];
    tempEditingDiagramImg = (override && override.diagramImg) || p.diagramImg || (p.diagram && (p.diagram.startsWith('http') || p.diagram.startsWith('data:image')) ? p.diagram : '') || '';
    tempEditingDiagramSVG = (override && override.diagramSVG) || p.diagramSVG || (p.diagram && p.diagram.includes('<svg') ? p.diagram : '') || (p.diagram && DIAGRAMS[p.diagram]) || '';

    updateDiagramModalUI();
    switchDiagramEditTab(tempEditingDiagramImg ? 'image' : (tempEditingDiagramSVG ? 'svg' : 'image'));
    document.getElementById('diagram-edit-modal').classList.remove('hidden');
}

function openDiagramEditModalForCandidate(idx) {
    if (!pastedCandidates || !pastedCandidates[idx]) return;
    activeFocusedCandidateIndex = idx;
    const cand = pastedCandidates[idx];
    activeDiagramTarget = { type: 'candidate', index: idx };

    const subtitleEl = document.getElementById('diagram-modal-subtitle');
    if (subtitleEl) subtitleEl.textContent = `[Xem trước #${idx+1}] ${cand.source} - ${cand.title}`;

    tempEditingDiagramImg = cand.diagramImg || (cand.diagram && (cand.diagram.startsWith('http') || cand.diagram.startsWith('data:image')) ? cand.diagram : '') || '';
    tempEditingDiagramSVG = cand.diagramSVG || (cand.diagram && cand.diagram.includes('<svg') ? cand.diagram : '') || '';

    updateDiagramModalUI();
    switchDiagramEditTab(tempEditingDiagramImg ? 'image' : (tempEditingDiagramSVG ? 'svg' : 'image'));
    document.getElementById('diagram-edit-modal').classList.remove('hidden');
}

function closeDiagramEditModal() {
    document.getElementById('diagram-edit-modal').classList.add('hidden');
    activeDiagramTarget = null;
}

function handleDiagramFileInput(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    compressImageFile(file, (dataUrl, info) => {
        tempEditingDiagramImg = dataUrl;
        tempEditingDiagramSVG = '';
        updateDiagramModalUI();
        showToast(`📸 Đã nạp ảnh minh họa (${info})!`);
    });
}

function previewDiagramSVGInput() {
    const svgInput = document.getElementById('diagram-svg-input');
    const previewBox = document.getElementById('diagram-svg-preview-box');
    if (!previewBox || !svgInput) return;

    const code = svgInput.value.trim();
    if (code && code.includes('<svg')) {
        let sanitized = code;
        if (!sanitized.includes('overflow=')) {
            sanitized = sanitized.replace(/<svg/i, '<svg overflow="visible" ');
        }
        previewBox.innerHTML = sanitized;
    } else {
        previewBox.innerHTML = '<span class="text-slate-600 text-xs italic">Chưa có mã SVG</span>';
    }
}

function autoFixDiagramSVGOverflow() {
    const svgInput = document.getElementById('diagram-svg-input');
    if (!svgInput) return;
    let code = svgInput.value.trim();
    if (!code) {
        showToast("Vui lòng dán mã SVG trước khi tự sửa!", "error");
        return;
    }
    if (!code.includes('overflow=')) {
        code = code.replace(/<svg/i, '<svg overflow="visible" ');
    }
    if (!code.includes('font-family=')) {
        code = code.replace(/<svg/i, '<svg style="font-family:Inter,system-ui,sans-serif; overflow:visible;" ');
    }
    svgInput.value = code;
    tempEditingDiagramSVG = code;
    previewDiagramSVGInput();
    showToast("✨ Đã kích hoạt overflow='visible' và font chữ rõ nét!");
}

function saveDiagramModalChanges() {
    if (!activeDiagramTarget) return;

    const svgInput = document.getElementById('diagram-svg-input');
    if (activeDiagramEditTab === 'svg' && svgInput) {
        tempEditingDiagramSVG = svgInput.value.trim();
        if (tempEditingDiagramSVG) tempEditingDiagramImg = '';
    }

    if (activeDiagramTarget.type === 'candidate') {
        const cand = pastedCandidates[activeDiagramTarget.index];
        if (cand) {
            cand.diagramImg = tempEditingDiagramImg;
            cand.diagramSVG = tempEditingDiagramSVG;
            cand.diagram = '';
            renderPastedPreviewCards();
            showToast("Đã lưu hình minh họa cho bài xem trước!");
        }
    } else if (activeDiagramTarget.type === 'bank') {
        const id = activeDiagramTarget.id;
        const p = PROBLEMS.find(x => x.id === id);
        if (p) {
            const cp = (typeof customProblems !== 'undefined' && Array.isArray(customProblems))
                ? customProblems.find(x => x.id === id)
                : null;
            const isCleared = !tempEditingDiagramImg && !tempEditingDiagramSVG;

            p.diagramImg = tempEditingDiagramImg;
            p.diagramSVG = tempEditingDiagramSVG;
            if (cp || (typeof p.diagram === 'string' && (p.diagram.startsWith('data:') || p.diagram.startsWith('http') || p.diagram.includes('<svg')))) {
                p.diagram = '';
            }
            p.diagramCleared = isCleared;

            let dirtyDiagramScope = 'diagrams';
            if (cp) {
                cp.diagramImg = tempEditingDiagramImg;
                cp.diagramSVG = tempEditingDiagramSVG;
                cp.diagram = '';
                cp.diagramCleared = isCleared;
                saveCustomProblems();
                let removedOverride = false;
                if (diagramOverrides && diagramOverrides[id]) {
                    delete diagramOverrides[id];
                    saveDiagramOverrides();
                    removedOverride = true;
                }
                dirtyDiagramScope = removedOverride ? 'customProblems,diagrams' : 'customProblems';
            } else {
                diagramOverrides[id] = {
                    diagramImg: tempEditingDiagramImg,
                    diagramSVG: tempEditingDiagramSVG,
                    diagramCleared: isCleared
                };
                saveDiagramOverrides();
            }

            if (typeof window.triggerCloudSave === 'function') window.triggerCloudSave(dirtyDiagramScope); else markProgressDirty();

            if (typeof window.patchSingleProblemCard === 'function') {
                window.patchSingleProblemCard(id, { refreshDiagram: true });
            } else if (typeof renderProblems === 'function') {
                renderProblems();
            }

            if (activeModalProblemId === id) {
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
            }

            showToast("Đã cập nhật hình minh họa thành công!");
        }
    }
    closeDiagramEditModal();
}

function clearCurrentProblemDiagram() {
    tempEditingDiagramImg = '';
    tempEditingDiagramSVG = '';
    updateDiagramModalUI();
    showToast("Đã xóa hình minh họa (Bấm 'Lưu' để xác nhận)!", "info");
}

function removeCandidateDiagram(idx) {
    if (!pastedCandidates || !pastedCandidates[idx]) return;
    pastedCandidates[idx].diagramImg = '';
    pastedCandidates[idx].diagramSVG = '';
    pastedCandidates[idx].diagram = '';
    renderPastedPreviewCards();
    showToast("Đã xóa hình vẽ của bài này!");
}

// Toggle candidate hint in Tab 1 preview
function toggleCandPreviewHint(idx) {
    const box = document.getElementById(`cand-hint-box-${idx}`);
    const icon = document.getElementById(`cand-hint-icon-${idx}`);
    const label = document.getElementById(`cand-hint-label-${idx}`);
    if (!box) return;
    const isHidden = box.classList.contains('hidden');
    if (isHidden) {
        box.classList.remove('hidden');
        if (icon) icon.className = 'fa-solid fa-eye-slash text-rose-400';
        if (label) label.textContent = 'Ẩn định hướng giải & Bẫy tự luận';
        renderAllMath();
    } else {
        box.classList.add('hidden');
        if (icon) icon.className = 'fa-solid fa-eye text-indigo-400';
        if (label) label.textContent = 'Hiện định hướng giải & Bẫy tự luận';
    }
}

// Toggle card hint on main page problem card (Lazy Hint KaTeX)
function toggleCardHint(probId) {
    const box = document.getElementById(`card-hint-box-${probId}`);
    const icon = document.getElementById(`card-hint-icon-${probId}`);
    const label = document.getElementById(`card-hint-label-${probId}`);
    if (!box) return;
    const isHidden = box.classList.contains('hidden');
    if (isHidden) {
        if (box.dataset.hintLoaded !== '1') {
            const p = typeof PROBLEMS !== 'undefined' ? PROBLEMS.find((x) => x.id === probId) : null;
            box.innerHTML = `
                <strong class="hint-label"><i class="fa-solid fa-lightbulb mr-1"></i>Định hướng giải & Bẫy tự luận:</strong>
                <div>${p ? p.hint : ''}</div>
            `;
            box.dataset.hintLoaded = '1';
            if (typeof window.renderMathInScope === 'function') {
                window.renderMathInScope(box);
            } else if (typeof renderAllMath === 'function') {
                renderAllMath(box);
            }
        }
        box.classList.remove('hidden');
        if (icon) icon.className = 'fa-solid fa-eye-slash text-rose-400';
        if (label) label.textContent = 'Ẩn định hướng giải & Bẫy tự luận';
    } else {
        box.classList.add('hidden');
        if (icon) icon.className = 'fa-solid fa-eye text-indigo-400';
        if (label) label.textContent = 'Hiện định hướng giải & Bẫy tự luận';
    }
}

// ================= CANDIDATE EXTERNAL IMAGE & GLOBAL PASTE HANDLERS =================
let activeFocusedCandidateIndex = null;

function triggerCandidateFileInput(idx) {
    activeFocusedCandidateIndex = idx;
    const input = document.getElementById(`cand-file-input-${idx}`);
    if (input) input.click();
}

function handleCandidateDirectUpload(idx, event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    compressImageFile(file, (dataUrl, info) => {
        if (pastedCandidates && pastedCandidates[idx]) {
            pastedCandidates[idx].diagramImg = dataUrl;
            pastedCandidates[idx].diagramSVG = '';
            pastedCandidates[idx].diagram = '';
            pastedCandidates[idx].needsDiagram = true;
            renderPastedPreviewCards();
            showToast(`📸 Đã chèn ảnh minh họa cho bài #${idx+1} (${info})!`, "success");
        }
    });
    event.target.value = '';
}

async function pasteImageFromClipboardForCandidate(idx) {
    if (!pastedCandidates || !pastedCandidates[idx]) return;
    activeFocusedCandidateIndex = idx;
    try {
        if (navigator.clipboard && navigator.clipboard.read) {
            const items = await navigator.clipboard.read();
            for (const item of items) {
                const imgType = item.types.find(t => t.startsWith('image/'));
                if (imgType) {
                    const blob = await item.getType(imgType);
                    compressImageFile(blob, (dataUrl, info) => {
                        if (pastedCandidates[idx]) {
                            pastedCandidates[idx].diagramImg = dataUrl;
                            pastedCandidates[idx].diagramSVG = '';
                            pastedCandidates[idx].diagram = '';
                            pastedCandidates[idx].needsDiagram = true;
                            renderPastedPreviewCards();
                            showToast(`📸 Đã dán ảnh Snipping Tool vào bài #${idx+1} (${info})!`, "success");
                        }
                    });
                    return;
                }
            }
            showToast("Clipboard chưa có ảnh! Hãy dùng Snipping Tool (Win+Shift+S) chụp lại hình rồi bấm lại nút này hoặc nhấn Ctrl+V.", "warning");
        } else {
            showToast("Hãy nhấp vào khung của bài toán rồi nhấn phím Ctrl + V để dán ảnh!", "info");
        }
    } catch (err) {
        console.warn("Clipboard access error:", err);
        showToast("Hãy nhấp vào khung của bài toán rồi nhấn tổ hợp Ctrl + V để dán ảnh chụp!", "info");
    }
}

function handleCandDragOver(event, idx) {
    event.preventDefault();
    event.stopPropagation();
    const zone = document.getElementById(`cand-drop-zone-${idx}`);
    if (zone) zone.classList.add('border-indigo-400', 'bg-indigo-950/40');
}

function handleCandDragLeave(event, idx) {
    event.preventDefault();
    event.stopPropagation();
    const zone = document.getElementById(`cand-drop-zone-${idx}`);
    if (zone) zone.classList.remove('border-indigo-400', 'bg-indigo-950/40');
}

function handleCandDrop(event, idx) {
    event.preventDefault();
    event.stopPropagation();
    const zone = document.getElementById(`cand-drop-zone-${idx}`);
    if (zone) zone.classList.remove('border-indigo-400', 'bg-indigo-950/40');

    if (event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files.length > 0) {
        const file = event.dataTransfer.files[0];
        if (file.type.startsWith('image/')) {
            compressImageFile(file, (dataUrl, info) => {
                if (pastedCandidates && pastedCandidates[idx]) {
                    pastedCandidates[idx].diagramImg = dataUrl;
                    pastedCandidates[idx].diagramSVG = '';
                    pastedCandidates[idx].diagram = '';
                    pastedCandidates[idx].needsDiagram = true;
                    renderPastedPreviewCards();
                    showToast(`📸 Đã thả và chèn ảnh vào bài #${idx+1} (${info})!`, "success");
                }
            });
        } else {
            showToast("Vui lòng kéo thả file hình ảnh (PNG, JPG, WebP)!", "warning");
        }
    }
}

// Global Paste Listener for Diagram Modal & Curator Candidate Cards
document.addEventListener('paste', function(e) {
    const diagModal = document.getElementById('diagram-edit-modal');
    const curatorModal = document.getElementById('curator-modal');

    // 1. If Diagram Edit Modal is visible:
    if (diagModal && !diagModal.classList.contains('hidden')) {
        if (e.clipboardData && e.clipboardData.items) {
            for (let i = 0; i < e.clipboardData.items.length; i++) {
                const item = e.clipboardData.items[i];
                if (item.type.indexOf('image') !== -1) {
                    e.preventDefault();
                    const file = item.getAsFile();
                    compressImageFile(file, (dataUrl, info) => {
                        tempEditingDiagramImg = dataUrl;
                        tempEditingDiagramSVG = '';
                        switchDiagramEditTab('image');
                        updateDiagramModalUI();
                        showToast(`📸 Đã dán ảnh chụp đề gốc thành công (${info})!`, "success");
                    });
                    return;
                }
            }
        }
        return;
    }

    // 2. If Curator Modal is visible:
    if (curatorModal && !curatorModal.classList.contains('hidden')) {
        if (e.clipboardData && e.clipboardData.items) {
            for (let i = 0; i < e.clipboardData.items.length; i++) {
                const item = e.clipboardData.items[i];
                if (item.type.indexOf('image') !== -1) {
                    e.preventDefault();
                    const file = item.getAsFile();

                    if (!pastedCandidates || pastedCandidates.length === 0) {
                        showToast("Hãy dán đề bài JSON hoặc văn bản từ Gemini trước để tạo câu hỏi, sau đó bạn có thể dán ảnh vào câu hỏi!", "info");
                        return;
                    }

                    // Determine target candidate
                    let targetIdx = activeFocusedCandidateIndex;
                    if (targetIdx === null || !pastedCandidates[targetIdx]) {
                        // Find first candidate that needs diagram without image/SVG
                        const needIdx = pastedCandidates.findIndex(c => c.needsDiagram && !c.diagramImg && !c.diagramSVG);
                        targetIdx = needIdx !== -1 ? needIdx : 0;
                    }

                    const cand = pastedCandidates[targetIdx];
                    compressImageFile(file, (dataUrl, info) => {
                        cand.diagramImg = dataUrl;
                        cand.diagramSVG = '';
                        cand.diagram = '';
                        cand.needsDiagram = true;
                        renderPastedPreviewCards();
                        showToast(`📸 Đã dán ảnh Snipping Tool vào bài #${targetIdx+1}: "${cand.title}" (${info})!`, "success");
                    });
                    return;
                }
            }
        }
        return;
    }

    // 3. If Problem Detail Modal is open
    const detailModal = document.getElementById('detail-modal');
    if (detailModal && !detailModal.classList.contains('hidden') && typeof activeModalProblemId !== 'undefined' && activeModalProblemId) {
        if (e.clipboardData && e.clipboardData.items) {
            for (let i = 0; i < e.clipboardData.items.length; i++) {
                const item = e.clipboardData.items[i];
                if (item.type.indexOf('image') !== -1) {
                    e.preventDefault();
                    const file = item.getAsFile();
                    openDiagramEditModal(activeModalProblemId);
                    compressImageFile(file, (dataUrl, info) => {
                        tempEditingDiagramImg = dataUrl;
                        tempEditingDiagramSVG = '';
                        switchDiagramEditTab('image');
                        updateDiagramModalUI();
                        showToast(`📸 Đã dán ảnh chụp đề gốc cho câu hỏi này (${info})!`, "success");
                    });
                    return;
                }
            }
        }
    }
});

