/* HSG Toán 12 TP.HCM — Trình tạo đề thi thử chuẩn Sở GD&ĐT TP.HCM & xuất PDF Vector */
// ================= MOCK EXAM GENERATOR & VECTOR PDF EXPORT LOGIC =================
let currentMockExam = []; // Array of 6 problem objects [cd1, cd2, cd3, cd5, cd6, cd4]
let includeExamAnswerSheet = false;
let mockExamCounter = 0;
let currentExamViewMode = 'exam'; // 'exam' | 'key'

const EXAM_SLOTS = [
    { topicId: 'cd1', label: 'Câu 1', points: '4,0 điểm', desc: 'Dãy số, Cấp số cộng - Cấp số nhân & Thực tế' },
    { topicId: 'cd2', label: 'Câu 2', points: '4,0 điểm', desc: 'Khảo sát hàm số, Tiếp tuyến, Cực trị & Tối ưu' },
    { topicId: 'cd3', label: 'Câu 3', points: '3,0 điểm', desc: 'Ứng dụng Tích phân & Thiết kế đường cong ghép' },
    { topicId: 'cd5', label: 'Câu 4', points: '3,0 điểm', desc: 'Hình học không gian thuần túy (Góc, Khoảng cách & Thể tích)' },
    { topicId: 'cd6', label: 'Câu 5', points: '3,0 điểm', desc: 'Hình học giải tích Oxyz & Cực trị tọa độ' },
    { topicId: 'cd4', label: 'Câu 6', points: '3,0 điểm', desc: 'Tổ hợp - Xác suất kết hợp Đại số / Giải tích' }
];

function getEligibleProblemPool(topicId, excludeId = null) {
    const preferKey = document.getElementById('exam-only-key')?.checked;
    let pool = PROBLEMS.filter(p => p.topic === topicId && problemStatus[p.id] === 'todo' && p.id !== excludeId);
    if (preferKey) {
        const keyPool = pool.filter(p => p.isKey);
        if (keyPool.length > 0) pool = keyPool;
    }
    if (pool.length === 0) {
        pool = PROBLEMS.filter(p => p.topic === topicId && problemStatus[p.id] !== 'done' && p.id !== excludeId);
    }
    if (pool.length === 0) {
        pool = PROBLEMS.filter(p => p.topic === topicId && p.id !== excludeId);
    }
    if (pool.length === 0) {
        pool = PROBLEMS.filter(p => p.topic === topicId);
    }
    return pool;
}

function pickRandomProblemForTopic(topicId, excludeId = null) {
    const pool = getEligibleProblemPool(topicId, excludeId);
    if (!pool || pool.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * pool.length);
    return pool[randomIndex];
}

function switchExamViewMode(mode) {
    currentExamViewMode = mode;
    const btnExam = document.getElementById('tab-btn-view-exam');
    const btnKey = document.getElementById('tab-btn-view-key');
    if (btnExam && btnKey) {
        btnExam.className = mode === 'exam' ? 'tab-btn active' : 'tab-btn';
        btnKey.className = mode === 'key' ? 'tab-btn active' : 'tab-btn';
    }
    if (mode === 'exam') {
        renderMockExamPaper();
    } else {
        renderMockExamAnswerKeyPaper();
    }
}

// State for Exam Viewer Zoom & Fit-to-Width
let isExamPageFit = false;
let currentExamZoom = 1.0;

function fitExamToPage() {
    const container = document.getElementById('exam-scroll-container');
    if (!container) return;

    const availWidth = container.clientWidth - 40;
    const a4WidthPx = 794; // 210mm at 96 DPI
    let scale = availWidth / a4WidthPx;
    scale = Math.min(1.0, Math.max(0.5, Math.round(scale * 100) / 100));

    setExamZoom(scale);
    container.scrollTop = 0;
    isExamPageFit = true;
    updateFitPageBtn(true);
}

function toggleFitExamPage() {
    if (isExamPageFit) {
        setExamZoom(1.0);
        isExamPageFit = false;
        updateFitPageBtn(false);
    } else {
        fitExamToPage();
    }
}

function updateFitPageBtn(active) {
    const btn = document.getElementById('btn-fit-page');
    const text = document.getElementById('fit-page-btn-text');
    if (!btn || !text) return;
    if (active) {
        btn.className = "btn-primary btn-sm";
        text.textContent = "Kích thước chuẩn (100%)";
    } else {
        btn.className = "btn-ghost btn-sm accent-outline";
        text.textContent = "Thu vừa khung nhìn";
    }
}

function zoomExam(delta) {
    isExamPageFit = false;
    updateFitPageBtn(false);
    const newZoom = Math.round((currentExamZoom + delta) * 100) / 100;
    setExamZoom(newZoom);
}

