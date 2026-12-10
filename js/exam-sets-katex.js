/* ============================================================================
   HSG Toán 12 TP.HCM — Phase 4: Hybrid KaTeX Full-Exam Importer, Ctrl+V Diagram
   Paster & Official DoET A4 Vector PDF Exporter (Single & Batch)
   (Strictly isolated from PROBLEMS, customProblems, problemStatus, diagramOverrides)
============================================================================ */

const GEMINI_FULL_EXAM_PROMPT = `Bạn là Chuyên gia Khảo thí & Biên tập Đề thi Học sinh Giỏi Toán lớp 12 TP.HCM (Chương trình GDPT 2018).

NHIỆM VỤ CỦA BẠN:
Tôi gửi kèm tệp đề thi và/hoặc đáp án (PDF, DOCX hoặc ảnh). Hãy trích xuất và biên tập lại TRỌN BỘ từng đề thi (đủ 6 câu chuẩn cấu trúc Sở GD&ĐT TP.HCM kèm lời giải/đáp án chi tiết) theo đúng định dạng JSON bên dưới.

QUY TẮC BẮT BUỘC:
1. GIỮ TRỌN VẸN DỮ LIỆU GỐC:
   - Giữ chính xác tuyệt đối số liệu, giả thiết, hàm số và câu hỏi trong đề gốc.
   - KHÔNG tự bịa đáp án sai số liệu. Đưa phần hướng dẫn giải / barem / đáp án chi tiết của từng câu vào trường "solution". Nếu tài liệu chưa có đáp án cho câu nào thì ghi rõ trong "solution": "<p><em>(Chưa có đáp án trong tài liệu gốc)</em></p>".
2. CẤU TRÚC 6 CÂU CHUẨN TP.HCM (TỔNG 20 ĐIỂM):
   - Thang điểm chuẩn: Câu 1 (4,0 điểm), Câu 2 (4,0 điểm), Câu 3 (3,0 điểm), Câu 4 (3,0 điểm), Câu 5 (3,0 điểm), Câu 6 (3,0 điểm).
   - Gán trường "topic" vào đúng 1 trong 6 mã chuyên đề:
     • "cd1": Dãy số, CSC, CSN & Mô hình thực tế (mũ - logarit thực tế)
     • "cd2": Khảo sát hàm số, Tiếp tuyến, Cực trị & Tối ưu thực tế
     • "cd3": Nguyên hàm - Tích phân & Đường cong ghép nối thực tế
     • "cd4": Tổ hợp - Xác suất & Thống kê kết hợp Số học/Hình học
     • "cd5": Hình học không gian thuần túy (Góc, Khoảng cách, Thể tích)
     • "cd6": Hình học giải tích Oxyz & Cực trị tọa độ
3. ĐỊNH DẠNG CÔNG THỨC TOÁN & HTML:
   - Mọi công thức toán đặt trong dấu $...$ (nội dòng) hoặc $$...$$ (công thức khối).
   - Dùng thẻ đoạn văn <p>...</p> cho phần dẫn đề, và <p class="pl-4">a) ...</p>, <p class="pl-4">b) ...</p> cho các ý nhỏ.
   - Trong chuỗi JSON, nhớ escape dấu gạch chéo ngược của LaTeX thành hai dấu (ví dụ: \\frac, \\sqrt, \\overrightarrow, \\int) hoặc giữ nhất quán để hệ thống tự chuẩn hóa.
4. XỬ LÝ HÌNH VẼ MINH HỌA:
   - Nếu câu có hình vẽ minh họa (đồ thị, hình chóp, lăng trụ, hình phẳng, mô hình Oxyz...): đặt "needsDiagram": true và mô tả ngắn gọn hình vẽ vào "diagramNote" để tôi dùng Snipping Tool (Win + Shift + S) chụp dán ảnh vào bằng Ctrl + V.
   - Trường "diagramSVG" để "" (hoặc chỉ chèn mã <svg> sạch, nét mảnh nếu là đồ thị/hình phẳng đơn giản).
5. ĐẦU RA DUY NHẤT 1 KHỐI MÃ JSON:
   - Xuất DUY NHẤT 1 khối code \`\`\`json ... \`\`\` chứa mảng JSON các đề (1 đề hoặc nhiều đề), không viết giải thích dài dòng bên ngoài.

CẤU TRÚC MẪU BẮT BUỘC:
\`\`\`json
[
  {
    "title": "Đề số 01 — Sở GD&ĐT TP.HCM (Tham khảo)",
    "subtitle": "Chuẩn 6 câu · 20 điểm · 120 phút",
    "questions": [
      {
        "label": "Câu 1",
        "points": "4,0 điểm",
        "topic": "cd1",
        "problem": "<p>Đề bài câu 1...</p><p class=\\"pl-4\\">a) Ý thứ nhất...</p><p class=\\"pl-4\\">b) Ý thứ hai...</p>",
        "solution": "<p><strong>a)</strong> Lời giải chi tiết ý a...</p><p><strong>b)</strong> Lời giải chi tiết ý b...</p>",
        "needsDiagram": false,
        "diagramNote": "",
        "diagramSVG": ""
      }
    ]
  }
]
\`\`\``;

