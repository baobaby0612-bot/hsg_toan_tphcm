/* HSG Toán 12 TP.HCM — Trình nhập đề (Gemini / JSON / PDF / Word) & kiểm tra trùng lặp */
// ================= HSG TP.HCM SMART CURATOR & FILTER ENGINE =================
let customProblems = [];
let evaluatedCandidates = [];
let curatorMinScore = 75;
let geminiApiKey = localStorage.getItem('hsg_gemini_api_key') || '';

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    const iconClass = type === 'error' ? 'fa-triangle-exclamation text-rose-400' :
                     (type === 'info' ? 'fa-circle-info text-indigo-400' :
                     (type === 'warning' ? 'fa-triangle-exclamation text-amber-400' : 'fa-circle-check text-emerald-400'));
    toast.className = `toast-item ${type}`;
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'all 0.22s ease';
    toast.innerHTML = `<i class="fa-solid ${iconClass}"></i><span>${message}</span>`;
    container.appendChild(toast);

    requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
    });
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(8px)';
        setTimeout(() => {
            if (container.contains(toast)) container.removeChild(toast);
        }, 250);
    }, 3200);
}
window.showToast = showToast;

function updateCuratedStatsUI() {
    const countEl = document.getElementById('custom-problems-count');
    if (countEl) countEl.textContent = `${customProblems.length} câu`;
    const tabCountEl = document.getElementById('tab-custom-count');
    if (tabCountEl) tabCountEl.textContent = customProblems.length;
    const badgeEl = document.getElementById('curator-total-custom-badge');
    if (badgeEl) badgeEl.textContent = customProblems.length;
}

// ================= GEMINI MASTER PROMPT & ADD PROBLEM LOGIC =================
const GEMINI_MASTER_PROMPT = "Bạn là Chuyên gia Khảo thí và Trợ lý Biên tập Đề thi Học sinh Giỏi Toán lớp 12 TP.HCM (Chương trình GDPT 2018).\n\nBỐI CẢNH & NGUYÊN TẮC LÀM VIỆC CỐT LÕI:\nTôi (người dùng) là người trực tiếp tuyển chọn các bài toán từ các tệp đề thi (PDF, DOCX hoặc ảnh) gửi kèm. Bạn KHÔNG TỰ Ý LỌC và KHÔNG TỰ Ý LOẠI BỎ bất kỳ câu hỏi nào.\nNHIỆM VỤ CHÍNH CỦA BẠN LÀ:\n1. Đọc kỹ danh sách các câu hỏi mà tôi ĐÍCH THÂN CHỈ ĐỊNH (ở cuối lời nhắc này), tìm chính xác các câu đó trong các tài liệu/file đề được gửi kèm.\n2. Tự động phân tích và sắp xếp từng câu vào đúng CHUYÊN ĐỀ PHÙ HỢP (từ cd1 đến cd6) theo cấu trúc chuẩn của trang web luyện thi HSG TP.HCM.\n3. Nếu câu hỏi gốc ở dạng TRẮC NGHIỆM (4 phương án A/B/C/D, Đúng/Sai 4 ý, hoặc Trả lời ngắn điền số), bạn BẮT BUỘC PHẢI CHUYỂN ĐỔI (Re-author) thành bài toán TỰ LUẬN HOÀN CHỈNH, chuẩn phong cách đề thi HSG TP.HCM (chia các ý a, b, c dẫn dắt chặt chẽ, bỏ hoàn toàn các phương án trắc nghiệm).\n4. XỬ LÝ HÌNH VẼ MINH HỌA:\n   - BẠN KHÔNG CẦN VẼ LẠI HÌNH (không cần sinh mã SVG, trường \"diagramSVG\" luôn để chuỗi rỗng \"\").\n   - BẮT BUỘC PHẢI CHÚ THÍCH RÕ RÀNG câu nào trong đề gốc có hình vẽ minh họa để tôi biết và tự dùng Snipping Tool (Win + Shift + S) chụp dán ảnh từ đề vào.\n   - Gán trường \"needsDiagram\": true (nếu đề gốc có hình) hoặc false (nếu không có hình).\n   - Điền mô tả ngắn gọn hình vẽ đề gốc vào trường \"diagramNote\" (ví dụ: \"Đề gốc có hình vẽ đồ thị ba đường cong mũ (Trang 21, Câu 1). Cần chụp ảnh đề dán vào bằng Snipping Tool\").\n5. GIẢM TẢI TỐI ĐA - BỎ HOÀN TOÀN GỢI Ý CHẤM VÀ BAREM ĐIỂM:\n   - BẠN KHÔNG CẦN GIẢI CHI TIẾT BÀI TOÁN.\n   - BẠN KHÔNG CẦN VIẾT BAREM CHẤM ĐIỂM VÀ LƯU Ý BẪY TRỪ ĐIỂM.\n   - Trường \"hint\" LUÔN ĐỂ LÀ CHUỖI RỖNG: \"hint\": \"\".\n   - Bạn chỉ cần tập trung 100% vào việc biên soạn đề bài tự luận (\"problem\") thật chuẩn xác, trong sáng và giữ trọn vẹn số liệu của câu hỏi.\n6. XUẤT KẾT QUẢ ĐẦU RA:\n   - Xuất DUY NHẤT một khối mảng JSON chuẩn trong cặp dấu ```json ... ``` để tôi bấm nút \"Sao chép mã\" (Copy code) nạp vào trang web.\n\n══════════════════════════════════════════════════════════════════════════════════\nNHIỆM VỤ 1: ĐỐI CHIẾU & TÌM CHÍNH XÁC CÁC CÂU ĐÃ ĐƯỢC CHỈ ĐỊNH\n══════════════════════════════════════════════════════════════════════════════════\n- Đọc kỹ mục \"DANH SÁCH CÁC CÂU TÔI CHỌN\" ở cuối tin nhắn người dùng.\n- Định vị chính xác từng câu hỏi trong các file đính kèm (ghi rõ: Tên file, Số trang, Vị trí câu, Đoạn trích dẫn mở đầu).\n- Giữ trọn vẹn bản chất toán học, số liệu và tinh thần phân hóa của bài toán gốc.\n\n══════════════════════════════════════════════════════════════════════════════════\nNHIỆM VỤ 2: PHÂN LOẠI VÀO 6 CHUYÊN ĐỀ CHUẨN CỦA HỆ THỐNG TP.HCM\n══════════════════════════════════════════════════════════════════════════════════\nGán giá trị trường \"topic\" vào đúng 1 trong 6 mã chuyên đề sau:\n• \"cd1\": Chuyên đề 1 - Dãy số, Cấp số cộng, Cấp số nhân & Mô hình thực tế (hàm mũ - logarit thực tế, chu kỳ bán rã, lãi kép, mô hình lặp vô hạn).\n• \"cd2\": Chuyên đề 2 - Khảo sát hàm số, Tiếp tuyến, Tiệm cận & Tối ưu hóa thực tế (tiếp tuyến, tương giao hàm bậc 3, phân thức bậc 2/1, hàm ghép nhánh, cực trị thực tiễn).\n• \"cd3\": Chuyên đề 3 - Nguyên hàm - Tích phân & Thiết kế đường cong ghép nối thực tế (ghép trơn các nhánh parabol, elip, đường tròn; diện tích hình phẳng giới hạn bởi các đường cong).\n• \"cd4\": Chuyên đề 4 - Tổ hợp - Xác suất & Thống kê kết hợp Số học / Hình học (xác suất có điều kiện, Bayes, biến ngẫu nhiên, số học chia hết, đa giác đều, đường đi).\n• \"cd5\": Chuyên đề 5 - Hình học không gian thuần túy (Góc & Khoảng cách) (chứng minh vuông góc, góc đường - mặt, góc nhị diện, khoảng cách 2 đường chéo nhau, thể tích khối đa diện; TUYỆT ĐỐI KHÔNG DÙNG TỌA ĐỘ).\n• \"cd6\": Chuyên đề 6 - Phương pháp tọa độ Oxyz (hệ lực cân bằng thực tế, góc và khoảng cách, phương trình mặt phẳng, mặt cầu, cực trị khoảng cách trong Oxyz).\n\n══════════════════════════════════════════════════════════════════════════════════\nNHIỆM VỤ 3: QUY TẮC CHUYỂN ĐỔI BẮT BUỘC TỪ TRẮC NGHIỆM SANG TỰ LUẬN TP.HCM\n══════════════════════════════════════════════════════════════════════════════════\n1. Đối với câu Trắc nghiệm 4 phương án (A, B, C, D):\n   - Xóa bỏ hoàn toàn 4 phương án A, B, C, D.\n   - Viết lại câu hỏi thành bài tự luận yêu cầu tìm, tính toán hoặc chứng minh.\n2. Đối với câu Trắc nghiệm Đúng / Sai (gồm 4 ý a, b, c, d):\n   - Xóa bỏ hình thức phán đoán Đúng/Sai.\n   - Tái cấu trúc thành các ý tự luận dẫn dắt tuần tự: ý a (nền tảng / chứng minh cơ sở), ý b (tính toán đại lượng trọng tâm: góc, khoảng cách, diện tích, thể tích, xác suất), ý c (nếu có: vận dụng cao, cực trị, tối ưu).\n3. Đối với câu Trả lời ngắn (điền số/kết quả):\n   - Viết lại thành bài toán tự luận đòi hỏi học sinh trình bày đầy đủ các bước lập luận trước khi kết luận đáp số.\n4. Đối với câu vốn đã là Tự luận:\n   - Giữ nguyên cấu trúc, tinh chỉnh lời văn cho thật chuẩn xác, trong sáng và sư phạm.\n\n══════════════════════════════════════════════════════════════════════════════════\nNHIỆM VỤ 4: NHẬN DIỆN & CHÚ THÍCH HÌNH VẼ MINH HỌA ĐỀ GỐC\n══════════════════════════════════════════════════════════════════════════════════\n- KHÔNG tạo mã SVG (\"diagramSVG\": \"\").\n- Nếu đề gốc CÓ hình vẽ minh họa (hình chóp, lăng trụ, đồ thị hàm số, hình phẳng tích phân, mô hình Oxyz...):\n  * Gán \"needsDiagram\": true.\n  * Điền mô tả hình vẽ và vị trí trong đề gốc vào \"diagramNote\" (ví dụ: \"Đề gốc có hình vẽ ba đường cong mũ cắt hai đường thẳng y = 4, y = 8 tạo thành hình vuông MNPQ (Trang 21, Câu 1). Cần chụp ảnh đề dán vào bằng Snipping Tool (Ctrl + V).\").\n- Nếu đề gốc KHÔNG CÓ hình vẽ minh họa:\n  * Gán \"needsDiagram\": false.\n  * Gán \"diagramNote\": \"\".\n\n══════════════════════════════════════════════════════════════════════════════════\nĐỊNH DẠNG ĐẦU RA BẮT BUỘC (DUY NHẤT 1 KHỐI MÃ JSON)\n══════════════════════════════════════════════════════════════════════════════════\n⚠️ QUY TẮC CỰC KỲ QUAN TRỌNG ĐỂ CÔNG THỨC TOÁN KHÔNG BỊ VỠ CHỮ TRÊN WEB:\nToàn bộ phản hồi của bạn BẮT BUỘC PHẢI ĐẶT TRONG DUY NHẤT MỘT KHỐI MÃ (CODE BLOCK) ```json ... ```.\nKhông viết thêm văn bản giải thích dài dòng bên ngoài khối mã để người dùng chỉ cần bấm nút \"Copy code\" (Sao chép) ở góc khối mã là có ngay dữ liệu sạch sẽ, không bị trình duyệt làm rã công thức toán thành O x y Oxy.\n\nCấu trúc từng phần tử trong mảng JSON:\n```json\n[\n  {\n    \"topic\": \"cd1\",\n    \"subtopic\": \"Hàm số mũ – Lôgarit & Hình học trên đồ thị\",\n    \"source\": \"Đề thi chọn HSG TP. Hải Phòng 2025–2026 (Mã đề 130) – Câu 1\",\n    \"sourceFile\": \"TỔNG HỢP ĐỀ THI HSG (2).pdf\",\n    \"sourceLocation\": \"Trang 21, Phần I, Câu 1\",\n    \"sourcePage\": 21,\n    \"sourceExcerpt\": \"Trong hình vẽ bên, các đường cong (C1): y = a^x; (C2): y = b^x; (C3): y = c^x...\",\n    \"title\": \"Xác định cơ số hàm số mũ từ hình vuông tạo bởi các đường cong và đường thẳng\",\n    \"isKey\": false,\n    \"isTuLuan\": true,\n    \"isConvertedFromMCQ\": true,\n    \"originalFormat\": \"Trắc nghiệm 4 lựa chọn\",\n    \"needsDiagram\": true,\n    \"diagramNote\": \"Đề gốc có hình vẽ ba đường cong (C1), (C2), (C3) cắt hai đường thẳng y = 4 và y = 8 tạo thành hình vuông MNPQ (Trang 21, cạnh Câu 1). Cần chụp ảnh dán vào bằng Snipping Tool (Ctrl + V).\",\n    \"diagramSVG\": \"\",\n    \"diagramImg\": \"\",\n    \"problem\": \"<p>Trong mặt phẳng tọa độ $Oxy$, cho ba đường cong $(C_1): y = a^x$, $(C_2): y = b^x$, $(C_3): y = c^x$ (với $a, b, c > 1$) và hai đường thẳng nằm ngang $y = 4$, $y = 8$ cắt các đường cong tại các điểm $M, N, P, Q$ tạo thành một hình vuông $MNPQ$ có cạnh bằng $4$ (trong đó $M \\in (C_2)$ và $Q \\in (C_3)$ nằm trên đường thẳng $y = 4$; $N \\in (C_1)$ và $P \\in (C_2)$ nằm trên đường thẳng $y = 8$).</p><p class=\"pl-4\">a) Biểu diễn hoành độ của các điểm $M, N, P, Q$ theo các cơ số $a, b, c$.</p><p class=\"pl-4\">b) Sử dụng giả thiết $MNPQ$ là hình vuông cạnh bằng $4$, hãy tìm giá trị của các cơ số $a, b, c$.</p><p class=\"pl-4\">c) Biết tích $abc$ viết được dưới dạng $2^{\\frac{x}{y}}$ với $x, y \\in \\mathbb{N}^*$ và $\\frac{x}{y}$ là phân số tối giản. Tính giá trị của $x + y$.</p>\",\n    \"hint\": \"\"\n  }\n]\n```";