function setExamZoom(val) {
    currentExamZoom = Math.min(1.5, Math.max(0.45, Math.round(val * 100) / 100));
    const zoomText = document.getElementById('exam-zoom-val');
    if (zoomText) zoomText.textContent = Math.round(currentExamZoom * 100) + '%';
    
    const wrapper = document.getElementById('exam-pages-wrapper');
    const paper = document.getElementById('exam-print-area');
    const target = wrapper || paper;
    if (!target) return;

    if ('zoom' in target.style) {
        target.style.zoom = currentExamZoom;
    } else {
        target.style.transform = `scale(${currentExamZoom})`;
        target.style.transformOrigin = 'top center';
    }
}

let isExamToolbarCollapsed = false;

function setExamToolbarCollapsed(collapsed) {
    const wrapper = document.getElementById('exam-modal-toolbar-wrapper');
    const icon = document.getElementById('exam-toolbar-toggle-icon');
    const label = document.getElementById('exam-toolbar-toggle-label');
    const hint = document.getElementById('exam-toolbar-hint-text');
    const compactClose = document.getElementById('exam-compact-close-btn');
    if (!wrapper) return;

    isExamToolbarCollapsed = collapsed;
    if (collapsed) {
        wrapper.style.maxHeight = '0px';
        wrapper.style.opacity = '0';
        if (icon) icon.className = 'fa-solid fa-chevron-down text-[10px]';
        if (label) label.textContent = 'Hiện lại menu công cụ';
        if (hint) hint.innerHTML = '<i class="fa-solid fa-eye text-emerald-400 mr-1"></i>Đang thu gọn menu công cụ';
        if (compactClose) compactClose.classList.remove('hidden');
    } else {
        wrapper.style.maxHeight = '420px';
        wrapper.style.opacity = '1';
        if (icon) icon.className = 'fa-solid fa-chevron-up text-[10px]';
        if (label) label.textContent = 'Thu gọn menu';
        if (hint) hint.innerHTML = '<i class="fa-solid fa-sliders text-indigo-400 mr-1"></i>Thanh công cụ đề thi';
        if (compactClose) compactClose.classList.add('hidden');
    }
}

function toggleExamToolbarManual() {
    setExamToolbarCollapsed(!isExamToolbarCollapsed);
}

function openExamGeneratorModal() {
    currentExamViewMode = 'exam';
    setExamToolbarCollapsed(false);
    const btnExam = document.getElementById('tab-btn-view-exam');
    const btnKey = document.getElementById('tab-btn-view-key');
    if (btnExam && btnKey) {
        btnExam.className = 'tab-btn active';
        btnKey.className = 'tab-btn';
    }
    if (currentMockExam.length === 0) {
        generateNewMockExam();
    } else {
        renderMockExamPaper();
    }
    document.getElementById('exam-generator-modal').classList.remove('hidden');

    setTimeout(() => {
        const container = document.getElementById('exam-scroll-container');
        if (container) container.scrollTop = 0;
        fitExamToPage();
    }, 60);
}

function closeExamGeneratorModal() {
    document.getElementById('exam-generator-modal').classList.add('hidden');
}

function generateNewMockExam() {
    window.customExamActive = false;
    currentMockExam = EXAM_SLOTS.map(slot => pickRandomProblemForTopic(slot.topicId));
    mockExamCounter++;
    if (currentExamViewMode === 'key') {
        renderMockExamAnswerKeyPaper();
    } else {
        renderMockExamPaper();
    }
    showToast(`✨ Đã tạo Đề Thi Thử Số ${String(mockExamCounter).padStart(2, '0')} (Đủ 6 chuyên đề chuẩn TP.HCM)!`);
}

function swapSingleExamQuestion(slotIndex) {
    const slot = EXAM_SLOTS[slotIndex];
    if (!slot) return;
    window.customExamActive = false;
    const currentProbId = currentMockExam[slotIndex]?.id;
    const pool = getEligibleProblemPool(slot.topicId, currentProbId);
    if (!pool || pool.length === 0) {
        showToast(`Không còn câu hỏi thay thế nào khác cho ${slot.label}!`, "warning");
        return;
    }

    const newProb = pool[Math.floor(Math.random() * pool.length)];
    currentMockExam[slotIndex] = newProb;
    if (currentExamViewMode === 'key') {
        renderMockExamAnswerKeyPaper();
    } else {
        renderMockExamPaper();
    }
    showToast(`Đã đổi ${slot.label}: ${newProb.title || newProb.source}`);
}