const KATEX_SAMPLE_EXAM_JSON = `[
  {
    "title": "Đề số 01 — Thi Thử HSG Toán 12 TP.HCM (Mẫu Hybrid KaTeX)",
    "subtitle": "Chuẩn 6 câu · 20 điểm · 120 phút",
    "questions": [
      {
        "label": "Câu 1",
        "points": "4,0 điểm",
        "topic": "cd1",
        "problem": "<p>Một bệnh nhân điều trị theo phác đồ tiêm tĩnh mạch mỗi ngày đúng $1$ lần vào lúc $8$ giờ sáng với liều lượng $150\\text{ mg}$ dược chất. Ngay trước mỗi lần tiêm tiếp theo, lượng dược chất còn lại trong cơ thể giảm xuống chỉ còn $40\\%$ so với lượng dược chất ngay sau lần tiêm liền trước đó. Gọi $u_n$ (đơn vị: $\\text{mg}$) là lượng dược chất có trong cơ thể ngay sau lần tiêm thứ $n$ ($n \\ge 1$).</p><p class=\\"pl-4\\">a) Tính $u_1, u_2$ và lập hệ thức truy hồi liên hệ giữa $u_{n+1}$ và $u_n$.</p><p class=\\"pl-4\\">b) Tìm công thức số hạng tổng quát $u_n$ theo $n$ và tính giới hạn $\\lim_{n \\to +\\infty} u_n$.</p>",
        "solution": "<p><strong>a)</strong> Ngay sau lần tiêm đầu tiên: $u_1 = 150\\text{ (mg)}$. Trước lần tiêm thứ $2$, lượng thuốc còn lại là $0{,}4 u_1$, nên ngay sau lần tiêm thứ $2$: $u_2 = 0{,}4 \\cdot 150 + 150 = 210\\text{ (mg)}$.</p><p>Tương tự, với mọi $n \\ge 1$: $$u_{n+1} = 0{,}4 u_n + 150.$$</p><p><strong>b)</strong> Đặt $v_n = u_n - 250$. Ta có $v_{n+1} = u_{n+1} - 250 = 0{,}4 u_n - 100 = 0{,}4(u_n - 250) = 0{,}4 v_n$. Vậy $(v_n)$ là cấp số nhân với $v_1 = 150 - 250 = -100$ và công bội $q = 0{,}4$.</p><p>Suy ra $u_n = 250 - 100 \\cdot (0{,}4)^{n-1}$ và $\\lim_{n \\to +\\infty} u_n = 250\\text{ (mg)}$.</p>",
        "needsDiagram": false,
        "diagramNote": "",
        "diagramSVG": ""
      },
      {
        "label": "Câu 2",
        "points": "4,0 điểm",
        "topic": "cd2",
        "problem": "<p>Cho hàm số $y = \\frac{x^2 + 2x - 2}{x - 1}$ có đồ thị $(C)$.</p><p class=\\"pl-4\\">a) Tìm tọa độ các điểm cực trị và đường tiệm cận xiên của đồ thị $(C)$.</p><p class=\\"pl-4\\">b) Tìm tất cả giá trị thực của tham số $m$ để đường thẳng $d: y = x + m$ cắt $(C)$ tại hai điểm phân biệt $A, B$ sao cho độ dài đoạn thẳng $AB = 2\\sqrt{6}$.</p>",
        "solution": "<p><strong>a)</strong> Tập xác định $D = \\mathbb{R} \\setminus \\{1\\}$. Ta viết $y = x + 3 + \\frac{1}{x - 1}$ nên tiệm cận xiên là $y = x + 3$.</p><p>Đạo hàm $y' = 1 - \\frac{1}{(x-1)^2} = 0 \\Leftrightarrow (x-1)^2 = 1 \\Leftrightarrow x = 0$ hoặc $x = 2$. Hai điểm cực trị là $(0; 2)$ và $(2; 6)$.</p><p><strong>b)</strong> Phương trình hoành độ giao điểm: $x + 3 + \\frac{1}{x-1} = x + m \\Leftrightarrow (m - 3)(x - 1) = 1$. Với $m = 3$ vô nghiệm; với $m \\neq 3$ chỉ có tối đa $1$ nghiệm nên không tồn tại $m$ để $d$ cắt $(C)$ tại hai điểm phân biệt (lưu ý kiểm tra lại giả thiết hệ số góc đường thẳng $d$).</p>",
        "needsDiagram": false,
        "diagramNote": "",
        "diagramSVG": ""
      },
      {
        "label": "Câu 3",
        "points": "3,0 điểm",
        "topic": "cd3",
        "problem": "<p>Một cổng chào có mặt cắt là phần hình phẳng giới hạn bởi hai đường cong parabol đối xứng nhau qua trục $Oy$ như hình vẽ bên dưới: đường viền ngoài là parabol $(P_1): y = 5 - \\frac{5}{16}x^2$ và đường viền trong là parabol $(P_2): y = 4 - \\frac{1}{4}x^2$ (với $y \\ge 0$, đơn vị tính theo mét).</p><p class=\\"pl-4\\">a) Tính diện tích bề mặt của mặt cắt cổng chào bằng tích phân.</p><p class=\\"pl-4\\">b) Người ta muốn sơn phủ toàn bộ bề mặt mặt cắt cổng chào với chi phí $180\\,000\\text{ đồng}/\\text{m}^2$. Tính tổng số tiền sơn cần dùng (làm tròn đến hàng nghìn đồng).</p>",
        "solution": "<p><strong>a)</strong> Giao điểm của $(P_1)$ và $(P_2)$ với trục $Ox$: $(P_1)$ cắt $Ox$ tại $x = \\pm 4$; $(P_2)$ cắt $Ox$ tại $x = \\pm 4$! Hai parabol cùng đi qua $(\\pm 4; 0)$.</p><p>Diện tích phần hình phẳng là: $$S = \\int_{-4}^{4} \\left[\\left(5 - \\frac{5}{16}x^2\\right) - \\left(4 - \\frac{1}{4}x^2\\right)\\right]dx = 2\\int_0^4 \\left(1 - \\frac{1}{16}x^2\\right)dx = 2\\left[x - \\frac{x^3}{48}\\right]_0^4 = \\frac{16}{3}\\text{ (m}^2\\text{)}.$$</p><p><strong>b)</strong> Số tiền sơn là $\\frac{16}{3} \\times 180\\,000 = 960\\,000\\text{ đồng}$.</p>",
        "needsDiagram": true,
        "diagramNote": "Đồ thị mặt cắt cổng chào gồm hai parabol (P1) và (P2) cùng đi qua (-4;0) và (4;0).",
        "diagramSVG": "<svg viewBox=\\"0 0 340 170\\" overflow=\\"visible\\"><line x1=\\"20\\" y1=\\"145\\" x2=\\"320\\" y2=\\"145\\" stroke=\\"#94a3b8\\" stroke-width=\\"1.2\\"/><line x1=\\"170\\" y1=\\"15\\" x2=\\"170\\" y2=\\"160\\" stroke=\\"#94a3b8\\" stroke-width=\\"1.2\\"/><path d=\\"M 50 145 Q 170 5 290 145\\" fill=\\"none\\" stroke=\\"#38bdf8\\" stroke-width=\\"2\\"/><path d=\\"M 50 145 Q 170 35 290 145\\" fill=\\"none\\" stroke=\\"#fbbf24\\" stroke-width=\\"1.8\\" stroke-dasharray=\\"4,3\\"/><text x=\\"175\\" y=\\"24\\" fill=\\"#f8fafc\\" font-size=\\"11\\">(P1)</text><text x=\\"175\\" y=\\"54\\" fill=\\"#fbbf24\\" font-size=\\"11\\">(P2)</text><text x=\\"42\\" y=\\"158\\" fill=\\"#cbd5e1\\" font-size=\\"11\\">-4</text><text x=\\"285\\" y=\\"158\\" fill=\\"#cbd5e1\\" font-size=\\"11\\">4</text></svg>"
      },
      {
        "label": "Câu 4",
        "points": "3,0 điểm",
        "topic": "cd5",
        "problem": "<p>Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $a$, cạnh bên $SA \\perp (ABCD)$ và $SA = a\\sqrt{2}$ (tham khảo hình vẽ). Gọi $M, N$ lần lượt là trung điểm của $BC$ và $CD$.</p><p class=\\"pl-4\\">a) Chứng minh rằng $SC \\perp (AMN)$? Hãy tính góc phẳng nhị diện $[S, BD, A]$.</p><p class=\\"pl-4\\">b) Tính theo $a$ khoảng cách giữa hai đường thẳng chéo nhau $SM$ và $BD$.</p>",
        "solution": "<p><strong>a)</strong> Gọi $O = AC \\cap BD$. Vì $SA \\perp (ABCD)$ và $BD \\perp AC$ nên $BD \\perp (SAC)$, suy ra $SO \\perp BD$ và $AO \\perp BD$. Do đó góc phẳng nhị diện $[S, BD, A]$ là $\\widehat{SOA}$.</p><p>Ta có $AO = \\frac{a\\sqrt{2}}{2}$ và $SA = a\\sqrt{2}$, nên $\\tan\\widehat{SOA} = \\frac{SA}{AO} = 2 \\Rightarrow \\widehat{SOA} = \\arctan 2$.</p><p><strong>b)</strong> Dựng mặt phẳng qua $SM$ song song $BD$: kẻ $MK \\parallel BD$ ($K \\in CD$), suy ra $K$ là trung điểm $CD$ tức $K \\equiv N$. Tính $d(BD, SM) = d(BD, (SMN)) = d(O, (SMN))$ bằng phương pháp thể tích hoặc dựng đường cao trực tiếp ra $\\frac{a\\sqrt{34}}{17}$.</p>",
        "needsDiagram": true,
        "diagramNote": "Hình chóp S.ABCD đáy hình vuông, SA vuông góc đáy, M và N là trung điểm BC, CD. Bấm để chụp/dán ảnh đề gốc bằng Ctrl+V.",
        "diagramSVG": ""
      },
      {
        "label": "Câu 5",
        "points": "3,0 điểm",
        "topic": "cd6",
        "problem": "<p>Trong không gian tọa độ $Oxyz$, cho ba điểm $A(1; 0; 2)$, $B(3; -2; 0)$, $C(2; 1; -1)$ và mặt cầu $(S): (x - 1)^2 + (y + 1)^2 + (z - 2)^2 = 9$.</p><p class=\\"pl-4\\">a) Viết phương trình mặt phẳng $(ABC)$ và chứng minh $(ABC)$ cắt mặt cầu $(S)$ theo một đường tròn $(C)$.</p><p class=\\"pl-4\\">b) Tìm tọa độ điểm $M \\in (S)$ sao cho thể tích khối tứ diện $M.ABC$ đạt giá trị lớn nhất.</p>",
        "solution": "<p><strong>a)</strong> Ta có $\\overrightarrow{AB} = (2; -2; -2)$, $\\overrightarrow{AC} = (1; 1; -3) \\Rightarrow \\left[\\overrightarrow{AB}, \\overrightarrow{AC}\\right] = (8; 4; 4) = 4(2; 1; 1)$.</p><p>Phương trình $(ABC): 2(x - 1) + (y - 0) + (z - 2) = 0 \\Leftrightarrow 2x + y + z - 4 = 0$.</p><p>Tâm $I(1; -1; 2)$, bán kính $R = 3$. Khoảng cách $d(I, (ABC)) = \\frac{|2 - 1 + 2 - 4|}{\\sqrt{6}} = \\frac{1}{\\sqrt{6}} < 3$, nên $(ABC)$ cắt $(S)$ theo đường tròn.</p><p><strong>b)</strong> $V_{M.ABC}$ lớn nhất khi $d(M, (ABC))$ lớn nhất, tức $M$ nằm trên đường thẳng qua $I$ vuông góc $(ABC)$ và cùng phía xa $(ABC)$ nhất, với $d_{\\max} = R + d(I, (ABC)) = 3 + \\frac{1}{\\sqrt{6}}$.</p>",
        "needsDiagram": false,
        "diagramNote": "",
        "diagramSVG": ""
      },
      {
        "label": "Câu 6",
        "points": "3,0 điểm",
        "topic": "cd4",
        "problem": "<p>Cho tập hợp $X = \\{1, 2, 3, \\dots, 30\\}$. Chọn ngẫu nhiên đồng thời $3$ số phân biệt từ tập $X$.</p><p class=\\"pl-4\\">a) Tính xác suất để tổng của $3$ số được chọn là một số chia hết cho $3$.</p><p class=\\"pl-4\\">b) Tính xác suất để $3$ số được chọn lập thành một cấp số cộng có công sai dương.</p>",
        "solution": "<p>Không gian mẫu $n(\\Omega) = C_{30}^3 = 4060$.</p><p><strong>a)</strong> Chia $X$ thành $3$ lớp đồng dư theo $\\bmod 3$: $A_0, A_1, A_2$, mỗi lớp có $10$ phần tử. Tổng $3$ số chia hết cho $3$ khi cả $3$ thuộc cùng một lớp hoặc mỗi lớp $1$ số: $$n(A) = 3 C_{10}^3 + 10^3 = 3 \\cdot 120 + 1000 = 1360 \\Rightarrow P(A) = \\frac{1360}{4060} = \\frac{68}{203}.$$</p><p><strong>b)</strong> Ba số $a < b < c$ lập thành CSC khi $a + c = 2b$, tức $a, c$ cùng tính chẵn lẻ. Có $15$ số chẵn và $15$ số lẻ, suy ra số bộ là $2 \\cdot C_{15}^2 = 210 \\Rightarrow P(B) = \\frac{210}{4060} = \\frac{3}{58}$.</p>",
        "needsDiagram": false,
        "diagramNote": "",
        "diagramSVG": ""
      }
    ]
  }
]`;

const katexImportState = {
  activeTab: 'paste',
  destMode: 'new', // 'new' | 'existing'
  parsedExams: [],
  activeDiagContext: null, // { mode: 'preview', examIdx, qIdx } | { mode: 'saved', setId, examId, qIdx }
  tempDiagImg: '',
  tempDiagSVG: '',
  diagModalTab: 'image',
  previewFocus: null // { examIdx, qIdx }
};

function kxEsc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function kxNotify(msg, type = 'info') {
  if (typeof window.showToast === 'function') {
    window.showToast(msg, type);
  } else {
    console.log(`[${type}] ${msg}`);
  }
}

function renderKatexMathInElement(el) {
  if (!el || typeof window.renderMathInElement !== 'function') return;
  try {
    window.renderMathInElement(el, {
      output: 'html',
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true }
      ],
      throwOnError: false
    });
  } catch (err) {
    console.warn('renderKatexMathInElement warning:', err);
  }
}

// ================= JSON PARSING & LATEX TOLERANCE =================
function kxEscapeControlCharsInsideJsonStrings(raw) {
  let inString = false;
  let escaped = false;
  const out = [];
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (escaped) {
      out.push(ch);
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      out.push(ch);
      if (inString) escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      out.push(ch);
      continue;
    }
    if (inString && ch === '\n') {
      out.push('\\n');
      continue;
    }
    if (inString && ch === '\r') {
      continue;
    }
    if (inString && ch === '\t') {
      out.push('\\t');
      continue;
    }
    out.push(ch);
  }
  return out.join('');
}

function kxFallbackAutoRepairJSON(rawStr) {
  if (typeof window.attemptAutoRepairJSON === 'function') {
    return window.attemptAutoRepairJSON(rawStr);
  }
  let s = String(rawStr || '').trim();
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
    if (ch === '"') inQuote = !inQuote;
  }
  if (inQuote) s += '"';
  for (let i = 0; i < openBraces; i++) s += '\n}';
  for (let i = 0; i < openBrackets; i++) s += '\n]';
  return s;
}