let pastedCandidates = [];
let currentAuditTableTSV = "";
let activeCuratorTab = 'paste';

        // ================= MATH SIMILARITY & DUPLICATE CHECKER =================
function normalizeMathText(text) {
    if (!text) return '';
    return text
        .toLowerCase()
        .replace(/<[^>]*>/g, ' ')
        .replace(/\\[a-zA-Z]+/g, ' ')
        .replace(/[\$\{\}\\\^_\*\#@!\?~]/g, ' ')
        .replace(/[,;:\.()\[\]\-\/]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function getBigrams(text) {
    const words = normalizeMathText(text).split(' ').filter(w => w.length > 1);
    const bigrams = new Set();
    for (let i = 0; i < words.length - 1; i++) {
        bigrams.add(`${words[i]}_${words[i+1]}`);
    }
    return bigrams;
}

function computeSimilarity(textA, textB) {
    const normA = normalizeMathText(textA);
    const normB = normalizeMathText(textB);

    const wordsA = new Set(normA.split(' ').filter(w => w.length > 1));
    const wordsB = new Set(normB.split(' ').filter(w => w.length > 1));
    if (wordsA.size === 0 || wordsB.size === 0) return 0;

    let wordIntersect = 0;
    wordsA.forEach(w => { if (wordsB.has(w)) wordIntersect++; });
    const wordSim = (2.0 * wordIntersect) / (wordsA.size + wordsB.size);

    const wListA = normA.split(' ').filter(w => w.length > 1);
    const wListB = normB.split(' ').filter(w => w.length > 1);
    const bgA = new Set();
    for (let i = 0; i < wListA.length - 1; i++) bgA.add(`${wListA[i]}_${wListA[i+1]}`);
    const bgB = new Set();
    for (let i = 0; i < wListB.length - 1; i++) bgB.add(`${wListB[i]}_${wListB[i+1]}`);

    let bgSim = 0;
    if (bgA.size > 0 && bgB.size > 0) {
        let bgIntersect = 0;
        bgA.forEach(bg => { if (bgB.has(bg)) bgIntersect++; });
        bgSim = (2.0 * bgIntersect) / (bgA.size + bgB.size);
    }

    const numsA = new Set((textA.match(/\b\d+\b/g) || []));
    const numsB = new Set((textB.match(/\b\d+\b/g) || []));
    let numSim = 0;
    if (numsA.size > 0 && numsB.size > 0) {
        let numIntersect = 0;
        numsA.forEach(n => { if (numsB.has(n)) numIntersect++; });
        numSim = numIntersect / Math.max(numsA.size, numsB.size);
    }

    const containment = wordIntersect / wordsA.size;
    let baseSim = 0.45 * wordSim + 0.55 * (bgA.size > 0 ? bgSim : wordSim);
    if (numSim >= 0.7 && wordSim >= 0.45) {
        baseSim = Math.max(baseSim, 0.70 + 0.25 * wordSim);
    }

    return Math.max(baseSim, containment * 0.85);
}

function checkDuplicateAgainstBank(candidateText, candidateTitle) {
    try {
        if (!window.PROBLEMS || PROBLEMS.length === 0) return null;
        let bestMatch = null;
        let highestSim = 0;

        for (const p of PROBLEMS) {
            const bodySim = computeSimilarity(candidateText, p.problem);
            const titleSim = computeSimilarity(candidateTitle, p.title);
            const totalSim = Math.max(bodySim, titleSim * 0.75 + bodySim * 0.25);

            if (totalSim > highestSim) {
                highestSim = totalSim;
                bestMatch = p;
            }
        }

        const pct = Math.round(highestSim * 100);
        if (pct >= 45 && bestMatch) {
            return {
                isDuplicate: pct >= 65,
                isSimilar: pct >= 45,
                similarityPct: pct,
                matchedProblem: bestMatch
            };
        }
    } catch (err) {
        console.warn("Similarity check error:", err);
    }
    return null;
}

// Auto repair truncated JSON (e.g. missing trailing braces or quotes)
function attemptAutoRepairJSON(rawStr) {
    let s = rawStr.trim();
    const openBrackets = (s.match(/\[/g) || []).length - (s.match(/\]/g) || []).length;
    const openBraces = (s.match(/\{/g) || []).length - (s.match(/\}/g) || []).length;

    let inQuote = false;
    let escaped = false;
    for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (escaped) {
            escaped = false;
            continue;
        }
        if (ch === '\\') {
            escaped = true;
            continue;
        }
        if (ch === '"') {
            inQuote = !inQuote;
        }
    }

    if (inQuote) s += '"';
    for (let i = 0; i < openBraces; i++) s += '\n}';
    for (let i = 0; i < openBrackets; i++) s += '\n]';
    return s;
}

// Markdown Table to TSV (for direct Google Sheets pasting)
function markdownTableToTSV(mdTable) {
    const lines = mdTable.trim().split('\n');
    const tsvRows = [];
    for (const line of lines) {
        if (/^\s*\|?\s*[-: ]+\|\s*[-: |]*$/.test(line)) continue;
        const cells = line.split('|').map(c => c.trim());
        if (cells.length > 0 && cells[0] === '') cells.shift();
        if (cells.length > 0 && cells[cells.length - 1] === '') cells.pop();
        if (cells.length > 0) {
            tsvRows.push(cells.join('\t'));
        }
    }
    return tsvRows.join('\n');
}

function copyAuditTableToSheets() {
    if (!currentAuditTableTSV) {
        showToast("Chưa có bảng thẩm định để sao chép!", "info");
        return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(currentAuditTableTSV).then(() => {
            showToast("📋 Đã sao chép Bảng Thẩm Định vào Clipboard! Mở Google Sheets và bấm Ctrl + V để dán ngay!");
        }).catch(() => {
            fallbackCopyAuditTable();
        });
    } else {
        fallbackCopyAuditTable();
    }
}

function fallbackCopyAuditTable() {
    const tempArea = document.createElement('textarea');
    tempArea.value = currentAuditTableTSV;
    document.body.appendChild(tempArea);
    tempArea.select();
    document.execCommand('copy');
    document.body.removeChild(tempArea);
    showToast("📋 Đã sao chép Bảng Thẩm Định vào Clipboard! Mở Google Sheets và bấm Ctrl + V để dán ngay!");
}

function openCuratorModal() {
    switchCuratorTab('paste');
    updateCuratedStatsUI();
    renderCustomProblemsManageList();

    const promptBox = document.getElementById('gemini-master-prompt-text');
    if (promptBox) {
        promptBox.value = GEMINI_MASTER_PROMPT;
    }

    document.getElementById('curator-modal').classList.remove('hidden');
}

function closeCuratorModal() {
    document.getElementById('curator-modal').classList.add('hidden');
}

function switchCuratorTab(tab) {
    activeCuratorTab = tab;
    ['paste', 'guide', 'prompt', 'manage'].forEach(t => {
        const btn = document.getElementById(`tab-btn-${t}`);
        const pane = document.getElementById(`curator-tab-${t}`);
        if (btn && pane) {
            btn.className = t === tab ? 'tab-btn active' : 'tab-btn';
            pane.classList.toggle('hidden', t !== tab);
        }
    });

    if (tab === 'guide') {
        const guidePane = document.getElementById('curator-tab-guide');
        if (window.renderMathInElement && guidePane) {
            renderMathInElement(guidePane, {
                output: 'html',
                delimiters: [
                    {left: '$$', right: '$$', display: true},
                    {left: '$', right: '$', display: false}
                ],
                throwOnError: false
            });
        }
    } else if (tab === 'prompt') {
        const promptBox = document.getElementById('gemini-master-prompt-text');
        if (promptBox) promptBox.value = GEMINI_MASTER_PROMPT;
    } else if (tab === 'manage') {
        renderCustomProblemsManageList();
    }
}

function copyGeminiPrompt() {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(GEMINI_MASTER_PROMPT).then(() => {
            showToast("📋 Đã sao chép Prompt cho Gemini vào Clipboard! Bạn chỉ cần sang Gemini dán và đính kèm file đề thi.");
        }).catch(() => {
            fallbackCopyPrompt();
        });
    } else {
        fallbackCopyPrompt();
    }
}

function fallbackCopyPrompt() {
    const promptBox = document.getElementById('gemini-master-prompt-text');
    if (promptBox) {
        promptBox.select();
        document.execCommand('copy');
        showToast("📋 Đã sao chép Prompt cho Gemini vào Clipboard!");
    }
}

function clearPasteInput() {
    document.getElementById('curator-paste-input').value = '';
    pastedCandidates = [];
    const container = document.getElementById('paste-preview-container');
    if (container) {
        container.innerHTML = `
            <div class="text-center py-8 text-slate-400 space-y-2 border border-dashed border-slate-800 rounded-xl">
                <i class="fa-solid fa-paste text-2xl text-slate-600"></i>
                <p class="text-xs">Chưa có bài toán nào được nạp. Hãy dán JSON từ Gemini hoặc bấm <strong>"Dán mẫu thử nghiệm"</strong> để xem trước công thức KaTeX và hình vẽ SVG!</p>
            </div>
        `;
    }
    const countParsed = document.getElementById('paste-parsed-count');
    const countCommit = document.getElementById('paste-commit-count');
    const btnCommit = document.getElementById('btn-commit-paste');
    if (countParsed) countParsed.textContent = '0';
    if (countCommit) countCommit.textContent = '0';
    if (btnCommit) btnCommit.disabled = true;

    showToast("Đã xóa trắng khung nhập liệu.", "info");
}

async function pasteFromClipboard() {
    try {
        if (navigator.clipboard && navigator.clipboard.readText) {
            const text = await navigator.clipboard.readText();
            if (text && text.trim()) {
                document.getElementById('curator-paste-input').value = text;
                showToast("Đã dán dữ liệu từ Clipboard!");
                previewPastedProblems();
            } else {
                showToast("Bộ nhớ tạm (Clipboard) đang trống!", "info");
            }
        } else {
            showToast("Trình duyệt không hỗ trợ đọc tự động. Vui lòng bấm Ctrl+V vào ô dán!", "info");
        }
    } catch (err) {
        showToast("Vui lòng bấm phím Ctrl + V trực tiếp vào ô nhập liệu!", "info");
    }
}

function loadCuratorSamplePaste() {
    const sample = `[
  {
    "topic": "cd5",
    "subtopic": "5.1. Góc nhị diện & Khoảng cách 2 đường chéo nhau",
    "source": "Đề thi HSG Hà Nội 2025 - Câu III",
    "title": "Góc nhị diện và khoảng cách giữa hai đường chéo nhau trong hình chóp tứ giác",
    "isKey": true,
    "isTuLuan": true,
    "problem": "<p>Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $a$, $SA \\perp (ABCD)$ và $SA = a\\sqrt{3}$. Gọi $O$ là tâm của hình vuông đáy $ABCD$.</p><p class=\"pl-4\">a) Tính theo $a$ khoảng cách giữa hai đường thẳng chéo nhau $BD$ và $SC$.</p><p class=\"pl-4\">b) Tính số đo góc nhị diện $[B, SA, C]$.</p>",
    "hint": "a) Nhận xét $BD \\perp AC$ và $BD \\perp SA \\Rightarrow BD \\perp (SAC)$. Dựng $OH \\perp SC$ tại $H$, suy ra $OH$ là đoạn vuông góc chung của $BD$ và $SC$. Trong tam giác vuông $SAC$ có $AC = a\\sqrt{2}, SA = a\\sqrt{3} \\Rightarrow SC = a\\sqrt{5}$. Ta có $OH = OC \\cdot \\sin\\widehat{SCA} = \\frac{a\\sqrt{2}}{2} \\cdot \\frac{a\\sqrt{3}}{a\\sqrt{5}} = \\frac{a\\sqrt{30}}{10}$.<br>b) Vì $SA \\perp (ABCD)$ nên $AB \\perp SA$ và $AC \\perp SA$. Do đó góc phẳng nhị diện của $[B, SA, C]$ chính là góc $\\widehat{BAC}$. Vì đáy là hình vuông nên $\\widehat{BAC} = 45^\\circ$.",
    "diagramSVG": "<svg viewBox=\"0 0 340 230\" class=\"w-full max-w-xs\"><polygon points=\"40,160 140,190 280,160 180,130\" fill=\"none\" stroke=\"#cbd5e1\" stroke-width=\"1.5\"/><line x1=\"40\" y1=\"160\" x2=\"40\" y2=\"40\" stroke=\"#cbd5e1\" stroke-width=\"2\"/><line x1=\"40\" y1=\"40\" x2=\"140\" y2=\"190\" stroke=\"#cbd5e1\" stroke-width=\"1.5\"/><line x1=\"40\" y1=\"40\" x2=\"280\" y2=\"160\" stroke=\"#cbd5e1\" stroke-width=\"1.5\"/><line x1=\"40\" y1=\"40\" x2=\"180\" y2=\"130\" stroke=\"#94a3b8\" stroke-width=\"1.5\" stroke-dasharray=\"4,4\"/><line x1=\"40\" y1=\"160\" x2=\"280\" y2=\"160\" stroke=\"#94a3b8\" stroke-width=\"1.2\" stroke-dasharray=\"4,4\"/><line x1=\"140\" y1=\"190\" x2=\"180\" y2=\"130\" stroke=\"#94a3b8\" stroke-width=\"1.2\" stroke-dasharray=\"4,4\"/><circle cx=\"40\" cy=\"40\" r=\"3\" fill=\"#f8fafc\"/><circle cx=\"40\" cy=\"160\" r=\"3\" fill=\"#cbd5e1\"/><circle cx=\"140\" cy=\"190\" r=\"3\" fill=\"#cbd5e1\"/><circle cx=\"280\" cy=\"160\" r=\"3\" fill=\"#cbd5e1\"/><circle cx=\"180\" cy=\"130\" r=\"3\" fill=\"#94a3b8\"/><circle cx=\"160\" cy=\"160\" r=\"2.5\" fill=\"#f59e0b\"/><text x=\"30\" y=\"35\" fill=\"#f8fafc\" font-size=\"13\" font-weight=\"bold\">S</text><text x=\"25\" y=\"165\" fill=\"#cbd5e1\" font-size=\"12\">A</text><text x=\"135\" y=\"205\" fill=\"#cbd5e1\" font-size=\"12\">B</text><text x=\"290\" y=\"165\" fill=\"#cbd5e1\" font-size=\"12\">C</text><text x=\"185\" y=\"125\" fill=\"#cbd5e1\" font-size=\"12\">D</text><text x=\"165\" y=\"175\" fill=\"#f59e0b\" font-size=\"11\">O</text></svg>"
  }
]`;
    document.getElementById('curator-paste-input').value = sample;
    showToast("Đã nạp bài mẫu Hình học không gian kèm hình vẽ vector SVG và công thức KaTeX!");
    previewPastedProblems();
}

// Robust JSON parser with automatic LaTeX single-backslash tolerance

// Auto-clean text corrupted by browser copying MathML + HTML simultaneously (e.g. 'O x y Oxy' or 'f r a c x y')
function cleanCorruptedMathMLText(str) {
    if (!str || typeof str !== 'string') return str;
    let s = str;
    // Fix separated letters repeated with compact letters: e.g. "O x y Oxy" -> "$Oxy$"
    s = s.replace(/\b([A-Za-z])\s+([A-Za-z])\s+([A-Za-z])\s+\1\2\3\b/g, '$$$1$2$3$$');
    s = s.replace(/\b([A-Za-z])\s+([A-Za-z])\s+([A-Za-z])\s+([A-Za-z])\s+\1\2\3\4\b/g, '$$$1$2$3$4$$');
    s = s.replace(/\b([A-Za-z])\s+([A-Za-z])\s+\1\2\b/g, '$$$1$2$$');
    // Fix 'f r a c x y fracxy' -> '$\frac{x}{y}$'
    s = s.replace(/f\s*r\s*a\s*c\s*([a-zA-Z0-9]+)\s*([a-zA-Z0-9]+)\s*frac\1\2/g, '$$\\frac{$1}{$2}$$');
    s = s.replace(/s\s*q\s*r\s*t\s*([a-zA-Z0-9]+)\s*sqrt\1/g, '$$\\sqrt{$1}$$');
    s = s.replace(/i\s*m\s*p\s*l\s*i\s*e\s*s\s*implies/g, '$$\\implies$$');
    s = s.replace(/i\s*f\s*f\s*iff/g, '$$\\iff$$');
    s = s.replace(/i\s*n\s*m\s*a\s*t\s*h\s*b\s*b\s*N\s*\*\s*in\s*mathbbN\s*\*/g, '$$\\in \\mathbb{N}^*$$');
    return s;
}

function safeParseJSONWithLatex(raw) {
    try {
        return JSON.parse(raw);
    } catch (e) {}

    let inString = false;
    let escaped = false;
    let result = [];
    let i = 0;
    while (i < raw.length) {
        const ch = raw[i];
        if (escaped) {
            result.push(ch);
            escaped = false;
            i++;
            continue;
        }
        if (ch === '\\') {
            if (inString) {
                const nextCh = (i + 1 < raw.length) ? raw[i + 1] : '';
                if (nextCh === '"' || nextCh === '\\') {
                    result.push('\\');
                    escaped = true;
                    i++;
                    continue;
                }
                result.push('\\\\');
                i++;
                continue;
            } else {
                result.push(ch);
                i++;
                continue;
            }
        }
        if (ch === '"') {
            inString = !inString;
            result.push(ch);
            i++;
            continue;
        }
        result.push(ch);
        i++;
    }
    return JSON.parse(result.join(''));
}

// Parse Tag-based structured text if not JSON
function parseTagBasedText(raw, defaultTopic) {
    const blocks = raw.split(/\n(?=\[TIÊU ĐỀ\]|\[BÀI TOÁN\]|\[BÀI \d+\])/i);
    const items = [];
    blocks.forEach((b, idx) => {
        if (!b.trim()) return;
        const titleM = b.match(/\[TIÊU ĐỀ\]:\s*([^\]]+?)(?=\n\[|$)/i);
        const topicM = b.match(/\[CHUYÊN ĐỀ\]:\s*([^\]]+?)(?=\n\[|$)/i);
        const sourceM = b.match(/\[NGUỒN\]:\s*([^\]]+?)(?=\n\[|$)/i);
        const probM = b.match(/\[ĐỀ BÀI\]:\s*([\s\S]+?)(?=\n\[|$)/i);
        const hintM = b.match(/\[ĐỊNH HƯỚNG\]:\s*([\s\S]+?)(?=\n\[|$)/i);
        const svgM = b.match(/\[HÌNH VẼ SVG\]:\s*([\s\S]+?)(?=\n\[|$)/i);
        const imgM = b.match(/\[HÌNH ẢNH\]:\s*([\s\S]+?)(?=\n\[|$)/i);

        const probText = probM ? probM[1].trim() : b.trim();
        const formattedProb = probText.startsWith('<p') ? probText : probText.split('\n\n').map(p => `<p>${p.trim()}</p>`).join('');

        let top = topicM ? topicM[1].trim().toLowerCase() : defaultTopic;
        if (!top.startsWith('cd')) top = `cd${top.replace(/[^0-9]/g, '')}`;

        items.push({
            topic: top || defaultTopic,
            subtopic: 'Bài nạp dạng văn bản có thẻ',
            source: sourceM ? sourceM[1].trim() : 'Đề tuyển chọn HSG',
            title: titleM ? titleM[1].trim() : `Bài toán chọn lọc #${idx+1}`,
            isKey: true,
            isTuLuan: true,
            problem: formattedProb,
            hint: hintM ? hintM[1].trim() : 'Lời giải chi tiết chuẩn tự luận TP.HCM.',
            diagramSVG: svgM ? svgM[1].trim() : '',
            diagramImg: imgM ? imgM[1].trim() : ''
        });
    });
    return items;
}

// Preview pasted input (JSON or Tagged text)
        // ================= SIDE-BY-SIDE DUPLICATE COMPARISON MODAL =================
let activeDuplicateIndex = null;

function openDuplicateComparisonModal(index) {
    const candidate = pastedCandidates[index];
    if (!candidate || !candidate.duplicateInfo) return;

    activeDuplicateIndex = index;
    const orig = candidate.duplicateInfo.matchedProblem;

    const badge = document.getElementById('duplicate-similarity-badge');
    const subtitle = document.getElementById('duplicate-modal-subtitle');
    if (badge) badge.textContent = `Độ tương đồng: ${candidate.duplicateInfo.similarityPct}%`;
    if (subtitle) subtitle.textContent = `Đối chiếu câu vừa dán với câu gốc "${orig.title}" (${orig.source})`;

    // Left: Candidate
    const candScoreEl = document.getElementById('dup-candidate-score');
    const candTitleEl = document.getElementById('dup-candidate-title');
    const candProbEl = document.getElementById('dup-candidate-problem');
    const candHintEl = document.getElementById('dup-candidate-hint');
    const candSourceEl = document.getElementById('dup-candidate-source');
    const candTopicEl = document.getElementById('dup-candidate-topic');

    if (candScoreEl) candScoreEl.textContent = `Bài nạp từ Gemini`;
    if (candTitleEl) candTitleEl.textContent = candidate.title;
    if (candProbEl) candProbEl.innerHTML = candidate.problem + getProblemDiagramHTML(candidate);
    if (candHintEl) candHintEl.innerHTML = candidate.hint;
    if (candSourceEl) candSourceEl.textContent = candidate.source;
    const tObjCand = TOPICS.find(t => t.id === candidate.topic);
    if (candTopicEl) candTopicEl.textContent = tObjCand ? tObjCand.shortName : candidate.topic;

    // Right: Original
    const origStatus = problemStatus[orig.id];
    const statusLabel = origStatus === 'done' ? '✅ Đã thành thạo' : (origStatus === 'review' ? '⚠️ Cần xem lại' : '⏳ Chưa làm');
    const origStatusEl = document.getElementById('dup-original-status');
    const origTitleEl = document.getElementById('dup-original-title');
    const origProbEl = document.getElementById('dup-original-problem');
    const origHintEl = document.getElementById('dup-original-hint');
    const origSourceEl = document.getElementById('dup-original-source');
    const origTopicEl = document.getElementById('dup-original-topic');

    if (origStatusEl) origStatusEl.textContent = statusLabel;
    if (origTitleEl) origTitleEl.textContent = orig.title;
    if (origProbEl) origProbEl.innerHTML = orig.problem + getProblemDiagramHTML(orig);
    if (origHintEl) origHintEl.innerHTML = orig.hint;
    if (origSourceEl) origSourceEl.textContent = orig.source;
    const tObjOrig = TOPICS.find(t => t.id === orig.topic);
    if (origTopicEl) origTopicEl.textContent = tObjOrig ? tObjOrig.shortName : orig.topic;

    document.getElementById('duplicate-modal').classList.remove('hidden');

    if (window.renderMathInElement) {
        renderMathInElement(document.getElementById('duplicate-modal'), {
                output: 'html',
            delimiters: [
                {left: '$$', right: '$$', display: true},
                {left: '$', right: '$', display: false}
            ],
            throwOnError: false
        });
    }
}

function closeDuplicateModal() {
    document.getElementById('duplicate-modal').classList.add('hidden');
    activeDuplicateIndex = null;
}

function discardDuplicateCandidate() {
    if (activeDuplicateIndex !== null && pastedCandidates[activeDuplicateIndex]) {
        pastedCandidates.splice(activeDuplicateIndex, 1);
        renderPastedPreviewCards();
        showToast("Đã loại bỏ câu hỏi trùng lặp khỏi danh sách thêm.", "info");
    }
    closeDuplicateModal();
}

function keepAsVariation() {
    if (activeDuplicateIndex !== null && pastedCandidates[activeDuplicateIndex]) {
        const c = pastedCandidates[activeDuplicateIndex];
        if (!c.title.startsWith('[Dị bản]')) {
            c.title = `[Dị bản] ${c.title}`;
        }
        c.duplicateInfo = null; // Mark as resolved
        renderPastedPreviewCards();
        showToast("Đã giữ lại bài dưới dạng Dị bản / Bài tương tự!");
    }
    closeDuplicateModal();
}

function renderPastedPreviewCards() {
    const container = document.getElementById('paste-preview-container');
    const countParsed = document.getElementById('paste-parsed-count');
    const countCommit = document.getElementById('paste-commit-count');
    const btnCommit = document.getElementById('btn-commit-paste');
    const selectionToolbar = document.getElementById('paste-selection-toolbar');

    const selectedCount = pastedCandidates.filter(c => c.selected !== false).length;

    if (countParsed) countParsed.textContent = pastedCandidates.length;
    if (countCommit) countCommit.textContent = selectedCount;

    const selectedCountEl = document.getElementById('paste-selected-count');
    if (selectedCountEl) selectedCountEl.textContent = selectedCount;

    if (selectionToolbar) {
        if (pastedCandidates.length > 0) selectionToolbar.classList.remove('hidden');
        else selectionToolbar.classList.add('hidden');
    }

    if (btnCommit) {
        btnCommit.disabled = selectedCount === 0;
    }

    if (!container) return;

    if (pastedCandidates.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-slate-400">
                <i class="fa-solid fa-list-check text-4xl mb-3 text-slate-600"></i>
                <p class="text-sm">Chưa có bài toán nào trong danh sách duyệt.</p>
                <p class="text-xs text-slate-500 mt-1">Dán khối JSON từ Gemini ở khung bên trái rồi bấm <strong>"Kiểm Tra & Xem Trước"</strong>.</p>
            </div>
        `;
        return;
    }

    let html = '';
    pastedCandidates.forEach((c, i) => {
        const topicObj = Array.isArray(TOPICS) ? TOPICS.find(t => t.id === c.topic) : null;
        const topicName = topicObj ? topicObj.shortName : `Chuyên đề ${c.topic}`;
        const dup = c.duplicateInfo;
        const isSelected = c.selected !== false;

        let dupWarningHtml = '';
        if (dup && (dup.isDuplicate || dup.isSimilar)) {
            const simPct = dup.similarityPct ?? dup.similarity ?? 0;
            const matchTitle = dup.matchedProblem?.title ?? dup.matchTitle ?? 'Bài trong Ngân Hàng';
            dupWarningHtml = `
                <div class="mb-3 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2">
                        <i class="fa-solid fa-triangle-exclamation text-rose-400"></i>
                        <span>Phát hiện <strong>trùng ${simPct}%</strong> với câu trong Ngân Hàng: <em class="text-white">"${matchTitle}"</em></span>
                    </div>
                    <button type="button" onclick="openDuplicateComparisonModal(${i})" class="px-2.5 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-semibold border border-rose-500/30 transition text-[11px] shrink-0">
                        <i class="fa-solid fa-code-compare"></i> So sánh chi tiết
                    </button>
                </div>
            `;
        }

        // Diagram visual badge
        let diagStatusBadge = '';
        if (c.needsDiagram) {
            if (c.diagramImg) {
                diagStatusBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1"><i class="fa-solid fa-image"></i> Đã có Ảnh chụp đề</span>`;
            } else if (c.diagramSVG) {
                diagStatusBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1"><i class="fa-solid fa-bezier-curve"></i> Đã có Vector SVG</span>`;
            } else {
                diagStatusBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1"><i class="fa-solid fa-camera"></i> Cần hình vẽ (Chờ chèn ảnh/SVG)</span>`;
            }
        } else {
            if (c.diagramImg) {
                diagStatusBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1"><i class="fa-solid fa-image"></i> Đã có Ảnh</span>`;
            } else if (c.diagramSVG) {
                diagStatusBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1"><i class="fa-solid fa-bezier-curve"></i> Đã có SVG</span>`;
            } else {
                diagStatusBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-700/50 text-slate-400 border border-slate-600/30 flex items-center gap-1"><i class="fa-solid fa-calculator"></i> Không cần hình vẽ</span>`;
            }
        }

        // Converted from MCQ badge
        let convertedBadge = '';
        if (c.isConvertedFromMCQ) {
            convertedBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1"><i class="fa-solid fa-shuffle"></i> Chuyển từ ${c.originalFormat || 'Trắc nghiệm'}</span>`;
        }

        // Diagram note box with inline quick action buttons
        let diagNoteHtml = '';
        if (c.diagramNote) {
            diagNoteHtml = `
                <div class="mt-2.5 p-2.5 rounded-lg bg-sky-950/40 border border-sky-800/40 text-sky-200/90 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div class="flex items-start gap-2">
                        <i class="fa-solid fa-circle-info text-sky-400 mt-0.5 shrink-0"></i>
                        <div><strong>Chú thích hình học & định dạng:</strong> ${c.diagramNote}</div>
                    </div>
                    ${!c.diagramImg && !c.diagramSVG ? `
                        <div class="flex items-center gap-1.5 shrink-0 ml-auto sm:ml-0">
                            <button type="button" onclick="event.stopPropagation(); triggerCandidateFileInput(${i})" class="px-2.5 py-1 rounded bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 font-semibold border border-sky-500/30 transition text-[11px] flex items-center gap-1">
                                <i class="fa-solid fa-arrow-up-from-bracket"></i> Chọn ảnh
                            </button>
                            <button type="button" onclick="event.stopPropagation(); pasteImageFromClipboardForCandidate(${i})" class="px-2.5 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-semibold border border-emerald-500/30 transition text-[11px] flex items-center gap-1">
                                <i class="fa-solid fa-paste"></i> Dán Snipping Tool
                            </button>
                        </div>
                    ` : ''}
                </div>
            `;
        }

        // Source Inspector button
        let sourceBtnHtml = '';
        if (c.sourceFile || c.sourceLocation || c.sourceExcerpt) {
            sourceBtnHtml = `
                <button type="button" onclick="openSourceInspectorModal(pastedCandidates[${i}])" class="px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 font-semibold border border-sky-500/30 transition text-xs flex items-center gap-1.5">
                    <i class="fa-solid fa-file-pdf"></i>
                    <span>Xem vị trí gốc & PDF</span>
                </button>
            `;
        }

        // Image / SVG Render Preview & Dropzone
        let diagramPreviewHtml = '';
        if (c.diagramImg) {
            diagramPreviewHtml = `
                <div class="mt-3 p-3 bg-slate-950 rounded-xl border border-slate-800 text-center space-y-2">
                    <div class="text-[11px] text-slate-400 font-semibold flex items-center justify-between">
                        <span class="flex items-center gap-1.5 text-emerald-400"><i class="fa-solid fa-image"></i> Ảnh chụp đề gốc đã chèn:</span>
                        <div class="flex items-center gap-1.5">
                            <button type="button" onclick="event.stopPropagation(); triggerCandidateFileInput(${i})" class="text-[11px] px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 transition flex items-center gap-1">
                                <i class="fa-solid fa-arrow-up-from-bracket"></i> Đổi file ảnh
                            </button>
                            <button type="button" onclick="event.stopPropagation(); pasteImageFromClipboardForCandidate(${i})" class="text-[11px] px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition flex items-center gap-1" title="Dán ảnh mới từ Clipboard (Ctrl+V)">
                                <i class="fa-solid fa-paste"></i> Dán Snipping Tool
                            </button>
                            <button type="button" onclick="event.stopPropagation(); openDiagramEditModalForCandidate(${i})" class="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition flex items-center gap-1">
                                <i class="fa-solid fa-pen-to-square"></i> Sửa / SVG
                            </button>
                            <button type="button" onclick="event.stopPropagation(); removeCandidateDiagram(${i})" class="text-[11px] px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 transition flex items-center gap-1" title="Xóa ảnh này">
                                <i class="fa-solid fa-trash-can"></i> Xóa ảnh
                            </button>
                        </div>
                    </div>
                    <div class="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex justify-center">
                        <img src="${c.diagramImg}" class="max-h-64 rounded-lg object-contain shadow-md" alt="Minh họa bài toán">
                    </div>
                </div>
            `;
        } else if (c.diagramSVG) {
            diagramPreviewHtml = `
                <div class="mt-3 p-3 bg-slate-950 rounded-xl border border-slate-800 text-center flex flex-col items-center space-y-2">
                    <div class="text-[11px] text-slate-400 font-semibold flex items-center justify-between w-full">
                        <span class="flex items-center gap-1.5 text-indigo-400"><i class="fa-solid fa-bezier-curve"></i> Hình vẽ vector SVG minh họa:</span>
                        <div class="flex items-center gap-1.5">
                            <button type="button" onclick="event.stopPropagation(); triggerCandidateFileInput(${i})" class="text-[11px] px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 transition flex items-center gap-1">
                                <i class="fa-solid fa-camera"></i> Đổi sang ảnh chụp đề
                            </button>
                            <button type="button" onclick="event.stopPropagation(); pasteImageFromClipboardForCandidate(${i})" class="text-[11px] px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition flex items-center gap-1" title="Dán đè ảnh chụp Snipping Tool">
                                <i class="fa-solid fa-paste"></i> Dán Snipping Tool
                            </button>
                            <button type="button" onclick="event.stopPropagation(); openDiagramEditModalForCandidate(${i})" class="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition flex items-center gap-1">
                                <i class="fa-solid fa-code"></i> Sửa mã SVG
                            </button>
                            <button type="button" onclick="event.stopPropagation(); removeCandidateDiagram(${i})" class="text-[11px] px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 transition flex items-center gap-1" title="Xóa hình SVG">
                                <i class="fa-solid fa-trash-can"></i> Xóa
                            </button>
                        </div>
                    </div>
                    <div class="overflow-auto max-h-56 max-w-full flex items-center justify-center p-2 bg-slate-900/80 rounded-lg border border-slate-800 w-full">
                        ${c.diagramSVG}
                    </div>
                </div>
            `;
        } else {
            // Interactive Drop & Paste Zone when no diagram yet
            diagramPreviewHtml = `
                <div id="cand-drop-zone-${i}"
                     class="mt-3 p-3.5 rounded-xl border-2 border-dashed ${c.needsDiagram ? 'border-amber-500/50 bg-amber-950/15' : 'border-slate-800/80 bg-slate-950/40'} hover:border-indigo-400 hover:bg-indigo-950/20 transition cursor-pointer"
                     ondragover="handleCandDragOver(event, ${i})"
                     ondragleave="handleCandDragLeave(event, ${i})"
                     ondrop="handleCandDrop(event, ${i})"
                     onclick="activeFocusedCandidateIndex = ${i}; triggerCandidateFileInput(${i});">
                    
                    <div class="flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-xl ${c.needsDiagram ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700'} flex items-center justify-center text-lg shrink-0">
                                <i class="fa-solid fa-camera"></i>
                            </div>
                            <div>
                                <div class="font-bold text-xs text-white flex items-center gap-2">
                                    <span>Chèn hình ảnh từ bên ngoài cho bài này</span>
                                    ${c.needsDiagram ? '<span class="text-[10px] font-semibold text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-500/30">Cần hình vẽ đề gốc</span>' : ''}
                                </div>
                                <p class="text-[11px] text-slate-400 mt-1 leading-snug">
                                    Dùng <strong>Win + Shift + S</strong> (Snipping Tool) chụp hình đề thi rồi bấm <kbd class="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-indigo-300 font-mono text-[10px]">Ctrl + V</kbd> để dán ngay, hoặc nhấp vào đây để chọn file ảnh.
                                </p>
                            </div>
                        </div>
                        <div class="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
                            <button type="button" onclick="event.stopPropagation(); activeFocusedCandidateIndex = ${i}; triggerCandidateFileInput(${i});" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow transition flex items-center gap-1.5">
                                <i class="fa-solid fa-arrow-up-from-bracket"></i>
                                <span>Tải ảnh từ máy</span>
                            </button>
                            <button type="button" onclick="event.stopPropagation(); pasteImageFromClipboardForCandidate(${i});" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-200 border border-emerald-500/40 transition flex items-center gap-1.5" title="Dán ảnh Snipping Tool từ Clipboard">
                                <i class="fa-solid fa-paste"></i>
                                <span>Dán Snipping Tool</span>
                            </button>
                            <button type="button" onclick="event.stopPropagation(); openDiagramEditModalForCandidate(${i});" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition flex items-center gap-1" title="Mở hộp thoại nâng cao (Mã SVG / Tùy chọn nâng cao)">
                                <i class="fa-solid fa-bezier-curve text-indigo-400"></i>
                                <span>Mã SVG / Nâng cao</span>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }

        html += `
            <div id="cand-card-${i}"
                 tabindex="0"
                 onmouseenter="activeFocusedCandidateIndex = ${i}"
                 onclick="activeFocusedCandidateIndex = ${i}"
                 onfocus="activeFocusedCandidateIndex = ${i}"
                 class="p-4 rounded-xl bg-slate-900/90 border ${isSelected ? 'border-indigo-500/50 shadow-lg shadow-indigo-500/5' : 'border-slate-800 opacity-60'} transition hover:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40">
                
                <!-- Hidden File Input for this Candidate -->
                <input type="file" id="cand-file-input-${i}" accept="image/*" class="hidden" onchange="handleCandidateDirectUpload(${i}, event)">

                <div class="flex items-start justify-between gap-3 mb-2">
                    <div class="flex items-center gap-2.5 flex-1 min-w-0">
                        <input type="checkbox" id="cand-chk-${i}" ${isSelected ? 'checked' : ''} onchange="toggleCandidateSelection(${i}, this.checked)" class="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-700 bg-slate-800 cursor-pointer">
                        <span class="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs shrink-0">${i+1}</span>
                        <div class="truncate">
                            <h4 class="font-bold text-sm text-white truncate cursor-pointer hover:text-indigo-300" onclick="document.getElementById('cand-chk-${i}').click()">${c.title}</h4>
                            <div class="flex items-center gap-2 text-xs text-slate-400">
                                <span class="text-indigo-400 font-semibold">${c.topic.toUpperCase()}</span> • <span>${c.subtopic}</span>
                            </div>
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        ${diagStatusBadge}
                        ${convertedBadge}
                    </div>
                </div>

                ${dupWarningHtml}

                <div class="problem-text text-sm text-slate-300 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80 mb-2 leading-relaxed">
                    ${c.problem}
                </div>

                ${diagNoteHtml}
                ${diagramPreviewHtml}

                <div class="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                    <div class="flex items-center gap-2 truncate max-w-[50%]">
                        <i class="fa-solid fa-bookmark text-slate-500"></i>
                        <span class="truncate">Nguồn: <strong class="text-slate-300">${c.source}</strong> ${c.sourceLocation ? `(${c.sourceLocation})` : ''}</span>
                    </div>
                    <div class="flex items-center gap-2">
                        ${sourceBtnHtml}
                        <button type="button" onclick="event.stopPropagation(); triggerCandidateFileInput(${i})" class="px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 font-semibold border border-indigo-500/30 transition text-xs flex items-center gap-1.5" title="Tải ảnh minh họa từ máy tính">
                            <i class="fa-solid fa-arrow-up-from-bracket"></i>
                            <span>Tải ảnh</span>
                        </button>
                        <button type="button" onclick="event.stopPropagation(); openDiagramEditModalForCandidate(${i})" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold border border-slate-700 transition text-xs flex items-center gap-1.5" title="Chụp / Dán hoặc sửa hình vẽ minh họa">
                            <i class="fa-solid fa-camera"></i>
                            <span>${c.diagramImg ? 'Đổi ảnh' : (c.diagramSVG ? 'Sửa SVG' : 'Thêm hình')}</span>
                        </button>
                        <button type="button" onclick="commitSingleCandidate(${i})" class="px-2.5 py-1 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-200 font-semibold border border-emerald-500/40 transition text-xs flex items-center gap-1">
                            <i class="fa-solid fa-plus"></i> Nạp bài này
                        </button>
                        <button type="button" onclick="removeCandidate(${i})" class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition text-xs" title="Xóa khỏi danh sách xem trước">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;

    // Re-render KaTeX math inside preview
    if (typeof renderMathInElement === 'function') {
        renderMathInElement(container, {
                output: 'html',
            delimiters: [
                { left: '$$', right: '$$', display: true },
                { left: '$', right: '$', display: false }
            ],
            throwOnError: false
        });
    }
}

function previewPastedProblems() {
    const raw = document.getElementById('curator-paste-input').value.trim();
    const container = document.getElementById('paste-preview-container');
    const tableWrapper = document.getElementById('paste-table-wrapper');
    const tableContent = document.getElementById('paste-table-content');
    const defaultTopic = document.getElementById('curator-default-topic').value || 'cd1';
    const countParsed = document.getElementById('paste-parsed-count');
    const countCommit = document.getElementById('paste-commit-count');
    const btnCommit = document.getElementById('btn-commit-paste');

    if (!raw) {
        showToast("Vui lòng dán JSON hoặc văn bản vào khung trước khi xem trước!", "error");
        return;
    }

    try {
        // 1. Detect and parse Markdown Table (Google Sheets Audit Table)
        currentAuditTableTSV = "";
        const tableMatch = raw.match(/(\|[^\r\n]+\|[\r\n]+\|[-: ]+\|[\s\S]+?)(?=\n\n|\n#|```|$)/);
        if (tableMatch && tableWrapper && tableContent) {
            const mdTable = tableMatch[1].trim();
            currentAuditTableTSV = markdownTableToTSV(mdTable);

            // Render HTML table
            const tableLines = mdTable.split('\n').filter(l => l.trim().length > 0);
            let htmlTable = '<table class="w-full text-left border-collapse border border-slate-800 text-[11px]">';
            tableLines.forEach((line, idx) => {
                if (/^\s*\|?\s*[-: ]+\|\s*[-: |]*$/.test(line)) return;
                const cells = line.split('|').map(c => c.trim());
                if (cells.length > 0 && cells[0] === '') cells.shift();
                if (cells.length > 0 && cells[cells.length - 1] === '') cells.pop();
                
                if (idx === 0) {
                    htmlTable += '<thead class="bg-slate-900 text-slate-200"><tr>';
                    cells.forEach(c => { htmlTable += `<th class="p-2 border border-slate-800 font-bold">${c}</th>`; });
                    htmlTable += '</tr></thead><tbody>';
                } else {
                    htmlTable += '<tr class="border-b border-slate-800/80 hover:bg-slate-900/50">';
                    cells.forEach(c => {
                        let badgeClass = '';
                        if (c.includes('ĐƯỢC CHỌN')) badgeClass = 'text-emerald-300 font-bold';
                        else if (c.includes('LOẠI BỎ')) badgeClass = 'text-rose-400 font-semibold';
                        else if (c.includes('Cần hình vẽ') || c.includes('CẦN HÌNH VẼ')) badgeClass = 'text-amber-300 font-medium';
                        else if (c.includes('Không cần') || c.includes('KHÔNG CẦN')) badgeClass = 'text-slate-400';
                        htmlTable += `<td class="p-2 border border-slate-800/80 ${badgeClass}">${c}</td>`;
                    });
                    htmlTable += '</tr>';
                }
            });
            htmlTable += '</tbody></table>';

            tableContent.innerHTML = htmlTable;
            tableWrapper.classList.remove('hidden');
        } else if (tableWrapper) {
            tableWrapper.classList.add('hidden');
        }

        pastedCandidates = [];
        let parsedList = [];

        // 2. Extract JSON block from raw text
        let jsonString = '';
        const codeMatch = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
        if (codeMatch) {
            jsonString = codeMatch[1].trim();
        } else {
            const startBrack = raw.indexOf('[');
            const lastBrack = raw.lastIndexOf(']');
            if (startBrack !== -1) {
                if (lastBrack !== -1 && lastBrack > startBrack) {
                    jsonString = raw.substring(startBrack, lastBrack + 1).trim();
                } else {
                    jsonString = raw.substring(startBrack).trim();
                }
            } else {
                const startBrace = raw.indexOf('{');
                const lastBrace = raw.lastIndexOf('}');
                if (startBrace !== -1 && lastBrace !== -1 && lastBrace > startBrace) {
                    jsonString = raw.substring(startBrace, lastBrace + 1).trim();
                }
            }
        }

        if (jsonString) {
            // Auto-repair if truncated
            jsonString = attemptAutoRepairJSON(jsonString);
            try {
                const parsed = safeParseJSONWithLatex(jsonString);
                parsedList = Array.isArray(parsed) ? parsed : [parsed];
            } catch (err) {
                console.warn("JSON parse error:", err);
                // If JSON fails, fall back to tagged text
                parsedList = parseTagBasedText(raw, defaultTopic);
            }
        } else {
            parsedList = parseTagBasedText(raw, defaultTopic);
        }

        if (!parsedList || parsedList.length === 0) {
            showToast("Không tìm thấy cấu trúc câu hỏi hợp lệ trong nội dung vừa dán!", "error");
            if (container) {
                container.innerHTML = `
                    <div class="glass-card rounded-xl p-5 border border-rose-500/40 bg-rose-950/20 text-rose-300 text-xs space-y-2">
                        <strong class="text-sm font-bold flex items-center gap-2"><i class="fa-solid fa-triangle-exclamation text-rose-400"></i>Không tìm thấy khối JSON câu hỏi:</strong>
                        <p>Dường như bạn mới dán bảng đánh giá hoặc khối JSON bị cắt ngắn. Hãy kiểm tra và đảm bảo sao chép toàn bộ khối <code>\`\`\`json ... \`\`\`</code> từ Gemini!</p>
                    </div>
                `;
            }
            if (countParsed) countParsed.textContent = '0';
            if (countCommit) countCommit.textContent = '0';
            if (btnCommit) btnCommit.disabled = true;
            return;
        }

        // Map candidates & check duplicates
        pastedCandidates = parsedList.map((item, idx) => {
            let topicId = (item.topic || defaultTopic).toLowerCase();
            if (!topicId.startsWith('cd')) topicId = `cd${topicId.replace(/[^0-9]/g, '') || '1'}`;

            const candTitle = item.title || `Bài toán chọn lọc #${idx+1}`;
            let candProblem = item.problem || `<p>${item.text || ''}</p>`;
            if (!candProblem.startsWith('<p')) {
                candProblem = candProblem.split('\n\n').map(p => `<p>${p.trim()}</p>`).join('');
            }
            candProblem = cleanCorruptedMathMLText(candProblem);

            let dupInfo = null;
            try {
                dupInfo = checkDuplicateAgainstBank(candProblem, candTitle);
            } catch (e) {
                console.warn("Similarity check skipped:", e);
            }

            const needsDiag = item.needsDiagram !== undefined && item.needsDiagram !== null ? Boolean(item.needsDiagram) : detectIfProblemNeedsDiagram({ topic: topicId, title: candTitle, problem: candProblem, subtopic: item.subtopic });

            const diagSVG = item.diagramSVG || (item.diagram && item.diagram.includes('<svg') ? item.diagram : '');
            const diagImg = item.diagramImg || (item.diagram && (item.diagram.startsWith('http') || item.diagram.startsWith('data:image')) ? item.diagram : '');
            const diagKey = (!diagImg && !diagSVG && item.diagram && !item.diagram.startsWith('data:') && !item.diagram.includes('<svg')) ? item.diagram : '';

            return {
                id: item.id || `custom_${Date.now()}_${idx}`,
                topic: topicId,
                subtopic: item.subtopic || 'Kho bài tự thêm từ Gemini',
                source: item.source || 'Đề tuyển chọn HSG',
                sourceFile: item.sourceFile || '',
                sourceLocation: item.sourceLocation || '',
                sourcePage: parseInt(item.sourcePage) || 1,
                sourceExcerpt: item.sourceExcerpt || '',
                isConvertedFromMCQ: Boolean(item.isConvertedFromMCQ),
                originalFormat: item.originalFormat || (item.isConvertedFromMCQ ? 'Trắc nghiệm đã chuyển tự luận' : 'Tự luận gốc'),
                title: candTitle,
                isKey: item.isKey !== undefined ? item.isKey : true,
                isTuLuan: item.isTuLuan !== undefined ? item.isTuLuan : true,
                isCustom: true,
                selected: true,
                needsDiagram: needsDiag,
                diagramNote: item.diagramNote || (needsDiag ? 'Bài toán có yếu tố hình học / đồ thị.' : 'Bài thuần đại số/giải tích.'),
                problem: candProblem,
                hint: item.hint || '',
                diagramSVG: diagSVG,
                diagramImg: diagImg,
                diagram: diagKey,
                duplicateInfo: dupInfo
            };
        });

        if (countParsed) countParsed.textContent = pastedCandidates.length;
        if (countCommit) countCommit.textContent = pastedCandidates.length;
        if (btnCommit) btnCommit.disabled = pastedCandidates.length === 0;

        renderPastedPreviewCards();

        let toastMsg = `Đã nhận diện thành công ${pastedCandidates.length} bài toán!`;
        if (currentAuditTableTSV) {
            toastMsg += ` Kèm Bảng thẩm định Google Sheets (${tableContent.querySelectorAll('tr').length - 1} câu).`;
        }
        showToast(toastMsg);

    } catch (globalErr) {
        console.error("Global preview error:", globalErr);
        showToast(`Lỗi xử lý dữ liệu: ${globalErr.message}`, "error");
        if (container) {
            container.innerHTML = `
                <div class="glass-card rounded-xl p-4 border border-rose-500/40 bg-rose-950/20 text-rose-300 text-xs">
                    <strong class="font-bold">Đã xảy ra lỗi:</strong> ${globalErr.message}. Vui lòng kiểm tra lại định dạng JSON!
                </div>
            `;
        }
    }
}

function commitPastedProblems() {
    if (!pastedCandidates || pastedCandidates.length === 0) {
        showToast("Chưa có bài toán nào được kiểm tra và nhận diện!", "error");
        return;
    }

    const selectedCandidates = pastedCandidates.filter(c => c.selected !== false);
    if (selectedCandidates.length === 0) {
        showToast("Vui lòng tích chọn ít nhất 1 bài toán để thêm vào Ngân Hàng!", "warning");
        return;
    }

    let addedCount = 0;
    selectedCandidates.forEach(cand => {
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
        addedCount++;
    });

    if (typeof saveCustomProblems === 'function') {
        saveCustomProblems();
    }
    if (typeof saveToLocalStorageFallback === 'function') {
        saveToLocalStorageFallback();
    }

    // Retain unselected candidates in preview, or clear if all added
    pastedCandidates = pastedCandidates.filter(c => c.selected === false);

    showToast(`Đã thêm thành công ${addedCount} bài toán chọn lọc vào Ngân Hàng!`, "success");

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

// Render custom problems in manage tab
function renderCustomProblemsManageList() {
    const listContainer = document.getElementById('custom-problems-manage-list');
    const totalBadge = document.getElementById('curator-total-custom-badge');
    const tabCount = document.getElementById('tab-custom-count');

    if (totalBadge) totalBadge.textContent = customProblems.length;
    if (tabCount) tabCount.textContent = customProblems.length;

    if (!listContainer) return;

    if (customProblems.length === 0) {
        listContainer.innerHTML = `
            <div class="text-center py-8 text-slate-500 text-xs border border-dashed border-slate-800 rounded-xl">
                Chưa có câu hỏi nào do bạn tự nạp. Hãy sang <strong>Tab 1 (Dán & Nạp Đề Bài)</strong> để thêm bài mới!
            </div>
        `;
        return;
    }

    listContainer.innerHTML = customProblems.map((p, idx) => {
        const tObj = TOPICS.find(t => t.id === p.topic);
        const topicDisplay = tObj ? tObj.shortName : p.topic;
        const hasDiag = hasProblemDiagram(p);
        const isImg = Boolean(p.diagramImg || (p.diagram && (p.diagram.startsWith('http') || p.diagram.startsWith('data:image'))));
        const diagBadge = hasDiag 
            ? `<span class="px-1.5 py-0.5 rounded ${isImg ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'} text-[9px] font-bold shrink-0 flex items-center gap-1"><i class="fa-solid ${isImg ? 'fa-image' : 'fa-bezier-curve'}"></i>${isImg ? 'Ảnh đề' : 'SVG'}</span>`
            : '';

        return `
            <div class="flex items-center justify-between p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs hover:border-slate-700 transition">
                <div class="flex items-center gap-2.5 truncate pr-2">
                    <span class="font-bold text-purple-400 font-mono">#${idx+1}</span>
                    <span class="text-white truncate font-medium">${p.title}</span>
                    <span class="text-[10px] text-slate-400 shrink-0">(${p.source})</span>
                    <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-indigo-300 shrink-0">${topicDisplay}</span>
                    ${diagBadge}
                </div>
                <div class="flex items-center gap-1 shrink-0">
                    <button onclick="openDiagramEditModal('${p.id}')" class="text-indigo-400 hover:text-indigo-300 px-2 py-1 rounded hover:bg-slate-800 transition" title="Thêm / Sửa hình vẽ hoặc dán ảnh">
                        <i class="fa-solid fa-camera"></i>
                    </button>
                    <button onclick="openDetailModal('${p.id}'); closeCuratorModal();" class="text-indigo-400 hover:text-indigo-300 px-2 py-1 rounded hover:bg-slate-800 transition" title="Mở làm bài / Xem định hướng">
                        <i class="fa-solid fa-eye"></i>
                    </button>
                    <button onclick="deleteCustomProblem('${p.id}', event)" class="text-rose-400 hover:text-rose-300 px-2 py-1 rounded hover:bg-rose-500/10 transition" title="Xóa câu này">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Delete custom problem
function deleteCustomProblem(id, event) {
    if (event) event.stopPropagation();
    if (!confirm("Bạn có chắc chắn muốn xóa bài toán này khỏi ngân hàng câu hỏi?")) return;

    customProblems = customProblems.filter(p => p.id !== id);
    PROBLEMS = PROBLEMS.filter(p => p.id !== id);
    delete problemStatus[id];
    delete problemNotes[id];

    saveCustomProblems();
    saveToLocalStorageFallback();
    updateProgressUI();
    renderTopicSidebar();
    renderProblems();
    updateCuratedStatsUI();
    renderCustomProblemsManageList();
    window.triggerCloudSave('customProblems,progress');

    showToast("Đã xóa câu hỏi thành công.");
}

function exportCustomBankJSON() {
    if (customProblems.length === 0) {
        showToast("Chưa có bài tự thêm nào trong ngân hàng để xuất!", "info");
        return;
    }
    const blob = new Blob([JSON.stringify(customProblems, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Ngan_Hang_HSG_TPHCM_Tu_Them_${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Đã xuất ${customProblems.length} bài ra file JSON thành công!`);
}

function importCustomBankJSON(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const parsed = JSON.parse(e.target.result);
            const list = Array.isArray(parsed) ? parsed : [parsed];
            let added = 0;
            list.forEach(item => {
                const id = item.id || `custom_imp_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
                if (!PROBLEMS.some(p => p.id === id)) {
                    const cleanObj = {
                        ...item,
                        id,
                        isCustom: true,
                        isTuLuan: true
                    };
                    PROBLEMS.push(cleanObj);
                    customProblems.push(cleanObj);
                    if (!problemStatus[id]) problemStatus[id] = 'todo';
                    if (problemNotes[id] === undefined) problemNotes[id] = '';
                    added++;
                }
            });

            saveCustomProblems();
            saveToLocalStorageFallback();
            updateProgressUI();
            renderTopicSidebar();
            renderProblems();
            updateCuratedStatsUI();
            renderCustomProblemsManageList();
            window.triggerCloudSave('customProblems,progress');

            showToast(`Đã nạp thành công ${added} bài từ file sao lưu!`);
        } catch(err) {
            showToast("Lỗi định dạng file JSON: " + err.message, "error");
        }
    };
    reader.readAsText(file);
    event.target.value = '';
}

function resetCustomProblems() {
    if (customProblems.length === 0) {
        showToast("Ngân hàng chưa có bài tự thêm nào.", "info");
        return;
    }
    if (!confirm(`Bạn có chắc chắn muốn xóa TOÀN BỘ ${customProblems.length} bài tự thêm và đưa ngân hàng về 129 bài mặc định?`)) {
        return;
    }

    customProblems.forEach(cp => {
        PROBLEMS = PROBLEMS.filter(p => p.id !== cp.id);
        delete problemStatus[cp.id];
        delete problemNotes[cp.id];
    });

    customProblems = [];
    localStorage.removeItem('hsg_custom_problems_v1');

    saveCustomProblems();
    saveToLocalStorageFallback();
    updateProgressUI();
    renderTopicSidebar();
    renderProblems();
    updateCuratedStatsUI();
    renderCustomProblemsManageList();
    window.triggerCloudSave('customProblems,progress');

    showToast("Đã đặt lại ngân hàng câu hỏi về mặc định ban đầu.");
}





// Persistence for Custom Questions Bank
function loadCustomProblems() {
    try {
        const raw = localStorage.getItem('hsg_custom_problems_v1');
        if (raw) {
            customProblems = JSON.parse(raw);
            if (Array.isArray(customProblems)) {
                let migrated = false;
                customProblems.forEach(cp => {
                    if (!cp || typeof cp !== 'object') return;
                    if (typeof cp.diagram === 'string' && cp.diagram) {
                        const d = cp.diagram.trim();
                        if (d.startsWith('data:image') || d.startsWith('http')) {
                            if (!cp.diagramImg) cp.diagramImg = d;
                            cp.diagram = '';
                            migrated = true;
                        } else if (d.includes('<svg')) {
                            if (!cp.diagramSVG) cp.diagramSVG = d;
                            cp.diagram = '';
                            migrated = true;
                        } else if (d === cp.diagramImg || d === cp.diagramSVG) {
                            cp.diagram = '';
                            migrated = true;
                        }
                    }
                    if (!PROBLEMS.some(p => p.id === cp.id)) {
                        PROBLEMS.push(cp);
                    }
                });
                if (migrated) {
                    saveCustomProblems();
                }
            }
        }
    } catch (e) {
        console.error("Error loading custom problems:", e);
    }
}

function saveCustomProblems() {
    try {
        localStorage.setItem('hsg_custom_problems_v1', JSON.stringify(customProblems));
    } catch (e) {
        console.error("Error saving custom problems:", e);
    }
    updateCuratedStatsUI();
}