function formatCleanExamProblem(html) {
    if (!html) return '';
    let clean = html.replace(/<p>\s*\[(?:Đề|Bản|Câu|THPT|Sở)[^\]]+\]:\s*/gi, '<p>');
    clean = clean.replace(/<strong>\[(?:Đề|Bản|Câu|THPT|Sở)[^\]]+\]:?<\/strong>\s*/gi, '');
    return clean;
}

function toggleExamHintsInPreview() {
    includeExamAnswerSheet = !includeExamAnswerSheet;
    document.getElementById('exam-key-status').textContent = includeExamAnswerSheet ? 'BẬT' : 'TẮT';
    if (currentExamViewMode === 'exam') {
        renderMockExamPaper();
    }
}

// Convert dark-theme SVG markup into high-contrast black-on-white inline SVG with explicit pixel dimensions
function convertSvgMarkupForWhitePaper(rawSVG, uniquePrefix = 'svg') {
    if (!rawSVG || typeof rawSVG !== 'string' || !rawSVG.trim()) return '';
    let printSVG = rawSVG.trim();

    const vbMatch = printSVG.match(/viewBox=["']\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s*["']/i);
    let explicitWidth = 310;
    let explicitHeight = 155;
    if (vbMatch) {
        const vbW = parseFloat(vbMatch[3]);
        const vbH = parseFloat(vbMatch[4]);
        if (vbW > 0 && vbH > 0) {
            const scale = Math.min(340 / vbW, 155 / vbH, 1.0);
            explicitWidth = Math.max(90, Math.round(vbW * scale));
            explicitHeight = Math.max(60, Math.round(vbH * scale));
        }
    }

    // Namespace marker/gradient IDs so multiple SVGs on the same page never conflict
    const idMatches = Array.from(printSVG.matchAll(/\bid=["']([^"']+)["']/gi));
    idMatches.forEach(m => {
        const origId = m[1];
        const newId = `${uniquePrefix}_${origId}`;
        printSVG = printSVG.replace(new RegExp(`id=["']${origId}["']`, 'g'), `id="${newId}"`);
        printSVG = printSVG.replace(new RegExp(`url\\(#${origId}\\)`, 'g'), `url(#${newId})`);
    });

    // Replace dark-mode colors with crisp print-ready colors on white paper
    printSVG = printSVG
        .replace(/#ffffff/gi, '#000000')
        .replace(/#f8fafc/gi, '#000000')
        .replace(/#f1f5f9/gi, '#0f172a')
        .replace(/#e2e8f0/gi, '#1e293b')
        .replace(/#cbd5e1/gi, '#1e293b')
        .replace(/#94a3b8/gi, '#334155')
        .replace(/#64748b/gi, '#475569')
        .replace(/#38bdf8/gi, '#0369a1')
        .replace(/#60a5fa/gi, '#1d4ed8')
        .replace(/#818cf8/gi, '#1e3a8a')
        .replace(/#6366f1/gi, '#1e3a8a')
        .replace(/#34d399/gi, '#047857')
        .replace(/#10b981/gi, '#065f46')
        .replace(/#fbbf24/gi, '#92400e')
        .replace(/#f59e0b/gi, '#78350f')
        .replace(/#fde047/gi, '#854d0e')
        .replace(/#f87171/gi, '#b91c1c')
        .replace(/#ef4444/gi, '#991b1b')
        .replace(/#f43f5e/gi, '#be123c')
        .replace(/#a855f7/gi, '#6b21a8')
        .replace(/#c084fc/gi, '#581c87')
        .replace(/#e879f9/gi, '#701a75')
        .replace(/fill=["']#0f172a["']/gi, 'fill="#ffffff"')
        .replace(/fill=["']#1e293b["']/gi, 'fill="#f8fafc"')
        .replace(/rgba\(30,\s*41,\s*59,\s*0\.9\)/gi, 'rgba(241, 245, 249, 0.85)')
        .replace(/rgba\(15,\s*23,\s*42,\s*0\.8\)/gi, 'none')
        .replace(/rgba\(15,\s*23,\s*42,\s*1\)/gi, 'none');

    printSVG = printSVG.replace(/<svg\b([^>]*)>/i, function(match, existingAttrs) {
        let cleanAttrs = existingAttrs
            .replace(/\bwidth=["'][^"']*["']/gi, '')
            .replace(/\bheight=["'][^"']*["']/gi, '')
            .replace(/\bxmlns=["'][^"']*["']/gi, '')
            .replace(/\boverflow=["'][^"']*["']/gi, '')
            .replace(/\bclass=["'][^"']*["']/gi, '')
            .trim();
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${explicitWidth}" height="${explicitHeight}" ${cleanAttrs} style="display: block; margin: 0 auto; max-width: 100%; height: auto; overflow: visible; font-family: 'Times New Roman', 'Tinos', serif;">`;
    });

    return printSVG;
}

// Retrieve print-ready inline vector SVG or crisp image for exam paper and answer key
function getPrintReadyExamDiagram(p, uniquePrefix = 'diag') {
    if (!p) return '';
    const override = (diagramOverrides && p.id && diagramOverrides[p.id]) || null;
    if (override && override.diagramCleared) return '';

    // 1. Check for raster image (Snipping Tool paste, URL, or diagramImg)
    let imgUrl = (override && override.diagramImg) || p.diagramImg || '';
    if (!imgUrl && p.diagram && typeof p.diagram === 'string') {
        const trimmed = p.diagram.trim();
        if (trimmed.startsWith('http') || trimmed.startsWith('data:') || trimmed.includes(';base64,') || trimmed.startsWith('/') || trimmed.startsWith('./')) {
            imgUrl = trimmed;
        }
    }

    if (imgUrl && imgUrl.trim()) {
        return `
            <div class="exam-diagram-light">
                <img src="${imgUrl}" class="exam-diagram-img" style="max-height: 155px; max-width: 82%; width: auto; height: auto; display: block; margin: 0 auto; object-fit: contain; border-radius: 4px;" alt="Hình vẽ minh họa đề bài">
            </div>
        `;
    }

    // 2. Check for Vector SVG (diagramSVG, override, or DIAGRAMS lookup)
    let rawSVG = (override && override.diagramSVG) || p.diagramSVG || '';
    if (!rawSVG && p.diagram && typeof p.diagram === 'string') {
        if (typeof DIAGRAMS !== 'undefined' && DIAGRAMS[p.diagram]) {
            rawSVG = DIAGRAMS[p.diagram];
        } else if (p.diagram.includes('<svg')) {
            rawSVG = p.diagram;
        }
    }

    if (rawSVG && rawSVG.trim()) {
        const cleanSVG = convertSvgMarkupForWhitePaper(rawSVG, uniquePrefix);
        if (cleanSVG) {
            return `
                <div class="exam-diagram-light">
                    ${cleanSVG}
                </div>
            `;
        }
    }
    return '';
}

// Attach a diagram cleanly after the paragraph that mentions the figure (or the last paragraph)
function buildParagraphsWithDiagramHTML(cleanHTML, diagramHTML, glueFirstToHeader = true) {
    const paragraphs = cleanHTML.match(/<p[^>]*>[\s\S]*?<\/p>/gi) || [`<p>${cleanHTML}</p>`];
    let targetParaIndex = -1;
    if (diagramHTML && diagramHTML.trim()) {
        for (let i = 0; i < paragraphs.length; i++) {
            if (/(?:hình\s+(?:vẽ|bên|dưới|sau)|đồ\s+thị|mô\s+hình|sơ\s+đồ)/i.test(paragraphs[i])) {
                targetParaIndex = i;
                break;
            }
        }
        if (targetParaIndex === -1) {
            targetParaIndex = paragraphs.length - 1;
        }
    }

    let html = '';
    paragraphs.forEach((paraHTML, pIdx) => {
        const attachDiag = (pIdx === targetParaIndex) ? diagramHTML : '';
        if (glueFirstToHeader && pIdx === 0) {
            html += `<div class="exam-p-first">${paraHTML}${attachDiag}</div>`;
        } else {
            html += `<div class="exam-sub-item">${paraHTML}${attachDiag}</div>`;
        }
    });
    return html;
}

// Format a single question cleanly with smart paragraph & diagram grouping (no orphaned headers or split figures)
function buildSingleExamQuestionHTML(p, idx, showSource, includeInlineHint = false) {
    const label = `Câu ${idx + 1}`;
    const points = idx < 2 ? '4,0 điểm' : '3,0 điểm';
    const sourceTag = showSource
        ? `<span style="font-size: 9.5pt; font-weight: normal; font-style: italic; color: #475569;"> (${p.source})</span>`
        : '';

    let bodyParts = '';
    if (p.isCustomComposed && Array.isArray(p.customItems) && p.customItems.length > 0) {
        p.customItems.forEach((item, itemIdx) => {
            const cleanItemHTML = formatCleanExamProblem(item.html);
            const itemDiagramHTML = (item.showDiagram && item.srcProb)
                ? getPrintReadyExamDiagram(item.srcProb, `q${idx + 1}_i${itemIdx + 1}`)
                : '';
            bodyParts += buildParagraphsWithDiagramHTML(cleanItemHTML, itemDiagramHTML, itemIdx === 0);
        });
    } else {
        const cleanProblemHTML = formatCleanExamProblem(p.problem);
        const diagramHTML = getPrintReadyExamDiagram(p, `q${idx + 1}`);
        bodyParts = buildParagraphsWithDiagramHTML(cleanProblemHTML, diagramHTML, true);
    }

    let inlineHintHTML = '';
    if (includeInlineHint && p.hint && p.hint.trim()) {
        inlineHintHTML = `
            <div class="exam-sub-item" style="margin-top: 5px; padding: 6px 10px; background: #f8fafc; border-left: 2.5px solid #334155; font-size: 10.5pt; color: #1e293b;">
                <strong>Định hướng giải:</strong> ${p.hint}
            </div>
        `;
    }

    return `
        <div class="exam-question-block">
            <div class="exam-q-header">
                <span>${label}. (${points})</span>${sourceTag}
            </div>
            <div style="color: #000000; font-size: 11.5pt; line-height: 1.38;">
                ${bodyParts}
                ${inlineHintHTML}
            </div>
        </div>
    `;
}

function updateExamNumberBadge() {
    const labelEl = document.getElementById('exam-number-badge-label');
    if (labelEl) {
        const code = String(Math.max(1, mockExamCounter)).padStart(2, '0');
        labelEl.textContent = `Đề số ${code}`;
    }
}

function setCustomExamNumber() {
    const currentCode = Math.max(1, mockExamCounter);
    const input = prompt('Nhập số thứ tự đề thi (XX trong tên file De_Thi_Thu_HSG_Toan_12_TPHCM_So_XX):', String(currentCode));
    if (input === null) return;
    const num = parseInt(input.trim(), 10);
    if (isNaN(num) || num < 1 || num > 999) {
        showToast('Vui lòng nhập số nguyên hợp lệ từ 1 đến 999!', 'warning');
        return;
    }
    mockExamCounter = num;
    updateExamNumberBadge();
    if (currentExamViewMode === 'key') {
        renderMockExamAnswerKeyPaper();
    } else {
        renderMockExamPaper();
    }
    window.triggerCloudSave();
    showToast(`Đã đổi thành Đề số ${String(mockExamCounter).padStart(2, '0')}!`);
}

function renderMockExamPaper() {
    const container = document.getElementById('exam-print-area');
    if (!container || !currentMockExam || currentMockExam.length === 0) return;
    if (mockExamCounter < 1) mockExamCounter = 1;
    updateExamNumberBadge();
    const showSource = document.getElementById('exam-show-source')?.checked;
    const todayStr = new Date().toLocaleDateString('vi-VN');
    const examCode = String(mockExamCounter).padStart(2, '0');

    const allQuestionsHTML = currentMockExam
        .map((prob, idx) => prob ? buildSingleExamQuestionHTML(prob, idx, showSource, includeExamAnswerSheet) : '')
        .join('');

    container.innerHTML = `
        <div class="exam-page-sheet" id="exam-sheet-root">
            <!-- Official Ho Chi Minh City DoET Exam Header -->
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 8px; color: #000000;">
                <tr>
                    <td style="width: 42%; text-align: center; vertical-align: top; line-height: 1.32;">
                        <div style="font-size: 10pt; text-transform: uppercase;">SỞ GIÁO DỤC VÀ ĐÀO TẠO</div>
                        <div style="font-size: 10pt; font-weight: bold; text-transform: uppercase; text-decoration: underline; text-underline-offset: 3px;">THÀNH PHỐ HỒ CHÍ MINH</div>
                        <div style="margin-top: 4px;">
                            <span style="border: 1px solid #000; padding: 2px 7px; font-size: 9pt; font-weight: bold;">ĐỀ THI THỬ SỐ ${examCode}</span>
                        </div>
                        <div style="font-size: 8.5pt; font-style: italic; margin-top: 2px;">(Đề thi gồm 06 câu - Chuẩn cấu trúc Tự luận TP.HCM)</div>
                    </td>
                    <td style="width: 58%; text-align: center; vertical-align: top; line-height: 1.32;">
                        <div style="font-size: 10pt; font-weight: bold; text-transform: uppercase;">KỲ THI CHỌN HỌC SINH GIỎI LỚP 12 CẤP THÀNH PHỐ</div>
                        <div style="font-size: 10pt; font-weight: bold; text-transform: uppercase;">NĂM HỌC 2026 – 2027</div>
                        <div style="font-size: 10.5pt; font-weight: bold; text-transform: uppercase; margin-top: 2px;">MÔN: TOÁN</div>
                        <div style="font-size: 9.5pt; font-style: italic;">Ngày thi: ${todayStr}</div>
                        <div style="font-size: 9.5pt; font-style: italic;">Thời gian làm bài: 120 phút (Không kể thời gian phát đề)</div>
                    </td>
                </tr>
            </table>
            <hr style="border: 0; border-top: 1.2px solid #000000; margin-bottom: 11px;">

            <!-- Natural-Flow Questions Body -->
            <div style="color: #000000;">
                ${allQuestionsHTML}
            </div>

            <!-- Official Footer -->
            <div class="exam-footer-block" style="padding-top: 8px; text-align: center; color: #000000;">
                <div style="font-weight: bold; font-size: 10pt; letter-spacing: 1px;">--- HẾT ---</div>
                <div style="font-size: 9pt; font-style: italic; margin-top: 2px;">Thí sinh không được sử dụng tài liệu. Cán bộ coi thi không giải thích gì thêm.</div>
                <div style="font-size: 9.5pt; text-align: left; margin-top: 8px;">
                    Họ và tên thí sinh: ........................................................................... Số báo danh: ..............................
                </div>
            </div>
        </div>
    `;

    if (window.renderMathInElement) {
        renderMathInElement(container, {
            output: 'html',
            delimiters: [
                {left: '$$', right: '$$', display: true},
                {left: '$', right: '$', display: false}
            ],
            throwOnError: false
        });
    }

    const scrollContainer = document.getElementById('exam-scroll-container');
    if (scrollContainer) scrollContainer.scrollTop = 0;
}

function renderMockExamAnswerKeyPaper() {
    const container = document.getElementById('exam-print-area');
    if (!container || !currentMockExam || currentMockExam.length === 0) return;
    if (mockExamCounter < 1) mockExamCounter = 1;
    updateExamNumberBadge();
    const showSource = document.getElementById('exam-show-source')?.checked;
    const examCode = String(mockExamCounter).padStart(2, '0');

    const questionsKeyHTML = currentMockExam.map((p, idx) => {
        if (!p) return '';
        const label = `Câu ${idx + 1}`;
        const points = idx < 2 ? '4,0 điểm' : '3,0 điểm';
        const desc = p.slotDesc || EXAM_SLOTS[idx]?.desc || '';
        let statementContentHTML = '';
        if (p.isCustomComposed && Array.isArray(p.customItems) && p.customItems.length > 0) {
            statementContentHTML = p.customItems.map((item, itemIdx) => {
                const cleanItemHTML = formatCleanExamProblem(item.html);
                const itemDiagramHTML = (item.showDiagram && item.srcProb)
                    ? getPrintReadyExamDiagram(item.srcProb, `key_q${idx + 1}_i${itemIdx + 1}`)
                    : '';
                return `<div>${cleanItemHTML}${itemDiagramHTML}</div>`;
            }).join('');
        } else {
            const cleanProblemHTML = formatCleanExamProblem(p.problem);
            const diagramHTML = getPrintReadyExamDiagram(p, `key_q${idx + 1}`);
            statementContentHTML = `<div>${cleanProblemHTML}</div>${diagramHTML}`;
        }
        const sourceTag = showSource
            ? `<span style="font-size: 9.5pt; font-weight: normal; font-style: italic; color: #475569;"> (${p.source})</span>`
            : '';
        const hintContent = p.hint && p.hint.trim()
            ? p.hint
            : '<em style="color:#64748b;">(Chưa có gợi ý giải tham khảo cho câu này)</em>';

        return `
            <div class="exam-question-block" style="margin-bottom: 15px; border-left: 3px solid #1e3a8a; padding-left: 10px;">
                <div class="exam-q-header" style="font-size: 11.5pt; margin-bottom: 3px;">
                    <span>${label}. (${points})</span> – <span style="font-weight: 600; color: #1e3a8a;">[${desc}]</span>${sourceTag}
                </div>
                <div class="exam-p-first" style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 4px; padding: 6px 10px; margin-bottom: 6px; font-size: 10.5pt; color: #1e293b; line-height: 1.42;">
                    <div style="font-weight: bold; color: #0f172a; margin-bottom: 2px;">Đề bài:</div>
                    ${statementContentHTML}
                </div>
                <div class="exam-sub-item" style="background-color: #fffbeb; border: 1px solid #fde68a; border-left: 3px solid #d97706; border-radius: 4px; padding: 7px 11px; font-size: 11pt; color: #000000; line-height: 1.48;">
                    <div style="font-weight: bold; color: #92400e; margin-bottom: 3px;">
                        Gợi ý giải &amp; Đáp án tham khảo:
                    </div>
                    <div style="color: #000000;">${hintContent}</div>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = `
        <div class="exam-page-sheet" id="exam-sheet-root">
            <!-- Official Header for Answer Sheet -->
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 10px; color: #000000;">
                <tr>
                    <td style="width: 44%; text-align: center; vertical-align: top; line-height: 1.32;">
                        <div style="font-size: 10pt; text-transform: uppercase;">SỞ GIÁO DỤC VÀ ĐÀO TẠO</div>
                        <div style="font-size: 10pt; font-weight: bold; text-transform: uppercase; text-decoration: underline; text-underline-offset: 3px;">THÀNH PHỐ HỒ CHÍ MINH</div>
                        <div style="margin-top: 5px;">
                            <span style="border: 1.5px solid #000; padding: 2px 8px; font-size: 9.5pt; font-weight: bold;">HƯỚNG DẪN CHẤM — ĐỀ SỐ ${examCode}</span>
                        </div>
                    </td>
                    <td style="width: 56%; text-align: center; vertical-align: top; line-height: 1.32;">
                        <div style="font-size: 10pt; font-weight: bold; text-transform: uppercase;">KỲ THI CHỌN HỌC SINH GIỎI LỚP 12 CẤP THÀNH PHỐ</div>
                        <div style="font-size: 10pt; font-weight: bold; text-transform: uppercase;">NĂM HỌC 2026 – 2027</div>
                        <div style="font-size: 11pt; font-weight: bold; text-transform: uppercase; margin-top: 2px;">MÔN: TOÁN (TỰ LUẬN)</div>
                        <div style="font-size: 9.5pt; font-style: italic;">Thời gian: 120 phút | Khóa ngày 27/01/2027</div>
                    </td>
                </tr>
            </table>
            <div style="text-align: center; margin: 8px 0 14px 0; padding: 5px 0; border-top: 1.2px solid #000000; border-bottom: 1.2px solid #000000;">
                <div style="font-size: 11.5pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px;">HƯỚNG DẪN CHẤM &amp; ĐÁP ÁN THAM KHẢO CHI TIẾT</div>
                <div style="font-size: 9.5pt; font-style: italic;">(Tổng hợp gợi ý giải &amp; đáp án tham khảo chuẩn 6 câu — Thang điểm 20 — Barem 0,25đ - 0,5đ)</div>
            </div>

            <!-- Questions Key Body -->
            <div style="color: #000000;">
                ${questionsKeyHTML}
            </div>

            <!-- Official Key Footer -->
            <div class="exam-footer-block" style="padding-top: 10px; text-align: center; color: #000000; border-top: 1px dashed #64748b; margin-top: 14px;">
                <div style="font-weight: bold; font-size: 10.5pt; letter-spacing: 1px;">--- HẾT HƯỚNG DẪN CHẤM ĐỀ SỐ ${examCode} ---</div>
                <div style="font-size: 9pt; font-style: italic; margin-top: 3px; color: #475569;">Lưu ý: Thí sinh giải theo cách khác nhưng đúng bản chất toán học vẫn được hưởng trọn số điểm của từng ý.</div>
            </div>
        </div>
    `;

    if (window.renderMathInElement) {
        renderMathInElement(container, {
            output: 'html',
            delimiters: [
                {left: '$$', right: '$$', display: true},
                {left: '$', right: '$', display: false}
            ],
            throwOnError: false
        });
    }

    const scrollContainer = document.getElementById('exam-scroll-container');
    if (scrollContainer) scrollContainer.scrollTop = 0;
}

// Method A: Isolated Clean Hidden Iframe Vector PDF / Print Exporter
// Sets top-level document.title temporarily so Chrome/Edge/CocCoc pre-fills
// exact filename "De_Thi_Thu_HSG_Toan_12_TPHCM_So_XX.pdf" when saving as PDF.
async function exportExamVectorPDF(mode = 'exam') {
    if (!currentMockExam || currentMockExam.length === 0) {
        showToast("Chưa có đề thi nào được tạo!", "warning");
        return;
    }

    if (mode !== currentExamViewMode) {
        switchExamViewMode(mode);
    } else if (mode === 'exam') {
        renderMockExamPaper();
    } else {
        renderMockExamAnswerKeyPaper();
    }

    await new Promise(r => setTimeout(r, 120));

    const sheetRoot = document.getElementById('exam-sheet-root');
    if (!sheetRoot) return;

    const examCode = String(Math.max(1, mockExamCounter)).padStart(2, '0');
    const docTitle = mode === 'key'
        ? `Dap_An_De_Thi_Thu_HSG_Toan_12_TPHCM_So_${examCode}`
        : `De_Thi_Thu_HSG_Toan_12_TPHCM_So_${examCode}`;

    // Remove any leftover print iframe
    const oldIframe = document.getElementById('vector-pdf-print-iframe');
    if (oldIframe && oldIframe.parentNode) {
        oldIframe.parentNode.removeChild(oldIframe);
    }

    const iframe = document.createElement('iframe');
    iframe.id = 'vector-pdf-print-iframe';
    iframe.style.cssText = 'position: fixed; right: 0; bottom: 0; width: 0; height: 0; border: 0; visibility: hidden;';
    document.body.appendChild(iframe);

    const iframeDoc = iframe.contentWindow.document;
    iframeDoc.open();
    iframeDoc.write(`<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <title>${docTitle}</title>
    <link href="https://fonts.googleapis.com/css2?family=Tinos:ital,wght@0,400;0,700;1,400;1,700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
    <style>
@page {
    size: A4 portrait;
    margin: 13mm 15mm 14mm 15mm;
}
* {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
}
html, body {
    margin: 0;
    padding: 0;
    background: #ffffff !important;
    color: #000000 !important;
    font-family: 'Times New Roman', 'Tinos', 'DejaVu Serif', serif !important;
    font-size: 11.5pt;
    line-height: 1.38;
}
p, strong, em, span:not(.katex *):not(.katex), div:not(.katex *):not(.katex) {
    font-family: 'Times New Roman', 'Tinos', 'DejaVu Serif', serif;
    color: #000000;
}
p {
    margin-top: 0;
    margin-bottom: 0.22rem;
    text-align: justify;
    text-justify: inter-word;
}
.pl-4 {
    padding-left: 1.1rem;
}
.mt-2 {
    margin-top: 0.35rem;
}
.katex .katex-mathml {
    display: none !important;
}
.katex-html {
    display: inline-block;
}
.katex {
    color: #000000 !important;
    font-size: 1.03em !important;
}
.katex *, .katex svg path {
    color: #000000 !important;
    fill: #000000 !important;
    border-color: #000000 !important;
}
.exam-question-block {
    margin-bottom: 12px;
    padding-bottom: 2px;
    break-inside: auto;
    page-break-inside: auto;
}
.exam-q-header {
    font-weight: bold;
    font-size: 11.5pt;
    color: #000000;
    margin-bottom: 3px;
    break-after: avoid;
    page-break-after: avoid;
    break-inside: avoid;
    page-break-inside: avoid;
}
.exam-p-first {
    break-before: avoid;
    page-break-before: avoid;
    break-inside: avoid;
    page-break-inside: avoid;
}
.exam-sub-item {
    break-inside: avoid;
    page-break-inside: avoid;
}
.exam-diagram-light {
    width: 100%;
    display: block;
    text-align: center;
    margin: 6px auto 8px auto;
    clear: both;
    break-inside: avoid;
    page-break-inside: avoid;
    break-before: avoid;
    page-break-before: avoid;
}
.exam-diagram-light svg {
    display: block;
    margin: 0 auto;
    max-width: 100%;
    height: auto;
    overflow: visible;
}
.exam-diagram-img, img {
    max-height: 155px !important;
    max-width: 82% !important;
    width: auto !important;
    height: auto !important;
    display: block !important;
    margin: 6px auto !important;
    object-fit: contain !important;
}
.exam-footer-block {
    break-inside: avoid;
    page-break-inside: avoid;
    margin-top: 14px;
}
    </style>
</head>
<body>
    ${sheetRoot.innerHTML}
</body>
</html>`);
    iframeDoc.close();

    // Wait for fonts and any pasted/external images inside the iframe to fully decode
    try {
        if (iframeDoc.fonts && iframeDoc.fonts.ready) {
            await iframeDoc.fonts.ready;
        }
    } catch (e) {}

    const imgs = Array.from(iframeDoc.querySelectorAll('img'));
    await Promise.all(imgs.map(img => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve();
        return new Promise(resolve => {
            img.onload = () => resolve();
            img.onerror = () => resolve();
            setTimeout(resolve, 1500);
        });
    }));

    await new Promise(r => setTimeout(r, 150));

    // Temporarily set top-level document.title so browser Save as PDF uses exact filename
    const originalTopTitle = document.title;
    document.title = docTitle;

    const restoreTitleAndCleanup = () => {
        document.title = originalTopTitle;
        if (iframe && iframe.parentNode) {
            iframe.parentNode.removeChild(iframe);
        }
    };

    try {
        iframe.contentWindow.onafterprint = restoreTitleAndCleanup;
    } catch (e) {}

    showToast(`Tên file gợi ý: "${docTitle}.pdf" — Chọn "Save as PDF" để lưu!`, 'info');
    iframe.contentWindow.focus();
    iframe.contentWindow.print();

    setTimeout(restoreTitleAndCleanup, 4000);
}

function printExamPaper() {
    exportExamVectorPDF(currentExamViewMode || 'exam');
}

function markGeneratedExamAsReview() {
    currentMockExam.forEach(p => {
        if (p) problemStatus[p.id] = 'done';
    });
    updateProgressUI();
    renderTopicSidebar();
    renderProblems();
    generateNewMockExam();
    window.triggerCloudSave();
}