function kxFallbackSafeParseJSONWithLatex(raw) {
  if (typeof window.safeParseJSONWithLatex === 'function') {
    try {
      return window.safeParseJSONWithLatex(raw);
    } catch (e) {}
  }
  const normalized = kxEscapeControlCharsInsideJsonStrings(raw);
  try {
    return JSON.parse(normalized);
  } catch (e) {}

  let inString = false;
  let escaped = false;
  const result = [];
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    if (escaped) {
      result.push(ch);
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      if (inString) {
        const nextCh = i + 1 < normalized.length ? normalized[i + 1] : '';
        if (nextCh === '"' || nextCh === '\\') {
          result.push('\\');
          escaped = true;
          continue;
        }
        result.push('\\\\');
        continue;
      }
      result.push(ch);
      continue;
    }
    if (ch === '"') {
      inString = !inString;
    }
    result.push(ch);
  }
  return JSON.parse(result.join(''));
}

function kxCleanMathML(str) {
  if (!str || typeof str !== 'string') return '';
  if (typeof window.cleanCorruptedMathMLText === 'function') {
    return window.cleanCorruptedMathMLText(str);
  }
  return str;
}

function kxEnsureParagraphHtml(rawHtml) {
  const txt = kxCleanMathML(String(rawHtml || '').trim());
  if (!txt) return '';
  if (/<(?:p|div|ul|ol|table|blockquote)\b/i.test(txt)) return txt;
  return txt
    .split(/\n{2,}/)
    .map((block) => `<p>${block.trim().replace(/\n/g, '<br>')}</p>`)
    .join('');
}

function kxParsePointsValue(pointsStr, idx) {
  const m = String(pointsStr || '').replace(',', '.').match(/(\d+(?:\.\d+)?)/);
  if (m) {
    const n = parseFloat(m[1]);
    if (Number.isFinite(n) && n >= 0) return n;
  }
  return idx < 2 ? 4 : 3;
}

function kxNormalizeTopicCode(rawTopic, idx) {
  const t = String(rawTopic || '').trim().toLowerCase();
  if (/^cd[1-6]$/.test(t)) return t;
  const numMatch = t.match(/[1-6]/);
  if (numMatch) return `cd${numMatch[0]}`;
  const defaults = ['cd1', 'cd2', 'cd3', 'cd5', 'cd6', 'cd4'];
  return defaults[idx % defaults.length];
}

function kxDetectNeedsDiagram(q) {
  if (q && typeof q.needsDiagram === 'boolean') return q.needsDiagram;
  if (q && (q.diagramImg || q.diagramSVG)) return true;
  const text = `${q?.problem || ''} ${q?.diagramNote || ''}`.toLowerCase();
  return /(hình\s+(?:vẽ|bên|dưới)|đồ\s+thị|hình\s+chóp|lăng\s+trụ|tứ\s+diện|mặt\s+cắt|tham\s+khảo\s+hình)/.test(
    text
  );
}

function extractJsonStringFromRawInput(rawText) {
  const raw = String(rawText || '').trim();
  if (!raw) return '';

  const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenceMatch && fenceMatch[1]) {
    return fenceMatch[1].trim();
  }

  const firstArr = raw.indexOf('[');
  const firstObj = raw.indexOf('{');
  if (firstArr !== -1 && (firstObj === -1 || firstArr < firstObj)) {
    const lastArr = raw.lastIndexOf(']');
    return lastArr > firstArr ? raw.slice(firstArr, lastArr + 1).trim() : raw.slice(firstArr).trim();
  }
  if (firstObj !== -1) {
    const lastObj = raw.lastIndexOf('}');
    return lastObj > firstObj ? raw.slice(firstObj, lastObj + 1).trim() : raw.slice(firstObj).trim();
  }
  return raw;
}

function parseKatexExamInput(rawText) {
  const jsonCandidate = extractJsonStringFromRawInput(rawText);
  if (!jsonCandidate) {
    return { ok: false, error: 'Chưa có nội dung JSON để phân tích.', exams: [] };
  }

  let parsed = null;
  const repaired = kxFallbackAutoRepairJSON(jsonCandidate);
  try {
    parsed = kxFallbackSafeParseJSONWithLatex(repaired);
  } catch (err) {
    return {
      ok: false,
      error: `Không đọc được JSON KaTeX (${err.message}). Hãy kiểm tra bạn đã copy trọn khối \`\`\`json ... \`\`\` từ Gemini chưa.`,
      exams: []
    };
  }

  let rawExams = [];
  if (Array.isArray(parsed)) {
    // Support either array of exams [{ title, questions }] OR direct array of 6 questions [{ label, problem, solution }]
    const looksLikeQuestionsArray =
      parsed.length > 0 &&
      parsed.every((item) => item && typeof item === 'object' && !Array.isArray(item.questions) && (item.problem || item.solution));
    if (looksLikeQuestionsArray) {
      rawExams = [
        {
          title: 'Đề số 01 — Đề KaTeX nhập từ JSON',
          subtitle: `Chuẩn ${parsed.length} câu · 20 điểm`,
          questions: parsed
        }
      ];
    } else {
      rawExams = parsed;
    }
  } else if (parsed && typeof parsed === 'object') {
    if (Array.isArray(parsed.exams)) {
      rawExams = parsed.exams;
    } else if (Array.isArray(parsed.questions)) {
      rawExams = [parsed];
    }
  }

  const validExams = [];
  rawExams.forEach((rawEx, exIdx) => {
    if (!rawEx || typeof rawEx !== 'object') return;
    const rawQs = Array.isArray(rawEx.questions) ? rawEx.questions : [];
    if (rawQs.length === 0) return;

    const questions = rawQs.map((rawQ, qIdx) => {
      const q = rawQ && typeof rawQ === 'object' ? rawQ : {};
      const topic = kxNormalizeTopicCode(q.topic, qIdx);
      const defaultPts = qIdx < 2 ? '4,0 điểm' : '3,0 điểm';
      const problem = kxEnsureParagraphHtml(q.problem || q.text || '');
      const solution = kxEnsureParagraphHtml(q.solution || q.hint || q.answer || '');
      const diagramSVG = typeof q.diagramSVG === 'string' ? q.diagramSVG.trim() : '';
      const diagramImg = typeof q.diagramImg === 'string' ? q.diagramImg.trim() : '';
      const diagramNote = kxCleanMathML(String(q.diagramNote || '').trim());

      return {
        label: String(q.label || `Câu ${qIdx + 1}`).trim(),
        points: String(q.points || defaultPts).trim(),
        topic,
        problem,
        solution,
        needsDiagram: kxDetectNeedsDiagram({ ...q, problem, diagramNote, diagramSVG, diagramImg }),
        diagramNote,
        diagramSVG,
        diagramImg
      };
    });

    const totalPoints =
      Math.round(questions.reduce((sum, q, i) => sum + kxParsePointsValue(q.points, i), 0) * 100) / 100;
    const missingSolutionCount = questions.filter((q) => !q.solution).length;
    const pendingDiagramCount = questions.filter(
      (q) => q.needsDiagram && !q.diagramImg && !q.diagramSVG
    ).length;

    const orderNum = Number(rawEx.order) > 0 ? Number(rawEx.order) : exIdx + 1;
    const title = kxCleanMathML(String(rawEx.title || `Đề số ${String(orderNum).padStart(2, '0')}`).trim());
    const subtitle = kxCleanMathML(
      String(rawEx.subtitle || `Chuẩn ${questions.length} câu · ${totalPoints} điểm · 120 phút`).trim()
    );

    validExams.push({
      order: orderNum,
      title,
      subtitle,
      questions,
      totalPoints,
      missingSolutionCount,
      pendingDiagramCount
    });
  });

  if (validExams.length === 0) {
    return {
      ok: false,
      error: 'Không tìm thấy đề nào có mảng "questions" hợp lệ trong dữ liệu JSON.',
      exams: []
    };
  }

  return { ok: true, error: '', exams: validExams };
}

// ================= IMAGE COMPRESSION (MAX 800px JPEG, <= 450KB) =================
function compressKatexImageFile(fileOrBlob, callback) {
  if (!fileOrBlob) return;
  const reader = new FileReader();
  reader.onload = function (e) {
    const img = new Image();
    img.onload = function () {
      const steps = [
        { maxDim: 800, quality: 0.8 },
        { maxDim: 720, quality: 0.72 },
        { maxDim: 600, quality: 0.6 },
        { maxDim: 480, quality: 0.48 }
      ];
      let finalUrl = '';
      let finalW = img.naturalWidth || img.width || 800;
      let finalH = img.naturalHeight || img.height || 600;

      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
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
        const dataUrl = canvas.toDataURL('image/jpeg', step.quality);
        finalUrl = dataUrl;
        finalW = w;
        finalH = h;
        if (dataUrl.length <= 430 * 1024) break;
      }

      const sizeKb = Math.max(1, Math.round((finalUrl.length * 3) / 4 / 1024));
      if (typeof callback === 'function') {
        callback(finalUrl, `${finalW}×${finalH} px · ~${sizeKb} KB`);
      }
    };
    img.onerror = function () {
      kxNotify('Không thể giải mã tệp ảnh này.', 'error');
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(fileOrBlob);
}

// ================= KATEX EXAM IMPORT MODAL CONTROLLER =================
function populateKatexTargetSetSelect(preferredSetId = null) {
  const select = document.getElementById('katex-import-target-set');
  const radioExisting = document.getElementById('katex-dest-existing');
  const radioNew = document.getElementById('katex-dest-new');
  if (!select) return;

  const sets = typeof window.getVisibleExamSets === 'function' ? window.getVisibleExamSets() : [];
  if (sets.length === 0) {
    select.innerHTML = `<option value="">(Chưa có bộ đề nào)</option>`;
    select.disabled = true;
    if (radioExisting) radioExisting.disabled = true;
    katexImportState.destMode = 'new';
    if (radioNew) radioNew.checked = true;
  } else {
    select.disabled = false;
    if (radioExisting) radioExisting.disabled = false;
    const activeId = preferredSetId || window.activeExamSetId || sets[0].id;
    select.innerHTML = sets
      .map(
        (s) =>
          `<option value="${kxEsc(s.id)}" ${s.id === activeId ? 'selected' : ''}>${kxEsc(s.name)} (${(s.exams || []).length} đề)</option>`
      )
      .join('');
    if (preferredSetId) {
      katexImportState.destMode = 'existing';
      if (radioExisting) radioExisting.checked = true;
    }
  }
  onKatexImportDestChange();
}

function onKatexImportDestChange() {
  const radioExisting = document.getElementById('katex-dest-existing');
  const radioNew = document.getElementById('katex-dest-new');
  const newWrap = document.getElementById('katex-new-set-fields');
  const existingWrap = document.getElementById('katex-existing-set-fields');

  if (radioExisting && radioExisting.checked && !radioExisting.disabled) {
    katexImportState.destMode = 'existing';
  } else {
    katexImportState.destMode = 'new';
    if (radioNew) radioNew.checked = true;
  }

  if (newWrap) newWrap.classList.toggle('hidden', katexImportState.destMode !== 'new');
  if (existingWrap) existingWrap.classList.toggle('hidden', katexImportState.destMode !== 'existing');
}

function switchKatexImportTab(tab) {
  const valid = ['paste', 'prompt', 'guide'];
  const next = valid.includes(tab) ? tab : 'paste';
  katexImportState.activeTab = next;

  valid.forEach((t) => {
    const btn = document.getElementById(`kx-tab-btn-${t}`);
    const pane = document.getElementById(`kx-tab-${t}`);
    if (btn) btn.className = t === next ? 'tab-btn active' : 'tab-btn';
    if (pane) pane.classList.toggle('hidden', t !== next);
  });

  if (next === 'prompt') {
    const box = document.getElementById('katex-gemini-prompt-text');
    if (box) box.value = GEMINI_FULL_EXAM_PROMPT;
  } else if (next === 'guide') {
    renderKatexMathInElement(document.getElementById('kx-tab-guide'));
  }
}

function openKatexExamImportModal(preferredSetId = null) {
  const modal = document.getElementById('katex-exam-import-modal');
  if (!modal) return;

  const promptBox = document.getElementById('katex-gemini-prompt-text');
  if (promptBox) promptBox.value = GEMINI_FULL_EXAM_PROMPT;

  const sets = typeof window.getVisibleExamSets === 'function' ? window.getVisibleExamSets() : [];
  if (preferredSetId && sets.some((s) => s.id === preferredSetId)) {
    katexImportState.destMode = 'existing';
  } else if (!preferredSetId) {
    katexImportState.destMode = sets.length > 0 ? katexImportState.destMode : 'new';
  }

  populateKatexTargetSetSelect(preferredSetId);
  switchKatexImportTab('paste');
  renderKatexImportPreview();
  modal.classList.remove('hidden');
}

function closeKatexExamImportModal() {
  const modal = document.getElementById('katex-exam-import-modal');
  if (modal) modal.classList.add('hidden');
  katexImportState.previewFocus = null;
}

function copyKatexGeminiPrompt() {
  const fallbackCopy = () => {
    const el = document.getElementById('katex-gemini-prompt-text');
    if (el) {
      el.select();
      document.execCommand('copy');
      kxNotify('Đã sao chép Prompt Gemini trọn bộ 6 câu vào Clipboard!', 'success');
    }
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(GEMINI_FULL_EXAM_PROMPT)
      .then(() => kxNotify('Đã sao chép Prompt Gemini trọn bộ 6 câu! Dán sang Gemini kèm file đề.', 'success'))
      .catch(fallbackCopy);
  } else {
    fallbackCopy();
  }
}

async function pasteKatexExamFromClipboard() {
  try {
    if (navigator.clipboard && navigator.clipboard.readText) {
      const text = await navigator.clipboard.readText();
      if (text && text.trim()) {
        const input = document.getElementById('katex-import-input');
        if (input) input.value = text;
        kxNotify('Đã dán nội dung JSON từ Clipboard!', 'info');
        previewKatexExamImport();
        return;
      }
      kxNotify('Clipboard đang trống!', 'warning');
      return;
    }
  } catch (e) {}
  kxNotify('Hãy nhấn Ctrl + V trực tiếp vào ô nhập JSON ở bên dưới!', 'info');
}

function loadKatexExamSample() {
  const input = document.getElementById('katex-import-input');
  if (!input) return;
  input.value = KATEX_SAMPLE_EXAM_JSON;
  const newName = document.getElementById('katex-import-new-set-name');
  if (newName && !newName.value.trim()) {
    newName.value = 'Bộ Đề KaTeX HSG Toán 12 TP.HCM';
  }
  kxNotify('Đã nạp đề mẫu 6 câu chuẩn Sở GD&ĐT TP.HCM!', 'success');
  previewKatexExamImport();
}

function clearKatexExamInput() {
  const input = document.getElementById('katex-import-input');
  if (input) input.value = '';
  katexImportState.parsedExams = [];
  renderKatexImportPreview();
  kxNotify('Đã xóa trắng khung nhập đề KaTeX.', 'info');
}

function previewKatexExamImport() {
  const raw = document.getElementById('katex-import-input')?.value || '';
  const res = parseKatexExamInput(raw);

  if (!res.ok) {
    katexImportState.parsedExams = [];
    renderKatexImportPreview(res.error);
    kxNotify(res.error, 'error');
    return;
  }

  katexImportState.parsedExams = res.exams;
  const newName = document.getElementById('katex-import-new-set-name');
  if (newName && !newName.value.trim() && res.exams[0]) {
    newName.value =
      res.exams.length === 1
        ? `Bộ Đề KaTeX — ${res.exams[0].title.replace(/^Đề\s+số\s+\d+\s*[—–-]?\s*/i, '').trim() || 'HSG TP.HCM'}`
        : `Bộ ${res.exams.length} Đề KaTeX HSG TP.HCM`;
  }

  renderKatexImportPreview();
  const totalQs = res.exams.reduce((sum, e) => sum + e.questions.length, 0);
  kxNotify(`Đã phân tích ${res.exams.length} đề KaTeX (${totalQs} câu hỏi).`, 'success');
}

function updateParsedKatexExamField(examIdx, field, val) {
  const ex = katexImportState.parsedExams[examIdx];
  if (!ex) return;
  if (field === 'order') {
    const n = parseInt(val, 10);
    if (Number.isFinite(n) && n > 0) ex.order = n;
  } else if (field === 'title' || field === 'subtitle') {
    ex[field] = String(val || '').trim();
  }
}

function removeParsedKatexExam(examIdx) {
  katexImportState.parsedExams.splice(examIdx, 1);
  renderKatexImportPreview();
}

function renderKatexImportPreview(errorMsg = '') {
  const container = document.getElementById('katex-import-preview-container');
  const countEl = document.getElementById('katex-preview-count');
  const commitBtn = document.getElementById('katex-commit-btn');
  const commitCountEl = document.getElementById('katex-commit-count');

  const exams = katexImportState.parsedExams || [];
  if (countEl) countEl.textContent = String(exams.length);
  if (commitCountEl) commitCountEl.textContent = String(exams.length);
  if (commitBtn) commitBtn.disabled = exams.length === 0;

  if (!container) return;

  if (errorMsg) {
    container.innerHTML = `
      <div class="es-kx-error-box">
        <i class="fa-solid fa-triangle-exclamation"></i>
        <div>
          <strong>Không thể phân tích JSON đề KaTeX</strong>
          <p>${kxEsc(errorMsg)}</p>
        </div>
      </div>
    `;
    return;
  }

  if (exams.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-square-root-variable text-slate-500" style="font-size:22px;"></i>
        <p class="text-xs">Dán khối <code>\`\`\`json ... \`\`\`</code> từ Gemini ở trên rồi bấm <strong>"Kiểm Tra &amp; Xem Trước"</strong>, hoặc bấm <strong>"Dán mẫu đề TP.HCM"</strong> để thử ngay.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = exams
    .map((ex, exIdx) => {
      const qCount = ex.questions.length;
      const totalPts = Math.round(ex.questions.reduce((s, q, i) => s + kxParsePointsValue(q.points, i), 0) * 100) / 100;
      const pendingDiag = ex.questions.filter((q) => q.needsDiagram && !q.diagramImg && !q.diagramSVG).length;
      const isStandard6 = qCount === 6 && Math.abs(totalPts - 20) < 0.01;

      const questionsHTML = ex.questions
        .map((q, qIdx) => {
          const hasImg = Boolean(q.diagramImg);
          const hasSvg = Boolean(q.diagramSVG);
          const needsDiag = Boolean(q.needsDiagram);

          let diagBadge = `<span class="badge status-badge-todo">Không cần hình</span>`;
          if (hasImg) {
            diagBadge = `<span class="badge badge-diagram"><i class="fa-solid fa-image"></i> Đã dán ảnh</span>`;
          } else if (hasSvg) {
            diagBadge = `<span class="badge badge-source"><i class="fa-solid fa-bezier-curve"></i> Vector SVG</span>`;
          } else if (needsDiag) {
            diagBadge = `<span class="badge badge-mcq"><i class="fa-solid fa-camera"></i> Cần dán hình (Ctrl+V)</span>`;
          }

          let mediaPreview = '';
          if (hasImg) {
            mediaPreview = `
              <div class="es-kx-q-media-box">
                <img src="${q.diagramImg}" alt="Hình vẽ ${kxEsc(q.label)}" />
              </div>
            `;
          } else if (hasSvg) {
            mediaPreview = `
              <div class="es-kx-q-media-box es-kx-q-svg-box">
                ${q.diagramSVG}
              </div>
            `;
          } else if (needsDiag) {
            mediaPreview = `
              <div class="es-kx-q-drop-hint" onclick="openKatexQuestionDiagramModal({ mode: 'preview', examIdx: ${exIdx}, qIdx: ${qIdx} })">
                <i class="fa-solid fa-paste"></i>
                <span>${q.diagramNote ? kxEsc(q.diagramNote) : 'Bấm để dán ảnh hình vẽ (Ctrl+V) hoặc chọn file ảnh'}</span>
              </div>
            `;
          }

          return `
            <div
              class="es-kx-q-card ${needsDiag && !hasImg && !hasSvg ? 'needs-diagram' : ''}"
              tabindex="0"
              onmouseenter="katexImportState.previewFocus = { examIdx: ${exIdx}, qIdx: ${qIdx} }"
              onfocus="katexImportState.previewFocus = { examIdx: ${exIdx}, qIdx: ${qIdx} }"
            >
              <div class="es-kx-q-head">
                <div class="es-kx-q-title">
                  <span class="es-order-pill">${kxEsc(q.label)}</span>
                  <span class="badge badge-tuluan">${kxEsc(q.points)}</span>
                  <span class="badge badge-source">${kxEsc(q.topic.toUpperCase())}</span>
                  ${diagBadge}
                </div>
                <div class="es-kx-q-actions">
                  <button
                    type="button"
                    onclick="openKatexQuestionDiagramModal({ mode: 'preview', examIdx: ${exIdx}, qIdx: ${qIdx} })"
                    class="btn-ghost btn-sm ${needsDiag && !hasImg && !hasSvg ? 'amber-outline' : 'accent-outline'}"
                  >
                    <i class="fa-solid fa-camera"></i>
                    <span>${hasImg || hasSvg ? 'Đổi / Sửa hình' : 'Dán ảnh (Ctrl+V)'}</span>
                  </button>
                  ${
                    hasImg || hasSvg
                      ? `<button type="button" onclick="removeKatexPreviewDiagram(${exIdx}, ${qIdx})" class="btn-danger btn-sm" title="Xóa hình"><i class="fa-solid fa-trash-can"></i></button>`
                      : ''
                  }
                </div>
              </div>

              <div class="es-kx-q-problem math-content">${q.problem}</div>
              ${mediaPreview}

              <details class="es-kx-q-solution-details">
                <summary>
                  <i class="fa-solid fa-key text-amber-400"></i>
                  <span>Xem lời giải &amp; đáp án chi tiết (${q.solution ? 'Đã có' : 'Trống'})</span>
                </summary>
                <div class="es-kx-q-solution math-content">
                  ${q.solution || '<em class="text-slate-400">(Chưa có lời giải)</em>'}
                </div>
              </details>
            </div>
          `;
        })
        .join('');

      return `
        <div class="es-kx-exam-card">
          <div class="es-kx-exam-head">
            <div class="es-kx-exam-meta-inputs">
              <label class="es-kx-mini-field">
                <span>STT</span>
                <input type="number" min="1" value="${ex.order}" onchange="updateParsedKatexExamField(${exIdx}, 'order', this.value)" />
              </label>
              <label class="es-kx-mini-field grow">
                <span>Tên đề</span>
                <input type="text" value="${kxEsc(ex.title)}" oninput="updateParsedKatexExamField(${exIdx}, 'title', this.value)" />
              </label>
              <label class="es-kx-mini-field grow">
                <span>Mô tả phụ</span>
                <input type="text" value="${kxEsc(ex.subtitle)}" oninput="updateParsedKatexExamField(${exIdx}, 'subtitle', this.value)" />
              </label>
            </div>
            <div class="es-kx-exam-badges">
              <span class="badge ${isStandard6 ? 'badge-diagram' : 'badge-mcq'}">
                ${qCount} câu · ${totalPts}đ
              </span>
              ${
                pendingDiag > 0
                  ? `<span class="badge badge-mcq">${pendingDiag} câu chờ dán hình</span>`
                  : `<span class="badge badge-diagram">Đủ hình</span>`
              }
              <button type="button" onclick="removeParsedKatexExam(${exIdx})" class="btn-danger btn-sm" title="Loại bỏ đề này">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </div>

          <div class="es-kx-q-list">${questionsHTML}</div>
        </div>
      `;
    })
    .join('');

  renderKatexMathInElement(container);
}

function removeKatexPreviewDiagram(examIdx, qIdx) {
  const q = katexImportState.parsedExams?.[examIdx]?.questions?.[qIdx];
  if (!q) return;
  q.diagramImg = '';
  q.diagramSVG = '';
  renderKatexImportPreview();
}

function commitKatexExamImport() {
  const exams = katexImportState.parsedExams || [];
  if (exams.length === 0) {
    kxNotify('Chưa có đề KaTeX hợp lệ để lưu!', 'warning');
    return;
  }

  const destMode = katexImportState.destMode;
  const prepared = exams.map((ex) => ({
    order: ex.order,
    title: ex.title || `Đề số ${String(ex.order || 1).padStart(2, '0')}`,
    subtitle: ex.subtitle || `Chuẩn ${ex.questions.length} câu · 20 điểm`,
    type: 'katex',
    pdfBlobId: '',
    examPages: null,
    answerPages: null,
    questions: ex.questions.map((q, idx) => ({
      label: q.label || `Câu ${idx + 1}`,
      points: q.points || (idx < 2 ? '4,0 điểm' : '3,0 điểm'),
      topic: q.topic || 'cd1',
      problem: q.problem || '',
      solution: q.solution || '',
      needsDiagram: Boolean(q.needsDiagram),
      diagramNote: q.diagramNote || '',
      diagramSVG: q.diagramSVG || '',
      diagramImg: q.diagramImg || ''
    })),
    status: 'todo',
    score: null,
    note: ''
  }));

  let targetSet = null;
  if (destMode === 'existing') {
    const targetSetId = document.getElementById('katex-import-target-set')?.value || '';
    if (!targetSetId || typeof window.addKatexExamsToSet !== 'function') {
      kxNotify('Không tìm thấy bộ đề đích để thêm vào.', 'error');
      return;
    }
    const added = window.addKatexExamsToSet(targetSetId, prepared);
    if (!added || added.length === 0) {
      kxNotify('Không thể thêm đề vào bộ đã chọn.', 'error');
      return;
    }
    const sets = typeof window.getVisibleExamSets === 'function' ? window.getVisibleExamSets() : [];
    targetSet = sets.find((s) => s.id === targetSetId) || null;
  } else {
    const name = (document.getElementById('katex-import-new-set-name')?.value || '').trim();
    if (!name) {
      kxNotify('Vui lòng nhập tên bộ đề mới!', 'warning');
      document.getElementById('katex-import-new-set-name')?.focus();
      return;
    }
    const desc = (document.getElementById('katex-import-new-set-desc')?.value || '').trim();
    if (typeof window.createExamSet !== 'function') {
      kxNotify('Không tìm thấy store Bộ Đề Riêng.', 'error');
      return;
    }
    targetSet = window.createExamSet({
      name,
      description: desc || `${prepared.length} đề KaTeX chuẩn cấu trúc HSG TP.HCM`,
      mode: 'katex',
      exams: prepared
    });
  }

  katexImportState.parsedExams = [];
  const input = document.getElementById('katex-import-input');
  if (input) input.value = '';
  closeKatexExamImportModal();

  if (targetSet && typeof window.setActiveExamSetId === 'function') {
    window.setActiveExamSetId(targetSet.id);
  }
  if (typeof window.switchWorkspaceMode === 'function') {
    window.switchWorkspaceMode('exam-sets');
  } else if (typeof window.renderExamSetsWorkspace === 'function') {
    window.renderExamSetsWorkspace();
  }

  kxNotify(
    `Đã lưu ${prepared.length} đề KaTeX vào "${targetSet ? targetSet.name : 'Kho Bộ Đề Riêng'}" (tách biệt hoàn toàn khỏi Ngân hàng 6 chuyên đề)!`,
    'success'
  );
}

// ================= ISOLATED QUESTION DIAGRAM MODAL (CTRL+V / FILE / SVG) =================
function ensureKatexDiagramModal() {
  let modal = document.getElementById('katex-question-diagram-modal');
  if (modal) return modal;

  modal = document.createElement('div');
  modal.id = 'katex-question-diagram-modal';
  modal.className = 'modal-backdrop z-top hidden';
  modal.innerHTML = `
    <div class="modal-card modal-md">
      <div class="modal-header">
        <div>
          <h3><i class="fa-solid fa-camera text-indigo-400 mr-1"></i>Dán / Sửa Hình Minh Họa Câu Hỏi</h3>
          <p id="kx-diag-modal-sub" class="modal-subtitle">Nhấn Ctrl + V từ Snipping Tool hoặc chọn ảnh (tự nén JPEG <= 800px nền trắng)</p>
        </div>
        <button type="button" onclick="closeKatexQuestionDiagramModal()" class="btn-icon" aria-label="Đóng">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div class="modal-body">
        <div class="modal-tabs">
          <button type="button" id="kx-diag-tab-btn-img" onclick="switchKatexDiagModalTab('image')" class="tab-btn active">
            <i class="fa-solid fa-image"></i> Dán Ảnh (Ctrl+V)
          </button>
          <button type="button" id="kx-diag-tab-btn-svg" onclick="switchKatexDiagModalTab('svg')" class="tab-btn">
            <i class="fa-solid fa-bezier-curve"></i> Mã Vector SVG
          </button>
        </div>

        <div id="kx-diag-tab-image" class="space-y-3">
          <div id="kx-diag-dropzone" tabindex="0" class="drop-zone space-y-2">
            <input type="file" id="kx-diag-file-input" accept="image/*" class="hidden" onchange="handleKatexDiagFileInput(event)" />
            <i class="fa-solid fa-paste text-indigo-400" style="font-size:24px;"></i>
            <p class="font-bold text-sm">Nhấn <code>Ctrl + V</code> để dán ảnh chụp từ Clipboard</p>
            <p class="text-xs text-slate-400">Hoặc nhấp vào đây / kéo thả file ảnh PNG, JPG, WebP.</p>
          </div>

          <div id="kx-diag-img-preview-wrap" class="hidden space-y-2">
            <div class="flex items-center justify-between text-xs text-slate-400">
              <span>Xem trước ảnh đã nén:</span>
              <span id="kx-diag-img-info" class="font-mono"></span>
            </div>
            <div class="problem-diagram-wrap">
              <img id="kx-diag-img-preview" src="" alt="Xem trước hình câu hỏi" />
            </div>
          </div>
        </div>

        <div id="kx-diag-tab-svg" class="hidden space-y-3">
          <div class="flex items-center justify-between">
            <label class="text-xs font-semibold text-slate-300">Mã Vector SVG:</label>
            <button type="button" onclick="autoFixKatexSvgOverflow()" class="btn-ghost btn-sm accent-outline">
              <i class="fa-solid fa-wand-magic-sparkles"></i> Tự sửa tràn viền
            </button>
          </div>
          <textarea id="kx-diag-svg-input" rows="6" placeholder='<svg viewBox="0 0 340 220" overflow="visible">...</svg>' class="w-full font-mono text-xs" oninput="previewKatexSvgInput()"></textarea>
          <div class="space-y-1">
            <span class="text-xs text-slate-400">Xem trước SVG:</span>
            <div id="kx-diag-svg-preview-box" class="problem-diagram-wrap">
              <span class="text-xs text-slate-500 italic">Chưa có mã SVG</span>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-footer">
        <button type="button" onclick="clearKatexModalDiagram()" class="btn-danger">
          <i class="fa-solid fa-trash-can"></i> Xóa hình
        </button>
        <div class="flex items-center gap-2">
          <button type="button" onclick="closeKatexQuestionDiagramModal()" class="btn-ghost btn-sm">Hủy</button>
          <button type="button" onclick="saveKatexQuestionDiagramModal()" class="btn-primary btn-sm btn-emerald">
            <i class="fa-solid fa-check"></i> Lưu hình vẽ
          </button>
        </div>
      </div>
    </div>
  `;

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeKatexQuestionDiagramModal();
  });

  const dz = modal.querySelector('#kx-diag-dropzone');
  const fileInp = modal.querySelector('#kx-diag-file-input');
  if (dz && fileInp) {
    dz.addEventListener('click', () => fileInp.click());
    dz.addEventListener('dragover', (e) => {
      e.preventDefault();
      dz.classList.add('is-dragover');
    });
    dz.addEventListener('dragleave', () => dz.classList.remove('is-dragover'));
    dz.addEventListener('drop', (e) => {
      e.preventDefault();
      dz.classList.remove('is-dragover');
      const file = e.dataTransfer?.files?.[0];
      if (file && file.type.startsWith('image/')) {
        compressKatexImageFile(file, (url, info) => {
          katexImportState.tempDiagImg = url;
          updateKatexDiagModalUI(info);
          kxNotify(`Đã nạp ảnh (${info}).`, 'success');
        });
      }
    });
  }

  document.body.appendChild(modal);
  return modal;
}

function resolveKatexQuestionByContext(ctx) {
  if (!ctx) return null;
  if (ctx.mode === 'preview') {
    return katexImportState.parsedExams?.[ctx.examIdx]?.questions?.[ctx.qIdx] || null;
  }
  if (ctx.mode === 'saved') {
    const sets = typeof window.getVisibleExamSets === 'function' ? window.getVisibleExamSets() : [];
    const set = sets.find((s) => s.id === ctx.setId);
    const exam = set?.exams?.find((e) => e.id === ctx.examId);
    return exam?.questions?.[ctx.qIdx] || null;
  }
  return null;
}

function openKatexQuestionDiagramModal(context) {
  const q = resolveKatexQuestionByContext(context);
  if (!q) {
    kxNotify('Không tìm thấy câu hỏi để chỉnh sửa hình vẽ.', 'warning');
    return;
  }

  const modal = ensureKatexDiagramModal();
  katexImportState.activeDiagContext = context;
  katexImportState.tempDiagImg = q.diagramImg || '';
  katexImportState.tempDiagSVG = q.diagramSVG || '';

  const sub = document.getElementById('kx-diag-modal-sub');
  if (sub) {
    sub.textContent = `${q.label || `Câu ${context.qIdx + 1}`} — Nhấn Ctrl + V để dán ảnh hoặc sửa mã SVG (lưu riêng trong Kho Bộ Đề)`;
  }

  switchKatexDiagModalTab(!q.diagramImg && q.diagramSVG ? 'svg' : 'image');
  updateKatexDiagModalUI();
  modal.classList.remove('hidden');

  setTimeout(() => {
    document.getElementById('kx-diag-dropzone')?.focus();
  }, 50);
}

function closeKatexQuestionDiagramModal() {
  const modal = document.getElementById('katex-question-diagram-modal');
  if (modal) modal.classList.add('hidden');
  katexImportState.activeDiagContext = null;
}

function switchKatexDiagModalTab(tab) {
  const next = tab === 'svg' ? 'svg' : 'image';
  katexImportState.diagModalTab = next;
  document.getElementById('kx-diag-tab-image')?.classList.toggle('hidden', next !== 'image');
  document.getElementById('kx-diag-tab-svg')?.classList.toggle('hidden', next !== 'svg');
  const bImg = document.getElementById('kx-diag-tab-btn-img');
  const bSvg = document.getElementById('kx-diag-tab-btn-svg');
  if (bImg) bImg.className = next === 'image' ? 'tab-btn active' : 'tab-btn';
  if (bSvg) bSvg.className = next === 'svg' ? 'tab-btn active' : 'tab-btn';
}

function updateKatexDiagModalUI(infoText = '') {
  const wrap = document.getElementById('kx-diag-img-preview-wrap');
  const imgEl = document.getElementById('kx-diag-img-preview');
  const infoEl = document.getElementById('kx-diag-img-info');
  const svgInput = document.getElementById('kx-diag-svg-input');

  if (katexImportState.tempDiagImg) {
    if (imgEl) imgEl.src = katexImportState.tempDiagImg;
    if (wrap) wrap.classList.remove('hidden');
    if (infoEl) {
      const kb = Math.max(1, Math.round((katexImportState.tempDiagImg.length * 3) / 4 / 1024));
      infoEl.textContent = infoText || `JPEG (~${kb} KB)`;
    }
  } else {
    if (wrap) wrap.classList.add('hidden');
    if (imgEl) imgEl.src = '';
    if (infoEl) infoEl.textContent = '';
  }

  if (svgInput) svgInput.value = katexImportState.tempDiagSVG || '';
  previewKatexSvgInput();
}

function previewKatexSvgInput() {
  const val = document.getElementById('kx-diag-svg-input')?.value || '';
  katexImportState.tempDiagSVG = val;
  const box = document.getElementById('kx-diag-svg-preview-box');
  if (!box) return;
  if (val.trim() && val.includes('<svg')) {
    box.innerHTML = val.trim();
  } else {
    box.innerHTML = `<span class="text-xs text-slate-500 italic">Chưa có mã SVG hợp lệ</span>`;
  }
}

function autoFixKatexSvgOverflow() {
  const input = document.getElementById('kx-diag-svg-input');
  if (!input || !input.value.includes('<svg')) return;
  let fixed = input.value.trim();
  if (!/overflow=["']visible["']/i.test(fixed)) {
    fixed = fixed.replace(/<svg\b/i, '<svg overflow="visible"');
  }
  input.value = fixed;
  previewKatexSvgInput();
  kxNotify('Đã thêm overflow="visible" cho SVG!', 'info');
}

function handleKatexDiagFileInput(event) {
  const file = event.target?.files?.[0];
  if (!file) return;
  compressKatexImageFile(file, (url, info) => {
    katexImportState.tempDiagImg = url;
    updateKatexDiagModalUI(info);
    kxNotify(`Đã nạp ảnh (${info}).`, 'success');
  });
  event.target.value = '';
}

function clearKatexModalDiagram() {
  katexImportState.tempDiagImg = '';
  katexImportState.tempDiagSVG = '';
  updateKatexDiagModalUI();
  kxNotify('Đã xóa hình đang chỉnh sửa. Bấm "Lưu hình vẽ" để xác nhận.', 'info');
}

function saveKatexQuestionDiagramModal() {
  const ctx = katexImportState.activeDiagContext;
  if (!ctx) return;

  const svgVal = (document.getElementById('kx-diag-svg-input')?.value || katexImportState.tempDiagSVG || '').trim();
  const imgVal = katexImportState.tempDiagImg || '';

  if (ctx.mode === 'preview') {
    const q = resolveKatexQuestionByContext(ctx);
    if (q) {
      q.diagramImg = imgVal;
      q.diagramSVG = svgVal;
      if (imgVal || svgVal) q.needsDiagram = true;
    }
    closeKatexQuestionDiagramModal();
    renderKatexImportPreview();
    kxNotify('Đã cập nhật hình vẽ cho câu hỏi xem trước!', 'success');
    return;
  }

  if (ctx.mode === 'saved') {
    if (typeof window.updateKatexExamQuestionMedia === 'function') {
      window.updateKatexExamQuestionMedia(ctx.setId, ctx.examId, ctx.qIdx, {
        diagramImg: imgVal,
        diagramSVG: svgVal,
        needsDiagram: Boolean(imgVal || svgVal)
      });
    }
    closeKatexQuestionDiagramModal();
    if (typeof window.renderActiveViewerContent === 'function') {
      window.renderActiveViewerContent();
    }
    if (window.activeWorkspaceMode === 'exam-sets' && typeof window.renderExamSetsWorkspace === 'function') {
      window.renderExamSetsWorkspace();
    }
    kxNotify('Đã lưu hình vẽ vào đề KaTeX trong Kho Bộ Đề Riêng!', 'success');
  }
}

// Global Ctrl+V handler when #katex-question-diagram-modal OR #katex-exam-import-modal is open
document.addEventListener('paste', (e) => {
  const diagModal = document.getElementById('katex-question-diagram-modal');
  const isDiagModalOpen = diagModal && !diagModal.classList.contains('hidden');
  const importModal = document.getElementById('katex-exam-import-modal');
  const isImportModalOpen = importModal && !importModal.classList.contains('hidden');

  if (!isDiagModalOpen && !isImportModalOpen) return;

  const items = e.clipboardData?.items ? Array.from(e.clipboardData.items) : [];
  const imgItem = items.find((it) => it.type && it.type.startsWith('image/'));
  if (!imgItem) return;

  const file = imgItem.getAsFile();
  if (!file) return;

  if (isDiagModalOpen) {
    e.preventDefault();
    compressKatexImageFile(file, (url, info) => {
      katexImportState.tempDiagImg = url;
      switchKatexDiagModalTab('image');
      updateKatexDiagModalUI(info);
      kxNotify(`Đã dán ảnh từ Clipboard (${info})!`, 'success');
    });
    return;
  }

  if (isImportModalOpen && katexImportState.previewFocus) {
    const { examIdx, qIdx } = katexImportState.previewFocus;
    const q = katexImportState.parsedExams?.[examIdx]?.questions?.[qIdx];
    if (!q) return;
    e.preventDefault();
    compressKatexImageFile(file, (url, info) => {
      q.diagramImg = url;
      q.needsDiagram = true;
      renderKatexImportPreview();
      kxNotify(`Đã dán ảnh vào ${q.label} (${info})!`, 'success');
    });
  }
});

// ================= OFFICIAL HCMC DOET A4 PAPER RENDERER =================
function kxConvertSvgWhitePaper(rawSVG, uniquePrefix = 'kxsvg') {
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

  const idMatches = Array.from(printSVG.matchAll(/\bid=["']([^"']+)["']/gi));
  idMatches.forEach((m) => {
    const origId = m[1];
    const newId = `${uniquePrefix}_${origId}`;
    printSVG = printSVG.replace(new RegExp(`id=["']${origId}["']`, 'g'), `id="${newId}"`);
    printSVG = printSVG.replace(new RegExp(`url\\(#${origId}\\)`, 'g'), `url(#${newId})`);
  });

  // 1. Convert dark background fills FIRST before converting light strokes/texts to dark ink
  printSVG = printSVG
    .replace(/fill=["']#0f172a["']/gi, 'fill="#ffffff"')
    .replace(/fill=["']#1e293b["']/gi, 'fill="#f8fafc"')
    .replace(/rgba\(30,\s*41,\s*59,\s*0\.9\)/gi, 'rgba(241, 245, 249, 0.85)')
    .replace(/rgba\(15,\s*23,\s*42,\s*0\.8\)/gi, 'none')
    .replace(/rgba\(15,\s*23,\s*42,\s*1\)/gi, 'none');

  // 2. Convert light/neon dark-theme colors into crisp white-paper ink colors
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
    .replace(/#e879f9/gi, '#701a75');

  printSVG = printSVG.replace(/<svg\b([^>]*)>/i, function (match, existingAttrs) {
    const cleanAttrs = existingAttrs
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

function kxBuildParagraphsWithDiagram(cleanHTML, diagramHTML, glueFirstToHeader = true) {
  if (typeof window.buildParagraphsWithDiagramHTML === 'function') {
    return window.buildParagraphsWithDiagramHTML(cleanHTML, diagramHTML, glueFirstToHeader);
  }
  const paragraphs = String(cleanHTML || '').match(/<p[^>]*>[\s\S]*?<\/p>/gi) || [`<p>${cleanHTML || ''}</p>`];
  let targetIdx = -1;
  if (diagramHTML && diagramHTML.trim()) {
    for (let i = 0; i < paragraphs.length; i++) {
      if (/(?:hình\s+(?:vẽ|bên|dưới|sau)|đồ\s+thị|mô\s+hình|sơ\s+đồ)/i.test(paragraphs[i])) {
        targetIdx = i;
        break;
      }
    }
    if (targetIdx === -1) targetIdx = paragraphs.length - 1;
  }
  return paragraphs
    .map((pHtml, idx) => {
      const diag = idx === targetIdx ? diagramHTML : '';
      return glueFirstToHeader && idx === 0
        ? `<div class="exam-p-first">${pHtml}${diag}</div>`
        : `<div class="exam-sub-item">${pHtml}${diag}</div>`;
    })
    .join('');
}

function getKatexQuestionDiagramHTML(q, uniquePrefix = 'kx_q') {
  if (!q) return '';
  if (q.diagramImg && String(q.diagramImg).trim()) {
    return `
      <div class="exam-diagram-light">
        <img src="${q.diagramImg}" class="exam-diagram-img" style="max-height: 155px; max-width: 82%; width: auto; height: auto; display: block; margin: 6px auto; object-fit: contain; border-radius: 4px;" alt="Hình vẽ minh họa đề bài">
      </div>
    `;
  }
  if (q.diagramSVG && String(q.diagramSVG).trim()) {
    const cleanSvg = kxConvertSvgWhitePaper(q.diagramSVG, uniquePrefix);
    if (cleanSvg) {
      return `
        <div class="exam-diagram-light">
          ${cleanSvg}
        </div>
      `;
    }
  }
  return '';
}

function buildKatexExamSheetHTML(set, exam, mode = 'exam', options = {}) {
  const isAnswer = mode === 'answer';
  const includeEditButtons = Boolean(options.includeEditButtons);
  const questions = Array.isArray(exam?.questions) ? exam.questions : [];
  const orderCode = String(exam?.order || 1).padStart(2, '0');
  const todayStr = new Date().toLocaleDateString('vi-VN');
  const prefixBase = options.uniquePrefix || `ex_${exam?.id || orderCode}`;
  const setName = set?.name || 'Kho Bộ Đề Riêng';
  const examLabel = exam?.title ? exam.title.trim() : `ĐỀ SỐ ${orderCode}`;

  const bodyHTML =
    questions.length === 0
      ? `<p style="font-style:italic;color:#475569;">(Đề này chưa có câu hỏi KaTeX nào)</p>`
      : questions
          .map((q, qIdx) => {
            const label = q.label || `Câu ${qIdx + 1}`;
            const points = q.points || (qIdx < 2 ? '4,0 điểm' : '3,0 điểm');
            const diagHTML = getKatexQuestionDiagramHTML(q, `${prefixBase}_q${qIdx + 1}_${isAnswer ? 'a' : 'e'}`);

            const editToolbarHTML = includeEditButtons
              ? `
                <div class="es-katex-q-diag-bar">
                  ${
                    q.needsDiagram && !q.diagramImg && !q.diagramSVG
                      ? `<span class="es-katex-diag-needed"><i class="fa-solid fa-triangle-exclamation"></i> Cần dán ảnh hình vẽ</span>`
                      : ''
                  }
                  <button
                    type="button"
                    onclick="openKatexQuestionDiagramModal({ mode: 'saved', setId: '${kxEsc(set.id)}', examId: '${kxEsc(exam.id)}', qIdx: ${qIdx} })"
                    class="es-katex-q-diag-btn"
                  >
                    <i class="fa-solid fa-camera"></i>
                    <span>${q.diagramImg || q.diagramSVG ? 'Đổi / Sửa ảnh hình vẽ' : 'Dán / Sửa ảnh hình vẽ'}</span>
                  </button>
                </div>
              `
              : '';

            if (!isAnswer) {
              const probBody = kxBuildParagraphsWithDiagram(q.problem || '', diagHTML, true);
              return `
                <div class="exam-question-block">
                  <div class="exam-q-header" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                    <span>${kxEsc(label)}. (${kxEsc(points)})</span>
                    ${editToolbarHTML}
                  </div>
                  <div style="color: #000000; font-size: 11.5pt; line-height: 1.38;">
                    ${probBody}
                  </div>
                </div>
              `;
            }

            const solHTML =
              q.solution && String(q.solution).trim()
                ? q.solution
                : '<em style="color:#64748b;">(Chưa có lời giải chi tiết cho câu này)</em>';

            return `
              <div class="exam-question-block" style="margin-bottom: 15px; border-left: 3px solid #1e3a8a; padding-left: 10px;">
                <div class="exam-q-header" style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size: 11.5pt; margin-bottom: 3px;">
                  <span>${kxEsc(label)}. (${kxEsc(points)})</span>
                  ${editToolbarHTML}
                </div>
                <div class="exam-p-first" style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 4px; padding: 6px 10px; margin-bottom: 6px; font-size: 10.5pt; color: #1e293b; line-height: 1.42;">
                  <div style="font-weight: bold; color: #0f172a; margin-bottom: 2px;">Đề bài:</div>
                  <div>${q.problem || ''}</div>${diagHTML}
                </div>
                <div class="exam-sub-item" style="background-color: #fffbeb; border: 1px solid #fde68a; border-left: 3px solid #d97706; border-radius: 4px; padding: 7px 11px; font-size: 11pt; color: #000000; line-height: 1.48;">
                  <div style="font-weight: bold; color: #92400e; margin-bottom: 3px;">
                    Lời giải &amp; Đáp án chi tiết:
                  </div>
                  <div style="color: #000000;">${solHTML}</div>
                </div>
              </div>
            `;
          })
          .join('');

  if (!isAnswer) {
    return `
      <div class="exam-page-sheet" data-kx-exam-id="${kxEsc(exam?.id || '')}">
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 8px; color: #000000;">
          <tr>
            <td style="width: 44%; text-align: center; vertical-align: top; line-height: 1.32;">
              <div style="font-size: 10pt; text-transform: uppercase;">SỞ GIÁO DỤC VÀ ĐÀO TẠO</div>
              <div style="font-size: 10pt; font-weight: bold; text-transform: uppercase; text-decoration: underline; text-underline-offset: 3px;">THÀNH PHỐ HỒ CHÍ MINH</div>
              <div style="margin-top: 4px;">
                <span style="border: 1px solid #000; padding: 2px 7px; font-size: 9pt; font-weight: bold;">ĐỀ SỐ ${orderCode}</span>
              </div>
              <div style="font-size: 8.5pt; font-style: italic; margin-top: 2px;">(${kxEsc(examLabel)} · ${String(questions.length).padStart(2, '0')} câu)</div>
            </td>
            <td style="width: 56%; text-align: center; vertical-align: top; line-height: 1.32;">
              <div style="font-size: 10pt; font-weight: bold; text-transform: uppercase;">KỲ THI CHỌN HỌC SINH GIỎI LỚP 12 CẤP THÀNH PHỐ</div>
              <div style="font-size: 10pt; font-weight: bold; text-transform: uppercase;">NĂM HỌC 2026 – 2027</div>
              <div style="font-size: 10.5pt; font-weight: bold; text-transform: uppercase; margin-top: 2px;">MÔN: TOÁN</div>
              <div style="font-size: 9.5pt; font-style: italic;">Bộ đề: ${kxEsc(setName)} · ${todayStr}</div>
              <div style="font-size: 9.5pt; font-style: italic;">Thời gian làm bài: 120 phút (Không kể thời gian phát đề)</div>
            </td>
          </tr>
        </table>
        <hr style="border: 0; border-top: 1.2px solid #000000; margin-bottom: 11px;">

        <div style="color: #000000;">
          ${bodyHTML}
        </div>

        <div class="exam-footer-block" style="padding-top: 8px; text-align: center; color: #000000;">
          <div style="font-weight: bold; font-size: 10pt; letter-spacing: 1px;">--- HẾT ---</div>
          <div style="font-size: 9pt; font-style: italic; margin-top: 2px;">Thí sinh không được sử dụng tài liệu. Cán bộ coi thi không giải thích gì thêm.</div>
          <div style="font-size: 9.5pt; text-align: left; margin-top: 8px;">
            Họ và tên thí sinh: ........................................................................... Số báo danh: ..............................
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="exam-page-sheet" data-kx-exam-id="${kxEsc(exam?.id || '')}">
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 10px; color: #000000;">
        <tr>
          <td style="width: 44%; text-align: center; vertical-align: top; line-height: 1.32;">
            <div style="font-size: 10pt; text-transform: uppercase;">SỞ GIÁO DỤC VÀ ĐÀO TẠO</div>
            <div style="font-size: 10pt; font-weight: bold; text-transform: uppercase; text-decoration: underline; text-underline-offset: 3px;">THÀNH PHỐ HỒ CHÍ MINH</div>
            <div style="margin-top: 5px;">
              <span style="border: 1.5px solid #000; padding: 2px 8px; font-size: 9.5pt; font-weight: bold;">HƯỚNG DẪN CHẤM — ĐỀ SỐ ${orderCode}</span>
            </div>
          </td>
          <td style="width: 56%; text-align: center; vertical-align: top; line-height: 1.32;">
            <div style="font-size: 10pt; font-weight: bold; text-transform: uppercase;">KỲ THI CHỌN HỌC SINH GIỎI LỚP 12 CẤP THÀNH PHỐ</div>
            <div style="font-size: 10pt; font-weight: bold; text-transform: uppercase;">NĂM HỌC 2026 – 2027</div>
            <div style="font-size: 11pt; font-weight: bold; text-transform: uppercase; margin-top: 2px;">MÔN: TOÁN (TỰ LUẬN)</div>
            <div style="font-size: 9.5pt; font-style: italic;">${kxEsc(setName)} · ${kxEsc(examLabel)}</div>
          </td>
        </tr>
      </table>
      <div style="text-align: center; margin: 8px 0 14px 0; padding: 5px 0; border-top: 1.2px solid #000000; border-bottom: 1.2px solid #000000;">
        <div style="font-size: 11.5pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px;">HƯỚNG DẪN CHẤM &amp; LỜI GIẢI CHI TIẾT</div>
        <div style="font-size: 9.5pt; font-style: italic;">(Thang điểm 20 — Barem chuẩn TP.HCM)</div>
      </div>

      <div style="color: #000000;">
        ${bodyHTML}
      </div>

      <div class="exam-footer-block" style="padding-top: 10px; text-align: center; color: #000000; border-top: 1px dashed #64748b; margin-top: 14px;">
        <div style="font-weight: bold; font-size: 10.5pt; letter-spacing: 1px;">--- HẾT HƯỚNG DẪN CHẤM ĐỀ SỐ ${orderCode} ---</div>
        <div style="font-size: 9pt; font-style: italic; margin-top: 3px; color: #475569;">Lưu ý: Thí sinh giải theo cách khác nhưng đúng bản chất toán học vẫn được hưởng trọn số điểm của từng ý.</div>
      </div>
    </div>
  `;
}

function renderKatexExamInViewer(set, exam, activeTab, containerEl, options = {}) {
  if (!containerEl || !exam) return { effectiveScale: 1 };
  const mode = activeTab === 'answer' ? 'answer' : 'exam';
  const sheetHTML = buildKatexExamSheetHTML(set, exam, mode, {
    includeEditButtons: true,
    uniquePrefix: `viewer_${exam.id || 'kx'}`
  });

  const stageEl = options.stageEl || document.getElementById('es-viewer-stage');
  const fitWidth = options.fitWidth !== undefined ? Boolean(options.fitWidth) : true;
  const requestedScale = Math.max(0.45, Math.min(2.2, Number(options.zoomScale) || 1.0));
  const stageWidth = stageEl ? Math.max(260, stageEl.clientWidth - 28) : 820;
  const a4Px = 794;
  const effectiveScale = fitWidth
    ? Math.min(1.1, Math.max(0.42, Math.round((stageWidth / a4Px) * 100) / 100))
    : requestedScale;

  containerEl.innerHTML = `
    <div class="es-katex-viewer-wrap">
      <div class="exam-paper es-katex-paper-scaler" id="es-katex-viewer-paper">
        ${sheetHTML}
      </div>
    </div>
  `;

  const paper = document.getElementById('es-katex-viewer-paper');
  if (paper) {
    renderKatexMathInElement(paper);
    if ('zoom' in paper.style) {
      paper.style.zoom = String(effectiveScale);
    } else {
      paper.style.transform = `scale(${effectiveScale})`;
      paper.style.transformOrigin = 'top center';
    }
  }

  return { effectiveScale };
}

// ================= VECTOR PDF EXPORT (SINGLE & BATCH) =================
function buildKatexPrintDocumentHTML(sheetsInnerHTML, docTitle) {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>${kxEsc(docTitle)}</title>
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
.exam-page-sheet {
  width: 100%;
  background: #ffffff !important;
  color: #000000 !important;
  padding: 0 !important;
  margin: 0 !important;
  box-shadow: none !important;
}
.es-katex-sheet-break {
  break-before: page;
  page-break-before: always;
}
.es-katex-sheet-break-duplex {
  break-before: right;
  page-break-before: right;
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
  ${sheetsInnerHTML}
</body>
</html>`;
}

function renderSheetsIntoOffscreenHTML(rawSheetsHTML) {
  const scratch = document.createElement('div');
  scratch.style.cssText = 'position:fixed;left:-99999px;top:0;width:210mm;visibility:hidden;pointer-events:none;';
  scratch.innerHTML = rawSheetsHTML;
  document.body.appendChild(scratch);
  try {
    renderKatexMathInElement(scratch);
    return scratch.innerHTML;
  } finally {
    if (scratch.parentNode) scratch.parentNode.removeChild(scratch);
  }
}

async function printHtmlViaHiddenIframe(fullHtmlDoc, docTitle, toastMsg) {
  const oldIframe = document.getElementById('es-katex-print-iframe');
  if (oldIframe && oldIframe.parentNode) {
    oldIframe.parentNode.removeChild(oldIframe);
  }

  const iframe = document.createElement('iframe');
  iframe.id = 'es-katex-print-iframe';
  iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;';
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentWindow.document;
  iframeDoc.open();
  iframeDoc.write(fullHtmlDoc);
  iframeDoc.close();

  try {
    if (iframeDoc.fonts && iframeDoc.fonts.ready) {
      await iframeDoc.fonts.ready;
    }
  } catch (e) {}

  const imgs = Array.from(iframeDoc.querySelectorAll('img'));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
        setTimeout(resolve, 1500);
      });
    })
  );

  await new Promise((r) => setTimeout(r, 150));

  const originalTitle = document.title;
  document.title = docTitle;

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    document.title = originalTitle;
    if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
  };

  try {
    iframe.contentWindow.onafterprint = cleanup;
  } catch (e) {}

  if (toastMsg) kxNotify(toastMsg, 'info');
  iframe.contentWindow.focus();
  iframe.contentWindow.print();
  setTimeout(cleanup, 4000);
}

async function exportKatexExamVectorPDF(set, exam, mode = 'exam') {
  if (!set || !exam) {
    kxNotify('Không tìm thấy đề KaTeX để xuất PDF Vector.', 'error');
    return false;
  }

  const targetMode = mode === 'answer' || mode === 'key' ? 'answer' : 'exam';
  const rawSheet = buildKatexExamSheetHTML(set, exam, targetMode, {
    includeEditButtons: false,
    uniquePrefix: `print_${exam.id || 'kx'}`
  });
  const renderedInner = renderSheetsIntoOffscreenHTML(rawSheet);

  const orderCode = String(exam.order || 1).padStart(2, '0');
  const partSuffix = targetMode === 'answer' ? `Dap_An_${orderCode}` : `De_${orderCode}`;
  const fileTitle =
    typeof window.buildSafePdfFilename === 'function'
      ? window.buildSafePdfFilename(`${set.name}_${partSuffix}`).replace(/\.pdf$/i, '')
      : `HSG_Toan_12_TPHCM_${partSuffix}`;

  const docHtml = buildKatexPrintDocumentHTML(renderedInner, fileTitle);
  await printHtmlViaHiddenIframe(
    docHtml,
    fileTitle,
    `Tên file gợi ý: "${fileTitle}.pdf" — Chọn "Save as PDF" để lưu PDF Vector!`
  );
  return true;
}

function buildBatchKatexPrintDocumentHTML(set, exams, options = {}) {
  const targetMode = options.mode === 'answer' || options.mode === 'key' ? 'answer' : 'exam';
  const insertBlankForDuplex = options.insertBlankForDuplex !== false;
  const sorted = (Array.isArray(exams) ? [...exams] : [])
    .filter((ex) => ex && ex.type === 'katex')
    .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

  const rawCombined = sorted
    .map((ex, idx) => {
      const sheet = buildKatexExamSheetHTML(set, ex, targetMode, {
        includeEditButtons: false,
        uniquePrefix: `batch_${idx}_${ex.id || 'kx'}`
      });
      if (idx === 0) return sheet;
      const breakClass = insertBlankForDuplex ? 'es-katex-sheet-break-duplex' : 'es-katex-sheet-break';
      return `<div class="${breakClass}"></div>${sheet}`;
    })
    .join('');

  const renderedInner = renderSheetsIntoOffscreenHTML(rawCombined);
  const partTag = targetMode === 'answer' ? 'Gop_Dap_An_KaTeX' : 'Gop_De_KaTeX';
  const rawName = `${set?.name || 'Bo_De'}_${partTag}_${sorted.length}_De${insertBlankForDuplex ? '_2Mat' : ''}`;
  const docTitle =
    typeof window.buildSafePdfFilename === 'function'
      ? window.buildSafePdfFilename(rawName).replace(/\.pdf$/i, '')
      : rawName;

  const html = buildKatexPrintDocumentHTML(renderedInner, docTitle);
  return {
    html,
    docTitle,
    count: sorted.length,
    mode: targetMode,
    insertBlankForDuplex
  };
}

async function exportBatchKatexExamsVectorPDF(set, exams, options = {}) {
  const built = buildBatchKatexPrintDocumentHTML(set, exams, options);
  if (built.count === 0) {
    kxNotify('Không có đề KaTeX nào được chọn để in Vector.', 'warning');
    return false;
  }

  const duplexNote = built.insertBlankForDuplex
    ? ' (đã chèn ngắt trang lẻ/chẵn break-before: right cho in 2 mặt)'
    : '';
  await printHtmlViaHiddenIframe(
    built.html,
    built.docTitle,
    `Đang mở in PDF Vector gộp ${built.count} đề KaTeX${duplexNote} — Chọn "Save as PDF" để lưu!`
  );
  return built;
}

// Expose globals
window.GEMINI_FULL_EXAM_PROMPT = GEMINI_FULL_EXAM_PROMPT;
window.KATEX_SAMPLE_EXAM_JSON = KATEX_SAMPLE_EXAM_JSON;
window.katexImportState = katexImportState;
window.parseKatexExamInput = parseKatexExamInput;
window.compressKatexImageFile = compressKatexImageFile;
window.openKatexExamImportModal = openKatexExamImportModal;
window.closeKatexExamImportModal = closeKatexExamImportModal;
window.switchKatexImportTab = switchKatexImportTab;
window.onKatexImportDestChange = onKatexImportDestChange;
window.copyKatexGeminiPrompt = copyKatexGeminiPrompt;
window.pasteKatexExamFromClipboard = pasteKatexExamFromClipboard;
window.loadKatexExamSample = loadKatexExamSample;
window.clearKatexExamInput = clearKatexExamInput;
window.previewKatexExamImport = previewKatexExamImport;
window.updateParsedKatexExamField = updateParsedKatexExamField;
window.removeParsedKatexExam = removeParsedKatexExam;
window.removeKatexPreviewDiagram = removeKatexPreviewDiagram;
window.commitKatexExamImport = commitKatexExamImport;
window.openKatexQuestionDiagramModal = openKatexQuestionDiagramModal;
window.closeKatexQuestionDiagramModal = closeKatexQuestionDiagramModal;
window.switchKatexDiagModalTab = switchKatexDiagModalTab;
window.handleKatexDiagFileInput = handleKatexDiagFileInput;
window.previewKatexSvgInput = previewKatexSvgInput;
window.autoFixKatexSvgOverflow = autoFixKatexSvgOverflow;
window.clearKatexModalDiagram = clearKatexModalDiagram;
window.saveKatexQuestionDiagramModal = saveKatexQuestionDiagramModal;
window.buildKatexExamSheetHTML = buildKatexExamSheetHTML;
window.renderKatexExamInViewer = renderKatexExamInViewer;
window.buildKatexPrintDocumentHTML = buildKatexPrintDocumentHTML;
window.buildBatchKatexPrintDocumentHTML = buildBatchKatexPrintDocumentHTML;
window.exportKatexExamVectorPDF = exportKatexExamVectorPDF;
window.exportBatchKatexExamsVectorPDF = exportBatchKatexExamsVectorPDF;
