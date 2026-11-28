/* HSG Toán 12 TP.HCM — Ngân hàng 130+ bài toán chọn lọc & 6 chuyên đề */
// Structured Database of all selected problems with 100% Verbatim Problem Text & Diagrams
const TOPICS = [
    {
        id: 'cd1',
        shortName: '1. Dãy số & CSC - CSN',
        fullName: 'Chuyên đề 1: Dãy số, CSC - CSN & Mô hình thực tế (4,0 điểm)',
        icon: 'fa-chart-line',
        color: 'indigo',
        desc: 'Trọng tâm: Lập hệ thức truy hồi u_{n+1} = a.u_n + b từ bài toán tiêm thuốc, bán rã, lãi kép, hình học lặp vô hạn và chứng minh tính chất đại số CSC - CSN.'
    },
    {
        id: 'cd2',
        shortName: '2. Khảo sát hàm & Tối ưu',
        fullName: 'Chuyên đề 2: Khảo sát hàm số, Tiếp tuyến, Tiệm cận & Tối ưu (4,0 điểm)',
        icon: 'fa-bezier-curve',
        color: 'sky',
        desc: 'Trọng tâm: Tiếp tuyến - tiệm cận hàm bậc 3 và phân thức bậc 2/bậc 1, khoảng cách ngắn nhất giữa 2 nhánh, cực trị hàm ghép nhánh và tối ưu thực tế.'
    },
    {
        id: 'cd3',
        shortName: '3. Tích phân & Đường cong ghép',
        fullName: 'Chuyên đề 3: Nguyên hàm - Tích phân & Thiết kế đường cong ghép (3-4 điểm)',
        icon: 'fa-palette',
        color: 'purple',
        desc: 'Trọng tâm: Thiết kế tròng kính, logo, cánh hoa, mặt cắt địa hình bằng cách ghép trơn tru các nhánh Parabol, hàm bậc 3, bậc 4 (chung tiếp tuyến).'
    },
    {
        id: 'cd4',
        shortName: '4. Tổ hợp - Xác suất (Ưu tiên)',
        fullName: 'Chuyên đề 4: Tổ hợp - Xác suất kết hợp Số học & Hình học (3-4 điểm)',
        icon: 'fa-dice',
        color: 'amber',
        desc: 'Trọng tâm ưu tiên: Xác suất kết hợp tính chia hết, chẵn lẻ, cấp số cộng, chọn đỉnh đa giác đều và đường đi ngắn nhất trên lưới ô vuông.'
    },
    {
        id: 'cd5',
        shortName: '5. Hình không gian thuần túy (Góc & KC)',
        fullName: 'Chuyên đề 5: Hình học không gian thuần túy - Góc, Khoảng cách & Thể tích (3-4 điểm)',
        icon: 'fa-draw-polygon',
        color: 'emerald',
        desc: 'Trọng tâm bắt buộc: Chứng minh vuông góc, góc đường - mặt, góc nhị diện, khoảng cách 2 đường chéo nhau (quy về chân đường cao), tỉ số thể tích và trải phẳng đa diện.'
    },
    {
        id: 'cd6',
        shortName: '6. Hình giải tích Oxyz (Ưu tiên)',
        fullName: 'Chuyên đề 6: Hình học giải tích Oxyz, Thực tế & Cực trị tọa độ (2-3 điểm)',
        icon: 'fa-cubes',
        color: 'cyan',
        desc: 'Trọng tâm ưu tiên: Giao tuyến mặt cầu - mặt phẳng, cực trị độ dài đoạn thẳng MN trên 2 đường tròn/đường thẳng chéo nhau, tâm tỉ cự và bài toán thực tế gắn hệ trục Oxyz.'
    }
];

let PROBLEMS = [
    // ================= ĐỀ CHÍNH THỨC TP.HCM 2024 - 2025 & 2025 - 2026 =================
    {
        id: 'hcm25_b1', topic: 'cd1', subtopic: 'Đề chính thức TP.HCM 2024 - 2025',
        source: 'Đề TP.HCM 2024-2025 - Bài 1 (4,0 điểm)', isKey: true, isTuLuan: true,
        title: 'Chu kỳ bán rã Poloni 210 & Bài toán cắt thanh gỗ làm thang (CSC - CSN)',
        problem: `<p><strong>1.</strong> Cho biết chu kỳ bán rã của nguyên tố phóng xạ Poloni 210 là $138$ ngày, nghĩa là sau mỗi chu kỳ $138$ ngày thì khối lượng của mẫu vật Poloni 210 chỉ còn lại một nửa.</p>
        <p class="pl-4">a) Tính khối lượng còn lại của $64\\text{ gam}$ Poloni 210 sau $552$ ngày.</p>
        <p class="pl-4">b) Hỏi sau bao nhiêu ngày thì $64\\text{ gam}$ Poloni 210 còn lại $1\\text{ gam}$?</p>
        <p class="mt-2"><strong>2.</strong> Một người muốn mua một thanh gỗ đủ để cắt ra làm thành các thanh ngang của một cái thang. Biết rằng chiều dài của các thanh ngang để làm cái thang đó (tính từ bậc dưới cùng lên) lần lượt là $49\\text{ cm}, 47\\text{ cm}, 45\\text{ cm}, \\dots, 35\\text{ cm}, 33\\text{ cm}$ (mỗi thanh ngang ngắn hơn $2\\text{ cm}$ so với thanh ngang bậc dưới liền kề).</p>
        <p class="pl-4">a) Hỏi cái thang đó có bao nhiêu thanh ngang?</p>
        <p class="pl-4">b) Hỏi thanh gỗ cần mua có chiều dài ít nhất là bao nhiêu $\\text{cm}$? Biết rằng mỗi lần cắt thanh gỗ thì phần gỗ bị cắt (thành mùn cưa) dài $0,5\\text{ cm}$.</p>`,
        hint: 'Ý 1: Gọi $n$ là số chu kỳ bán rã ($n = \\frac{t}{138}$), khối lượng còn lại là $m = 64 \\cdot \\left(\\frac{1}{2}\\right)^n$. Đáp số: a) $4\\text{ gam}$; b) $6$ chu kỳ $= 828$ ngày. Ý 2: Cấp số cộng với $u_1 = 49, d = -2, u_n = 33 \\Rightarrow n = 9$ thanh ngang. Lưu ý bẫy thực tế: Cắt 9 thanh ngang từ 1 thanh gỗ chỉ cần $8$ lần cắt (tốn $8 \\times 0,5 = 4\\text{ cm}$ mùn cưa). Tổng chiều dài: $369 + 4 = 373\\text{ cm}$.'
    },
    {
        id: 'hcm26_c1', topic: 'cd1', subtopic: 'Đề chính thức TP.HCM 2025 - 2026 (Đề 02)',
        source: 'Đề TP.HCM 2025-2026 - Câu 1 (4,0 điểm)', isKey: true, isTuLuan: true,
        title: 'Tiêm thuốc đặc trị định kỳ mỗi 24 giờ & Bảng bậc lương 3 chi nhánh Bắc - Trung - Nam',
        problem: `<p><strong>1.</strong> Một bệnh nhân được tiêm thuốc đặc trị định kỳ mỗi $24$ giờ một liều $200\\text{ mg}$. Sau mỗi $24$ giờ, lượng thuốc còn lại bằng $60\\%$ lượng thuốc có trong cơ thể sau lần tiêm trước đó.</p>
        <p class="pl-4">a) Tính lượng thuốc trong cơ thể của bệnh nhân này ngay sau khi tiêm liều thứ $5$.</p>
        <p class="pl-4">b) Biết ngưỡng ngộ độc thuốc là $500\\text{ mg}$. Hỏi nếu điều trị hàng ngày theo phương án này thì bệnh nhân có thời điểm nào bị ngộ độc hay không?</p>
        <p class="mt-2"><strong>2.</strong> Một công ty có $3$ chi nhánh (Bắc, Trung, Nam) và tại mỗi chi nhánh có $10$ bậc lương cho nhân viên. Lương của nhân viên được thể hiện trong bảng $10$ hàng $\\times 3$ cột, biết rằng trong mỗi hàng, các số tạo thành một cấp số cộng (theo thứ tự từ trái sang phải), và trong mỗi cột, các số tạo thành một cấp số nhân (theo thứ tự từ trên xuống dưới). Chứng minh rằng công bội của tất cả các cấp số nhân này đều bằng nhau.</p>`,
        hint: 'Ý 1: Gọi $u_n$ là lượng thuốc ngay sau mũi tiêm thứ $n$: $u_1 = 200$, $u_n = 0,6 u_{n-1} + 200$. Đặt $v_n = u_n - 500 \\Rightarrow v_n = -300 \\cdot (0,6)^{n-1} \\Rightarrow u_n = 500 - 300(0,6)^{n-1} < 500, \\forall n \\ge 1$. Đáp số: $u_5 = 461,12\\text{ mg}$ và không bao giờ ngộ độc. Ý 2: Đặt công bội 3 cột là $q_1, q_2, q_3$. Biểu diễn công sai hàng $i+1$ là $d_{i+1}$ theo 2 cách để đồng nhất hệ số suy ra $q_1 = q_2 = q_3$.'
    },

    // ================= CHUYÊN ĐỀ 1: TỪ BỘ 30 ĐỀ =================
    {
        id: 'd01_c09', topic: 'cd1', subtopic: '1.1. Mô hình thực tế & CSN hình học',
        source: 'Đề 01 - Câu 9', isKey: true, isTuLuan: false, diagram: 'd01_c09',
        title: 'Thể tích dãy hình chóp lồng nhau vô hạn V₁, V₂, ..., Vₙ',
        problem: `<p>Cho hình chóp tứ giác $S.ABCD$ có thể tích bằng $56$ và đáy $ABCD$ là hình bình hành. Gọi $A_1, B_1, C_1, D_1$ theo thứ tự là trung điểm của các cạnh bên $SA, SB, SC, SD$ và $S_1$ là tâm của đáy $ABCD$ ta được hình chóp $S_1.A_1B_1C_1D_1$ có thể tích là $V_1$. Gọi $A_2, B_2, C_2, D_2$ theo thứ tự là trung điểm của $S_1A_1, S_1B_1, S_1C_1, S_1D_1$ và $S_2$ là tâm của đáy $A_1B_1C_1D_1$, ta được hình chóp $S_2.A_2B_2C_2D_2$ có thể tích là $V_2$. Cứ tiếp tục như vậy ta được các hình chóp thứ $3, 4, \\dots, n$ có thể tích lần lượt là $V_3, V_4, \\dots, V_n$. Giá trị của $V_{10}$ (hoặc tổng $V_1 + V_2 + \\dots + V_n$) bằng bao nhiêu?</p>`,
        hint: 'Chứng minh diện tích đáy giảm đi $4$ lần ($S_{A_1B_1C_1D_1} = \\frac{1}{4}S_{ABCD}$) và chiều cao giảm đi $2$ lần ($h_1 = \\frac{1}{2}h$). Từ đó suy ra tỉ số thể tích lập thành CSN với công bội $q = \\frac{1}{8}$, suy ra $V_n = 56 \\cdot \\left(\\frac{1}{8}\\right)^n$. Khi trình bày tự luận cần lập luận rõ tỉ số vị tự/đồng dạng.'
    },
    {
        id: 'd08_c02', topic: 'cd1', subtopic: '1.1. Mô hình thực tế & CSN hình học',
        source: 'Đề 08 - Câu 2 (cùng dạng Đề 21 C27, Đề 27 C17)', isKey: false, isTuLuan: false,
        title: 'Bài toán thả bóng cao su nảy lên theo cấp số nhân lùi vô hạn',
        problem: `<p>Bạn An thả quả bóng cao su từ độ cao $10\\text{ m}$ theo phương thẳng đứng. Mỗi khi chạm đất nó lại nảy lên theo phương thẳng đứng có độ cao bằng $\\dfrac{3}{4}$ độ cao liền trước đó (ở Đề 21 Câu 27 là độ cao $15\\text{ m}$, tỉ lệ $\\dfrac{2}{5}$). Tính tổng quãng đường bóng đi được đến khi bóng dừng hẳn.</p>`,
        hint: 'Lưu ý tách quãng đường rơi xuống đầu tiên $h_0$, các lần sau mỗi lần nảy lên và rơi xuống đều đi 2 lần độ cao $h_k$. Tổng quãng đường: $S = h_0 + 2h_0 q (1 + q + q^2 + \\dots) = h_0 \\frac{1+q}{1-q}$. Với $h_0 = 10, q = \\frac{3}{4} \\Rightarrow S = 70\\text{ m}$.'
    },
    {
        id: 'd09_c04', topic: 'cd1', subtopic: '1.1. Mô hình thực tế & CSN hình học',
        source: 'Đề 09 - Câu 4 & Đề 13 - Câu 37', isKey: true, isTuLuan: false,
        title: 'Chu kỳ bán rã phóng xạ Cesium-137 và Carbon C-14 khảo cổ',
        problem: `<p><strong>[Đề 09 - Câu 4]:</strong> Cesium-137 ($\\text{Cs-137}$) có chu kì bán rã là $30$ năm. Sau một thời gian, người ta đo được hàm lượng $\\text{Cs-137}$ trong đất chỉ còn $40\\%$ so với ban đầu. Hỏi khu vực đó đã bị ô nhiễm cách đây khoảng bao nhiêu năm? Biết lượng chất phóng xạ còn lại sau thời gian $t$ năm được tính bởi công thức $m(t) = m_0 \\cdot \\left(\\dfrac{1}{2}\\right)^{\\frac{t}{T}}$, trong đó $m_0$ là lượng chất phóng xạ ban đầu, $T$ là chu kì bán rã.</p>
        <p class="mt-2"><strong>[Đề 13 - Câu 37]:</strong> Các nhà khoa học xác định được chu kì bán rã của $_{6}^{14}\\text{C}$ là $5730$ năm. Các nhà khảo cổ đã tìm thấy một mẫu gỗ cổ và đo được tỉ lệ phần trăm lượng $_{6}^{14}\\text{C}$ còn lại trong mẫu gỗ cổ đó so với lúc cây còn sống là $65\\%$. Hỏi mẫu gỗ cổ đó đã chết cách đây bao nhiêu năm (làm tròn đến hàng đơn vị)?</p>`,
        hint: 'Cực kỳ giống Bài 1.1 Đề TP.HCM 2024-2025. Trình bày tự luận: Thiết lập phương trình mũ $\\left(\\frac{1}{2}\\right)^{\\frac{t}{T}} = k \\iff t = -T \\log_2 k$. Với Cs-137: $t = -30\\log_2(0,4) \\approx 39,7$ năm. Với C-14: $t = -5730\\log_2(0,65) \\approx 3561$ năm.'
    },
    {
        id: 'd09_c07', topic: 'cd1', subtopic: '1.1. Mô hình thực tế & CSN hình học',
        source: 'Đề 09 - Câu 7 & Đề 21 - Câu 34', isKey: true, isTuLuan: false,
        title: 'Bài toán tài chính cá nhân: Đầu tư định kỳ quỹ ETF & Gửi/rút tiền hàng tháng',
        problem: `<p><strong>[Đề 09 - Câu 7]:</strong> Trong hoạt động tài chính cá nhân, đầu tư định kỳ hằng tháng vào các quỹ ETF được xem là phương pháp giúp nhà đầu tư tích lũy tài sản hiệu quả dựa trên cơ chế lãi kép. Anh Hà đặt mục tiêu tích lũy được $600$ triệu đồng để mua xe hơi nên đầu mỗi tháng anh Hà đầu tư $20$ triệu đồng với lãi suất $10,8\\%/\\text{năm}$ ($0,9\\%/\\text{tháng}$). Hỏi anh Hà cần đầu tư liên tục trong ít nhất bao nhiêu tháng để số tiền trong quỹ đạt tối thiểu $600$ triệu đồng?</p>
        <p class="mt-2"><strong>[Đề 21 - Câu 34c]:</strong> Ông A đem $800$ triệu đồng gửi vào một ngân hàng với lãi suất $0,5\\%$ một tháng. Sau khi gửi, cứ tròn mỗi tháng, ông đến ngân hàng rút $6$ triệu đồng để chi tiêu cho gia đình. Hỏi sau một năm (12 tháng) rút tiền, số tiền tiết kiệm của ông A còn lại bao nhiêu triệu đồng?</p>`,
        hint: 'Đưa về bài toán dãy số truy hồi $u_n = u_{n-1}(1+r) \\pm A$ (giống hệt mô hình tiêm thuốc Câu 1.1 đề TP.HCM 2025-2026). Không nên viết công thức thuộc lòng mà hãy lập hệ thức truy hồi giữa tháng $n$ và tháng $n-1$ rồi đặt dãy phụ $v_n$.'
    },
    {
        id: 'd12_c19', topic: 'cd1', subtopic: '1.1. Mô hình thực tế & CSN hình học',
        source: 'Đề 12 - Câu 19', isKey: true, isTuLuan: false, diagram: 'd12_c19',
        title: 'Dựng hình vuông lặp lại trên cạnh (Fractal) và tìm giới hạn diện tích lim Sₙ',
        problem: `<p>Từ một hình vuông $ABCD$ cạnh bằng $1$, ta thực hiện như sau:</p>
        <p class="pl-4">+ Chia cạnh $AB$ thành $3$ đoạn bằng nhau, về phía ngoài, dựng hình vuông có cạnh là đoạn ở giữa rồi xóa đi đoạn đó ta được hình $H_1$.</p>
        <p class="pl-4">+ Trên mỗi cạnh song song với $AB$ của hình $H_1$ ta lại chia thành $3$ đoạn bằng nhau, về phía ngoài, dựng hình vuông có cạnh là đoạn ở giữa và xóa đi đoạn đó, ta được hình $H_2$.</p>
        <p>Ta tiếp tục lặp lại quá trình như trên. Gọi $S_n$ là diện tích của hình $H_n$, tính $\\lim S_n$.</p>`,
        hint: 'Ở bước 1: thêm 1 hình vuông cạnh $\\frac{1}{3}$ (diện tích $\\frac{1}{9}$), sinh ra 3 cạnh ngang mới. Bước $k$: thêm $3^{k-1}$ hình vuông cạnh $\\left(\\frac{1}{3}\\right)^k$, diện tích tăng thêm $\\Delta S_k = 3^{k-1} \\cdot \\frac{1}{9^k} = \\frac{1}{3} \\cdot \\left(\\frac{1}{3}\\right)^k$. Vậy $\\lim S_n = 1 + \\frac{1}{9} \\cdot \\frac{1}{1 - 1/3} = 1 + \\frac{1}{6} = \\frac{7}{6}$.'
    },
    {
        id: 'd14_c15', topic: 'cd1', subtopic: '1.1. Mô hình thực tế & CSN hình học',
        source: 'Đề 14 - Câu 15', isKey: false, isTuLuan: false,
        title: 'Xếp khối lập phương thành tháp nhiều tầng (CSC & Tổng bình phương)',
        problem: `<p>Người ta xếp các khối lập phương nhỏ có cạnh $1\\text{ cm}$ để tạo thành một cấu trúc gồm các tầng chồng lên nhau. Tầng thứ nhất (dưới cùng) được ghép bởi các khối lập phương nhỏ tạo thành một khối hộp chữ nhật chiều cao $1\\text{ cm}$ có đáy là hình vuông cạnh bằng $20\\text{ cm}$, tầng thứ hai có đáy là hình vuông cạnh bằng $18\\text{ cm}$, tầng thứ ba có đáy là hình vuông cạnh bằng $16\\text{ cm}$,... và cứ tiếp tục như vậy cho đến tầng trên cùng (cạnh $2\\text{ cm}$). Tính:</p>
        <p class="pl-4">a) Tổng số khối lập phương cần dùng để xây dựng toàn bộ cấu trúc.</p>
        <p class="pl-4">b) Diện tích toàn phần của toàn bộ cấu trúc (kể cả mặt đáy dưới cùng).</p>`,
        hint: 'Có $10$ tầng, cạnh tầng thứ $k$ là $u_k = 22 - 2k$. a) Tổng số khối lập phương: $\\sum_{k=1}^{10} (2k)^2 = 4 \\cdot \\frac{10 \\cdot 11 \\cdot 21}{6} = 1540$ khối. b) Diện tích toàn phần: Nhìn từ trên xuống và mặt đáy bằng $2 \\times 20^2 = 800\\text{ cm}^2$; diện tích xung quanh của 10 tầng bằng $\\sum_{k=1}^{10} 4 \\cdot (2k) \\cdot 1 = 440\\text{ cm}^2$. Tổng: $1240\\text{ cm}^2$.'
    },
    {
        id: 'd15_c05', topic: 'cd1', subtopic: '1.1. Mô hình thực tế & CSN hình học',
        source: 'Đề 15 - Câu 5 & Đề 26 - Câu 20', isKey: false, isTuLuan: false, diagram: 'd15_c05',
        title: 'Dãy hình vuông lồng nhau liên tiếp theo tỉ lệ, tính tổng diện tích',
        problem: `<p>Để trang trí cho một viên gạch lót nền hình vuông cạnh $1$, người ta làm như sau: Cho hình vuông $A_1B_1C_1D_1$ có cạnh bằng $1$. Chia mỗi cạnh của hình vuông này thành bốn phần bằng nhau và nối các điểm chia một cách thích hợp để có hình vuông $A_2B_2C_2D_2$. Lặp lại cách làm như trên với hình vuông $A_2B_2C_2D_2$ để được hình vuông $A_3B_3C_3D_3$. Tiếp tục quá trình trên ta nhận được dãy hình vuông $A_1B_1C_1D_1, A_2B_2C_2D_2, \\dots, A_nB_nC_nD_n, \\dots$ Gọi $S_n$ là diện tích của hình vuông $A_nB_nC_nD_n$. Tính tổng diện tích $S = S_1 + S_2 + \\dots + S_n + \\dots$ của tất cả các hình vuông được tạo thành.</p>`,
        hint: 'Dùng định lý Pythagore tính cạnh hình vuông thứ hai: $a_2^2 = \\left(\\frac{1}{4}a_1\\right)^2 + \\left(\\frac{3}{4}a_1\\right)^2 = \\frac{5}{8}a_1^2$. Suy ra $(S_n)$ là CSN lùi vô hạn có $S_1 = 1$, công bội $q = \\frac{5}{8} \\Rightarrow S = \\frac{1}{1 - 5/8} = \\frac{8}{3}$.'
    },
    {
        id: 'd03_p1_c07', topic: 'cd1', subtopic: '1.2. Dãy truy hồi & Tính chất đại số CSC - CSN',
        source: 'Đề 03 - Phần I - Câu 7 & Bài 4 TP.HCM 2024-2025', isKey: true, isTuLuan: false,
        title: 'Rút gọn tổng đại số dạng vi phân & Luật Benford (Telescoping Sum)',
        problem: `<p><strong>[Bài 4 - Đề TP.HCM 2024-2025]:</strong> Luật Benford chỉ ra rằng khi chọn ngẫu nhiên một số liệu trong một bảng số liệu gồm số lượng đủ lớn các số liệu thì xác suất để chữ số đầu tiên bên trái của số liệu đó là $k$ (với $1 \\le k \\le 9$) bằng $p_k = \\log_{10}\\left(1 + \\dfrac{1}{k}\\right)$.</p>
        <p class="pl-4">a) Chứng minh $p_1 + p_2 + \\dots + p_9 = 1$ và tìm số $k$ nhỏ nhất để $p_1 + p_2 + \\dots + p_k \\ge \\dfrac{3}{4}$.</p>
        <p class="pl-4">b) Một người muốn làm giả số liệu nhầm tưởng rằng các chữ số đầu tiên bên trái từ $1$ đến $9$ có cùng khả năng xảy ra. Chứng minh rằng nếu tính xác suất cho biến cố "chữ số đầu tiên bên trái lớn hơn $5$" thì người làm giả sẽ tính ra kết quả lớn hơn hai lần kết quả khi tính theo Luật Benford.</p>`,
        hint: 'Kỹ thuật khử liên tiếp (Telescoping sum): $p_k = \\log_{10}\\left(\\frac{k+1}{k}\\right) = \\log_{10}(k+1) - \\log_{10}k$. Khi đó $\\sum_{i=1}^k p_i = \\log_{10}(k+1) \\ge \\frac{3}{4} \\iff k \\ge 10^{3/4} - 1 \\approx 4,62 \\Rightarrow k_{\\min} = 5$.'
    },
    {
        id: 'd10_c03', topic: 'cd1', subtopic: '1.2. Dãy truy hồi & Tính chất đại số CSC - CSN',
        source: 'Đề 10 - Câu 3 (Tự luận) & Đề 20 - Câu 15', isKey: true, isTuLuan: true,
        title: 'Kết hợp điều kiện vừa lập thành cấp số cộng vừa lập thành cấp số nhân',
        problem: `<p><strong>[Đề 10 - Câu 3]:</strong> Cho dãy số $(u_n)$ tăng, là một cấp số cộng thỏa mãn: $u_1 + u_3 + u_5 = 15$ và $u_1; u_2; u_5$ theo thứ tự lập thành một cấp số nhân. Tính tổng của $20$ số hạng đầu tiên của dãy số $(u_n)$.</p>
        <p class="mt-2"><strong>[Đề 20 - Câu 15]:</strong> Ba số theo thứ tự lập thành cấp số nhân. Nếu số hạng thứ hai cộng thêm $2$ ta được một cấp số cộng. Sau đó cộng thêm $9$ với số hạng thứ ba ta lại được một cấp số nhân. Tính tổng của ba số đó biết rằng công bội của cấp số nhân là một số dương.</p>`,
        hint: 'Ở Đề 10 Câu 3: Từ $u_1 + u_3 + u_5 = 15 \\iff 3u_3 = 15 \\iff u_3 = u_1 + 2d = 5$. Mặt khác $u_2^2 = u_1 u_5 \\iff (5-d)^2 = (5-2d)(5+2d) \\iff 5d^2 - 10d = 0$. Vì dãy tăng nên $d > 0 \\Rightarrow d = 2, u_1 = 1$.'
    },
    {
        id: 'd11_c04', topic: 'cd1', subtopic: '1.2. Dãy truy hồi & Tính chất đại số CSC - CSN',
        source: 'Đề 11 - Câu 4 & Đề 10 - Câu 7 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Đặt dãy phụ (vₙ) đưa dãy truy hồi (uₙ) về CSC và tìm công thức tổng quát',
        problem: `<p><strong>[Đề 11 - Câu 4]:</strong> Cho dãy số $(u_n)$ xác định bởi $u_1 = 2$ và $u_{n+1} = \\sqrt{u_n^2 + 4n + 3}, \\forall n \\ge 1$, và dãy số $(v_n)$ với $v_n = u_{n+1}^2 - u_n^2$.</p>
        <p class="pl-4">a) Chứng minh rằng dãy số $(v_n)$ là một cấp số cộng.</p>
        <p class="pl-4">b) Tính tổng $n$ số hạng đầu của cấp số cộng $(v_n)$ và từ đó suy ra công thức tính $u_n$ theo $n$.</p>`,
        hint: 'Ta có $v_n = u_{n+1}^2 - u_n^2 = 4n + 3 \\Rightarrow v_{n+1} - v_n = 4$ (hằng số) nên $(v_n)$ là CSC với $v_1 = 7, d = 4$. Tổng $v_1 + v_2 + \\dots + v_{n-1} = u_n^2 - u_1^2 \\Rightarrow u_n^2 = 4 + (n-1)(2n+5) = 2n^2 + 3n - 1 \\Rightarrow u_n = \\sqrt{2n^2+3n-1}$.'
    },
    {
        id: 'd12_c14', topic: 'cd1', subtopic: '1.2. Dãy truy hồi & Tính chất đại số CSC - CSN',
        source: 'Đề 12 - Câu 14', isKey: true, isTuLuan: false,
        title: 'Bài toán con ếch nhảy trên 4 lá sen – Lập hệ thức truy hồi cho số cách nhảy',
        problem: `<p>Trong một cái ao, có bốn chiếc lá sen được đánh số thứ tự $1, 2, 3, 4$. Ban đầu, một con ếch ngồi trên lá số $1$. Trong mỗi lần nhảy, nó nhảy đến một lá bất kì trong ba lá khác với lá đang ngồi. Gọi $a_n$ là số cách nhảy mà sau $n$ lần, con ếch về lại lá số $1$; gọi $b_n$ là số cách nhảy mà sau $n$ lần, con ếch không về lại lá số $1$.</p>
        <p class="pl-4">a) Tính $a_1, b_1, a_2, b_2$.</p>
        <p class="pl-4">b) Chứng minh $a_n + b_n = 3^n$ và $a_{n+1} = b_n$, từ đó tìm công thức tổng quát của $a_n$ theo $n$.</p>`,
        hint: 'Tổng số cách nhảy sau $n$ bước là $a_n + b_n = 3^n$. Để bước thứ $n+1$ về lá 1 thì bước $n$ phải ở ngoài lá 1, suy ra $a_{n+1} = b_n = 3^n - a_n$. Đặt $v_n = a_n - \\frac{3^n}{4} \\Rightarrow v_{n+1} = -v_n$, suy ra $a_n = \\frac{3^n + 3(-1)^n}{4}$.'
    },
    {
        id: 'hue27_p3_c6', topic: 'cd1', subtopic: '1.2. Dãy truy hồi & Tính chất đại số CSC - CSN',
        source: 'Đề TP. Huế 2026-2027 - Phần III - Câu 6 (Chuyển Tự luận)', isKey: true, isTuLuan: true, diagram: 'hue27_csc',
        title: 'Bảng ô vuông 5x5 có mỗi hàng và mỗi cột đều lập thành cấp số cộng (Cùng tư tưởng Câu 1.2 TP.HCM 2026)',
        problem: `<p>Cho bảng vuông gồm $5 \\times 5$ ô vuông con, mỗi ô được điền một số sao cho trên mỗi hàng (tính từ trái qua phải) các số theo thứ tự là các số hạng liên tiếp của một cấp số cộng, và các số trên mỗi cột (tính từ trên xuống dưới) theo thứ tự cũng là các số hạng liên tiếp của một cấp số cộng. Do sơ suất nên trên bảng vuông chỉ còn xuất hiện 4 số ở các vị trí: ô $(1; 2)$ là $15$, ô $(2; 5)$ là $30$, ô $(3; 3)$ là $14$, ô $(5; 1)$ là $0$ như hình vẽ.</p>
        <p class="pl-4">a) Chứng minh rằng công sai của các hàng từ trên xuống dưới theo thứ tự lập thành một cấp số cộng.</p>
        <p class="pl-4">b) Tìm giá trị của số $x$ được điền vào ô góc dưới cùng bên phải $(5; 5)$ của bảng.</p>`,
        hint: 'a) Gọi $a_{i,j}$ là số ở hàng $i$, cột $j$. Vì mỗi cột là CSC nên các công sai của hàng thứ $i$ là $d_i = a_{i,2} - a_{i,1}$ cũng lập thành CSC: $d_i = d_1 + (i-1)k$. Tổng quát: $a_{i,j} = a_{1,1} + (i-1)c + (j-1)d_1 + (i-1)(j-1)k$. b) Thay 4 vị trí đã biết: $a_{1,2} = 15, a_{2,5} = 30, a_{3,3} = 14, a_{5,1} = 0$ để biểu diễn trực tiếp $x = a_{5,5} = 12$ (suy ra $10x^2 = 1440$).'
    },
    {
        id: 'qn27_c10_11', topic: 'cd1', subtopic: '1.2. Dãy truy hồi & Tính chất đại số CSC - CSN',
        source: 'Đề Cụm 5 Quảng Ninh 2026-2027 - Câu 10, 11, 12 (Chuyển Tự luận)', isKey: true, isTuLuan: true,
        title: 'Rút gọn tổng logarit liên tiếp (kiểu Benford) & Kết hợp CSC - CSN với dãy truy hồi tuyến tính',
        problem: `<p><strong>1.</strong> Rút gọn tổng $S = \\log_5\\left(1 - \\dfrac{1}{2^2}\\right) + \\log_5\\left(1 - \\dfrac{1}{3^2}\\right) + \\dots + \\log_5\\left(1 - \\dfrac{1}{2026^2}\\right)$ về dạng $\\log_5\\dfrac{a}{b}$ với $\\dfrac{a}{b}$ là phân số tối giản và tính $2a - b$.</p>
        <p class="mt-2"><strong>2.</strong> Cho bốn số $a, b, c, d$ theo thứ tự đó tạo thành cấp số nhân với công bội khác $1$. Biết tổng ba số hạng đầu bằng $\\dfrac{148}{9}$, đồng thời theo thứ tự đó $a, b, c$ lần lượt là số hạng thứ nhất, thứ tư và thứ tám của một cấp số cộng. Tìm bốn số $a, b, c, d$ và tính $T = a - b + c - d$.</p>`,
        hint: '1) Phân tích $1 - \\frac{1}{k^2} = \\frac{(k-1)(k+1)}{k^2}$. Khi nhân liên tiếp từ $k=2$ đến $2026$, tích rút gọn còn $\\frac{1}{2026} \\cdot \\frac{2027}{2} = \\frac{2027}{4052} \\implies 2a - b = 2$. 2) Từ $b = aq = a + 3e$ và $c = aq^2 = a + 7e \\implies \\frac{q^2-1}{q-1} = \\frac{7}{3} \\implies q = \\frac{4}{3}$, từ đó tìm được $a = 4$ và $T = -\\frac{100}{27}$.'
    },
    {
        id: 'na27_tl_c1b', topic: 'cd1', subtopic: '1.1. Mô hình thực tế & CSN hình học',
        source: 'Đề Chính Thức Sở Nghệ An 2026-2027 - Câu I.2 (Tự luận) & Đề Vĩnh Bảo C3', isKey: true, isTuLuan: true,
        title: 'Bài toán tài chính nâng cao: Gửi tiết kiệm mỗi tháng tăng thêm 1 triệu đồng & Trích lương bậc thang',
        problem: `<p><strong>1. [Sở Nghệ An 2026-2027 - Tự luận]:</strong> Một người gửi vào ngân hàng tháng đầu tiên $10$ triệu đồng với kì hạn một tháng và lãi suất $4,5\\%/\\text{tháng}$ (theo hình thức lãi kép). Cứ sau mỗi kì hạn người đó tiếp tục gửi vào ngân hàng nhiều hơn số tiền gửi của kì hạn trước $1$ triệu đồng (tháng thứ hai gửi $11$ triệu, tháng thứ ba gửi $12$ triệu,...). Hỏi cuối kì hạn thứ $12$ (kể từ lần gửi đầu tiên) người đó nhận được tổng số tiền cả vốn lẫn lãi là bao nhiêu triệu đồng (người đó không rút tiền trong suốt quá trình gửi)?</p>
        <p class="mt-2"><strong>2. [Đề THPT Vĩnh Bảo 2026-2027]:</strong> Khi bắt đầu đi làm, anh T nhận được số tiền lương bậc một là $10$ triệu đồng/tháng. Cứ sau $24$ tháng anh T được tăng $1$ bậc lương (tiền lương một tháng bậc sau hơn bậc trước là $8\\%$). Hàng tháng anh T trích ra $20\\%$ lương để gửi vào ngân hàng với lãi suất $0,2\\%/\\text{tháng}$ theo hình thức lãi kép vào đầu mỗi tháng. Hỏi sau ít nhất bao nhiêu tháng anh T có đủ $90$ triệu đồng để mua xe máy?</p>`,
        hint: '1) Lập hệ thức truy hồi hoặc tách từng khoản gửi: Khoản gửi ở đầu tháng thứ $k$ ($1 \\le k \\le 12$) là $(9 + k)$ triệu đồng sẽ sinh lãi trong $(13 - k)$ tháng. Tổng số tiền cuối tháng 12 là $S = \\sum_{k=1}^{12} (9+k)(1,045)^{13-k}$. Dùng kỹ thuật nhân $q = 1,045$ rồi trừ vế theo vế ($S(q-1)$) để đưa về tổng CSN chuẩn tự luận!'
    },
    {
        id: 'bn27_sphoton_day', topic: 'cd1', subtopic: '1.1. Mô hình thực tế & CSN hình học',
        source: 'Đề Cụm Bắc Ninh 17/10/2026 - Phần III - Câu 4 & Đề Hải Phòng Lần 2 - Câu 12', isKey: true, isTuLuan: true,
        title: 'Suy hao photon lượng tử trên cáp quang & Giới hạn tổng nghịch đảo dãy truy hồi phi tuyến',
        problem: `<p><strong>1.</strong> Để thiết lập kênh truyền thông bảo mật qua mạng sợi quang, xác suất $P(d)$ để một photon vượt qua đoạn sợi quang dài $d\\text{ (km)}$ mà không bị suy hao được mô hình hóa bởi $P(d) = 2^{-k \\cdot d}$ ($k > 0$). Trong giai đoạn kiểm chuẩn trên tuyến cáp dài $12\\text{ km}$, tỷ lệ photon bị thất thoát (suy hao) là $75\\%$. Khi triển khai thực tế, máy phát liên tục phát ra $N = 10^8$ photon/giây. Để duy trì kết nối liên tục, trạm thu phải nhận được tối thiểu $25$ photon/giây. Tìm khoảng cách tối đa $d_{\\max}$ giữa hai trung tâm điều hành.</p>
        <p class="mt-2"><strong>2.</strong> Cho dãy số $(u_n)$ xác định bởi $u_1 = 2$ và $u_{n+1} = u_n^2 - u_n + 1, \\forall n \\in \\mathbb{N}^*$. Chứng minh $\\dfrac{1}{u_n} = \\dfrac{1}{u_n - 1} - \\dfrac{1}{u_{n+1} - 1}$ và tính giới hạn $\\lim_{n \\to +\\infty} \\left(\\dfrac{1}{u_1} + \\dfrac{1}{u_2} + \\dots + \\dfrac{1}{u_n}\\right)$.</p>`,
        hint: '1) Thất thoát $75\\%$ tức truyền thành công $P(12) = 0,25 = 2^{-2} \\implies 12k = 2 \\implies k = \\frac{1}{6}$. Điều kiện thu nhận: $10^8 \\cdot 2^{-d/6} \\ge 25 \\iff 2^{d/6} \\le 4 \\cdot 10^6 \\implies d_{\\max} \\approx 132\\text{ km}$. 2) Khử liên tiếp được $S_n = 1 - \\frac{1}{u_{n+1}-1}$, chứng minh $(u_n)$ tăng và không bị chặn trên nên $\\lim u_n = +\\infty \\implies \\lim S_n = 1$.'
    },
    {
        id: 'th27_tragop_2giaidoan', topic: 'cd1', subtopic: '1.1. Mô hình thực tế & CSN hình học',
        source: 'Đề KSCL Cụm Thanh Hóa 2026-2027 - Phần III - Câu 2 (Chuyển Tự luận)', isKey: true, isTuLuan: true,
        title: 'Bài toán vay mua chung cư trả góp 2 giai đoạn lãi suất: Ưu đãi 12 tháng đầu & Thả nổi 168 tháng sau',
        problem: `<p>Để ổn định cuộc sống, gia đình Bình mua một căn hộ chung cư với giá $3$ tỷ đồng. Gia đình tự có $30\\%$ giá trị căn hộ và vay ngân hàng $70\\%$ số tiền còn lại để trả góp trong vòng $15$ năm ($180$ tháng). Phương thức trả góp là cố định một số tiền hàng tháng (bao gồm cả gốc và lãi) trong từng giai đoạn lãi suất:</p>
        <p class="pl-4">- <strong>Giai đoạn 1 (12 tháng đầu tiên):</strong> Ngân hàng áp dụng lãi suất ưu đãi $6,5\\%/\\text{năm}$. Trong giai đoạn này, cứ cuối mỗi tháng gia đình Bình trả cố định $18$ triệu đồng.</p>
        <p class="pl-4">- <strong>Giai đoạn 2 (từ tháng thứ 13 trở đi):</strong> Lãi suất được thả nổi theo thị trường là $9,5\\%/\\text{năm}$. Số tiền phải trả cố định mỗi tháng được tính toán lại dựa trên dư nợ thực tế còn lại và thời gian vay còn lại sao cho đến cuối tháng thứ $180$ thì gia đình Bình tất toán (hết nợ) hoàn toàn với ngân hàng.</p>
        <p class="pl-4">a) Lập hệ thức truy hồi tính dư nợ sau tháng thứ $n$ và tính số dư nợ $S_{12}$ còn lại ngay sau khi trả xong tháng thứ $12$.</p>
        <p class="pl-4">b) Từ tháng thứ $13$ trở đi, mỗi tháng gia đình Bình phải trả cho ngân hàng số tiền cố định $m_2$ là bao nhiêu triệu đồng (làm tròn đến hàng phần mười)?</p>`,
        hint: 'a) Số tiền vay ban đầu $A = 2100$ triệu đồng, lãi suất tháng giai đoạn 1 là $r_1 = \\frac{6,5\\%}{12} = \\frac{13}{2400}$. Dư nợ cuối tháng thứ $n$ ($1 \\le n \\le 12$): $S_n = S_{n-1}(1+r_1) - m_1 \\implies S_{12} = 2100(1+r_1)^{12} - 18\\frac{(1+r_1)^{12}-1}{r_1} \\approx 2018,088$ triệu đồng. b) Trong $168$ tháng còn lại với $r_2 = \\frac{9,5\\%}{12} = \\frac{19}{2400}$, để hết nợ thì $S_{12}(1+r_2)^{168} - m_2\\frac{(1+r_2)^{168}-1}{r_2} = 0 \\implies m_2 \\approx 21,8$ triệu đồng.'
    },
    {
        id: 'vdc_isbn_dayso', topic: 'cd1', subtopic: '1.2. Dãy truy hồi & Tính chất đại số CSC - CSN',
        source: 'Ngân hàng VD-VDC - Chương I Câu 62 & Đề KTNL 0426 (Chuyển Tự luận)', isKey: true, isTuLuan: true,
        title: 'Quy luật kiểm tra mã số sách quốc tế ISBN-13 & Dãy số truy hồi tổng tiền tố',
        problem: `<p><strong>1.</strong> Theo quy định tại Thông tư 05/2016/TT-BTTTT, mã ISBN của một cuốn sách là dãy gồm $13$ chữ số (ví dụ: $\\text{978-604-926-714-7}$), trong đó $12$ chữ số đầu đánh số thứ tự từ $1$ đến $12$ từ trái sang phải, còn chữ số thứ $13$ là mã kiểm tra $c \\in \\{0; 1; \\dots; 9\\}$ được xác định như sau: Lấy tổng các chữ số ở vị trí lẻ cộng với $3$ lần tổng các chữ số ở vị trí chẵn (trong $12$ chữ số đầu), gọi số dư của tổng này khi chia cho $10$ là $r$; khi đó mã kiểm tra là $c = 10 - r$ (nếu $10 - r = 10$ thì quy ước $c = 0$). Trong $50$ cuốn sách có $12$ chữ số đầu của mã ISBN liên tiếp từ $\\text{978-604-926-001}$ đến $\\text{978-604-926-050}$, hỏi có bao nhiêu cuốn sách có mã kiểm tra bằng $1$?</p>
        <p class="mt-2"><strong>2.</strong> Cho dãy số $(u_n)$ được xác định bởi $u_1 = 1975$ và $u_n = -\\dfrac{2025}{n}(u_1 + u_2 + \\dots + u_{n-1}), \\forall n \\ge 2$. Đặt $S_n = u_1 + u_2 + \\dots + u_n$. Chứng minh $(n - 2025)S_{n-1} = n S_n$ với mọi $n \\ge 2$ và tính giá trị của $u_{2025}$ cùng tỉ số $\\dfrac{u_{30} \\cdot u_4}{u_{29} \\cdot u_3}$.</p>`,
        hint: '1) Xét 12 chữ số đầu $\\text{978-604-926-0}\\overline{ab}$ biểu thị số thứ tự $N = \\overline{ab} \\in \\{1; 2; \\dots; 50\\}$. Tổng kiểm tra của 9 chữ số đầu là $(9+8+0+9+6) + 3(7+6+4+2) = 32 + 57 = 89 \\equiv 9 \\pmod{10}$. Cộng thêm 3 chữ số cuối $(0, a, b)$: $T \\equiv 9 + 0 + a + 3b \\pmod{10}$. Mã kiểm tra $c = 1 \\iff T \\equiv 9 \\pmod{10} \\iff a + 3b \\vdots 10$, tìm các cặp $(a,b)$ từ $01$ đến $50$ được $5$ cuốn (hoặc $4$ cuốn nếu xét đoạn con). 2) Từ $n u_n = -2025 S_{n-1} \\iff n(S_n - S_{n-1}) = -2025 S_{n-1} \\iff n S_n = (n-2025)S_{n-1}$. Khi $n = 2025$ thì $S_{2025} = 0 \\implies u_{2026} = 0$, và rút ra công thức tỉ số $\\frac{u_{n+1}}{u_n} = \\frac{n - 2025}{n+1}$.'
    },

    // ================= CHUYÊN ĐỀ 2: KHẢO SÁT HÀM SỐ & TỐI ƯU =================
    {
        id: 'hcm25_b2', topic: 'cd2', subtopic: '2.1. Tiếp tuyến, Tiệm cận & Hình học Đồ thị',
        source: 'Đề TP.HCM 2024-2025 - Bài 2 (4,0 điểm)', isKey: true, isTuLuan: true,
        title: 'Tiếp tuyến tại A của hàm bậc 3 cắt trục hoành và đồ thị tại M, N nhận A làm trung điểm',
        problem: `<p>Cho hàm số $y = x^3 - 3x$ có đồ thị $(C)$. Tìm tất cả các điểm $A$ thuộc $(C)$ sao cho tiếp tuyến của $(C)$ tại $A$ cắt trục hoành và $(C)$ lần lượt tại $2$ điểm phân biệt $M, N$ ($N \\neq A$) thỏa mãn $A$ là trung điểm của đoạn thẳng $MN$.</p>`,
        hint: 'Gọi $A(a; a^3-3a) \\in (C)$. Phương trình tiếp tuyến $d: y = (3a^2-3)x - 2a^3$. Hoành độ điểm $N$ ($N \\neq A$) là $x_N = -2a$ (với $a \\neq 0$). Giao với $Ox$: $x_M = \\frac{2a^3}{3a^2-3}$ ($a \\neq \\pm 1$). Điều kiện $x_M + x_N = 2x_A \\iff \\frac{2a^3}{3a^2-3} - 2a = 2a$. Nhớ xét kỹ điều kiện $M, N$ phân biệt để loại $a = 0$, nhận $a = \\pm \\sqrt{\\frac{6}{5}}$.'
    },
    {
        id: 'hcm26_c2', topic: 'cd2', subtopic: '2.1. Tiếp tuyến, Tiệm cận & Hình học Đồ thị',
        source: 'Đề TP.HCM 2025-2026 - Câu 2 (4,0 điểm)', isKey: true, isTuLuan: true,
        title: 'Đếm cực trị của hàm ghép 3 nhánh và chứng minh bất đẳng thức khoảng cách nghiệm a₆ - a₅ < 1',
        problem: `<p>Cho hàm số $f(x) = \\begin{cases} \\dfrac{x+7}{x+3} & \\text{khi } x < -4 \\\\ x(x+3)^2 + 1 & \\text{khi } -4 \\le x \\le 0 \\\\ 2^x - x & \\text{khi } x > 0 \\end{cases}$</p>
        <p class="pl-4">a) Hỏi hàm số này có tất cả bao nhiêu điểm cực trị?</p>
        <p class="pl-4">b) Giả sử có $6$ số thực $a_1 < a_2 < a_3 < a_4 < a_5 < a_6$ sao cho $f(a_1) = f(a_2) = f(a_3) = f(a_4) = f(a_5) = f(a_6)$. Chứng minh rằng $a_6 - a_5 < 1$.</p>`,
        hint: 'a) Cực kỳ lưu ý xét tính liên tục và sự đổi dấu của đạo hàm tại hai điểm nối $x = -4$ (cực tiểu) và $x = 0$ (cực đại), cộng thêm $x = -3, x = -1$ và $x_0 = \\log_2(\\frac{1}{\\ln 2}) > 0$ được tất cả $5$ điểm cực trị. b) Phần $x \\le 0$ có tối đa 4 nghiệm nên $0 < a_5 < x_0 < a_6$ và $2^{a_5} - a_5 = 2^{a_6} - a_6$. Giả sử phản chứng $d = a_6 - a_5 \\ge 1$, khảo sát hàm $\\varphi(d) = 2^{a_5}(2^d - 1) - d > 0$ dẫn đến mâu thuẫn.'
    },
    {
        id: 'd01_c16', topic: 'cd2', subtopic: '2.1. Tiếp tuyến, Tiệm cận & Hình học Đồ thị',
        source: 'Đề 01 - Câu 16 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Hai điểm A, B trên đồ thị hàm phân thức có tiếp tuyến song song và tam giác cân',
        problem: `<p>Cho điểm $I(2; 2)$ và hàm số $y = \\dfrac{2x - 2}{x - 2}$ có đồ thị là $(C)$. Tìm toạ độ các điểm $A, B$ thuộc đồ thị $(C)$ sao cho các tiếp tuyến của đồ thị $(C)$ tại $A$ và $B$ song song với nhau, đồng thời tam giác $IAB$ là tam giác cân. Biết rằng điểm $A$ có hoành độ lớn hơn $2$.</p>`,
        hint: 'Tâm đối xứng của $(C)$ chính là $I(2; 2)$! Hai tiếp tuyến tại $A, B$ song song $\\iff A, B$ đối xứng nhau qua $I$, suy ra $I$ là trung điểm $AB$ (khi đó $I, A, B$ thẳng hàng, không tạo thành tam giác!). Hãy kiểm tra kỹ tâm đối xứng của đồ thị và điều kiện tạo thành tam giác cân.'
    },
    {
        id: 'd01_c19', topic: 'cd2', subtopic: '2.1. Tiếp tuyến, Tiệm cận & Hình học Đồ thị',
        source: 'Đề 01 - Câu 19 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Đếm số đường thẳng cắt đồ thị hàm phân thức tại các điểm đều có tọa độ nguyên',
        problem: `<p>Cho hàm số $y = \\dfrac{2x^2 - 3x + 3}{x - 1}$ có đồ thị $(C)$. Gọi $S$ là tập hợp các đường thẳng có điểm chung với đồ thị $(C)$ sao cho tất cả các điểm chung của mỗi đường thẳng đó với đồ thị $(C)$ đều có tọa độ là các số nguyên. Tìm số phần tử của tập hợp $S$.</p>`,
        hint: 'Chia đa thức: $y = 2x - 1 + \\frac{2}{x-1}$. Đồ thị $(C)$ có $4$ điểm nguyên ứng với $x - 1 \\in \\{\\pm 1; \\pm 2\\}$, tức là $A(2;5), B(3;6), C(0;-3), D(-1;-4)$. Một đường thẳng cắt hàm bậc 2/bậc 1 tại tối đa 2 điểm, nên mọi đường thẳng đi qua 2 trong 4 điểm nguyên ($C_4^2 = 6$ đường), cộng với 4 đường thẳng đi qua mỗi điểm nguyên và song song với trục $Oy$ ($x = x_0$), cộng các tiếp tuyến tại 4 điểm nguyên.'
    },
    {
        id: 'd04_c01', topic: 'cd2', subtopic: '2.1. Tiếp tuyến, Tiệm cận & Hình học Đồ thị',
        source: 'Đề 04 - Câu 1 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Điểm cực tiểu và tiệm cận xiên của hàm phân thức bậc 2/bậc 1 tạo tam giác cân',
        problem: `<p>Cho hàm số $y = \\dfrac{x^2 - x + 1}{x - 1}$ có đồ thị $(C)$ và điểm $A(3; 1)$. Gọi $B$ là điểm cực tiểu và $d$ là đường tiệm cận xiên của $(C)$. Tìm tọa độ điểm $M$ thuộc $d$ sao cho tam giác $ABM$ cân tại $M$.</p>`,
        hint: 'Ta có $y = x + \\frac{1}{x-1} \\Rightarrow$ Tiệm cận xiên $d: y = x$, điểm cực tiểu $B(2; 3)$. Tham số hóa $M(t; t) \\in d$, giải phương trình $MA^2 = MB^2 \\iff (t-3)^2 + (t-1)^2 = (t-2)^2 + (t-3)^2$ và kiểm tra $M, A, B$ không thẳng hàng.'
    },
    {
        id: 'd06_c19', topic: 'cd2', subtopic: '2.1. Tiếp tuyến, Tiệm cận & Hình học Đồ thị',
        source: 'Đề 06 - Câu 19 & Đề 18 - Câu 19 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Tìm cực trị của hàm số chứa dấu giá trị tuyệt đối (hàm ghép nhánh)',
        problem: `<p>Tìm tất cả các điểm cực trị của hàm số $y = f(x) = x^2 - 2|x - 1| - 3$ (hoặc $y = |x^2 - 3x + 2| + 2x$).</p>`,
        hint: 'Trình bày chuẩn tự luận TP.HCM: Chia khoảng để phá dấu trị tuyệt đối, lập bảng biến thiên và xét sự đổi dấu của đạo hàm trái/phải tại điểm nối $x = 1$ (tại $x=1$ hàm liên tục, đạo hàm đổi dấu nên $x=1$ vẫn là điểm cực trị dù không có đạo hàm tại đó).'
    },
    {
        id: 'd09_c16', topic: 'cd2', subtopic: '2.1. Tiếp tuyến, Tiệm cận & Hình học Đồ thị',
        source: 'Đề 09 - Câu 16 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Đường thẳng cắt hàm phân thức tại A, B tạo với giao điểm 2 tiệm cận tam giác cân',
        problem: `<p>Cho hàm số $y = \\dfrac{2x + 1}{x - 1}$ có đồ thị $(C)$, hai đường tiệm cận của $(C)$ cắt nhau tại $I$. Đường thẳng $d$ cắt đồ thị $(C)$ tại hai điểm phân biệt $A, B$ đều có hoành độ lớn hơn $1$ sao cho tam giác $IAB$ cân tại $I$ và có diện tích bằng $\\dfrac{15}{2}$. Viết phương trình đường thẳng $d$.</p>`,
        hint: 'Giao điểm 2 tiệm cận là $I(1; 2)$. Vì $A, B$ cùng thuộc nhánh phải ($x > 1$) và $\\triangle IAB$ cân tại $I$, đường thẳng $d$ phải vuông góc với đường phân giác $y - 2 = x - 1$, tức là hệ số góc của $d$ bằng $k = -1$ ($d: y = -x + m$).'
    },
    {
        id: 'd12_c23_24', topic: 'cd2', subtopic: '2.1. Tiếp tuyến, Tiệm cận & Hình học Đồ thị',
        source: 'Đề 12 - Câu 23 & Câu 24 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Tiếp tuyến cắt hai trục tọa độ tạo tam giác có đường cao cho trước & Trọng tâm tam giác',
        problem: `<p><strong>[Đề 12 - Câu 23]:</strong> Trong mặt phẳng toạ độ $Oxy$, gọi $(C)$ là đồ thị hàm số $y = \\dfrac{x + 1}{x - 2}$.</p>
        <p class="pl-4">a) Tìm toạ độ điểm $N$ thuộc $(C)$ để $ON = \\sqrt{5}$.</p>
        <p class="pl-4">b) Gọi $M(x_0; y_0)$ là điểm thuộc $(C)$, tiếp tuyến tại $M$ của $(C)$ cắt hai trục toạ độ tại $A$ và $B$. Biết tam giác $OAB$ có độ dài đường cao hạ từ đỉnh $O$ bằng $\\dfrac{3}{\\sqrt{10}}$, tính $x_0 + y_0$.</p>
        <p class="mt-2"><strong>[Đề 12 - Câu 24]:</strong> Gọi $(C_1), (C_2)$ lần lượt là đồ thị các hàm số $y = \\dfrac{2x-1}{x+1}$ và $y = \\dfrac{x+2}{x-1}$. Đường thẳng $d: y = x + m$ ($m \\in (-2; 0)$) cắt $(C_1), (C_2)$ tại $A, B$ và cắt $Ox$ tại $M$, tính $\\dfrac{S_{\\triangle OMA}}{S_{\\triangle OMB}}$. Tìm tọa độ $E \\in (C_1), F \\in (C_2)$ sao cho $G(2; 2)$ là trọng tâm $\\triangle OEF$.</p>`,
        hint: 'Ở Câu 23b: Áp dụng hệ thức lượng trong tam giác vuông $\\triangle OAB$: $\\frac{1}{OH^2} = \\frac{1}{OA^2} + \\frac{1}{OB^2} = \\frac{10}{9}$. Lưu ý điều kiện tiếp tuyến không đi qua gốc tọa độ $O$.'
    },
    {
        id: 'd13_c44', topic: 'cd2', subtopic: '2.1. Tiếp tuyến, Tiệm cận & Hình học Đồ thị',
        source: 'Đề 13 - Câu 44 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Tìm đoạn đường nối ngắn nhất giữa hai nhánh của đồ thị hàm phân thức bậc 2/bậc 1',
        problem: `<p>Một mô hình đồ chơi được thiết kế gồm hai xe chạy trên các đường ray trong đó có hai đường ray là hai nhánh của đồ thị hàm số $(C): y = \\dfrac{x^2 + 2x + 3}{x + 1}$. Người ta thiết kế một đường đi ngắn nhất nối giữa hai nhánh đường ray của $(C)$ để xe có thể di chuyển từ nhánh này sang nhánh kia của đường chạy. Tính độ dài đoạn đường nối ngắn nhất đó.</p>`,
        hint: 'Chia đa thức: $y = x + 1 + \\frac{2}{x+1}$, tâm đối xứng $I(-1; 0)$. Gọi $A(-1 - a; -a - \\frac{2}{a})$ thuộc nhánh trái ($a > 0$) và $B(-1 + b; b + \\frac{2}{b})$ thuộc nhánh phải ($b > 0$). Áp dụng BĐT Cauchy đánh giá $AB^2 = (a+b)^2 + (a+b)^2\\left(1 + \\frac{2}{ab}\\right)^2$, đạt GTNN khi $a = b$.'
    },
    {
        id: 'd16_c41', topic: 'cd2', subtopic: '2.1. Tiếp tuyến, Tiệm cận & Hình học Đồ thị',
        source: 'Đề 16 - Câu 41 & Đề 21 - Câu 42 & Đề 23 - Câu 36', isKey: true, isTuLuan: false, diagram: 'd16_c41',
        title: 'Mô hình hóa bờ hồ/hòn đảo bằng hàm bậc 3 và tìm cây cầu ngắn nhất nối đến đường thẳng',
        problem: `<p>Một khu vực trồng hoa được xây dựng trong khu du lịch sinh thái. Trong mô hình minh họa, nó được giới hạn bởi các trục tọa độ và đồ thị $(C)$ của một hàm số bậc ba $y = ax^3 + bx^2 + cx + d$. Biết rằng đồ thị $(C)$ đi qua điểm $A(0; 8)$, có điểm cực tiểu $B(2; 5,4)$, điểm cực đại $K(5; 6,75)$ và cắt trục hoành tại $H(8; 0)$. Trong khu du lịch sinh thái có một con đường chạy dọc theo đường thẳng $d$ đi qua $(0; 13)$ và $(13; 0)$ (tức $x + y - 13 = 0$). Tìm hoành độ của điểm $M$ thuộc $(C)$ sao cho khoảng cách từ $M$ đến $d$ là nhỏ nhất.</p>`,
        hint: 'Từ $y\'(2) = y\'(5) = 0$ và $y(0) = 8, y(2) = 5,4$, tìm được $f(x) = -0,1x^3 + 1,05x^2 - 3x + 8$. Điểm $M(x_0; f(x_0)) \\in (C)$ với $x_0 \\in [0; 8]$ gần $d: x + y - 13 = 0$ nhất khi tiếp tuyến tại $M$ có hệ số góc $f\'(x_0) = -1$ (loại nghiệm lõm, nhận nghiệm lồi hướng về $d$).'
    },
    {
        id: 'd01_c10', topic: 'cd2', subtopic: '2.2. Ứng dụng đạo hàm giải bài toán Tối ưu thực tế',
        source: 'Đề 01 - Câu 10 & Đề 07 - Câu 22 & Đề 18 - Câu 21 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Tốc độ sinh trưởng của quần thể nấm men / tốc độ lan truyền tin tức đạt cực đại',
        problem: `<p><strong>[Đề 01 - Câu 10]:</strong> Số lượng tế bào của một quần thể nấm men nuôi cấy trong phòng thí nghiệm tại thời điểm $t$ (giờ) được mô hình hóa bằng công thức $P(t) = \\dfrac{120}{1 + 9e^{-0,5t}}$, với $t \\ge 0$. Biết rằng hàm số $P\'(t)$ biểu thị tốc độ sinh trưởng của quần thể tại thời điểm $t$. Tại thời điểm tốc độ sinh trưởng của quần thể lớn nhất, quần thể có bao nhiêu nghìn tế bào?</p>
        <p class="mt-2"><strong>[Đề 18 - Câu 21 - Tự luận]:</strong> Sự lan truyền của một tin tức trên mạng xã hội được mô hình hoá bằng hàm số $N(t) = \\dfrac{M}{1 + Ae^{-kt}}$ ($t \\ge 0$ tính bằng giờ). Biết tại thời điểm ban đầu ($t = 0$), tin tức đã tiếp cận được $10$ nghìn người, giới hạn tối đa $M = 500$ nghìn người và tốc độ lan truyền ban đầu là $N\'(0) = 24,5$ nghìn người/giờ. Tính số lượng người đã tiếp cận tin tức tại thời điểm tốc độ lan truyền tin tức đạt tối đa.</p>`,
        hint: 'Tính chất vàng của hàm Logistic $P(t) = \\frac{M}{1 + A e^{-kt}}$: Tốc độ tăng trưởng $P\'(t)$ luôn đạt giá trị lớn nhất tại điểm uốn $P\'\'(t) = 0 \\iff A e^{-kt} = 1$, tức là khi số lượng quần thể đạt ĐÚNG MỘT NỬA sức chứa tối đa: $P(t) = \\frac{M}{2}$! Khi trình bày tự luận, hãy tính $P\'(t)$ rồi dùng BĐT Cauchy cho mẫu số $\\left(\\sqrt{A}e^{-kt/2} + \\frac{1}{\\sqrt{A}}e^{kt/2}\\right)^2 \\ge 4$ để chứng minh cực gọn!'
    },
    {
        id: 'd01_c18', topic: 'cd2', subtopic: '2.2. Ứng dụng đạo hàm giải bài toán Tối ưu thực tế',
        source: 'Đề 01 - Câu 18 (Tự luận)', isKey: true, isTuLuan: true, diagram: 'd01_c18',
        title: 'Tối ưu chi phí làm cầu gỗ và lối đi ven hồ hình bán nguyệt',
        problem: `<p>Một hồ nước có dạng nửa hình tròn đường kính $AB$ bằng $100$ mét ($R = 50\\text{ m}$). Người ta dự định thiết kế một đường đi từ vị trí $A$ qua vị trí $M$ (trên cung tròn) và đến vị trí $B$ gồm hai phần:</p>
        <p class="pl-4">- Phần I: Cầu gỗ nối thẳng từ vị trí $A$ đến vị trí $M$ với giá thi công $2$ triệu đồng/m.</p>
        <p class="pl-4">- Phần II: Lối đi ven bờ hồ theo cung tròn $\\overset{\\frown}{MB}$ từ vị trí $M$ đến vị trí $B$ với giá thi công $1$ triệu đồng/m.</p>
        <p>Nhà thầu đã nhận thi công trọn gói công trình này với giá $250$ triệu đồng. Với báo giá như trên, lợi nhuận tối thiểu mà nhà thầu có thể nhận được khi thực hiện công trình này là bao nhiêu triệu đồng?</p>`,
        hint: 'Lợi nhuận tối thiểu ứng với chi phí thi công lớn nhất! Đặt góc $\\widehat{MOB} = x \\in [0; \\pi]$ (rad). Độ dài cung $\\overset{\\frown}{MB} = 50x$ (m) và dây cung $AM = 2R\\cos\\frac{x}{2} = 100\\cos\\frac{x}{2}$ (m). Hàm chi phí $C(x) = 200\\cos\\frac{x}{2} + 50x$. Đạo hàm $C\'(x) = -100\\sin\\frac{x}{2} + 50 = 0 \\iff x = \\frac{\\pi}{3}$. Khi đó $C_{\\max} = 100\\sqrt{3} + \\frac{50\\pi}{3} \\approx 225,56$ triệu đồng.'
    },
    {
        id: 'd03_p1_c06', topic: 'cd2', subtopic: '2.2. Ứng dụng đạo hàm giải bài toán Tối ưu thực tế',
        source: 'Đề 03 - Câu 6 & Đề 18 - Câu 20 (Tự luận)', isKey: false, isTuLuan: true, diagram: 'd03_c06_mang',
        title: 'Gấp tấm tôn làm máng xối nước mưa có mặt cắt hình thang cân lớn nhất',
        problem: `<p><strong>[Đề 03 - Câu 6]:</strong> Máng xối nước mưa của một mái nhà được làm bằng tấm tôn hình chữ nhật có chiều rộng $60\\text{ cm}$. Hai mép của máng tôn được gấp lên một góc $\\alpha$ ($0^\\circ < \\alpha < 90^\\circ$) để tạo ra máng xối có mặt cắt gồm ba đoạn thẳng dài $20\\text{ cm}$ như hình dưới đây. Diện tích mặt cắt nói trên lớn nhất khi góc $\\alpha$ bằng bao nhiêu độ?</p>
        <p class="mt-2"><strong>[Đề 18 - Câu 20 - Tự luận]:</strong> Một máng xối nước mưa được làm bằng một miếng nhôm rộng $55\\text{ cm}$. Sau khi đánh dấu chiều dài $10\\text{ cm}$ từ mỗi cạnh, miếng nhôm được gấp lên một góc $\\theta$ ($0 < \\theta < \\dfrac{\\pi}{2}$). Tìm $\\cos\\theta$ để diện tích $S$ của mặt cắt ngang của máng đạt giá trị lớn nhất.</p>`,
        hint: 'Chiều cao hình thang $h = a\\sin\\theta$, đáy nhỏ $b$, đáy lớn $B = b + 2a\\cos\\theta$. Diện tích $S(\\theta) = (b + a\\cos\\theta)a\\sin\\theta$. Đạo hàm $S\'(\\theta) = a[b\\cos\\theta + a(2\\cos^2\\theta - 1)] = 0$. Với $a = b = 20$ thì $2\\cos^2\\alpha + \\cos\\alpha - 1 = 0 \\iff \\cos\\alpha = \\frac{1}{2} \\iff \\alpha = 60^\\circ$.'
    },
    {
        id: 'd04_c02', topic: 'cd2', subtopic: '2.2. Ứng dụng đạo hàm giải bài toán Tối ưu thực tế',
        source: 'Đề 04 - Câu 2 & Đề 06 - Câu 20 (Tự luận)', isKey: false, isTuLuan: true,
        title: 'Tối ưu vận tốc xe tải / tàu thủy để tổng chi phí nhiên liệu và lương tài xế nhỏ nhất',
        problem: `<p><strong>[Đề 04 - Câu 2]:</strong> Công ty X cần vận chuyển hàng đến một địa điểm cách công ty $100$ dặm. Chi phí trên mỗi chuyến hàng mà công ty phải trả bao gồm chi phí nhiên liệu và chi phí thuê tài xế. Khi xe chở hàng di chuyển với tốc độ $v$ dặm/giờ ($0 < v \\le 50$) thì chi phí nhiên liệu trên mỗi dặm đường được cho bởi công thức $C(v) = \\dfrac{1}{200}(v^2 + 3600)$ (USD/dặm). Ngoài ra, giá thuê tài xế là $16$ USD mỗi giờ lái xe. Hỏi chi phí nhỏ nhất mà công ty đó phải trả trên mỗi chuyến hàng là bao nhiêu USD?</p>`,
        hint: 'Thời gian đi hết $100$ dặm là $t = \\frac{100}{v}$ (giờ). Tổng chi phí chuyến hàng: $T(v) = 100 \\cdot \\frac{1}{200}(v^2 + 3600) + 16 \\cdot \\frac{100}{v} = \\frac{1}{2}v^2 + \\frac{1600}{v} + 1800$. Khảo sát hàm $T(v)$ trên $(0; 50]$: $T\'(v) = v - \\frac{1600}{v^2} > 0$?... Lưu ý đề cho đơn vị và hệ số để tìm điểm cực tiểu.'
    },
    {
        id: 'd06_c22', topic: 'cd2', subtopic: '2.2. Ứng dụng đạo hàm giải bài toán Tối ưu thực tế',
        source: 'Đề 06 - Câu 22 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Phân bổ 100 thiết bị cứu hỏa cho 2 nhà máy để tổng thiệt hại hàm mũ nhỏ nhất',
        problem: `<p>Một doanh nghiệp cần xây dựng phương án phân bổ $100$ thiết bị cứu hỏa lắp đặt cho hai nhà máy A và B. Giả định rằng khi cả hai nhà máy cùng xảy ra hỏa hoạn, tổng thiệt hại sau khoảng thời gian $t$ giờ đám cháy xảy ra ở hai địa điểm lần lượt được mô hình hóa bởi công thức: ở nhà máy A là $f(t) = 2^{t}$ (tỉ đồng), ở nhà máy B là $g(t) = 4^{t-1}$ (tỉ đồng). Giả sử rằng thời gian để dập tắt đám cháy ở mỗi nhà máy tỉ lệ nghịch với số thiết bị cứu hỏa được lắp đặt. Trong trường hợp lắp đặt mỗi nhà máy $50$ thiết bị cứu hỏa thì thời gian dập tắt là $2$ giờ ở mỗi nhà máy. Hỏi tổng thiệt hại ở cả hai nhà máy nhỏ nhất là bao nhiêu tỉ đồng?</p>`,
        hint: 'Vì $t$ tỉ lệ nghịch với số thiết bị $x$ và $x=50 \\Rightarrow t=2$, ta có $t_A = \\frac{100}{x}$ và $t_B = \\frac{100}{100-x}$. Đặt $t_A = u > 1$, khi đó $\\frac{1}{t_A} + \\frac{1}{t_B} = 1 \\implies t_B = \\frac{u}{u-1}$. Hàm tổng thiệt hại $S = 2^u + 4^{\\frac{1}{u-1}}$, dùng BĐT Cauchy hoặc đạo hàm tìm GTNN.'
    },
    {
        id: 'd09_c18', topic: 'cd2', subtopic: '2.2. Ứng dụng đạo hàm giải bài toán Tối ưu thực tế',
        source: 'Đề 09 - Câu 18 (Tự luận) & Đề 18 - Câu 18', isKey: true, isTuLuan: true, diagram: 'd09_c18',
        title: 'Bài toán cực trị góc nhìn bức tranh / đặt trạm quan sát có góc nhìn lớn nhất',
        problem: `<p><strong>[Đề 09 - Câu 18 - Tự luận]:</strong> Giả sử đường cao tốc giới hạn hai bên bởi hai đường thẳng song song $d_1, d_2$ cách nhau $60\\text{ m}$, phía bên $d_1$ có khu chung cư $A$ cách $d_1$ là $40\\text{ m}$, phía bên $d_2$ có khu chung cư $B$ cách $d_2$ là $90\\text{ m}$, khoảng cách giữa hai hình chiếu $H, K$ của $A, B$ lên $d_1, d_2$ là $HK = 260\\text{ m}$. Người ta xây dựng một cây cầu vượt $EF$ vuông góc với cao tốc ($E \\in d_1, F \\in d_2$) sao cho tổng quãng đường $AE + EF + FB$ ngắn nhất. Trên đoạn $AH$ đặt trạm quan sát $M$ sao cho góc $\\widehat{AME}$ lớn nhất; trên đoạn $BK$ đặt trạm quan sát $N$ sao cho góc $\\widehat{BNF}$ lớn nhất. Tính khoảng cách $MH$ và $NK$.</p>
        <p class="mt-2"><strong>[Đề 18 - Câu 18]:</strong> Một bức tranh có chiều cao $BC = 50\\text{ cm}$ được treo trên bức tường thẳng đứng. Mép dưới $B$ của bức tranh cách tầm mắt $A$ của người quan sát một khoảng $AB = 40\\text{ cm}$. Hỏi người đó cần đứng cách tường một khoảng $OA$ bao nhiêu $\\text{cm}$ để góc nhìn bức tranh $\\alpha = \\widehat{BOC}$ là lớn nhất?</p>`,
        hint: 'Công thức chuẩn cho bài toán cực trị góc nhìn (Regiomontanus): Nếu đoạn thẳng $BC$ nằm trên đường thẳng vuông góc tại $A$ với $AB = b, AC = c$ ($c > b$), điểm $O$ cách $A$ một khoảng $x$ có góc nhìn $\\widehat{BOC}$ lớn nhất khi và chỉ khi $x = \\sqrt{b \\cdot c}$ (chứng minh bằng đạo hàm hàm $\\tan\\alpha = \\frac{(c-b)x}{x^2 + bc}$ hoặc BĐT Cauchy). Với Đề 18 Câu 18: $OA = \\sqrt{40 \\cdot 90} = 60\\text{ cm}$.'
    },
    {
        id: 'd10_c02', topic: 'cd2', subtopic: '2.2. Ứng dụng đạo hàm giải bài toán Tối ưu thực tế',
        source: 'Đề 10 - Câu 2 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Mô hình nồng độ thuốc kháng sinh trong máu C(t) = A.t.e^(-kt)',
        problem: `<p>Một công ty dược phẩm đang trong giai đoạn cuối của việc phân tích một loại thuốc kháng sinh mới. Từ các thử nghiệm lâm sàng, nồng độ thuốc trong máu của bệnh nhân tại thời điểm $t$ giờ kể từ khi bắt đầu uống thuốc tuân theo mô hình $C(t) = A \\cdot t \\cdot e^{-kt}$ ($t \\ge 0$), với $A, k$ là các hằng số dương. Nồng độ thuốc trong máu của bệnh nhân lớn nhất bằng $\\dfrac{4}{e}\\text{ (mg/l)}$ tại thời điểm chính xác là $2$ giờ kể từ khi bắt đầu uống thuốc. Biết rằng để thuốc phát huy tác dụng kháng khuẩn thì nồng độ của nó trong máu phải được duy trì ở ngưỡng tối thiểu là $\\dfrac{4}{e^2}\\text{ (mg/l)}$. Hỏi với các điều kiện trên thì thuốc phát huy tác dụng kháng khuẩn từ thời điểm nào đến thời điểm nào?</p>`,
        hint: 'Tính $C\'(t) = A e^{-kt}(1 - kt)$. Đạt GTLN tại $t = 2 \\implies k = \\frac{1}{2}$. Thay $C(2) = \\frac{4}{e} \\implies 2A e^{-1} = \\frac{4}{e} \\implies A = 2$. Vậy $C(t) = 2t e^{-t/2}$. Giải bất phương trình $2t e^{-t/2} \\ge \\frac{4}{e^2}$ trên $[0; +\\infty)$ để tìm khoảng thời gian.'
    },
    {
        id: 'd20_c46', topic: 'cd2', subtopic: '2.2. Ứng dụng đạo hàm giải bài toán Tối ưu thực tế',
        source: 'Đề 20 - Câu 46 & Đề 27 - Câu 31', isKey: false, isTuLuan: false,
        title: 'Con đường / Chiếc thang ngắn nhất đi qua điểm cố định chắn ngang góc vuông',
        problem: `<p>Trên một đoạn đường giao thông có hai con đường vuông góc với nhau tại điểm $O$. Một địa danh lịch sử có vị trí đặt tại $M$, vị trí $M$ cách đường $OE$ là $8\\text{ km}$ và cách đường $OF$ là $1\\text{ km}$. Người ta muốn làm một đoạn đường thẳng $AB$ ($A \\in OE, B \\in OF$) đi qua vị trí điểm $M$ sao cho chi phí thấp nhất. Biết chi phí làm $1\\text{ km}$ đường là $500$ triệu đồng. Hỏi chi phí thấp nhất để hoàn thành con đường đó bằng bao nhiêu triệu đồng?</p>`,
        hint: 'Đặt góc $\\widehat{OBA} = \\alpha \\in (0; \\frac{\\pi}{2})$. Khi đó $AB = MB + MA = \\frac{1}{\\sin\\alpha} + \\frac{8}{\\cos\\alpha}$. Đạo hàm $f\'(\\alpha) = -\\frac{\\cos\\alpha}{\\sin^2\\alpha} + \\frac{8\\sin\\alpha}{\\cos^2\\alpha} = 0 \\iff \\tan\\alpha = \\frac{1}{2}$. Độ dài ngắn nhất $AB_{\\min} = (1^{2/3} + 8^{2/3})^{3/2} = 5\\sqrt{5}\\text{ km}$.'
    },
    {
        id: 'qn27_c16_18', topic: 'cd2', subtopic: '2.1. Tiếp tuyến, Tiệm cận & Hình học Đồ thị',
        source: 'Đề Cụm 5 Quảng Ninh 2026-2027 - Câu 16 & Câu 18 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Khoảng cách lớn nhất đến đường thẳng qua 2 điểm cực trị & Lộ trình cứu hộ tối ưu qua 3 vùng vận tốc',
        problem: `<p><strong>1. [Câu 16 - Tự luận]:</strong> Tìm tất cả giá trị của tham số $m$ để đồ thị hàm số $y = mx^3 - 3mx^2 + (2m + 1)x + 3 - m$ $(C_m)$ có hai điểm cực trị và khoảng cách từ điểm $I\\left(\\dfrac{1}{2}; 4\\right)$ đến đường thẳng đi qua hai điểm cực trị của $(C_m)$ là lớn nhất.</p>
        <p class="mt-2"><strong>2. [Câu 18 - Tự luận]:</strong> Trong một đợt diễn tập cứu hộ khẩn cấp, một đội kiểm lâm cần lập phương án di chuyển nhanh nhất từ trạm gác $A$ đến vị trí tập kết $B$. Khu vực địa hình được mô hình hóa là một dải đất hình chữ nhật $ABCD$ với chiều dài $AB = 120\\text{ km}$ và chiều rộng $AD = 25\\text{ km}$. Vận tốc di chuyển của xe địa hình phụ thuộc vào từng khu vực: nếu đi dọc theo cạnh $AB$ thì vận tốc tối đa chỉ đạt $20\\text{ km/h}$, đi dọc theo tuyến đường tránh trên cạnh $CD$ là $60\\text{ km/h}$, còn nếu đi xuyên qua vùng đồng cỏ bên trong khu đất thì vận tốc trung bình đạt $30\\text{ km/h}$. Hãy thiết lập lộ trình di chuyển từ $A$ đến $B$ sao cho tổng thời gian đi đường là ít nhất và tính thời gian tối thiểu đó.</p>`,
        hint: '1) Chia $y$ cho $y\'$ được đường thẳng qua 2 cực trị $\\Delta: (2-2m)x - 3y + 10 - m = 0$, luôn đi qua điểm cố định $K(-\\frac{1}{2}; 3)$. Do đó $d(I, \\Delta) \\le IK = \\sqrt{2}$, dấu bằng khi $\\Delta \\perp IK \\iff m = \\frac{5}{2}$. 2) Gọi $M, N \\in CD$ với $DM = x, CN = y$, tổng thời gian $T = \\frac{\\sqrt{x^2+625} + \\sqrt{y^2+625}}{30} + \\frac{120-x-y}{60}$, khảo sát hàm 1 biến tìm được $x = y = \\frac{25\\sqrt{3}}{3}\\text{ km}$ và $T_{\\min} = 2 + \\frac{5\\sqrt{3}}{6} \\approx 3,44$ giờ.'
    },
    {
        id: 'hue27_tl_c1_c4', topic: 'cd2', subtopic: '2.1. Tiếp tuyến, Tiệm cận & Hình học Đồ thị',
        source: 'Đề Chính Thức TP. Huế 2026-2027 - Tự luận Câu 1 & Câu 4', isKey: true, isTuLuan: true,
        title: 'Cực trị khoảng cách giữa hai đồ thị гиперbol y = 1/x và y = 4/x & Tối ưu thời điểm thu hoạch cá',
        problem: `<p><strong>1. [Đề TP. Huế 2026-2027 - Câu 4 Tự luận]:</strong> Cho hàm số $y = \\dfrac{1}{x}$ có đồ thị là $(C_1)$ và hàm số $y = \\dfrac{4}{x}$ có đồ thị là $(C_2)$.</p>
        <p class="pl-4">a) Gọi $A$ là điểm thuộc đồ thị $(C_1)$ có hoành độ bằng $1$. Xác định tọa độ điểm $B$ thuộc đồ thị $(C_2)$ sao cho độ dài $AB$ đạt giá trị nhỏ nhất.</p>
        <p class="pl-4">b) Lấy $M$ là điểm bất kỳ thuộc đồ thị $(C_1)$ có hoành độ là $a$ ($a > 1$), gọi $N$ thuộc đồ thị $(C_2)$ sao cho $MN$ đạt giá trị nhỏ nhất. Chứng minh rằng $MN < AB$.</p>
        <p class="mt-2"><strong>2. [Đề TP. Huế 2026-2027 - Câu 1 Tự luận]:</strong> Sau $t$ tuần kể từ khi thả $5000$ con cá giống vào ao, khối lượng trung bình mỗi con cá là $w(t) = \\dfrac{4 + t - 0,02t^2}{100}\\text{ (kg)}$ ($0 \\le t \\le 15$) và số lượng cá còn sống là $P(t) = \\dfrac{5000}{t + 10}$ (con). Hỏi sau bao nhiêu tuần thì tổng sản lượng cá thu hoạch được đạt giá trị lớn nhất?</p>`,
        hint: '1a) Với $A(1; 1)$ và $B(b; \\frac{4}{b})$, ta có $AB^2 = (b-1)^2 + (\\frac{4}{b}-1)^2 = (b + \\frac{4}{b} - 1)^2 - 6 \\ge (4-1)^2 - 6 = 3$? Cẩn thận: $(b-1)^2 + (\\frac{4}{b}-1)^2 = b^2 + \\frac{16}{b^2} - 2(b + \\frac{4}{b}) + 2 = (b + \\frac{4}{b})^2 - 2(b + \\frac{4}{b}) - 6$. Đặt $u = b + \\frac{4}{b} \\ge 4 \\implies f(u) = u^2 - 2u - 6 \\ge 2$ tại $b = 2 \\implies B(2; 2), AB_{\\min} = \\sqrt{2}$. 1b) Với $M(a; \\frac{1}{a})$ ($a > 1$), chọn điểm $N_0 \\in (C_2)$ sao cho $\\overrightarrow{MN_0}$ vuông góc đường phân giác hoặc chọn $x_N = a + 1$ để đánh giá $MN \\le MN_0 < \\sqrt{2} = AB$.'
    },
    {
        id: 'bn27_dao_beboi', topic: 'cd2', subtopic: '2.2. Ứng dụng đạo hàm giải bài toán Tối ưu thực tế',
        source: 'Đề Cụm Bắc Ninh 2026-2027 - Câu 6 (Đảo nửa tròn) & Câu 1 (Tốc độ dâng nước bể bơi)', isKey: true, isTuLuan: true, diagram: 'bn27_dao',
        title: 'Thiết kế cầu gỗ tiếp tuyến ra đảo bán nguyệt ngắn nhất & Tốc độ dâng mực nước bể bơi đáy dốc',
        problem: `<p><strong>1.</strong> Một hồ chứa có một đảo nhỏ hình nửa đường tròn bán kính $1$ (trăm mét), tâm là $C$, và đường kính $MN$ song song với mặt đập. Trên mặt đập có điểm $A$ thỏa mãn $AC \\perp MN$ và $AC = 3$ (trăm mét). Để thuận tiện cho du khách ra đảo ngắm cảnh, người ta dự định xây ba đoạn lối đi $AB, BD, BE$ ($B$ nằm trên đoạn $AC$; $BD, BE$ là các tiếp tuyến của đường tròn tâm $C$ tại tiếp điểm $D, E$). Ngoài ra, trên đảo nửa tròn còn xây thêm các lối đi theo cung $\\overset{\\frown}{ME}$, cung $\\overset{\\frown}{ND}$ và đoạn thẳng $MN$. Cần xây tổng chiều dài lối đi nhỏ nhất là bao nhiêu mét (làm tròn đến hàng đơn vị)?</p>
        <p class="mt-2"><strong>2.</strong> Bể bơi có chiều rộng không đổi $8\\text{ m}$, dọc theo chiều dài $26\\text{ m}$ chia làm 3 khu: Khu I (dài $10\\text{ m}$, sâu $2\\text{ m}$), Khu II (dài $8\\text{ m}$, sâu $1,2\\text{ m}$), Khu trung gian (dài $8\\text{ m}$, đáy phẳng dốc nối từ đáy Khu I lên đáy Khu II). Người ta bơm nước vào bể rỗng với lưu lượng không đổi $2\\text{ m}^3/\\text{phút}$. Tính tốc độ dâng của mực nước (theo $\\text{cm/phút}$) tại thời điểm mực nước cách đáy Khu I là $0,5\\text{ m}$.</p>`,
        hint: '1) Đặt góc $\\widehat{BCD} = \\theta \\in (0; \\arccos\\frac{1}{3}]$. Khi đó $BC = \\frac{1}{\\cos\\theta} \\implies AB = 3 - \\frac{1}{\\cos\\theta}$, tiếp tuyến $BD = BE = \\tan\\theta$, hai cung $\\overset{\\frown}{ME} = \\overset{\\frown}{ND} = \\frac{\\pi}{2} - \\theta$, và $MN = 2$. Tổng chiều dài $L(\\theta) = 5 + \\pi - \\frac{1}{\\cos\\theta} + 2\\tan\\theta - 2\\theta$, đạo hàm tìm GTNN tại $\\sin\\theta = \\frac{1}{2} \\iff \\theta = \\frac{\\pi}{6} \\implies L_{\\min} = 5 + \\frac{2\\pi}{3} \\approx 7,0943$ trăm mét $= 709\\text{ m}$! 2) Khi nước sâu $h = 0,5\\text{ m} < 0,8\\text{ m}$, mặt thoáng của nước là hình chữ nhật rộng $8\\text{ m}$, dài $10 + 10h\\text{ (m)}$. Tại $h = 0,5\\text{ m}$, diện tích mặt thoáng $S(0,5) = 8 \\times (10 + 5) = 120\\text{ m}^2 \\implies h\'(t) = \\frac{V\'}{S} = \\frac{2}{120}\\text{ m/phút} \\approx 1,67\\text{ cm/phút}$.'
    },
    {
        id: 'na27_tl_c2_tn_c4', topic: 'cd2', subtopic: '2.2. Ứng dụng đạo hàm giải bài toán Tối ưu thực tế',
        source: 'Đề Sở Nghệ An 2026-2027 (Câu II Tự luận) & Cụm Tây Nam Nghệ An (Câu 2, 4 Tự luận)', isKey: true, isTuLuan: true,
        title: 'Tối ưu chỉ số hiệu quả vốn phần mềm H(x) = L(x)/K(x), Gò hình trụ từ Elip & Tối ưu mức phạt công nhân',
        problem: `<p><strong>1. [Sở Nghệ An 2026-2027 - Câu II Tự luận]:</strong> Một doanh nghiệp cung cấp phần mềm theo hình thức thuê bao hàng tháng. Nếu có $x$ nghìn khách hàng đăng ký ($15 \\le x \\le 30$) thì mức giá mỗi thuê bao là $p(x) = 500 - 10x$ (nghìn đồng/tháng). Nền tảng thanh toán giữ lại $5\\%$ doanh thu. Tổng chi phí vận hành là $C(x) = 500 + 20x + 0,5x^2$ (triệu đồng) và lượng vốn hoạt động cần thiết là $K(x) = 1000 + 20x$ (triệu đồng). Gọi $L(x)$ là lợi nhuận hàng tháng và $H(x) = \\dfrac{L(x)}{K(x)}$ là chỉ số hiệu quả sử dụng vốn. Doanh nghiệp nên đặt giá thuê bao là bao nhiêu nghìn đồng (biết giá thuê bao chỉ chọn theo bội của $5$ nghìn đồng) để $H(x)$ lớn nhất?</p>
        <p class="mt-2"><strong>2. [Tây Nam Nghệ An 2026-2027 - Câu 4 Tự luận]:</strong> Giám đốc công ty quy định nếu mỗi công nhân nộp phạt $x$ nghìn đồng ($60 \\le x \\le 300$) khi vi phạm lần thứ nhất và nộp phạt $(x - 20)$ nghìn đồng khi vi phạm lần thứ hai thì tỉ lệ công nhân vi phạm đúng 1 lần là $t_1 = \\dfrac{36}{x+10}$ và đúng 2 lần là $t_2 = \\dfrac{4}{x-30}$ trên tổng số $N = 800$ công nhân. Tìm tổng số tiền nộp phạt ít nhất trong một tháng.</p>`,
        hint: '1) Doanh thu thực nhận sau khi trừ $5\\%$ phí nền tảng là $0,95 \\cdot x(500 - 10x) = 475x - 9,5x^2$ (triệu đồng). Suy ra $L(x) = -10x^2 + 455x - 500$ và $H(x) = \\frac{-10x^2 + 455x - 500}{20(x + 50)}$. Khảo sát $H(x)$ trên $[15; 30]$ và kiểm tra điều kiện $p(x) = 500 - 10x$ chia hết cho $5$. 2) Công nhân vi phạm 2 lần phải nộp cả lần 1 và lần 2 tức $(2x - 20)$ nghìn đồng! Tổng tiền phạt: $F(x) = 800\\left[\\frac{36x}{x+10} + \\frac{4(2x-20)}{x-30}\\right]$.'
    },
    {
        id: 'th27_hinhvuong_captreo', topic: 'cd2', subtopic: '2.1. Tiếp tuyến, Tiệm cận & Hình học Đồ thị',
        source: 'Đề KSCL Cụm Thanh Hóa 2026-2027 - Phần I Câu 3 & Phần III Câu 4 (Chuyển Tự luận)', isKey: true, isTuLuan: true, diagram: 'th27_captreo',
        title: 'Hình vuông MNPQ nhỏ nhất có 2 đỉnh thuộc 2 nhánh đồ thị phân thức & Tìm tâm đối xứng tuyến cáp treo bậc ba',
        problem: `<p><strong>1.</strong> Cho hàm số $y = \\dfrac{x^2 - x + 1}{x + 1}$ có đồ thị $(C)$. Gọi $MNPQ$ là hình vuông có tâm $I$ là giao điểm của hai đường tiệm cận của $(C)$ và hai đỉnh đối diện $M, P$ lần lượt nằm trên hai nhánh khác nhau của đồ thị $(C)$. Tìm giá trị nhỏ nhất của diện tích hình vuông $MNPQ$.</p>
        <p class="mt-2"><strong>2.</strong> Trong mặt phẳng tọa độ $Oxy$ (mỗi đơn vị ứng với $1\\text{ km}$), một tuyến đường cáp treo $L$ được mô phỏng bởi đồ thị hàm số bậc ba $y = f(x)$ cắt trục tung tại điểm $(0; 4)$. Hai trạm xuất phát đặt tại $A(-1; 2)$ và $B(4; 2)$ thuộc $L$, trạm trung chuyển trung tâm ở gốc tọa độ $O(0; 0)$. Một trạm kỹ thuật $M$ nằm trên tuyến cáp treo $L$ sao cho tia $OM$ là tia phân giác trong của góc $\\widehat{AOB}$ và thỏa mãn hệ thức $\\dfrac{\\sqrt{2}}{OM} = \\dfrac{1}{OA} + \\dfrac{1}{OB}$. Xác định hàm số $y = f(x)$ và tính khoảng cách từ trạm trung tâm $O$ đến tâm đối xứng $I$ của tuyến cáp treo $L$.</p>`,
        hint: '1) Chia đa thức: $y = x - 2 + \\frac{3}{x+1}$, giao điểm 2 tiệm cận là tâm đối xứng $I(-1; -3)$. Với $M(a; a - 2 + \\frac{3}{a+1})$ ($a > -1$), đặt $t = a + 1 > 0 \\implies IM^2 = t^2 + (t + \\frac{3}{t})^2 = 2t^2 + \\frac{9}{t^2} + 6 \\ge 6\\sqrt{2} + 6$. Vì $I$ là tâm hình vuông nên $S_{MNPQ} = 2 IM^2 \\ge 12(\\sqrt{2} + 1)$. 2) Nhận xét $\\overrightarrow{OA} \\cdot \\overrightarrow{OB} = -4 + 4 = 0 \\implies \\triangle OAB$ vuông tại $O$, do đó hệ thức $\\frac{\\sqrt{2}}{OM} = \\frac{1}{OA} + \\frac{1}{OB}$ chứng tỏ $M$ chính là giao điểm của phân giác góc $O$ với đoạn thẳng $AB$! Suy ra $\\frac{MA}{MB} = \\frac{OA}{OB} = \\frac{1}{2} \\implies M(\\frac{2}{3}; 2)$. Vì $A, M, B$ cùng có tung độ bằng $2$ nên $f(x) - 2 = k(x+1)(x - \\frac{2}{3})(x - 4)$, thay $f(0) = 4 \\implies k = \\frac{3}{4}$.'
    },
    {
        id: 'hh27_hoboi_thue', topic: 'cd2', subtopic: '2.2. Ứng dụng đạo hàm giải bài toán Tối ưu thực tế',
        source: 'Đề KSCL Cụm Hoằng Hóa Lần 1 & Lần 2 (2026-2027) - Phần II & Phần III (Chuyển Tự luận)', isKey: true, isTuLuan: true, diagram: 'hh27_hoboi',
        title: 'Thiết kế thang lên xuống hồ bơi bậc ba gần lối đi nhất & Bài toán tối ưu thuế sản lượng của Nhà nước',
        problem: `<p><strong>1. [Đề Hoằng Hóa Lần 2 - Câu 1 Phần II]:</strong> Ông An có một mảnh đất hình vuông $ABCD$ cạnh $AB = 12\\text{ m}$. Ông làm một hồ bơi dạng hình thang cong (phần tô đậm) và một lối đi là đoạn thẳng $HB$. Đặt hệ trục toạ độ $Oxy$ có gốc tại $A(0;0)$, tia $Ax \\equiv AB$, tia $Ay \\equiv AD$ (đơn vị $1\\text{ m}$), đường cong $EFIG$ là một phần đồ thị hàm số bậc ba $y = f(x)$ có $F$ là điểm cực tiểu và $I$ là điểm cực đại. Biết $CH = DE = GB = 3\\text{ m}$ và các điểm $F, I$ cách cạnh $AD$ lần lượt là $2\\text{ m}$ và $6\\text{ m}$.</p>
        <p class="pl-4">a) Xác định phương trình đường thẳng $HB$ và hàm số bậc ba $y = f(x)$.</p>
        <p class="pl-4">b) Ông An cần đặt một cái thang lên xuống hồ bơi tại một điểm $M$ trên đường cong $EFIG$ sao cho khoảng cách từ $M$ đến lối đi $HB$ là ngắn nhất. Tính khoảng cách ngắn nhất đó.</p>
        <p class="mt-2"><strong>2. [Đề Thanh Hóa Lần 1 - Câu 5 Phần II]:</strong> Một doanh nghiệp độc quyền sản xuất một mặt hàng có hàm tổng doanh thu $f(x) = -2x^2 + 55x$ (triệu đồng) và hàm tổng chi phí $g(x) = x^3 - 5x^2 + 10x + 6$ (triệu đồng), với $x \\in (0; 6)$ là sản lượng (tính bằng trăm đơn vị sản phẩm). Giả sử Nhà nước đánh mức thuế sản lượng $t$ (triệu đồng/trăm sản phẩm) trên số sản phẩm bán được. Hãy xác định mức thuế $t$ và sản lượng $x$ để doanh nghiệp đạt lợi nhuận sau thuế lớn nhất, đồng thời Nhà nước thu được tổng tiền thuế $T = t \\cdot x$ lớn nhất.</p>`,
        hint: '1) $B(12;0), H(9;12) \\implies HB: 4x + y - 48 = 0$. Vì $x_F = 2, x_I = 6$ là hai cực trị nên $f\'(x) = a(x-2)(x-6)$, kết hợp $f(0) = 9$ (điểm $E(0;9)$) và $f(9) = 0$ (điểm $G(9;0)$) suy ra $f(x) = -\\frac{1}{9}x^3 + \\frac{4}{3}x^2 - 4x + 9$. Giải $f\'(x_0) = -4 \\implies x_0 = 8 \\implies M(8; \\frac{49}{9})$ và $d_{\\min} = \\frac{125}{9\\sqrt{17}} \\approx 2,56\\text{ m}$. 2) Lợi nhuận sau thuế của doanh nghiệp: $H(x) = f(x) - g(x) - tx = -x^3 + 3x^2 + (45 - t)x - 6$. Doanh nghiệp tối ưu tại $H\'(x) = 0 \\iff t = -3x^2 + 6x + 45$. Khi đó tổng tiền thuế Nhà nước thu được là $T(x) = tx = -3x^3 + 6x^2 + 45x$, đạt GTLN tại $T\'(x) = -9x^2 + 12x + 45 = 0 \\iff x = 3$ (tức $300$ sản phẩm) và $T_{\\max} = 108$ triệu đồng.'
    },
    {
        id: 'vdc_tieptuyen_tichkc', topic: 'cd2', subtopic: '2.1. Tiếp tuyến, Tiệm cận & Hình học Đồ thị',
        source: 'Ngân hàng VD-VDC - Chương III Câu 1322, 1339, 1341 (Chuyển Tự luận)', isKey: true, isTuLuan: true,
        title: 'Tính chất bất biến của tiếp tuyến hàm phân thức bậc 2/bậc 1 & Cực trị khoảng cách đến dây cung song song',
        problem: `<p><strong>1.</strong> Cho hàm số $f(x) = \\dfrac{-x^2 + x - 2}{x + 1}$ có đồ thị $(C)$.</p>
        <p class="pl-4">a) Tìm tọa độ tâm đối xứng $I$ của $(C)$ và chứng minh rằng mọi tiếp tuyến của $(C)$ tại điểm $M \\in (C)$ đều cắt hai đường tiệm cận tại hai điểm $A, B$ sao cho $M$ là trung điểm của $AB$ và diện tích tam giác $IAB$ không đổi.</p>
        <p class="pl-4">b) Tìm độ dài ngắn nhất của đoạn thẳng $AB$ nối hai đường tiệm cận nói trên.</p>
        <p class="mt-2"><strong>2.</strong> Cho hàm số $y = \\dfrac{x^2}{x - 1}$ có đồ thị $(C)$. Gọi $A, B$ là hai điểm di động trên $(C)$ sao cho các tiếp tuyến của $(C)$ tại $A$ và $B$ luôn song song với nhau. Khi khoảng cách từ điểm $K(4; 1)$ đến đường thẳng $AB$ đạt giá trị lớn nhất, hãy tính độ dài đoạn thẳng $AB$.</p>`,
        hint: '1) Chia đa thức: $f(x) = -x + 2 - \\frac{4}{x+1}$, tiệm cận đứng $d_1: x = -1$, tiệm cận xiên $d_2: y = -x + 2$, tâm đối xứng $I(-1; 3)$. Viết PTTT tại $M(x_0; y_0)$, tìm giao điểm $A(-1; y_A), B(x_B; -x_B+2)$ suy ra $x_A + x_B = 2x_0$ và $IA \\cdot IB \\sin\\widehat{AIB} = 2 S_{\\triangle IAB}$ không đổi, dùng BĐT Cauchy cho $AB^2 = IA^2 + IB^2 - 2 IA \\cdot IB \\cos\\widehat{AIB}$. 2) Hai tiếp tuyến tại $A, B \\in (C)$ song song nhau khi và chỉ khi $A, B$ đối xứng nhau qua tâm đối xứng $I(1; 2)$ của $(C)$, nghĩa là đường thẳng $AB$ luôn đi qua điểm cố định $I(1; 2)$! Do đó $d(K, AB) \\le KI$, dấu bằng xảy ra khi đường thẳng $AB \\perp KI$.'
    },

    // ================= CHUYÊN ĐỀ 3: TÍCH PHÂN & ĐƯỜNG CONG GHÉP =================
    {
        id: 'hcm25_b3', topic: 'cd3', subtopic: 'Đề chính thức TP.HCM 2024 - 2025',
        source: 'Đề TP.HCM 2024-2025 - Bài 3 (3,0 điểm)', isKey: true, isTuLuan: true, diagram: 'hcm25_b3',
        title: 'Thiết kế tròng kính ghép từ 2 hàm bậc hai và 1 hàm bậc bốn trùng phương',
        problem: `<p>Một công ty thiết kế tròng kính sao cho mỗi phần đường viền của tròng kính là một phần đồ thị của hàm số bậc hai hoặc một phần đồ thị của hàm số bậc bốn rồi ghép chúng lại với nhau như hình vẽ bên dưới. Xét hệ trục tọa độ $Oxy$ như hình vẽ, biết rằng $A(-2; 0), B(0; -4), C(7; 0)$ và $D(1; k)$ với $k > 0$.</p>
        <p>Cho biết đường cong $(C_1)$ đi qua các điểm $A, D, C$ là một phần của đồ thị hàm số bậc hai nào đó, đường cong $(C_2)$ ứng với đường viền nối $A$ với $B$ là một phần của đồ thị hàm số $y = bx^2 + c$ còn đường cong $(C_3)$ ứng với đường viền nối $B$ với $C$ là một phần của đồ thị hàm số $y = mx^4 + n$. Tính $k$ biết diện tích tròng kính đó bằng $33,44$ (đơn vị diện tích).</p>`,
        hint: 'Tìm $(C_2): y = x^2 - 4 \\Rightarrow S_2 = \\int_{-2}^0 (4 - x^2)dx = \\frac{16}{3}$. Tìm $(C_3): y = \\frac{4}{7^4}x^4 - 4 \\Rightarrow S_3 = \\int_0^7 (4 - \\frac{4}{2401}x^4)dx = \\frac{112}{5}$. Suy ra $S_1 = 33,44 - \\frac{16}{3} - \\frac{112}{5} = \\frac{428}{75}$. Vì $(C_1)$ đi qua $A(-2;0), C(7;0)$ nên đặt $y = a(x+2)(x-7)$, tích phân $\\int_{-2}^7 a(x+2)(x-7)dx = -\\frac{243}{2}a = \\frac{428}{75} \\Rightarrow a$, từ đó tính $k = y(1)$ cực nhanh mà không cần giải hệ 3 ẩn!'
    },
    {
        id: 'hcm26_c3', topic: 'cd3', subtopic: 'Đề chính thức TP.HCM 2025 - 2026 (Đề 02)',
        source: 'Đề TP.HCM 2025-2026 - Câu 3 (4,0 điểm)', isKey: true, isTuLuan: true, diagram: 'hcm26_c3',
        title: 'Thiết kế logo ghép hai đường cong bậc bốn có chung tiếp tuyến tại điểm nối A(2; 2)',
        problem: `<p>Một công ty thiết kế logo dựa trên một hình phẳng $(H)$ giới hạn bởi các trục toạ độ, đường thẳng $x = k$ ($k > 2$) và đường cong $(C)$ như hình vẽ. Đường cong $(C)$ gồm hai đường cong: $(C_1)$ là một phần đồ thị của hàm số $f(x) = ax^4$ ($0 \\le x \\le 2$) và $(C_2)$ là một phần đồ thị của hàm số $g(x) = b(x - k)^4 + c$ ($2 \\le x \\le k$).</p>
        <p>Biết rằng $(C_1)$ và $(C_2)$ có chung một tiếp tuyến tại điểm $A(2; 2)$ và diện tích của hình phẳng $(H)$ bằng $8$ (đvdt). Tính giá trị của tham số $k$.</p>`,
        hint: 'Từ $A(2;2) \\in (C_1) \\Rightarrow a = \\frac{1}{8} \\Rightarrow f(x) = \\frac{1}{8}x^4, f\'(2) = 4$. Điều kiện chung tiếp tuyến tại $A(2;2)$: $\\begin{cases} g(2) = 2 \\\\ g\'(2) = 4 \\end{cases} \\iff \\begin{cases} b(2-k)^4 + c = 2 \\\\ 4b(2-k)^3 = 4 \\end{cases} \\Rightarrow b = \\frac{1}{(2-k)^3}, c = k$. Tích phân diện tích: $\\int_0^2 \\frac{1}{8}x^4 dx + \\int_2^k g(x)dx = \\frac{4}{5} - \\frac{(2-k)^2}{5} + k(k-2) = 8 \\implies k = 4$.'
    },
    {
        id: 'd03_p3_c06', topic: 'cd3', subtopic: 'Thiết kế đường cong ghép & Diện tích hình phẳng',
        source: 'Đề 03 - Phần III - Câu 6', isKey: true, isTuLuan: false, diagram: 'd03_p3_c06',
        title: 'Trang trí hoa văn trên tấm vải hình vuông bằng đường tròn nội tiếp và 4 parabol',
        problem: `<p>Để trang trí hoa văn trên một tấm vải hình vuông $ABCD$, người ta đã vẽ một đường tròn nội tiếp và tạo ra bốn đường cong parabol như hình minh họa bên. Mỗi parabol có đỉnh là tâm đối xứng $O$ của tấm vải và đi qua hai đỉnh kề nhau của tấm vải đó, biết khoảng cách từ điểm $E$ (giao điểm của đường chéo và đường tròn) đến cạnh $AB$ bằng $\\sqrt{2} - 1$ mét. Diện tích của phần hoa văn được tô đậm (4 góc ngoài đường tròn, giới hạn bởi các nhánh parabol) bằng bao nhiêu mét vuông? (làm tròn kết quả đến hàng phần trăm).</p>`,
        hint: 'Gọi $R$ là bán kính đường tròn nội tiếp (nửa cạnh hình vuông). Khoảng cách từ $E$ trên đường chéo đến cạnh $AB$ bằng $R - \\frac{R}{\\sqrt{2}} \\implies R = \\sqrt{2}$ (cạnh hình vuông bằng $2\\sqrt{2}$). Gắn hệ trục $Oxy$ tâm $O$, viết phương trình Parabol $y = \\frac{\\sqrt{2}}{2}x^2$ đi qua $(\\sqrt{2}; \\sqrt{2})$ và đường tròn $x^2 + y^2 = 2$.'
    },
    {
        id: 'd05_c31', topic: 'cd3', subtopic: 'Thiết kế đường cong ghép & Diện tích hình phẳng',
        source: 'Đề 05 - Câu 31', isKey: true, isTuLuan: false, diagram: 'd05_c31',
        title: 'Mô hình cây cầu bắc qua hẻm núi kết hợp Parabol và hàm bậc ba',
        problem: `<p>Thành phố A dự định xây một cây cầu bắc qua một con sông chảy qua hẻm núi. Hẻm có chiều ngang $80\\text{ m}$, một bên cao $40\\text{ m}$ và một bên cao $30\\text{ m}$. Mô hình thiết kế của cây cầu được gắn hệ trục tọa độ $Oxy$ như hình vẽ bên dưới. Cây cầu $XY$ xuyên qua hẻm núi được mô hình hóa bằng phương trình $y = ax^3 + bx + c$ với $a, b, c$ là các số thực, đi qua $X(-40; 40)$ và $Y(40; 30)$ và có tiếp tuyến tại hai đầu $X, Y$ nằm ngang (song song trục $Ox$)... Khung vòm cầu là Parabol đi qua $A(-40; 0), B(40; 0)$ và có đỉnh $(0; 60)$. Hai cáp treo $PQ$ và $MN$ là đoạn nối thẳng đứng giữa khung của parabol và cầu $XY$. Tổng độ dài hai đoạn cáp treo dài bao nhiêu mét? Biết rằng $N$ và $Q$ là hai điểm đối xứng qua trục $Oy$ và $MN$ là đoạn có độ dài lớn nhất.</p>`,
        hint: 'Phương trình vòm Parabol: $y_P = 60 - \\frac{3}{80}x^2$. Phương trình cầu bậc ba đi qua $(-40;40), (40;30)$: tìm $c = 35$. Độ dài cáp treo tại hoành độ $x_0$ là $L(x_0) = y_P(x_0) - y_{\\text{cầu}}(x_0)$, khảo sát tìm GTLN.'
    },
    {
        id: 'd15_c21', topic: 'cd3', subtopic: 'Thiết kế đường cong ghép & Diện tích hình phẳng',
        source: 'Đề 15 - Câu 21', isKey: true, isTuLuan: false, diagram: 'd15_c21',
        title: 'Vẽ 6 cánh hoa parabol trên lục giác đều nội tiếp đường tròn',
        problem: `<p>Để trang trí bức tường trong một căn phòng, bạn Hoa vẽ lên tường một hình như sau: Đầu tiên bạn vẽ một hình lục giác đều có cạnh bằng $2\\text{ dm}$; sau đó trên mỗi cạnh của hình lục giác đều vẽ một cánh hoa hình parabol đi qua hai điểm đầu mút của cạnh, đỉnh parabol nằm phía ngoài hình lục giác và cách cạnh tương ứng là $3\\text{ dm}$; cuối cùng bạn vẽ đường tròn đi qua tất cả các đỉnh của sáu parabol ở trên. Bạn Hoa tô màu phần nằm giữa hình tròn và các cánh hoa (6 miền ngoài cánh hoa). Diện tích phần tô màu là bao nhiêu $\\text{dm}^2$?</p>`,
        hint: 'Khoảng cách từ tâm lục giác đều cạnh $2$ đến mỗi cạnh là $\\sqrt{3}$, nên bán kính đường tròn đi qua 6 đỉnh parabol là $R = \\sqrt{3} + 3$. Diện tích 1 cánh hoa giới hạn bởi parabol (đáy $2$, chiều cao $3$) và cạnh lục giác là $S_{\\text{cánh}} = \\frac{2}{3} \\cdot 2 \\cdot 3 = 4\\text{ dm}^2$. Diện tích lục giác đều là $6\\sqrt{3}$. Vậy $S_{\\text{tô màu}} = \\pi(\\sqrt{3}+3)^2 - 6\\sqrt{3} - 6 \\times 4$.'
    },
    {
        id: 'd16_c44', topic: 'cd3', subtopic: 'Thiết kế đường cong ghép & Diện tích hình phẳng',
        source: 'Đề 16 - Câu 44 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Mô hình hóa điểm số của học sinh bằng hàm phân thức có cực trị',
        problem: `<p>Một giáo viên theo dõi sự tiến bộ của học sinh qua thang đo điểm, được mô hình hoá bằng hàm số $f(x) = ax + b + \\dfrac{c}{x + 1}$ với $a, b, c$ là các hệ số. Trong đó, $x$ ($1 \\le x \\le 9$) là số tháng kể từ đầu năm học và $f(x)$ là điểm trong tháng thứ $x$. Qua theo dõi, giáo viên ghi nhận tháng đầu tiên ($x = 1$) học sinh đạt $19$ điểm, sau đó giảm trong tháng thứ hai và đến tháng thứ ba ($x = 3$) học sinh đạt mức điểm thấp nhất trong năm học, là $15$ điểm. Kể từ tháng thứ ba trở đi, điểm của học sinh tăng lên. Tính điểm của học sinh đó ở tháng thứ sáu ($x = 6$).</p>`,
        hint: 'Thiết lập hệ 3 phương trình: $f(1) = 19, f(3) = 15$ và $f\'(3) = 0$ (với $f\'(x) = a - \\frac{c}{(x+1)^2}$). Từ $f\'(3) = 0 \\implies c = 16a$. Thay vào 2 phương trình đầu tìm $a = 1, b = 10, c = 16$, rồi tính $f(6)$.'
    },
    {
        id: 'd17_c44', topic: 'cd3', subtopic: 'Thiết kế đường cong ghép & Diện tích hình phẳng',
        source: 'Đề 17 - Câu 44', isKey: true, isTuLuan: false, diagram: 'd17_c44',
        title: 'Lát gạch mảnh sân hình chữ nhật giới hạn bởi 4 nhánh Parabol và đường tròn tiếp xúc',
        problem: `<p>Người ta lát gạch trang trí một mảnh sân hình chữ nhật có kích thước $14\\text{ m} \\times 12\\text{ m}$ như hình vẽ bên, trong đó $(P_1), (P_2)$ là hai parabol đối xứng trục với nhau qua trục đối xứng vuông góc với chiều dài của mảnh sân, $(C)$ là đường tròn có tâm trùng với tâm của mảnh sân và lần lượt có duy nhất một điểm chung với các parabol đó. Chi phí cho phần lát gạch (phần tô đậm gồm 2 miền parabol và hình tròn ở giữa) là $240$ nghìn đồng một mét vuông. Trong trường hợp hình tròn $(C)$ có diện tích lớn nhất thì chi phí của phần lát gạch là bao nhiêu triệu đồng?</p>`,
        hint: 'Gắn hệ trục $Oxy$ tại tâm mảnh sân. Đỉnh của parabol phía trên là $(0; b)$ ($b > 0$) và đi qua hai góc $(-7; 6), (7; 6) \\implies y = \\frac{6-b}{49}x^2 + b$. Để hình tròn $(C)$ tâm $O$ tiếp xúc có diện tích lớn nhất, xét điều kiện tiếp xúc của $x^2 + y^2 = R^2$ với parabol.'
    },
    {
        id: 'd20_c45', topic: 'cd3', subtopic: 'Thiết kế đường cong ghép & Diện tích hình phẳng',
        source: 'Đề 20 - Câu 45 & Đề 24 - Câu 48', isKey: false, isTuLuan: false, diagram: 'd20_c45',
        title: 'Mô hình hóa lát cắt ngọn đồi và hồ nước bằng hàm bậc ba, tìm độ sâu nhất của hồ',
        problem: `<p>Lát cắt của một vùng đất được mô hình hóa là một phần hàm số bậc ba $y = f(x)$ có đồ thị đi qua gốc tọa độ $O(0;0)$, cắt trục hoành tại $M, N$. Biết khoảng cách hai bên chân đồi $OM = 2\\text{ km}$, độ rộng của hồ nước $MN = 1\\text{ km}$ (tức $x_M = 2, x_N = 3$) và ngọn đồi cao $528\\text{ m} = 0,528\\text{ km}$. Độ sâu nhất của hồ nước là bao nhiêu mét (làm tròn đến hàng đơn vị)?</p>`,
        hint: 'Vì đồ thị cắt $Ox$ tại $0, 2, 3$ nên $f(x) = a x(x-2)(x-3) = a(x^3 - 5x^2 + 6x)$ ($a > 0$). Giải $f\'(x) = a(3x^2 - 10x + 6) = 0$ tìm được hoành độ đỉnh đồi $x_1 = \\frac{5 - \\sqrt{7}}{3}$ và đáy hồ $x_2 = \\frac{5 + \\sqrt{7}}{3}$. Dùng tỉ số $\\frac{|f(x_2)|}{f(x_1)}$ suy ra ngay độ sâu nhất của hồ mà không cần tính tường minh $a$!'
    },
    {
        id: 'd21_c43', topic: 'cd3', subtopic: 'Thiết kế đường cong ghép & Diện tích hình phẳng',
        source: 'Đề 21 - Câu 43', isKey: true, isTuLuan: false, diagram: 'd21_c43',
        title: 'Thiết kế logo hình con cá giới hạn bởi 2 parabol trên bảng gỗ',
        problem: `<p>Để trang trí một bảng gỗ hình chữ nhật có chiều dài $9\\text{ dm}$ và chiều rộng $5\\text{ dm}$, người ta thiết kế một logo hình con cá. Logo là hình phẳng giới hạn bởi hai parabol $y = f(x)$ và $y = g(x)$ với các kích thước được cho trong hình vẽ dưới đây (đơn vị trên mỗi trục tọa độ là decimét): đỉnh của hai parabol nằm trên trục $Oy$ tại $(0; 2)$ và $(0; -3)$, hai parabol cắt nhau tại $(-4; 0)$ và $(4; 0)$, phần đuôi cá kéo dài từ $x = -5$ đến $x = -4$. Sau đó logo được sơn màu xanh với chi phí $20\\,000\\text{ đồng/dm}^2$; phần còn lại sơn màu trắng với chi phí $10\\,000\\text{ đồng/dm}^2$. Số tiền cần dùng để trang trí bảng gỗ trên là bao nhiêu nghìn đồng?</p>`,
        hint: 'Parabol $f(x)$ có đỉnh $(0; 2)$ và qua $(\\pm 4; 0) \\implies f(x) = 2 - \\frac{1}{8}x^2$. Parabol $g(x)$ có đỉnh $(0; -3)$ và qua $(\\pm 4; 0) \\implies g(x) = \\frac{3}{16}x^2 - 3$. Diện tích logo con cá: $S = \\int_{-5}^{-4} [g(x) - f(x)]dx + \\int_{-4}^{4} [f(x) - g(x)]dx$.'
    },
    {
        id: 'vy27_p2_c1_c7', topic: 'cd3', subtopic: 'Thiết kế đường cong ghép & Diện tích hình phẳng',
        source: 'Đề THPT Việt Yên 1 Bắc Ninh 2026-2027 - Phần II - Câu 1 & Câu 7 (Chuyển Tự luận)', isKey: true, isTuLuan: true, diagram: 'vy27_vuon',
        title: 'Chia mảnh vườn hình vuông bằng 2 Parabol & Thiết kế giá để bút bảng vẽ điện tử (Khối tròn xoay ghép)',
        problem: `<p><strong>1.</strong> Một người nông dân có một mảnh đất hình vuông $ABCD$ cạnh bằng $8\\text{ m}$. Ông định chia mảnh đất thành ba phần bởi hai đường parabol đi qua các đỉnh của hình vuông như hình vẽ, biết rằng đỉnh của mỗi parabol cách cạnh hình vuông tương ứng $2\\text{ m}$. Ông dự định trồng hoa trên phần diện tích giới hạn bởi các parabol và các cạnh $AB, DC$; trồng cỏ trên phần diện tích còn lại. Chọn hệ trục $Oxy$ sao cho $A(-4; 4), B(4; 4), C(4; -4), D(-4; -4)$.</p>
        <p class="pl-4">a) Lập phương trình của hai parabol và tính diện tích đất trồng hoa.</p>
        <p class="pl-4">b) Tính tổng chi phí mua cây giống cho cả khu vườn biết giá giống hoa là $100\\,000\\text{ đồng/m}^2$ và cỏ là $70\\,000\\text{ đồng/m}^2$.</p>
        <p class="mt-2"><strong>2.</strong> Bút viết của bảng vẽ điện tử được để trong một chiếc giá là khối tròn xoay (quay quanh trục $Ox$) có mặt cắt qua trục giới hạn bởi hai nửa đường tròn đường kính $AB = CD = 3\\text{ cm}$, đoạn thẳng $AD = 3\\text{ cm}$ vuông góc $Ox$ tại $I(-1; 0)$ và một cung parabol đỉnh $O(0; 0)$ đi qua $M, N$ với $MN = 2\\text{ cm}$. Tính diện tích mặt cắt và thể tích của chiếc giá để bút.</p>`,
        hint: '1) Parabol phía trên có đỉnh $(0; 2)$ và đi qua $B(4; 4) \\implies y = \\frac{1}{8}x^2 + 2$. Diện tích 1 phần trồng hoa là $\\int_{-4}^4 (4 - (\\frac{x^2}{8} + 2))dx = \\frac{32}{3}\\text{ m}^2 \\implies$ tổng diện tích trồng hoa là $\\frac{64}{3}\\text{ m}^2$, diện tích trồng cỏ là $64 - \\frac{64}{3} = \\frac{128}{3}\\text{ m}^2$.'
    },
    {
        id: 'bn27_khinhkhicau', topic: 'cd3', subtopic: 'Thiết kế đường cong ghép & Diện tích hình phẳng',
        source: 'Đề Cụm Bắc Ninh 2026-2027 (Mã 7001 Câu 6) & Cụm TT1-QV1-LVT (Phần II Câu 7)', isKey: true, isTuLuan: true,
        title: 'Mô hình hóa quỹ đạo khinh khí cầu bằng hàm phân thức bậc 2/bậc 1 & Tìm hàm bậc hai từ điều kiện tích phân',
        problem: `<p><strong>1.</strong> Khi đặt trong mặt phẳng toạ độ $Oxy$ với trục $Ox$ nằm ngang trên mặt đất, trục $Oy$ hướng thẳng đứng lên trên (đơn vị trên hệ trục là $1\\text{ km}$), đường đi của một khinh khí cầu xuất phát từ gốc tọa độ $O(0; 0)$ được mô phỏng là một phần đồ thị của hàm số $f(x) = \\dfrac{ax^2 + bx + c}{x + d}$. Biết đồ thị hàm số $f(x)$ cắt trục hoành tại điểm thứ hai có tọa độ $(8; 0)$ và đạt cực đại tại điểm có tọa độ $(6; 4)$.</p>
        <p class="pl-4">a) Xác định biểu thức tường minh của hàm số $f(x)$ và tính diện tích mặt cắt giới hạn bởi quỹ đạo bay với mặt đất.</p>
        <p class="pl-4">b) Sau khi đi qua điểm cực đại và đang trong quá trình hạ cánh, tại thời điểm khinh khí cầu cách mặt đất $3900\\text{ mét}$ thì hình chiếu của nó trên trục $Ox$ cách gốc tọa độ $O$ bao nhiêu kilômét?</p>`,
        hint: 'Vì $f(x)$ đi qua $O(0;0)$ và $(8;0)$ nên tử số có dạng $ax(x-8)$, chuẩn hóa $d$ bằng cách viết $f(x) = \\frac{ax(x-8)}{x + d}$. Từ $f(6) = 4$ và $f\'(6) = 0$: $\\ln|f(x)|\'$ tại $x=6$ cho $\\frac{1}{6} + \\frac{1}{6-8} - \\frac{1}{6+d} = 0 \\iff \\frac{1}{6+d} = -\\frac{1}{3} \\implies d = -9$, từ đó tìm ra $a = 1 \\implies f(x) = \\frac{x^2 - 8x}{x - 9}$. Giải $f(x) = 3,9$ với $x \\in (6; 8)$.'
    },
    {
        id: 'vdc_hamchui_donghocat', topic: 'cd3', subtopic: '3.1. Ứng dụng tích phân tính Diện tích & Thể tích thực tế',
        source: 'Ngân hàng VD-VDC - Chương I Câu 48 & Câu 49 (Chuyển Tự luận)', isKey: true, isTuLuan: true, diagram: 'vdc_hamchui',
        title: 'Tính thể tích bê tông vòm hầm chui thiết diện Parabol & Bài toán đồng hồ cát Parabol chảy đều',
        problem: `<p><strong>1.</strong> Trên một tuyến đường thẳng đi xuyên qua núi, người ta đổ bê tông vòm hầm chui có chiều dài $HT = 10\\text{ m}$ như hình vẽ. Biết khi cắt vòm hầm chui bằng mặt phẳng vuông góc với trục tuyến đường ta luôn được thiết diện giới hạn bởi hai parabol đối xứng qua trục thẳng đứng $HK$ và mặt đường $AD$, với $BC = 8\\text{ m}, IH = 5\\text{ m}, IK = 0,6\\text{ m}$ và $AB = CD = 0,5\\text{ m}$. Tính thể tích bê tông cần dùng để đúc vòm hầm chui.</p>
        <p class="mt-2"><strong>2.</strong> Một chiếc đồng hồ cát gồm hai phần đối xứng nhau qua mặt nằm ngang và đặt vừa khít trong một hình trụ. Thiết diện thẳng đứng qua trục của nó là hai parabol chung đỉnh và đối xứng nhau qua mặt nằm ngang. Ban đầu lượng cát dồn hết ở phần trên của đồng hồ thì chiều cao $h$ của mực cát bằng $\\dfrac{3}{4}$ chiều cao của phần trên đó. Cát chảy từ trên xuống dưới với lưu lượng không đổi $2,9\\text{ cm}^3/\\text{phút}$. Khi chiều cao của cát còn $4\\text{ cm}$ thì bề mặt trên cùng của cát tạo thành một đường tròn có chu vi $8\\pi\\text{ cm}$. Biết sau $30$ phút thì cát chảy hết xuống phần bên dưới. Tính chiều cao của khối trụ bên ngoài.</p>`,
        hint: '1) Diện tích hình phẳng giới hạn bởi parabol có đáy $2R$ và chiều cao $h$ là $S = \\frac{4}{3}Rh$. Ở đây mặt cắt ngang có diện tích không đổi $S = \\frac{4}{3} HD \\cdot HK - \\frac{4}{3} HC \\cdot HI = \\frac{2}{3}(9 \\cdot 5,6 - 8 \\cdot 5) = \\frac{20,8}{3}\\text{ m}^2$. Nhân chiều dài hầm $HT = 10\\text{ m}$ được $V = \\frac{208}{3}\\text{ m}^3$. 2) Đặt đỉnh chung của 2 parabol tại gốc $O$, trục thẳng đứng là $Oy$: khi $y = 4$ thì bán kính $x = \\frac{8\\pi}{2\\pi} = 4 \\implies$ phương trình parabol là $y = \\frac{1}{4}x^2 \\iff x^2 = 4y$. Thể tích khối tròn xoay từ $0$ đến $h$ là $V = \\pi \\int_0^h 4y dy = 2\\pi h^2$. Mặt khác $V = 2,9 \\times 30 = 87\\text{ cm}^3 \\implies 2\\pi h^2 = 87 \\implies h = \\sqrt{\\frac{87}{2\\pi}}$, suy ra chiều cao khối trụ là $2 \\cdot \\frac{4}{3}h = \\frac{8}{3}\\sqrt{\\frac{87}{2\\pi}}$.'
    },
    {
        id: 'vdc_4la_huyhieu', topic: 'cd3', subtopic: '3.1. Ứng dụng tích phân tính Diện tích & Thể tích thực tế',
        source: 'Ngân hàng VD-VDC - Chương I Câu 55, Câu 196 & Câu 355 (Chuyển Tự luận)', isKey: true, isTuLuan: true, diagram: 'vdc_bentre',
        title: 'Thiết kế logo 4 chiếc lá bằng hàm bậc ba, Huy hiệu 2 nhánh Parabol & Chia bồn hoa Parabol bằng dải đèn LED',
        problem: `<p><strong>1.</strong> Một công ty thiết kế mẫu huy hiệu hình vuông $ABCD$ cạnh $4\\text{ cm}$, tâm $O$ (như hình vẽ). Các đường cong $AOD$ và $BOC$ là một phần của các parabol đỉnh $O$ nhận trục tung $Oy$ làm trục đối xứng. Với hệ trục tọa độ $Oxy$ gốc $O$ (đơn vị $\\text{cm}$), biết điểm $A$ có tung độ bằng $1$. Phần tô đậm (hai bên trái, phải) được phủ vàng với chi phí $1$ triệu đồng/$\\text{cm}^2$, phần còn lại phủ bạc với chi phí $300$ nghìn đồng/$\\text{cm}^2$, chi phí khác là $500$ nghìn đồng. Lập phương trình hai parabol và tính tổng chi phí sản xuất $1$ chiếc huy hiệu.</p>
        <p class="mt-2"><strong>2.</strong> Bồn hoa trong công viên là hình phẳng giới hạn bởi parabol $(P): y = -x^2 + 4$ và trục hoành $Ox$ (đơn vị: mét). Kiến trúc sư bố trí một dải đèn LED thẳng theo đường thẳng $d$ đi qua điểm $M(0; 1)$, cắt $(P)$ tại hai điểm phân biệt $A, B$ có hoành độ $x_1, x_2$. Phần phía trên dây cung $AB$ trồng Hoa Hồng, phần phía dưới trồng Cỏ Nhật.</p>
        <p class="pl-4">a) Chứng minh rằng $x_1 x_2 = -3$ và diện tích trồng Hoa Hồng đạt giá trị nhỏ nhất khi đường thẳng $d$ song song với trục hoành.</p>
        <p class="pl-4">b) Khi diện tích trồng Hoa Hồng gấp đôi diện tích trồng Cỏ Nhật, hãy tính chiều dài dải đèn LED (độ dài đoạn $AB$).</p>`,
        hint: '1) Vì cạnh hình vuông bằng $4$ và $y_A = 1$ nên $A(-2; 1), D(2; 1), B(-2; -3), C(2; -3)$. Parabol $AOD$ đi qua $O(0;0)$ và $D(2;1) \\implies y = \\frac{1}{4}x^2$. Parabol $BOC$ đi qua $O(0;0)$ và $C(2;-3) \\implies y = -\\frac{3}{4}x^2$. Diện tích phần tô đậm: $S = 2 \\int_0^2 [\\frac{1}{4}x^2 - (-\\frac{3}{4}x^2)]dx = 2 \\int_0^2 x^2 dx = \\frac{16}{3}\\text{ cm}^2$. 2) Đường thẳng $d: y = kx + 1$. Phương trình hoành độ giao điểm: $x^2 + kx - 3 = 0$ có $x_1 + x_2 = -k, x_1 x_2 = -3$. Diện tích trồng Hoa Hồng là $S_{\\text{hoa}} = \\int_{x_1}^{x_2} (-x^2 - kx + 3)dx = \\frac{1}{6}(x_2 - x_1)^3 = \\frac{1}{6}(k^2 + 12)^{3/2} \\ge \\frac{1}{6}(12)^{3/2} = 4\\sqrt{3}\\text{ m}^2$ (đạt tại $k = 0$).'
    },
    {
        id: 'vdc_duongtruot_tieptuyen', topic: 'cd3', subtopic: '3.1. Ứng dụng tích phân tính Diện tích & Thể tích thực tế',
        source: 'Ngân hàng VD-VDC - Chương I Câu 280 & Câu 201 (Chuyển Tự luận)', isKey: true, isTuLuan: true,
        title: 'Thiết kế đường trượt nước hàm bậc ba nối trơn với quỹ đạo Parabol (Chung tiếp tuyến) & Cầu vòm thép S₂ - 2S₁',
        problem: `<p><strong>1.</strong> Một kỹ sư thiết kế đường trượt nước tại công viên theo đồ thị hàm số $f(x) = -x^3 + 3x^2 + 5$ ($x \\ge 0$, đơn vị trên mỗi trục là mét). Theo tính toán, một người chơi trượt từ vị trí ban đầu đến vị trí điểm $A$ có cao độ $8,375\\text{ mét}$ (nằm trên sườn đi lên của đường trượt, tức $f\'(x_A) > 0$) thì sẽ rời máng trượt và bay lên không theo một đường cong parabol $(P)$ trước khi tiếp nước tại điểm $B(8; 4)$. Biết rằng parabol $(P)$ và đồ thị hàm bậc ba $y = f(x)$ có chung tiếp tuyến tại điểm $A$. Lập phương trình của parabol $(P)$ và tính độ cao lớn nhất của người chơi so với mặt đất ($Ox$).</p>
        <p class="mt-2"><strong>2.</strong> Một cây cầu vòm dàn thép có giá đỡ dưới là đường cong parabol nối từ 2 cột trụ $A$ và $B$ cách nhau $400\\text{ m}$, khoảng cách từ trụ $A, B$ đến mặt đường cầu (trục $Ox$) là $50\\text{ m}$. Gắn hệ trục $Oxy$ với đơn vị $10\\text{ m}$ sao cho $A(0; -5), B(40; -5)$. Giá đỡ parabol cắt trục $Ox$ tạo thành miền phẳng phía dưới $Ox$ (từ $x=0$ đến giao điểm đầu tiên) có diện tích $S_1$ và miền phía trên $Ox$ có diện tích $S_2$. Biết $S_2 - 2S_1 = \\dfrac{2200}{21}$, tính khoảng cách từ đỉnh cao nhất của vòm thép đến mặt đường cầu.</p>`,
        hint: '1) Giải $-x^3 + 3x^2 + 5 = 8,375 = \\frac{67}{8} \\iff (x - \\frac{3}{2})(x^2 - \\frac{3}{2}x - \\frac{9}{4}) = 0$. Với $x_A > 0$ và $f\'(x_A) > 0$ ta nhận $x_A = \\frac{3}{2} = 1,5 \\implies A(1,5; 8,375)$ và hệ số góc tiếp tuyến chung là $f\'(1,5) = 2,25 = \\frac{9}{4}$. Viết parabol $(P)$ dưới dạng $g(x) = a(x - 1,5)^2 + \\frac{9}{4}(x - 1,5) + \\frac{67}{8}$, thay $g(8) = 4$ tìm được $a = -\\frac{9}{16} \\implies h_{\\max} = \\frac{54425}{4864} \\approx 11,2\\text{ m}$. 2) Đặt phương trình parabol đi qua $A(0;-5), B(40;-5)$ là $y = -a x(40 - x) - 5$ ($a > 0$). Chú ý phép đối xứng nên diện tích 2 miền dưới $Ox$ ở hai đầu đều bằng $S_1$, do đó $S_2 - 2S_1 = \\int_0^{40} y(x)dx = \\frac{40^3}{6}a - 200 = \\frac{2200}{21} \\implies a = \\frac{1}{35}$, suy ra đỉnh cao nhất tại $x = 20$ là $y(20) = \\frac{45}{7}$ (tức $\\frac{450}{7}\\text{ m}$).'
    },
    {
        id: 'vdc_thietdien_haiongtru', topic: 'cd3', subtopic: '3.1. Ứng dụng tích phân tính Diện tích & Thể tích thực tế',
        source: 'Ngân hàng VD-VDC - Chương I Câu 51, 110, 189 & Chương IV Bài tập 16 (Chuyển Tự luận)', isKey: true, isTuLuan: true, diagram: 'vdc_vatthe',
        title: 'Ứng dụng tích phân mặt cắt S(x): Thể tích vật thể thiết diện tam giác đều & Phần giao của hai ống trụ vuông góc',
        problem: `<p><strong>1.</strong> Cho một vật thể trong không gian có đáy là hình tròn $x^2 + y^2 \\le R^2$ nằm trong mặt phẳng $(Oxy)$. Khi cắt vật thể bằng mặt phẳng vuông góc với trục $Ox$ tại điểm có hoành độ $x$ ($-R \\le x \\le R$) thì thiết diện thu được luôn là một tam giác đều. Tính thể tích $V$ của vật thể đó theo $R$ (áp dụng với $R = 1$).</p>
        <p class="mt-2"><strong>2.</strong> Cho hai ống nước hình trụ có cùng bán kính đáy bằng $R$, có hai trục cắt nhau và vuông góc với nhau. Gọi $(H)$ là phần không gian giao nhau của hai khối trụ đó.</p>
        <p class="pl-4">a) Chọn hệ trục tọa độ sao cho mặt phẳng $(Oxy)$ chứa hai trục của hai hình trụ. Hãy xác định hình dạng và diện tích $S(z)$ của thiết diện khi cắt $(H)$ bởi mặt phẳng nằm ngang ở độ cao $z$ ($-R \\le z \\le R$).</p>
        <p class="pl-4">b) Tính thể tích $V$ của phần giao nhau $(H)$ theo $R$ (áp dụng với $R = 3$).</p>`,
        hint: '1) Tại hoành độ $x \\in [-R; R]$, dây cung của đường tròn đáy vuông góc với $Ox$ có độ dài $a(x) = 2\\sqrt{R^2 - x^2}$. Thiết diện là tam giác đều cạnh $a(x)$ nên có diện tích $S(x) = \\frac{\\sqrt{3}}{4} a(x)^2 = \\sqrt{3}(R^2 - x^2)$. Thể tích: $V = \\int_{-R}^R \\sqrt{3}(R^2 - x^2)dx = \\frac{4\\sqrt{3}}{3}R^3$. 2) Mặt phẳng ở độ cao $z \\in [-R; R]$ song song với hai trục của hai hình trụ sẽ cắt mỗi hình trụ theo một dải hình chữ nhật có bề rộng $2\\sqrt{R^2 - z^2}$. Do hai trục vuông góc nhau nên phần giao của hai dải này là một HÌNH VUÔNG cạnh $2\\sqrt{R^2 - z^2}$, diện tích $S(z) = 4(R^2 - z^2)$. Suy ra $V = \\int_{-R}^R 4(R^2 - z^2)dz = \\frac{16}{3}R^3$ (với $R=3$ thì $V = 144$).'
    },
    {
        id: 'vdc_nguyenham_biendoi', topic: 'cd3', subtopic: '3.2. Biến đổi biểu thức Nguyên hàm - Tích phân chuẩn SGK',
        source: 'Ngân hàng VD-VDC - Chương IV Câu 160, 190, 291, 470, 473 & Đề KTNL 1025 Câu 3', isKey: true, isTuLuan: true,
        title: 'Kỹ thuật tìm Nguyên hàm hàm ghép nhánh liên tục & Biến đổi biểu thức Tích phân hữu tỉ, lượng giác, trị tuyệt đối',
        problem: `<p><strong>1. [Nguyên hàm hàm ghép nhánh & Trị tuyệt đối]:</strong></p>
        <p class="pl-4">a) Cho hàm số $f(x) = \\begin{cases} 2x + 3 & \\text{khi } x < 2 \\\\ 4x^3 - 1 & \\text{khi } x \\ge 2 \\end{cases}$. Giả sử $F(x)$ là một nguyên hàm của $f(x)$ trên $\\mathbb{R}$ thỏa mãn $F(0) = 3$. Tính giá trị của $F(3) - 5F(-5)$.</p>
        <p class="pl-4">b) Cho hàm số $y = g(x)$ có đạo hàm $g\'(x) = |x^2 - x - 2|, \\forall x \\in \\mathbb{R}$ và biết $g(-2) + g(1) = \\dfrac{23}{6}$. Tính tích phân $I = \\displaystyle\\int_{-3}^{3} g(x)dx$.</p>
        <p class="mt-2"><strong>2. [Biến đổi biểu thức Nguyên hàm - Tích phân chuẩn chương trình]:</strong></p>
        <p class="pl-4">a) Cho hàm số $f(x)$ xác định trên $\\mathbb{R} \\setminus \\{-1; 1\\}$ thỏa mãn $f\'(x) = \\dfrac{2}{x^2 - 1}$, $f(-3) + f(3) = 2\\ln 2$ và $f\\left(-\\dfrac{1}{2}\\right) + f\\left(\\dfrac{1}{2}\\right) = 0$. Tính giá trị của biểu thức $P = f(-2) + f(0) + f(4)$.</p>
        <p class="pl-4">b) Tính các tích phân: $J = \\displaystyle\\int_{\\pi/6}^{\\pi/4} (2\\tan x + \\cot x)^2 dx$ và $K = \\displaystyle\\int_{1}^{2} \\left(\\dfrac{3}{2}x^4 + 3x^3 + x + 1\\right) e^{x^3} dx$ (gợi ý: nhóm biểu thức dưới dấu tích phân về dạng đạo hàm của một tích $u(x)e^{x^3}$).</p>`,
        hint: '1a) Trên $(-\\infty; 2)$, $F(x) = x^2 + 3x + C_1$; từ $F(0)=3 \\implies C_1 = 3$. Trên $[2; +\\infty)$, $F(x) = x^4 - x + C_2$. Vì $F(x)$ có đạo hàm trên $\\mathbb{R}$ nên $F(x)$ PHẢI LIÊN TỤC tại điểm nối $x = 2$: $\\lim_{x \\to 2^-} F(x) = F(2) \\iff 4 + 6 + 3 = 16 - 2 + C_2 \\implies C_2 = -1$. 1b) Phá trị tuyệt đối của $g\'(x)$ trên 3 khoảng $(-\\infty; -1], [-1; 2], [2; +\\infty)$ và dùng điều kiện liên tục tại $x = -1, x = 2$ để biểu diễn toàn bộ theo 1 hằng số $C$. 2a) Tách $\\frac{2}{x^2-1} = \\frac{1}{x-1} - \\frac{1}{x+1} \\implies f(x) = \\ln\\left|\\frac{x-1}{x+1}\\right| + C_i$ trên 3 khoảng $(-\\infty; -1), (-1; 1), (1; +\\infty)$. 2b) Với $J$: khai triển $4\\tan^2 x + 4 + \\cot^2 x = 4(\\frac{1}{\\cos^2 x} - 1) + 4 + (\\frac{1}{\\sin^2 x} - 1) = \\frac{4}{\\cos^2 x} + \\frac{1}{\\sin^2 x} - 1$. Với $K$: nhận xét $\\left[(\\frac{1}{2}x^2 + x)e^{x^3}\\right]\' = (x + 1 + \\frac{3}{2}x^4 + 3x^3)e^{x^3}$ nên nguyên hàm chính là $(\\frac{1}{2}x^2 + x)e^{x^3}$!'
    },

    // ================= CHUYÊN ĐỀ 4: TỔ HỢP - XÁC SUẤT (ƯU TIÊN) =================
    {
        id: 'hcm26_c5', topic: 'cd4', subtopic: 'Đề chính thức TP.HCM 2025 - 2026 (Đề 02)',
        source: 'Đề TP.HCM 2025-2026 - Câu 5 (4,0 điểm)', isKey: true, isTuLuan: true,
        title: 'Chọn ngẫu nhiên a, b, c ∈ {-22..22} để hàm phân thức có 2 tiệm cận cắt nhau trên trục hoành',
        problem: `<p>Cho $X$ là tập hợp gồm $45$ số nguyên từ $-22$ đến $22$. Chọn ngẫu nhiên $a, b, c \\in X$ để tạo thành hàm số $f(x) = \\dfrac{(x - a)(x - b)}{x - c}$ có đồ thị $(C)$.</p>
        <p class="pl-4">a) Tính xác suất để đồ thị $(C)$ có $2$ đường tiệm cận.</p>
        <p class="pl-4">b) Tính xác suất để đồ thị $(C)$ có $2$ đường tiệm cận cắt nhau tại điểm nằm trên trục hoành.</p>`,
        hint: 'Không gian mẫu $n(\\Omega) = 45^3 = 91125$. a) Đồ thị có 2 tiệm cận khi $c \\neq a$ và $c \\neq b$: có $45 \\cdot 44 \\cdot 44$ bộ $\\Rightarrow P_a = \\frac{1936}{2025}$. b) Chia đa thức: $f(x) = x - a - b + c + \\frac{(c-a)(c-b)}{x-c}$. Giao điểm 2 tiệm cận là $I(c; 2c - a - b) \\in Ox \\iff c = \\frac{a+b}{2}$ ($a \\neq b$ và $a, b$ cùng tính chẵn lẻ). Có $23 \\cdot 22 + 22 \\cdot 21 = 968$ bộ $\\Rightarrow P_b = \\frac{968}{91125}$.'
    },
    {
        id: 'd04_c09', topic: 'cd4', subtopic: '4.1. Xác suất kết hợp Số học (Chẵn lẻ, Chia hết, CSC)',
        source: 'Đề 04 - Câu 9 (Tự luận)', isKey: true, isTuLuan: true, diagram: 'd04_c09',
        title: 'Điền 9 số từ {1..9} vào bảng 3x3 sao cho mỗi hàng, mỗi cột có ít nhất một số lẻ',
        problem: `<p>Cho một bảng ô vuông $3 \\times 3$ như hình vẽ. Điền ngẫu nhiên $9$ số thuộc tập hợp $\\{1; 2; 3; 4; 5; 6; 7; 8; 9\\}$ vào $9$ ô vuông trong bảng (mỗi ô một số). Tính xác suất của biến cố "mỗi hàng, mỗi cột bất kì trong bảng đều có ít nhất một số lẻ".</p>`,
        hint: 'Tập $\\{1..9\\}$ có $5$ số lẻ và $4$ số chẵn. Gọi $\\overline{A}$ là biến cố đối: "Tồn tại ít nhất 1 hàng hoặc 1 cột gồm toàn số chẵn (3 số chẵn)". Vì chỉ có 4 số chẵn nên chỉ có 2 khả năng: (1) Đúng 1 hàng toàn chẵn hoặc 1 cột toàn chẵn; (2) Có đồng thời 1 hàng và 1 cột cùng toàn chẵn (giao nhau tại 1 ô chẵn). Chỉ cần xét vị trí của 4 ô chẵn trong 9 ô ($n(\\Omega) = C_9^4 = 126$): Số cách xếp 4 ô chẵn lấp đầy ít nhất 1 hàng (3 hàng $\\times 6$ ô còn lại $= 18$) cộng ít nhất 1 cột ($18$) trừ đi giao nhau ($3 \\times 3 = 9$ cách tạo hình chữ T/L) $= 27$ cách. Vậy $P(A) = 1 - \\frac{27}{126} = \\frac{11}{14}$!'
    },
    {
        id: 'd07_c31', topic: 'cd4', subtopic: '4.1. Xác suất kết hợp Số học (Chẵn lẻ, Chia hết, CSC)',
        source: 'Đề 07 - Câu 31', isKey: true, isTuLuan: false, diagram: 'd07_c31',
        title: 'Giải mật thư: Xếp 6 số từ {1..10} lên 3 cạnh tam giác đều tạo thành cấp số cộng',
        problem: `<p>Bạn Nam tham gia một cuộc thi giải một mật thư. Theo quy tắc của cuộc thi, người chơi cần chọn ra sáu số từ tập $S = \\{1; 2; 3; 4; 5; 6; 7; 8; 9; 10\\}$ và xếp mỗi số vào đúng một vị trí trong sáu vị trí $A, B, C, M, N, P$ như hình vẽ bên sao cho mỗi vị trí chỉ được xếp một số. Mật thư sẽ được giải nếu các bộ ba số xuất hiện ở những bộ ba vị trí $(A, M, B); (B, N, C); (C, P, A)$ tạo thành các cấp số cộng theo thứ tự đó. Bạn Nam chọn ngẫu nhiên sáu số trong tập $S$ và xếp ngẫu nhiên vào các vị trí được yêu cầu. Gọi xác suất để bạn Nam giải được mật thư ở lần chọn và xếp đó là $p$. Giá trị của $\\dfrac{1}{p}$ bằng bao nhiêu?</p>`,
        hint: 'Không gian mẫu: $A_{10}^6 = 151\\,200$. Để $M = \\frac{A+B}{2}, N = \\frac{B+C}{2}, P = \\frac{C+A}{2}$ đều thuộc $S$ và 6 số phân biệt thì 3 đỉnh $A, B, C$ phải CÙNG TÍNH CHẴN LẺ và trung bình cộng của chúng không được trùng với đỉnh thứ ba! Xét bộ 3 số lẻ từ $\\{1,3,5,7,9\\}$ ($C_5^3 = 10$ bộ, loại 2 bộ lập thành CSC là $(1,5,9)$ và $(3,5,7)$ vì khi đó trung điểm cạnh này trùng đỉnh kia, còn $8$ bộ) và tương tự $8$ bộ chẵn từ $\\{2,4,6,8,10\\}$. Tổng cộng $16 \\times 3! = 96$ cách!'
    },
    {
        id: 'd08_c18', topic: 'cd4', subtopic: '4.1. Xác suất kết hợp Số học (Chẵn lẻ, Chia hết, CSC)',
        source: 'Đề 08 - Câu 18 & Đề 20 - Câu 30 & Đề 21 - Câu 41', isKey: true, isTuLuan: false,
        title: 'Chọn ngẫu nhiên 3 hoặc 4 số từ {1; 2; ...; n} lập thành một cấp số cộng',
        problem: `<p><strong>[Đề 08 - Câu 18]:</strong> Chọn ngẫu nhiên $4$ số từ tập hợp $S = \\{1; 2; 3; \\dots; 20\\}$. Xác suất để bộ $4$ số được chọn ra lập thành một cấp số cộng có công sai dương bằng $\\dfrac{a}{b}$ với $a, b \\in \\mathbb{N}^*$ và $\\text{ƯCLN}(a, b) = 1$. Tính giá trị biểu thức $a + b$.</p>
        <p class="mt-2"><strong>[Đề 21 - Câu 41]:</strong> Một lớp học có $n$ học sinh, trong đó có ba em $A, B, C$. Xếp ngẫu nhiên các học sinh của lớp vào ngồi một dãy ghế có đánh số thứ tự từ $1$ đến $n$, mỗi em ngồi một ghế. Biết xác suất để số ghế của ba em $A, B, C$ theo thứ tự đó tạo thành cấp số cộng là $\\dfrac{1}{57}$. Tìm số học sinh $n$ của lớp học.</p>`,
        hint: 'Ở Đề 08 Câu 18: Bộ 4 số lập thành CSC có công sai nguyên dương $d \\ge 1$: số hạng lớn nhất là $u_1 + 3d \\le 20 \\implies d \\in \\{1; 2; 3; 4; 5; 6\\}$. Với mỗi $d$, số cách chọn $u_1$ là $20 - 3d$. Tổng số bộ: $\\sum_{d=1}^6 (20 - 3d) = 17 + 14 + 11 + 8 + 5 + 2 = 57$ bộ trên $C_{20}^4 = 4845$.'
    },
    {
        id: 'd10_c05', topic: 'cd4', subtopic: '4.1. Xác suất kết hợp Số học (Chẵn lẻ, Chia hết, CSC)',
        source: 'Đề 10 - Câu 5 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Chọn 2 số có hai chữ số sao cho 4 chữ số đều khác nhau và tổng bằng 12',
        problem: `<p>Cho $S$ là tập hợp các số tự nhiên có hai chữ số khác nhau được lập thành từ các chữ số $0; 1; 2; 3; 4; 5; 6$. Chọn ngẫu nhiên hai số từ tập $S$. Tính xác suất để hai số được chọn có bốn chữ số đều khác nhau và tổng của bốn chữ số này bằng $12$.</p>`,
        hint: 'Số phần tử của $S$ là $6 \\times 6 = 36 \\implies n(\\Omega) = C_{36}^2 = 630$. Các bộ 4 chữ số phân biệt thuộc $\\{0..6\\}$ có tổng bằng $12$: Nhóm 1 (có chữ số 0): $(0,1,5,6), (0,2,4,6), (0,3,4,5)$ (mỗi bộ tạo được $\\frac{4! - 3!}{2}$ cặp 2 số... thực chất chữ số 0 phải ở hàng đơn vị của 1 số: có $3$ cách chọn chữ số hàng chục ghép với 0, 2 chữ số còn lại tạo được $2$ số $\\Rightarrow 3 \\times 2 = 6$ cặp/bộ). Nhóm 2 (không có chữ số 0): $(1,2,3,6), (1,2,4,5)$ (mỗi bộ tạo được $\\frac{4!}{2} = 12$ cặp). Tổng: $3 \\times 6 + 2 \\times 12 = 42$ cặp.'
    },
    {
        id: 'd12_c26', topic: 'cd4', subtopic: '4.1. Xác suất kết hợp Số học (Chẵn lẻ, Chia hết, CSC)',
        source: 'Đề 12 - Câu 26 & Câu 27 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Gieo xúc xắc 3 lần để a² + b² + c² chia hết cho 6 & Đếm số đảo ngược lớn hơn số ban đầu',
        problem: `<p><strong>[Đề 12 - Câu 26]:</strong> Gieo một con xúc xắc $6$ mặt cân đối ba lần liên tiếp. Gọi $a, b, c$ lần lượt là số chấm nhận được qua $3$ lần gieo. Tính xác suất để $a^2 + b^2 + c^2$ là một số chia hết cho $6$.</p>
        <p class="mt-2"><strong>[Đề 12 - Câu 27]:</strong> Có bao nhiêu số tự nhiên có $4$ chữ số sao cho khi viết các chữ số của nó theo thứ tự ngược lại, ta nhận được một số lớn hơn số ban đầu?</p>`,
        hint: 'Câu 26: $a^2+b^2+c^2 \\vdots 6 \\iff$ vừa chẵn (3 số cùng chẵn hoặc 1 chẵn 2 lẻ) vừa chia hết cho 3 (cả 3 số chia hết cho 3, hoặc cả 3 số đều không chia hết cho 3 vì $x^2 \\equiv 0, 1 \\pmod 3$). Câu 27: Số $\\overline{abcd}$ ($a \\in \\{1..9\\}$) có $\\overline{dcba} > \\overline{abcd}$ khi: TH1 ($d > a$): có $C_9^2 = 36$ cách chọn $(a,d)$ và $10 \\times 10 = 100$ cách chọn $(b,c) \\Rightarrow 3600$ số; TH2 ($d = a$ và $c > b$): có $9$ cách chọn $a=d$ và $C_{10}^2 = 45$ cách chọn $(b,c) \\Rightarrow 405$ số. Tổng: $4005$ số.'
    },
    {
        id: 'd13_c46', topic: 'cd4', subtopic: '4.1. Xác suất kết hợp Số học (Chẵn lẻ, Chia hết, CSC)',
        source: 'Đề 13 - Câu 46 (Tự luận) & Đề 15 - Câu 40', isKey: true, isTuLuan: true,
        title: 'Hai bạn chọn 3 số từ hai tập hợp rồi xếp giảm dần, tính xác suất số của An lớn hơn Bình',
        problem: `<p>Bạn An chọn ngẫu nhiên $3$ số phân biệt trong tập hợp $\\{1; 2; 3; 4; 5; 6; 7; 8; 9\\}$ và sắp xếp chúng theo thứ tự giảm dần để tạo thành một số có ba chữ số. Bạn Bình chọn ngẫu nhiên $3$ số phân biệt trong tập hợp $\\{1; 2; 3; 4; 5; 6; 7; 8\\}$ và sắp xếp chúng theo thứ tự giảm dần để tạo thành một số có ba chữ số. Tính xác suất để số của bạn An chọn lớn hơn số của bạn Bình chọn.</p>`,
        hint: 'Không gian mẫu: $n(\\Omega) = C_9^3 \\cdot C_8^3 = 84 \\times 56 = 4704$. Chia 2 trường hợp của An: TH1: An chọn có số $9$ ($C_8^2 = 28$ cách), khi đó chữ số hàng trăm của An là $9$ nên luôn lớn hơn số của Bình ($28 \\times 56$ trường hợp). TH2: An chọn 3 số thuộc $\\{1..8\\}$ ($C_8^3 = 56$ cách). Khi đó vai trò của An và Bình hoàn toàn đối xứng trên $56$ bộ số: số cặp mà An > Bình là $\\frac{56^2 - 56}{2} = C_{56}^2 = 1540$. Tổng: $28 \\times 56 + 1540 = 3108 \\implies P = \\frac{3108}{4704} = \\frac{37}{56}$.'
    },
    {
        id: 'd15_c35', topic: 'cd4', subtopic: '4.1. Xác suất kết hợp Số học (Chẵn lẻ, Chia hết, CSC)',
        source: 'Đề 15 - Câu 35 & Đề 19 - Câu 22', isKey: true, isTuLuan: false,
        title: 'Chọn 3 quả cầu từ 45 quả cầu {1..45} sao cho tổng chia hết cho 4 hoặc tích chia hết cho 8',
        problem: `<p>Một hộp chứa $45$ quả cầu có cùng kích thước và khối lượng được đánh số từ $1$ đến $45$. Lấy ngẫu nhiên $3$ quả cầu từ hộp đó. Tính:</p>
        <p class="pl-4">a) Xác suất để tổng $3$ số ghi trên $3$ quả cầu là một số lẻ.</p>
        <p class="pl-4">b) Xác suất để tổng $3$ số ghi trên $3$ quả cầu là một số chia hết cho $4$.</p>
        <p class="pl-4">c) Xác suất để tích $3$ số ghi trên $3$ quả cầu là một số chia hết cho $8$.</p>`,
        hint: 'Tập $\\{1..45\\}$ chia theo số dư cho 4 gồm: $A_0$ (chia hết cho 4: 11 số), $A_1$ (chia 4 dư 1: 12 số), $A_2$ (chia 4 dư 2: 11 số), $A_3$ (chia 4 dư 3: 11 số). Câu b: Tổng chia hết cho 4 gồm 5 trường hợp số dư: $(0,0,0), (0,1,3), (0,2,2), (1,1,2), (2,3,3)$.'
    },
    {
        id: 'd16_c46', topic: 'cd4', subtopic: '4.1. Xác suất kết hợp Số học (Chẵn lẻ, Chia hết, CSC)',
        source: 'Đề 16 - Câu 46 & Đề 26 - Câu 22 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Chọn 3 số từ {1..25} sao cho a² + b² + c² chia hết cho 5 & Chọn 4 thẻ từ {1..30}',
        problem: `<p><strong>[Đề 16 - Câu 46]:</strong> Chọn ngẫu nhiên $3$ số phân biệt $a, b, c$ trong tập hợp $S = \\{1; 2; 3; \\dots; 25\\}$. Tính xác suất để $3$ số chọn ra thỏa mãn $a^2 + b^2 + c^2$ chia hết cho $5$.</p>
        <p class="mt-2"><strong>[Đề 26 - Câu 22]:</strong> Có $30$ tấm thẻ đánh số từ $1$ đến $30$. Chọn ngẫu nhiên ra $4$ tấm thẻ. Tính xác suất để có $2$ tấm thẻ mang số lẻ, $2$ tấm thẻ mang số chẵn trong đó chỉ có đúng $1$ tấm thẻ chia hết cho $4$.</p>`,
        hint: 'Đề 16 Câu 46: Số chính phương chia cho 5 chỉ có thể dư $0$ (5 số chia hết cho 5), dư $1$ (10 số tận cùng $1, 4, 6, 9$) hoặc dư $4$ (10 số tận cùng $2, 3, 7, 8$). Tổng $a^2+b^2+c^2 \\vdots 5$ khi bộ số dư là $(0,0,0)$ hoặc $(0,1,4)$. Số cách chọn: $C_5^3 + C_5^1 \\cdot C_{10}^1 \\cdot C_{10}^1 = 10 + 500 = 510$ trên $C_{25}^3 = 2300$.'
    },
    {
        id: 'd08_c12', topic: 'cd4', subtopic: '4.2. Xác suất Hình học, Đa giác đều & Đường đi trên lưới',
        source: 'Đề 08 - Câu 12 & Đề 07 - Câu 1 & Đề 01 - Câu 4', isKey: true, isTuLuan: false,
        title: 'Đếm tam giác trên đa giác đều: Tam giác nhọn, Tam giác vuông & Không có cạnh đa giác',
        problem: `<p><strong>[Đề 01 - Câu 4]:</strong> Cho đa giác lồi có $10$ đỉnh $A_1A_2\\dots A_{10}$. Có bao nhiêu tam giác có ba đỉnh là đỉnh của đa giác đã cho, trong đó không có hai đỉnh nào của tam giác là hai đỉnh kề nhau của đa giác?</p>
        <p class="mt-2"><strong>[Đề 08 - Câu 12]:</strong> Cho một đa giác đều $20$ đỉnh (hoặc $2n$ đỉnh). Lấy ngẫu nhiên ba đỉnh của đa giác. Tính xác suất để tam giác tạo thành từ ba đỉnh đó là một tam giác nhọn (hoặc tam giác vuông).</p>`,
        hint: 'Đa giác đều $2n$ đỉnh có $n$ đường chéo đi qua tâm. Số tam giác vuông: $n(2n-2)$. Số tam giác tù: chọn 1 đỉnh làm góc tù (có $2n$ cách), 2 đỉnh còn lại nằm cùng một phía đường kính đi qua đỉnh đó (có $C_{n-1}^2$ cách) $\\Rightarrow 2n \\cdot C_{n-1}^2$ tam giác tù. Lấy $C_{2n}^3$ trừ đi vuông và tù được tam giác nhọn.'
    },
    {
        id: 'd09_c17', topic: 'cd4', subtopic: '4.2. Xác suất Hình học, Đa giác đều & Đường đi trên lưới',
        source: 'Đề 09 - Câu 17 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Bài toán xếp ngẫu nhiên 20 con thỏ vào 10 chuồng, mỗi chuồng 2 con',
        problem: `<p>Một gia đình nông dân quyết định mở rộng mô hình chăn nuôi nên đã mua về $20$ con thỏ con từ một trang trại giống. Gia đình có sẵn hệ thống $10$ chuồng, mỗi chuồng được thiết kế để nuôi đúng $2$ con thỏ. Đàn thỏ gồm có $1$ con lông màu đen, $1$ con lông màu xám, $1$ con lông màu vàng và $17$ con thỏ còn lại đều có lông màu trắng. Gia đình tiến hành bắt ngẫu nhiên từng con thỏ và thả vào các chuồng sao cho mỗi chuồng có đúng $2$ con thỏ. Tính xác suất để sau khi sắp xếp ngẫu nhiên, có một chuồng chứa cặp thỏ lông màu đen và lông màu xám, đồng thời không có chuồng nào chứa cặp thỏ lông màu đen và lông màu vàng.</p>`,
        hint: 'Nhận xét sắc bén: Mỗi chuồng chỉ chứa đúng 2 con thỏ, nên nếu thỏ Đen đã ở cùng chuồng với thỏ Xám thì chắc chắn thỏ Đen không thể ở cùng chuồng với thỏ Vàng! Do đó điều kiện thứ hai hoàn toàn tự động thỏa mãn. Nếu xếp theo 10 chuồng: $n(\\Omega) = \\frac{20!}{2^{10}}$, số cách thuận lợi là chọn 1 chuồng cho cặp (Đen, Xám) có $10 \\times 2!$ cách, 18 con còn lại xếp vào 9 chuồng có $\\frac{18!}{2^9}$ cách $\\Rightarrow P = \\frac{1}{19}$.'
    },
    {
        id: 'd14_c24', topic: 'cd4', subtopic: '4.2. Xác suất Hình học, Đa giác đều & Đường đi trên lưới',
        source: 'Đề 14 - Câu 24 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Bài toán "Miền tam giác đẹp nhất" và xác suất chọn bộ 3 cạnh tam giác Hạnh phúc',
        problem: `<p>Tập hợp con $M$ của tập hợp $S = \\{1; 2; 3; \\dots; 20\\}$ được gọi là <em>miền tam giác đẹp</em> của tập $S$ nếu mọi $a, b, c \\in M$ đôi một khác nhau thì $a, b, c$ là số đo $3$ cạnh của một tam giác; miền tam giác có nhiều phần tử nhất của $S$ được gọi là <em>miền tam giác đẹp nhất</em> của $S$. Mỗi bộ $3$ phần tử của một miền tam giác đẹp được gọi là bộ số "Hạnh phúc" nếu số nhỏ nhất trong chúng không nhỏ hơn $12$. Xét $T$ là một miền tam giác đẹp nhất của $S$. Một hộp đựng tất cả các thẻ được đánh số bởi tất cả các phần tử thuộc $T$. Người chơi bốc ngẫu nhiên một lần $3$ thẻ từ hộp. Tính xác suất để bốc được $3$ thẻ tương ứng bộ số "Hạnh phúc".</p>`,
        hint: 'Giả sử $T$ có các phần tử $x_1 < x_2 < \\dots < x_k \\le 20$. Điều kiện cần và đủ để mọi bộ 3 số trong $T$ lập thành 3 cạnh tam giác là tổng 2 số nhỏ nhất lớn hơn số lớn nhất: $x_1 + x_2 > x_k$. Để $k$ lớn nhất, ta chọn $x_k = 20$ và $T$ gồm các số nguyên liên tiếp từ $x_1$ đến $20$: $x_1 + (x_1 + 1) > 20 \\iff 2x_1 \\ge 20 \\iff x_1 = 10$. Vậy $T = \\{10; 11; \\dots; 20\\}$ có $11$ phần tử. Bộ "Hạnh phúc" có $\\min \\ge 12$ tức cả 3 số thuộc $\\{12; 13; \\dots; 20\\}$ ($9$ số) $\\implies P = \\frac{C_9^3}{C_{11}^3} = \\frac{84}{165} = \\frac{28}{55}$.'
    },
    {
        id: 'd20_c47', topic: 'cd4', subtopic: '4.2. Xác suất Hình học, Đa giác đều & Đường đi trên lưới',
        source: 'Đề 20 - Câu 47 & Đề 23 - Câu 41', isKey: true, isTuLuan: false, diagram: 'd20_c47',
        title: 'Xác suất hai người / hai con kiến di chuyển ngắn nhất trên lưới ô vuông gặp nhau',
        problem: `<p><strong>[Đề 20 - Câu 47]:</strong> Hai người tham gia một trò chơi di chuyển theo cạnh của các ô hình chữ nhật trên lưới $11 \\times 6$ ô vuông như trong hình. Người thứ nhất đi từ điểm $A$ đến điểm $B$, người thứ hai đi từ điểm $E$ đến điểm $F$. Biết rằng cả hai người cùng đi ngẫu nhiên và theo con đường ngắn nhất. Tính xác suất để cả hai người cùng đi qua điểm $I$ (nút lưới cách $A$ $8$ ô ngang, $2$ ô dọc).</p>
        <p class="mt-2"><strong>[Đề 23 - Câu 41]:</strong> Cho một lưới ô vuông gồm $16$ ô vuông nhỏ ($4 \\times 4$). Con kiến thứ nhất ở góc dưới trái $A$ muốn di chuyển lên góc trên phải $B$ (chỉ đi sang phải hoặc lên trên), con kiến thứ hai ở $B$ muốn di chuyển xuống $A$ (chỉ đi sang trái hoặc xuống dưới). Hai con kiến xuất phát cùng lúc với cùng vận tốc $1$ cạnh/phút. Tính xác suất để hai con kiến không gặp nhau trên đường đi.</p>`,
        hint: 'Ở Đề 20 Câu 47: Số đường ngắn nhất đi qua $m$ đoạn ngang và $n$ đoạn dọc là $C_{m+n}^m$. Người 1 đi $A \\to I \\to B$ có $C_{8+2}^2 \\cdot C_{3+4}^3$ cách trên $C_{11+6}^6$. Ở Đề 23 Câu 41: Hai con kiến chỉ có thể gặp nhau sau đúng 4 bước tại một trong 5 đỉnh trên đường chéo phụ của lưới $4 \\times 4$. Số cách gặp tại đỉnh thứ $k$ ($k=0..4$) là $(C_4^k)^2 \\cdot (C_4^{4-k})^2 = (C_4^k)^4$.'
    },
    {
        id: 'hp27_c6_ham_xs', topic: 'cd4', subtopic: '4.1. Xác suất kết hợp Số học (Chẵn lẻ, Chia hết, CSC)',
        source: 'Đề Cụm Hải Phòng Lần 2 (16/10/2026) - Phần III - Câu 6 (Chuyển Tự luận)', isKey: true, isTuLuan: true,
        title: 'Chọn ngẫu nhiên bộ hệ số (a, b, c) để đồ thị hàm trùng phương y = ax⁴ + bx² + c có 3 điểm cực trị nằm trên Ox',
        problem: `<p>Trong một tiết học môn Toán, giáo viên mời ba học sinh $A, B, C$ thực hiện trò chơi như sau: Mỗi bạn $A, B, C$ chọn ngẫu nhiên một số nguyên khác $0$ thuộc khoảng $(-6; 6)$ và lần lượt thế vào ba tham số $a, b, c$ của hàm số $y = ax^4 + bx^2 + c$.</p>
        <p class="pl-4">a) Tính xác suất để hàm số thu được có ba điểm cực trị.</p>
        <p class="pl-4">b) Tính xác suất để đồ thị hàm số thu được có ba điểm cực trị đều nằm phía trên trục hoành $Ox$.</p>`,
        hint: 'Cực kỳ sát với Câu 5 Đề TP.HCM 2025-2026! Tập giá trị của mỗi hệ số là $X = \\{-5; -4; -3; -2; -1; 1; 2; 3; 4; 5\\}$ ($10$ phần tử) $\\implies n(\\Omega) = 10^3 = 1000$. a) Có 3 cực trị $\\iff ab < 0$: có $2 \\times 5 \\times 5 \\times 10 = 500$ bộ. b) Ba điểm cực trị là $A(0; c)$ và $B, C\\left(\\pm\\sqrt{-\\frac{b}{2a}}; c - \\frac{b^2}{4a}\\right)$ đều có tung độ dương $\\iff c > 0$ và $c - \\frac{b^2}{4a} > 0$. Chia 2 TH: TH1 ($a < 0, b > 0, c > 0$): hiển nhiên $c - \\frac{b^2}{4a} > 0$ nên có $5 \\times 5 \\times 5 = 125$ bộ; TH2 ($a > 0, b < 0, c > 0$): đếm số bộ thỏa $b^2 < 4ac$ được $101$ bộ. Tổng: $226$ bộ $\\implies P = \\frac{226}{1000} = \\frac{113}{500}$.'
    },
    {
        id: 'na27_tl_c4_quayso', topic: 'cd4', subtopic: '4.1. Xác suất kết hợp Số học (Chẵn lẻ, Chia hết, CSC)',
        source: 'Đề Chính Thức Sở Nghệ An 2026-2027 - Câu IV (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Quay vòng số 6 ô độc lập 4 lần sao cho 4 số thu được chia thành hai nhóm có tổng bằng nhau',
        problem: `<p>Tại một sự kiện tri ân khách hàng, ban tổ chức thiết kế trò chơi quay số trúng thưởng. Vòng quay được chia thành $6$ hình quạt bằng nhau và được đánh số từ $1$ đến $6$. Người tham gia trò chơi quay chiếc vòng quay độc lập $4$ lần liên tiếp (mỗi lần kim dừng ngẫu nhiên ở một ô và xác suất quay vào mỗi ô là như nhau). Nếu kết quả $4$ số trong $4$ lần quay chia được thành hai nhóm (gồm $2$ số và $2$ số, hoặc $1$ số và $3$ số) có tổng bằng nhau thì người chơi sẽ trúng thưởng. Tính xác suất để người chơi trúng thưởng sau $4$ lần quay.</p>`,
        hint: 'Không gian mẫu $n(\\Omega) = 6^4 = 1296$. Gọi 4 số quay được (sắp thứ tự không giảm) là $a \\le b \\le c \\le d$. Chia được thành 2 nhóm có tổng bằng nhau khi và chỉ khi: (Loại 1: Nhóm 2-2) $a + d = b + c$; hoặc (Loại 2: Nhóm 1-3) $d = a + b + c$. Lưu ý liệt kê các tập đa hợp $\\{a,b,c,d\\}$ rồi nhân số hoán vị lặp $\\frac{4!}{k_1! k_2! \\dots}$ để không bị trùng giữa hai loại (ví dụ bộ $(1,2,3,6)$ thì $6=1+2+3$, còn bộ $(1,1,2,2)$ thì $1+2=1+2$).'
    },
    {
        id: 'bn27_cross_xacsuat', topic: 'cd4', subtopic: '4.1. Xác suất kết hợp Số học (Chẵn lẻ, Chia hết, CSC)',
        source: 'Đề Cụm TT1-QV1-LVT Bắc Ninh 2026-2027 (Phần III Câu 4) & Tây Nam Nghệ An (Câu 5 Tự luận)', isKey: true, isTuLuan: true, diagram: 'bn27_cross',
        title: 'Xếp 5 số hoặc 5 thẻ màu vào hình chữ thập (A, B, C, D, O) thỏa mãn điều kiện tổng hoặc khác màu - khác số',
        problem: `<p><strong>1. [Đề Cụm TT1-QV1-LVT Bắc Ninh 2026-2027]:</strong> Chọn ngẫu nhiên $5$ số phân biệt từ tập hợp $X = \\{2; 4; 6; 8; 10; 12; 13; 14; 16; 18; 20\\}$ ($11$ phần tử) để xếp vào $5$ ô $A, B, C, D, O$ như hình vẽ (mỗi ô xếp một số). Tính xác suất của biến cố $Y$: "Số $13$ xếp ở ô $O$ và tổng các số xếp ở các ô $A, O, C$ bằng tổng các số xếp ở các ô $B, O, D$".</p>
        <p class="mt-2"><strong>2. [Đề Tây Nam Nghệ An 2026-2027 - Câu 5 Tự luận]:</strong> Cho $5$ thẻ màu xanh, $5$ thẻ màu đỏ và $5$ thẻ màu vàng, mỗi loại được đánh số thứ tự từ $1$ đến $5$; tất cả thẻ đều có dạng hình vuông $1 \\times 1$. Chọn ngẫu nhiên $5$ thẻ để ghép vào hình chữ thập gồm ô tâm $O$ và 4 ô cánh $A, B, C, D$ (chung cạnh với $O$, đôi một chung đỉnh giữa các ô kề nhau). Tính xác suất để hai hình vuông có đúng $1$ cạnh chung thì khác màu, và hai hình vuông có đúng $1$ đỉnh chung thì khác số.</p>`,
        hint: '1) Không gian mẫu $n(\\Omega) = A_{11}^5$. Đặt số $13$ vào ô $O$, điều kiện trở thành $A + C = B + D$ với $A, B, C, D$ lấy từ 10 số chẵn $\\{2; 4; \\dots; 20\\}$ (chia 2 quy về $\\{1; 2; \\dots; 10\\}$). Đếm số bộ 4 số có $A+C=B+D$ rồi nhân $8$ cách hoán vị $(A,C)$ và $(B,D)$. 2) Ô tâm $O$ chung cạnh với cả $A, B, C, D$ nên nếu chọn màu cho $O$ (3 cách) và số cho $O$ (5 cách), thì 4 ô $A, B, C, D$ chỉ được lấy từ 2 màu còn lại và phải thỏa $(A, B), (B, C), (C, D), (D, A)$ khác số!'
    },
    {
        id: 'qn27_c17_luoi', topic: 'cd4', subtopic: '4.2. Xác suất Hình học, Đa giác đều & Đường đi trên lưới',
        source: 'Đề Cụm 5 Quảng Ninh 2026-2027 - Câu 17 (Tự luận) & Đề Cụm Bắc Ninh (Lưới 4x6)', isKey: true, isTuLuan: true,
        title: 'Chọn ngẫu nhiên 3 điểm nguyên trên lưới ô vuông 5x5 (25 điểm) hoặc 4x6 (24 điểm) tạo thành một tam giác',
        problem: `<p><strong>1. [Đề Cụm 5 Quảng Ninh 2026-2027 - Câu 17 Tự luận]:</strong> Gọi $S$ là tập hợp tất cả các điểm $M(x; y)$ có tọa độ là các số nguyên thỏa mãn $0 \\le x \\le 4; 0 \\le y \\le 4$ (lưới $5 \\times 5$ gồm $25$ điểm). Chọn ngẫu nhiên $3$ điểm thuộc $S$. Tính xác suất để ba điểm được chọn là ba đỉnh của một tam giác.</p>
        <p class="mt-2"><strong>2. [Đề Cụm Bắc Ninh 2026-2027]:</strong> Có $24$ chiếc đinh được đóng thành bảng lưới gồm $4$ cột và $6$ hàng. Chọn ngẫu nhiên $3$ đinh phân biệt từ $24$ đinh đã cho. Tính xác suất để ba đinh được chọn tạo thành một tam giác.</p>`,
        hint: '1) Phương pháp chuẩn Tự luận: $n(\\Omega) = C_{25}^3 = 2300$. Đếm số bộ 3 điểm thẳng hàng theo hệ số góc $k$: Hàng ngang ($5 C_5^3 = 50$); Cột dọc ($5 C_5^3 = 50$); Đường chéo $k = \\pm 1$ ($2(C_5^3 + 2C_4^3 + 2C_3^3) = 40$); Đường xiên $k = \\pm 2$ và $k = \\pm \\frac{1}{2}$ ($4 \\times 3 = 12$ bộ). Tổng số bộ thẳng hàng là $152 \\implies$ số tam giác là $2300 - 152 = 2148 \\implies P = \\frac{537}{575}$.'
    },
    {
        id: 'bn27_18cau_hue_c3', topic: 'cd4', subtopic: '4.1. Xác suất kết hợp Số học (Chẵn lẻ, Chia hết, CSC)',
        source: 'Đề Cụm Bắc Ninh 17/10/2026 (Phần III Câu 2) & Đề TP. Huế 2026-2027 (Câu 3 Tự luận)', isKey: true, isTuLuan: true,
        title: 'Chọn 4 quả cầu từ 8 đỏ, 10 xanh không có 2 quả cùng màu liên tiếp & Đếm số 5 chữ số chia hết cho 17',
        problem: `<p><strong>1. [Đề Cụm Bắc Ninh 17/10/2026]:</strong> Một hộp chứa $18$ quả cầu gồm $8$ quả màu đỏ (đánh số từ $1$ đến $8$) và $10$ quả màu xanh (đánh số từ $1$ đến $10$). Lấy ngẫu nhiên đồng thời $4$ quả cầu từ hộp. Tính xác suất để lấy được $4$ quả cầu thỏa mãn đồng thời hai điều kiện: Có cả quả màu đỏ và quả màu xanh; Không có hai quả cầu nào cùng màu mà có số thứ tự liên tiếp nhau.</p>
        <p class="mt-2"><strong>2. [Đề TP. Huế 2026-2027 - Câu 3 Tự luận]:</strong> Gọi $A$ là tập hợp tất cả các số tự nhiên có $5$ chữ số. Chọn ngẫu nhiên một số từ tập $A$, tính xác suất để chọn được một số chia hết cho $17$ và có chữ số hàng đơn vị bằng $3$.</p>`,
        hint: '1) Công thức chọn $k$ số từ $n$ số $\\{1..n\\}$ không có 2 số liên tiếp là $C_{n-k+1}^k$. Xét 3 TH: (1 đỏ, 3 xanh): $C_8^1 \\cdot C_{10-3+1}^3 = 8 \\cdot C_8^3 = 448$; (2 đỏ, 2 xanh): $C_{8-2+1}^2 \\cdot C_{10-2+1}^2 = C_7^2 \\cdot C_9^2 = 21 \\cdot 36 = 756$; (3 đỏ, 1 xanh): $C_6^3 \\cdot C_{10}^1 = 200$. Tổng: $1404$ cách trên $C_{18}^4 = 3060 \\implies P = \\frac{39}{85}$. 2) Số có dạng $N = 10a + 3$ với $a \\in \\{1000; 1001; \\dots; 9999\\}$ ($9000$ số). Ta có $10a + 3 \\vdots 17 \\iff 10(a - 5) \\vdots 17 \\iff a \\equiv 5 \\pmod{17}$, đếm được $530$ số $\\implies P = \\frac{53}{900}$.'
    },
    {
        id: 'th27_xepsach_vongtron', topic: 'cd4', subtopic: '4.1. Xác suất kết hợp Số học (Chẵn lẻ, Chia hết, CSC)',
        source: 'Đề KSCL Cụm Thanh Hóa 2026-2027 - Phần I Câu 20 & Phần III Câu 1 (Chuyển Tự luận)', isKey: true, isTuLuan: true,
        title: 'Xếp 16 cuốn sách của 8 môn vào 5 ngăn kệ theo tổ hợp khối thi & Đặt 4 số vào vòng tròn thỏa bất đẳng thức tổng',
        problem: `<p><strong>1.</strong> Cho tập $X = \\{1; 2; 3; \\dots; 12; 13\\}$. Chọn ngẫu nhiên $4$ số phân biệt từ tập $X$ rồi đặt $1$ số vào vòng tròn lớn ở chính giữa, đặt $3$ số còn lại vào ba vòng tròn nhỏ xung quanh (ba vòng tròn nhỏ không phân biệt vị trí). Tính xác suất để tổng các số tự nhiên trên hai vòng tròn nhỏ bất kì luôn nhỏ hơn số ở vòng tròn lớn chính giữa, đồng thời tổng cả ba số trên ba vòng tròn nhỏ luôn lớn hơn số ở vòng tròn lớn.</p>
        <p class="mt-2"><strong>2.</strong> Bác An giúp con trai sắp xếp $16$ cuốn sách ôn thi vào một chiếc kệ $5$ ngăn phân biệt (đánh số $1, 2, 3, 4, 5$). $16$ cuốn sách này thuộc $8$ môn học khác nhau: Toán, Lý, Hóa, Sinh, Sử, Địa, Văn, Anh; mỗi môn gồm $2$ cuốn (SGK và SBT). Hãy tính tổng số cách sắp xếp $T$ thỏa mãn đồng thời 4 quy tắc: (i) Mỗi ngăn chứa tối đa $5$ cuốn và không ngăn nào trống; (ii) Hai cuốn sách cùng môn phải nằm chung một ngăn; (iii) Các môn trong cùng một tổ hợp thi gồm (Văn, Sử, Địa), (Toán, Lý, Hóa), (Toán, Hóa, Sinh) và (Toán, Lý, Anh) phải nằm ở $3$ ngăn liên tiếp; (iv) Trong mỗi ngăn, sách được xếp thành hàng ngang từ trái sang phải.</p>`,
        hint: '1) Số phần tử không gian mẫu: Chọn 4 số rồi chọn 1 số đặt vào giữa có $n(\\Omega) = 4 \\cdot C_{13}^4 = 2860$. Gọi 4 số lấy ra là $a < b < c < d$. Để tổng 2 số nhỏ bất kì nhỏ hơn số ở giữa thì số ở giữa bắt buộc phải là $d$ và thỏa $b + c < d < a + b + c$. Suy ra $a \\ge 2$ và $d \\ge 8$. Đếm theo $d \\in \\{8; 9; 10; 11; 12; 13\\}$ có lần lượt $1 + 1 + 3 + 4 + 7 + 9 = 25$ bộ $\\implies P = \\frac{25}{2860} = \\frac{5}{572}$. 2) Vì 2 cuốn cùng môn chung ngăn và mỗi ngăn $\\le 5$ cuốn nên phải có 3 ngăn chứa 2 môn (4 cuốn) và 2 ngăn chứa 1 môn (2 cuốn), số hoán vị sách trong các ngăn là $(4!)^3 (2!)^2$. Môn Toán xuất hiện trong 3 tổ hợp tự nhiên nên Toán bắt buộc ở Ngăn 3! Chia 4 trường hợp phân bổ 4 môn (Lý, Hóa, Sinh, Anh) và cụm 3 ngăn liên tiếp của (Văn, Sử, Địa) được $108$ cách phân môn $\\implies T = 108 \\cdot (4!)^3 (2!)^2$.'
    },
    {
        id: 'hh27_2duong_2thung', topic: 'cd4', subtopic: '4.2. Xác suất Hình học, Đa giác đều & Đường đi trên lưới',
        source: 'Đề KSCL Cụm Hoằng Hóa Lần 2 (2026-2027) - Phần I Câu 20, Phần II Câu 5 & Phần III Câu 4 (Chuyển Tự luận)', isKey: true, isTuLuan: true,
        title: 'Chọn 3 điểm trên 2 đường thẳng song song cách đều (Trung điểm, Diện tích), Biện luận 2 thùng bi & Lập số chia hết cho 6',
        problem: `<p><strong>1.</strong> Cho hai đường thẳng $d_1, d_2$ song song và cách nhau $2\\text{ cm}$. Trên $d_1$ lấy $7$ điểm phân biệt $A_1, A_2, \\dots, A_7$ sao cho $A_1A_2 = A_2A_3 = \\dots = A_6A_7 = 1\\text{ cm}$; trên $d_2$ lấy $6$ điểm $B_1, B_2, \\dots, B_6$ sao cho $B_1B_2 = B_2B_3 = \\dots = B_5B_6 = 1\\text{ cm}$. Chọn ngẫu nhiên $3$ điểm từ $13$ điểm trên. Tính xác suất để:</p>
        <p class="pl-4">a) Ba điểm được chọn có $1$ điểm là trung điểm của đoạn thẳng nối hai điểm còn lại.</p>
        <p class="pl-4">b) Ba điểm được chọn tạo thành một tam giác có diện tích bằng $1\\text{ cm}^2$.</p>
        <p class="mt-2"><strong>2.</strong> Có $25$ quả cầu gồm $2$ loại đen và trắng được đặt vào hai thùng (mỗi thùng có ít nhất 1 quả), biết thùng nào có tổng số quả cầu nhiều hơn thì số quả cầu trắng cũng nhiều hơn. Lấy ngẫu nhiên mỗi thùng $1$ quả, biết xác suất lấy được $2$ quả trắng là $0,48$. Tính xác suất để lấy được $1$ quả đen và $1$ quả trắng.</p>
        <p class="mt-2"><strong>3.</strong> Gọi $S$ là tập hợp các số tự nhiên có $7$ chữ số lập từ tập $A = \\{1; 2; 3; 4; 5; 6\\}$. Chọn ngẫu nhiên một số từ $S$. Tính xác suất để số được chọn chia hết cho $6$ và có mặt đủ cả $6$ chữ số của tập $A$.</p>`,
        hint: '1) $n(\\Omega) = C_{13}^3 = 286$. a) Ba điểm thẳng hàng lập thành đoạn có 1 điểm là trung điểm khi hai đầu mút cùng thuộc $d_1$ hoặc cùng thuộc $d_2$ và cách nhau một số chẵn $\\text{cm}$ (cùng tính chẵn lẻ chỉ số): trên $d_1$ có $C_4^2 + C_3^2 = 9$ bộ; trên $d_2$ có $C_3^2 + C_3^2 = 6$ bộ $\\implies P_a = \\frac{15}{286}$. b) Vì $d(d_1, d_2) = h = 2\\text{ cm}$ nên $S_{\\triangle} = \\frac{1}{2} \\cdot \\text{đáy} \\cdot 2 = 1 \\iff$ đáy bằng $1\\text{ cm}$: có $6 \\times 6 + 5 \\times 7 = 71$ tam giác $\\implies P_b = \\frac{71}{286}$. 2) Gọi $m_1 > m_2$ là tổng số quả ở 2 thùng ($m_1 + m_2 = 25$) và $t_1 > t_2$ là số quả trắng: $\\frac{t_1 t_2}{m_1 m_2} = 0,48 = \\frac{12}{25} \\implies m_1 m_2 \\vdots 25 \\implies m_1 = 15, m_2 = 10 \\implies t_1 t_2 = 72 \\implies t_1 = 9, t_2 = 8$, suy ra xác suất 1 trắng 1 đen là $\\frac{9\\cdot 2 + 6\\cdot 8}{150} = 0,44$. 3) Đủ mặt 6 chữ số nên có 1 chữ số xuất hiện 2 lần, 5 chữ số kia mỗi số 1 lần. Tổng $1+2+3+4+5+6 = 21 \\vdots 3$, nên chữ số lặp lại phải chia hết cho $3$ (là $3$ hoặc $6$) và chữ số tận cùng phải chẵn ($2, 4, 6$).'
    },
    {
        id: 'vdc_banhxe_batdien', topic: 'cd4', subtopic: '4.2. Xác suất Hình học, Đa giác đều & Đường đi trên lưới',
        source: 'Ngân hàng VD-VDC - Chương I Câu 326 & Câu 409 (Chuyển Tự luận)', isKey: true, isTuLuan: true,
        title: 'Cân bằng động học Rotor 9 cánh quạt trên đa giác đều 9 đỉnh & Tô màu 8 mặt đèn lồng Bát diện đều',
        problem: `<p><strong>1.</strong> Một kỹ sư lắp ráp một rotor của động cơ phản lực có $9$ khe cắm cánh quạt được đánh số cố định từ $1$ đến $9$ theo vòng tròn (tạo thành $9$ đỉnh của một đa giác đều). Do sai số chế tạo, $9$ cánh quạt có khối lượng thực tế là các số nguyên phân biệt từ $1\\text{ gam}$ đến $9\\text{ gam}$. Để đảm bảo rotor cân bằng động học khi quay, kỹ sư lắp đặt sao cho: Chia $9$ cánh quạt thành $3$ nhóm (mỗi nhóm $3$ cánh lắp vào $3$ khe cắm tạo thành một tam giác đều, tức cách nhau đúng $3$ khe theo vòng tròn) và tổng khối lượng của $3$ cánh quạt trong mỗi nhóm phải bằng nhau. Hỏi có bao nhiêu cách sắp xếp $9$ cánh quạt vào $9$ khe cắm thỏa mãn yêu cầu?</p>
        <p class="mt-2"><strong>2.</strong> Một đèn lồng đón năm mới có dạng hình bát diện đều (gồm $8$ mặt là các tam giác đều). Nghệ nhân đã chuẩn bị $12$ tấm bìa tam giác đều bằng nhau gồm $3$ màu xanh, đỏ, vàng; mỗi màu có $4$ tấm được đánh số từ $1$ đến $4$. Tính số cách chọn $8$ tấm bìa dán lên $8$ mặt của đèn lồng sao cho hai mặt có chung một cạnh thì khác màu, và hai mặt có chung đúng một đỉnh thì khác số.</p>`,
        hint: '1) Tổng khối lượng 9 cánh là $1+2+\\dots+9 = 45$, nên mỗi nhóm 3 cánh ở 3 đỉnh tam giác đều phải có tổng bằng $15$. Các bộ phân hoạch tập $\\{1..9\\}$ thành 3 tập con 3 phần tử có tổng bằng $15$: Kiểm tra theo vị trí của số $9$: $9+5+1, 9+4+2$, kết hợp với số $8$ tìm được đúng $2$ cách phân hoạch tập $\\{1..9\\}$ thành 3 bộ tổng 15! Với mỗi cách phân hoạch: có $3! = 6$ cách gán 3 bộ vào 3 tam giác đều $(1,4,7), (2,5,8), (3,6,9)$, và trong mỗi tam giác đều có $3! = 6$ cách hoán vị 3 cánh quạt. Tổng số cách: $2 \\times 3! \\times (3!)^3 = 2 \\times 6 \\times 216 = 2592$ cách! 2) Mỗi mặt của bát diện đều có đúng 1 mặt đối diện (không chung đỉnh, không chung cạnh), 3 mặt chung cạnh và 3 mặt chung đúng 1 đỉnh.'
    },

    // ================= CHUYÊN ĐỀ 5: HÌNH HỌC KHÔNG GIAN THUẦN TÚY (GÓC, KHOẢNG CÁCH, THỂ TÍCH) =================
    {
        id: 'hcm25_b5', topic: 'cd5', subtopic: 'Đề chính thức TP.HCM 2024 - 2025',
        source: 'Đề TP.HCM 2024-2025 - Bài 5 (3,0 điểm)', isKey: true, isTuLuan: true, diagram: 'hcm25_b5',
        title: 'Chi tiết máy ghép từ khối chóp S.ABC và lăng trụ đứng A\'B\'C\'.ABC (Góc đường-mặt & mặt-mặt)',
        problem: `<p>Một chi tiết máy được ghép từ hai khối kim loại có dạng khối chóp tam giác $S.ABC$ và khối lăng trụ đứng $A\'B\'C\'.ABC$ như hình vẽ bên. Biết rằng độ dài cạnh bên của lăng trụ đứng là $a$ và hình chiếu của $S$ lên mặt phẳng $(ABC)$ nằm bên trong tam giác $ABC$. Đồng thời, chi tiết máy này có đặc điểm như sau:</p>
        <p class="pl-4">- Các khoảng cách từ $S$ đến các điểm $A, B, C$ bằng nhau và cùng bằng $\\dfrac{1}{2}$ khoảng cách từ $S$ đến $A\'$.</p>
        <p class="pl-4">- Các góc giữa các mặt phẳng $(SAB), (SBC), (SCA)$ với mặt phẳng $(ABC)$ cùng bằng $\\alpha$ và $\\tan\\alpha = \\dfrac{1}{2}\\tan\\beta$ trong đó $\\beta$ là góc giữa $SA\'$ với mặt phẳng $(A\'B\'C\')$.</p>
        <p>Tính theo $a$ thể tích của chi tiết máy này.</p>`,
        hint: 'Gọi $H$ là hình chiếu của $S$ lên $(ABC)$. Vì $SA=SB=SC$ nên $H$ là tâm ngoại tiếp; mặt khác các mặt bên tạo với đáy góc bằng nhau và $H$ nằm trong $\\triangle ABC$ nên $H$ đồng thời là tâm nội tiếp $\\implies \\triangle ABC$ đều cạnh $x$! Đặt $SH = y$, từ $\\tan\\alpha = \\frac{1}{2}\\tan\\beta \\implies y = \\frac{a}{3}$; từ $SA = \\frac{1}{2}SA\' \\implies x = \\frac{2a}{\\sqrt{3}}$. Đáp số: $V = \\frac{10a^3\\sqrt{3}}{27}$.'
    },
    {
        id: 'hcm26_c4', topic: 'cd5', subtopic: 'Đề chính thức TP.HCM 2025 - 2026 (Đề 02)',
        source: 'Đề TP.HCM 2025-2026 - Câu 4 (4,0 điểm)', isKey: true, isTuLuan: true, diagram: 'hcm26_c4',
        title: 'Viên đá quý tứ diện đều trên giá đỡ hình chóp (Góc 2 mặt phẳng & Khoảng cách 2 cạnh đối) & Tàu vũ trụ',
        problem: `<p><strong>1.</strong> Tại buổi triển lãm, một viên đá quý được trưng bày trên giá đỡ có dạng hình chóp $S.ABC$, đáy là tam giác $ABC$ cân tại $B$ nằm trên mặt bàn và $SA$ vuông góc với mặt bàn. Viên đá quý có hình dạng một khối tứ diện đều có hai cạnh đối lần lượt nằm trên hai đường thẳng chứa cạnh $SC$ và đường cao $AH$ của tam giác $SAB$ như hình vẽ. Biết $AB = 5\\text{ cm}$, góc giữa hai mặt phẳng $(SAC)$ và $(SBC)$ bằng $60^\\circ$.</p>
        <p class="pl-4">a) Chứng minh rằng tam giác $ABC$ vuông cân.</p>
        <p class="pl-4">b) Tính thể tích của viên đá quý.</p>
        <p class="mt-2"><strong>2.</strong> Một tàu vũ trụ đang ở cách mặt phẳng ranh giới giữa hai nửa không gian một khoảng bằng $a$. Phi hành đoàn biết điều đó nhưng không chắc chắn phải đi theo hướng nào để chạm đến ranh giới. Tàu vũ trụ có thể di chuyển trong không gian theo bất kỳ đường đi nào, đồng thời ghi lại độ dài quãng đường đã di chuyển và tàu có thiết bị cảm biến báo hiệu khi đã đến ranh giới. Liệu phi hành đoàn có thể chắc chắn đến được mặt phẳng ranh giới hay không, với điều kiện quãng đường di chuyển không quá $14a$?</p>`,
        hint: 'Cách chứng minh thuần túy cực gọn cho Ý 1: Hai cạnh đối của tứ diện đều vuông góc nhau nên $SC \\perp AH$. Mà $AH \\perp SB \\implies AH \\perp (SBC) \\implies AH \\perp BC$. Kết hợp $BC \\perp SA \\implies BC \\perp (SAB) \\implies BC \\perp AB \\implies \\triangle ABC$ vuông cân tại $B$! Khoảng cách giữa 2 cạnh đối của tứ diện đều cạnh $x$ là $d = \\frac{x}{\\sqrt{2}} = d(AH, SC) = d(H, SC)$ (do $AH \\perp (SBC)$ nên đoạn vuông góc chung hạ từ $H$ vuông góc trực tiếp xuống $SC$!).'
    },
    {
        id: 'd01_c11_13_14', topic: 'cd5', subtopic: '5.1. Góc, Góc nhị diện & Khoảng cách trong không gian',
        source: 'Đề 01 - Câu 11, Câu 13 & Câu 14', isKey: true, isTuLuan: false,
        title: 'Tổ hợp 3 bài toán gốc của Sở Hà Nội: Góc đường - mặt, Khoảng cách di động & Góc nhị diện',
        problem: `<p><strong>1. [Đề 01 - Câu 11]:</strong> Cho hình lăng trụ $ABCD.A\'B\'C\'D\'$ có đáy $ABCD$ là hình vuông cạnh $1$. Biết rằng $A\'A = A\'B = A\'C = 1$ và số đo góc giữa đường thẳng $AA\'$ và mặt phẳng $(A\'B\'C\'D\')$ bằng $30^\\circ$. Tính thể tích của khối lăng trụ đã cho.</p>
        <p class="mt-2"><strong>2. [Đề 01 - Câu 13]:</strong> Cho hình chóp $S.ABCD$ có đáy là hình thoi cạnh $1$ và $\\widehat{ABC} = 60^\\circ$. Biết rằng cạnh bên $SA$ vuông góc với mặt phẳng $(ABCD)$, $SA = \\sqrt{3}$ và $G$ là trọng tâm tam giác $SBC$. Xét $M$ là một điểm di động trên đường thẳng $BD$. Khoảng cách giữa hai đường thẳng $MG$ và $CD$ bằng bao nhiêu?</p>
        <p class="mt-2"><strong>3. [Đề 01 - Câu 14]:</strong> Cho hình chóp $S.ABC$ có đáy $ABC$ là tam giác vuông tại $B$, $AB = 1; BC = \\sqrt{2}$, $SA = SB = \\dfrac{\\sqrt{3}}{2}$ và $SC = \\dfrac{\\sqrt{11}}{2}$. Gọi $\\alpha$ là số đo của góc nhị diện $[S, AB, C]$, tính giá trị của $\\cos\\alpha$.</p>`,
        hint: '1) Vì $A\'A = A\'B = A\'C = 1$ nên hình chiếu $H$ của $A\'$ lên $(ABCD)$ là tâm đường tròn ngoại tiếp $\\triangle ABC$ (trung điểm $AC$). Góc $(AA\', (A\'B\'C\'D\')) = (AA\', (ABCD)) = \\widehat{A\'AH} = 30^\\circ \\implies A\'H = \\frac{1}{2}$. 2) Gọi $N$ là trung điểm $BC \\implies \\frac{SG}{SN} = \\frac{2}{3}$. Mặt phẳng chứa $MG$ và $BD$ cắt $SC$ hoặc xét mặt phẳng qua $G$ song song $BD$ và $CD$? Lưu ý $M$ di động trên $BD$ mà đề hỏi $d(MG, CD)$ không đổi tức là mặt phẳng $(GBD) \\parallel CD$? Hãy kiểm tra tính song song! 3) Gọi $I$ là trung điểm $AB \\implies SI \\perp AB$ và $BC \\perp AB$, dựng góc nhị diện $[S, AB, C]$.'
    },
    {
        id: 'd01_c17', topic: 'cd5', subtopic: '5.3. Tỉ số thể tích, Thiết diện & Cực trị hình không gian',
        source: 'Đề 01 - Câu 17 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Thể tích lăng trụ và chứng minh bất đẳng thức tổng khoảng cách bằng phương pháp chia thể tích',
        problem: `<p>Cho hình lăng trụ $ABC.A\'B\'C\'$ có đáy $ABC$ là tam giác đều cạnh $a$, mặt bên $ABB\'A\'$ là hình chữ nhật và cạnh bên $AA\' = a$. Biết rằng tam giác $A\'BC$ có diện tích bằng $3$.</p>
        <p class="pl-4">a) Tính thể tích của khối lăng trụ $ABC.A\'B\'C\'$.</p>
        <p class="pl-4">b) Xét $M$ là điểm bất kì nằm trong hình bình hành $BCC\'B\'$ và $h_1, h_2$ lần lượt là khoảng cách từ $M$ đến các mặt phẳng $(ABB\'A\'), (ACC\'A\')$. Chứng minh rằng $\\sqrt{3}(h_1 + h_2) \\le 2$.</p>`,
        hint: 'a) Vì $ABB\'A\'$ là hình chữ nhật nên $AA\' \\perp AB$, suy ra $BB\' \\perp AB$ và $A\'B = a\\sqrt{2}$. Tính diện tích $\\triangle A\'BC$ theo $a$ hoặc tìm góc nghiêng để suy ra $a$ và chiều cao lăng trụ. b) Kỹ thuật chia thể tích: Gọi $S$ là diện tích mặt bên $ABB\'A\'$ và $ACC\'A\'$. Tổng thể tích hai khối chóp tứ giác $V_{M.ABB\'A\'} + V_{M.ACC\'A\'} = \\frac{1}{3}S(h_1 + h_2) \\le V - V_{\\text{phần dư}} = \\frac{2}{3}V$.'
    },
    {
        id: 'd03_p3_c02', topic: 'cd5', subtopic: '5.1. Góc, Góc nhị diện & Khoảng cách trong không gian',
        source: 'Đề 03 - Phần III - Câu 2', isKey: true, isTuLuan: false,
        title: 'Hình chiếu của đỉnh S thỏa mãn đẳng thức vectơ 5HB + 4HC = 0 & Khoảng cách từ trung điểm M',
        problem: `<p>Cho hình chóp $S.ABC$ có $AB = 6, AC = 8$, hình chiếu vuông góc của $S$ trên mặt đáy $(ABC)$ là điểm $H$ thỏa mãn $5\\overrightarrow{HB} + 4\\overrightarrow{HC} = \\vec{0}$. Biết góc giữa $SA$ và mặt đáy bằng $60^\\circ$. Khoảng cách từ điểm $M$ đến mặt phẳng $(SAB)$ bằng $\\dfrac{10\\sqrt{3}}{13}$, với $M$ là trung điểm của cạnh $SC$. Tính thể tích của khối chóp $S.ABC$.</p>`,
        hint: 'Từ $5\\overrightarrow{HB} + 4\\overrightarrow{HC} = \\vec{0}$, điểm $H$ chia đoạn $BC$ theo tỉ số $\\frac{HB}{HC} = \\frac{4}{5} \\implies \\frac{CB}{CH} = \\frac{9}{5}$. Chuyển khoảng cách từ $M$ (trung điểm $SC$) về chân đường cao $H$: $d(M, (SAB)) = \\frac{1}{2}d(C, (SAB)) = \\frac{1}{2} \\cdot \\frac{9}{4} d(H, (SAB)) = \\frac{9}{8} d(H, (SAB))$. Từ đó tính được $d(H, (SAB))$, kết hợp góc $\\widehat{SAH} = 60^\\circ$ suy ra chiều cao $SH$ và diện tích đáy.'
    },
    {
        id: 'd04_c06', topic: 'cd5', subtopic: '5.1. Góc, Góc nhị diện & Khoảng cách trong không gian',
        source: 'Đề 04 - Câu 6 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Hình chóp đáy hình thoi, cho số đo góc nhị diện [B, SA, D] và tính khoảng cách giữa 2 đường phẳng',
        problem: `<p>Cho hình chóp $S.ABCD$ có đáy là hình thoi cạnh $a$, góc $\\widehat{ABC} = 120^\\circ$ và cạnh bên $SA$ vuông góc với mặt phẳng đáy. Gọi $M, N$ lần lượt là trung điểm $SB, SD$. Biết góc nhị diện $[B, SA, D]$... (hoặc góc nhị diện $[M, AC, N]$ / $[B, SC, D]$) bằng $120^\\circ$. Tính khoảng cách từ điểm $B$ đến mặt phẳng $(SCD)$ (hoặc khoảng cách giữa $AM$ và $SC$).</p>`,
        hint: 'Với đáy $ABCD$ là hình thoi có $\\widehat{ABC} = 120^\\circ \\implies \\widehat{BAD} = 60^\\circ$, tam giác $ABD$ và $BCD$ đều cạnh $a$. Khi $SA \\perp (ABCD)$, mặt phẳng $(SAC)$ là mặt phẳng đối xứng của hình chóp nên việc dựng góc nhị diện cạnh $SC$ (hoặc $AC$) và quy khoảng cách về chân đường cao $A$ rất thuận lợi.'
    },
    {
        id: 'd04_c10', topic: 'cd5', subtopic: '5.1. Góc, Góc nhị diện & Khoảng cách trong không gian',
        source: 'Đề 04 - Câu 10 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Lăng trụ xiên có tam giác A\'AB cân tại A\', A\'AC vuông tại A và biết khoảng cách 2 đường chéo nhau',
        problem: `<p>Cho hình lăng trụ $ABC.A\'B\'C\'$ có đáy là tam giác vuông cân tại $A$ và $AB = a$, tam giác $A\'AB$ cân tại $A\'$ và tam giác $A\'AC$ vuông tại $A$. Biết khoảng cách giữa $2$ đường thẳng $AA\'$ và $BC$ bằng $\\dfrac{a\\sqrt{3}}{4}$. Tính thể tích khối lăng trụ $ABC.A\'B\'C\'$.</p>`,
        hint: 'Kỹ thuật xác định hình chiếu của $A\'$ lên đáy $(ABC)$: Gọi $H$ là hình chiếu vuông góc của $A\'$ lên $(ABC)$. Vì $\\triangle A\'AB$ cân tại $A\'$ nên $HA = HB \\implies H$ thuộc đường trung trực của $AB$. Vì $A\'A \\perp AC$ nên theo định lý ba đường vuông góc, $HA \\perp AC$, mà $AB \\perp AC \\implies H$ nằm trên đường thẳng $AB$! Kết hợp lại, $H$ chính là TRUNG ĐIỂM của cạnh $AB$! Đặt $A\'H = h$, dựng mặt phẳng chứa $BC$ song song $AA\'$ (hoặc dựng hình bình hành) để tính $h$ từ $d(AA\', BC) = \\frac{a\\sqrt{3}}{4}$.'
    },
    {
        id: 'd05_c19_25', topic: 'cd5', subtopic: '5.1. Góc, Góc nhị diện & Khoảng cách trong không gian',
        source: 'Đề 05 - Câu 19 & Câu 25', isKey: true, isTuLuan: false,
        title: 'Khoảng cách giữa hai đường chéo nhau trong lăng trụ xiên & Góc nhị diện trong chóp tứ giác đều',
        problem: `<p><strong>1. [Đề 05 - Câu 19]:</strong> Cho hình lăng trụ $ABC.A\'B\'C\'$ có đáy $ABC$ là tam giác đều cạnh $a$. Hình chiếu của $A\'$ lên mặt phẳng $(ABC)$ là trung điểm $H$ của cạnh $AB$. Tính khoảng cách giữa hai đường thẳng $AA\'$ và $B\'C\'$, biết góc giữa hai mặt phẳng $(A\'ACC\')$ và $(ABC)$ bằng $60^\\circ$.</p>
        <p class="mt-2"><strong>2. [Đề 05 - Câu 25]:</strong> Cho hình chóp tứ giác đều $S.ABCD$ có độ dài cạnh đáy bằng $2$, góc giữa đường thẳng $SA$ và mặt phẳng $(ABCD)$ bằng $45^\\circ$. Gọi $M$ là điểm đối xứng với $C$ qua trung điểm $I$ của $SD$ và $N$ là trung điểm của $BC$.</p>
        <p class="pl-4">a) Chứng minh tam giác $SAC$ vuông cân và đường thẳng $MN$ vuông góc với đường thẳng $SD$.</p>
        <p class="pl-4">b) Tính côsin của số đo góc nhị diện $[M, BC, D]$.</p>`,
        hint: '1) Gọi $K$ là hình chiếu của $H$ lên $AC \\implies HK = \\frac{a\\sqrt{3}}{4}$. Góc $((A\'ACC\'), (ABC)) = \\widehat{A\'KH} = 60^\\circ \\implies A\'H = HK\\tan 60^\\circ = \\frac{3a}{4}$. Ta có $d(AA\', B\'C\') = d(BC, (ABB\'A\')) = d(C, (ABB\'A\')) = \\frac{a\\sqrt{3}}{2}$ (vì $(ABB\'A\') \\perp (ABC)$!). 2) Vì $M$ đối xứng $C$ qua trung điểm $I$ của $SD$ nên $SMDC$ là hình bình hành $\\implies DM \\parallel SC$ và $DM = SC$.'
    },
    {
        id: 'd06_c21', topic: 'cd5', subtopic: '5.1. Góc, Góc nhị diện & Khoảng cách trong không gian',
        source: 'Đề 06 - Câu 21 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Hình chóp đáy hình thang cân: Tính d(SB, CD), góc nhị diện [S, BC, A] và thể tích khối ghép SEBD',
        problem: `<p>Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình thang cân ($AB \\parallel CD$), $AB = 2a, AD = DC = CB = a$. Cạnh bên $SA = a\\sqrt{3}$ và vuông góc với mặt phẳng $(ABCD)$.</p>
        <p class="pl-4">1. Tính khoảng cách giữa hai đường thẳng $SB, CD$ và côsin góc phẳng nhị diện $[S, BC, A]$.</p>
        <p class="pl-4">2. Gọi $O$ là giao điểm của $AC$ và $BD$. Lấy điểm $E$ cùng phía với $S$ so với mặt phẳng $(ABCD)$ sao cho tam giác $EBD$ cân tại $E$. Biết $OE = a$, góc giữa đường thẳng $OE$ và mặt phẳng $(ABCD)$ bằng $60^\\circ$. Tính thể tích tứ diện $SEBD$.</p>`,
        hint: '1) Đáy $ABCD$ là nửa lục giác đều đường kính $AB = 2a \\implies AC \\perp BC, AC = a\\sqrt{3}$. Vì $CD \\parallel AB \\implies d(CD, SB) = d(CD, (SAB)) = d(C, (SAB)) = \\frac{a\\sqrt{3}}{2}$. Do $BC \\perp AC$ và $BC \\perp SA \\implies BC \\perp (SAC) \\implies [S, BC, A] = \\widehat{SCA}$ với $\\tan\\widehat{SCA} = \\frac{SA}{AC} = 1 \\implies \\widehat{SCA} = 45^\\circ$.'
    },
    {
        id: 'd09_c19', topic: 'cd5', subtopic: '5.1. Góc, Góc nhị diện & Khoảng cách trong không gian',
        source: 'Đề 09 - Câu 19 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Hình chóp đáy nửa lục giác đều: Từ khoảng cách d(AB, SC) tính thể tích và góc nhị diện [A, SC, D]',
        problem: `<p>Cho hình chóp $S.ABCD$ có đáy là nửa lục giác đều $ABCD$ cạnh $a$ ($AB = BC = CD = a, AD = 2a$), tam giác $SAB$ cân tại $S$, tam giác $SCD$ vuông tại $S$, khoảng cách giữa hai đường thẳng $AB$ và $SC$ là $\\dfrac{a\\sqrt{6}}{3}$.</p>
        <p class="pl-4">a) Tính thể tích khối chóp $S.ABCD$.</p>
        <p class="pl-4">b) Tính $\\cos\\alpha$ với $\\alpha$ là số đo của góc nhị diện $[A, SC, D]$.</p>`,
        hint: 'Vì $AB \\parallel CD$ nên $d(AB, SC) = d(AB, (SCD)) = d(A, (SCD)) = \\frac{a\\sqrt{6}}{3}$. Gọi $M, N$ là trung điểm $AB, CD$; sử dụng tính chất $\\triangle SAB$ cân tại $S$ ($SM \\perp AB$) và $\\triangle SCD$ vuông tại $S$ ($SN = \\frac{a}{2}$) để xác định chân đường cao $H$ của $S$ trên mặt đáy.'
    },
    {
        id: 'd10_c06', topic: 'cd5', subtopic: '5.3. Tỉ số thể tích, Thiết diện & Cực trị hình không gian',
        source: 'Đề 10 - Câu 6 & Đề 20 - Câu 40 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Lăng trụ đứng: Góc giữa hai đường thẳng AB\', BC\' và cực trị thể tích chóp khi MN // (BCC\'B\')',
        problem: `<p>Cho lăng trụ đứng $ABC.A\'B\'C\'$. Biết rằng tam giác $ABC$ vuông cân tại $A$, $BC = a\\sqrt{2}$ (tức $AB = AC = a$) và $AA\' = a\\sqrt{3}$.</p>
        <p class="pl-4">a) Tính góc giữa hai đường thẳng $AB\'$ và $BC\'$. Tính khoảng cách từ điểm $A$ đến mặt phẳng $(A\'BC)$.</p>
        <p class="pl-4">b) Gọi $M, N$ tương ứng là các điểm di động trên các đoạn thẳng $AB\'$ và $A\'C$ sao cho $MN$ luôn song song với mặt phẳng $(BCC\'B\')$. Xác định vị trí của các điểm $M, N$ sao cho thể tích của khối chóp $M.AA\'N$ có giá trị lớn nhất (hoặc nhỏ nhất).</p>`,
        hint: 'a) Tịnh tiến hoặc dùng tích vô hướng: $\\overrightarrow{AB\'} \\cdot \\overrightarrow{BC\'} = (\\overrightarrow{AB} + \\overrightarrow{AA\'})(\\overrightarrow{BC} + \\overrightarrow{AA\'}) = -a^2 + 3a^2 = 2a^2 \\implies \\cos(AB\', BC\') = \\frac{2a^2}{2a \\cdot a\\sqrt{5}} = \\frac{1}{\\sqrt{5}}$. Hạ $AI \\perp BC$ và $AH \\perp A\'I \\implies d(A, (A\'BC)) = AH = \\frac{a\\sqrt{42}}{14}$. b) Đặt $\\frac{AM}{AB\'} = x \\in (0; 1)$. Để $MN \\parallel (BCC\'B\')$, dùng định lý Thales chiếu song song suy ra $\\frac{A\'N}{A\'C} = 1 - x$. Khi đó $V_{M.AA\'N}$ tỉ lệ với $x(1-x) \\le \\frac{1}{4}$, đạt GTLN khi $M, N$ là trung điểm $AB\', A\'C$.'
    },
    {
        id: 'd11_c09_10', topic: 'cd5', subtopic: '5.1. Góc, Góc nhị diện & Khoảng cách trong không gian',
        source: 'Đề 11 - Câu 9 & Câu 10 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Quan hệ vuông góc trong hình hộp chữ nhật & Thể tích khối chóp từ khoảng cách và góc mặt - mặt',
        problem: `<p><strong>1. [Đề 11 - Câu 9]:</strong> Cho hình hộp chữ nhật $ABCD.A\'B\'C\'D\'$ có $AB = a, AD = b, AA\' = c$ và điểm $M$ thỏa mãn $\\overrightarrow{BM} = \\dfrac{1}{3}\\overrightarrow{BC}$. Gọi $N$ là điểm thuộc đoạn thẳng $BD\'$ sao cho $MN$ vuông góc với $AC\'$. Tính tỷ số $\\dfrac{BN}{BD\'}$ theo $a, b, c$ (hoặc với số đo cụ thể).</p>
        <p class="mt-2"><strong>2. [Đề 11 - Câu 10]:</strong> Cho hình chóp $S.ABC$ có đáy $ABC$ là tam giác đều, cạnh bên $SA$ vuông góc với mặt phẳng $(ABC)$. Cho biết khoảng cách từ điểm $A$ đến mặt phẳng $(SBC)$ bằng $a\\sqrt{3}$; góc giữa hai mặt phẳng $(SBC)$ và $(ABC)$ bằng $\\alpha$, với $\\cos\\alpha = \\dfrac{1}{2}$. Tính thể tích khối chóp $S.ABC$ theo $a$.</p>`,
        hint: 'Ở Câu 10: Gọi $M$ là trung điểm $BC \\implies BC \\perp (SAM)$. Hạ $AH \\perp SM$ tại $H \\implies AH = d(A, (SBC)) = a\\sqrt{3}$ và góc $((SBC), (ABC)) = \\widehat{SMA} = \\alpha = 60^\\circ$. Trong $\\triangle AHM$ vuông tại $H$: $AM = \\frac{AH}{\\sin 60^\\circ} = 2a \\implies$ cạnh tam giác đều $BC = \\frac{4a}{\\sqrt{3}}$ và $SA = AM\\tan 60^\\circ = 2a\\sqrt{3}$.'
    },
    {
        id: 'd12_c28', topic: 'cd5', subtopic: '5.3. Tỉ số thể tích, Thiết diện & Cực trị hình không gian',
        source: 'Đề 12 - Câu 28 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Giao điểm đường thẳng với mặt phẳng (Định lý Menelaus) và tính khoảng cách từ giao điểm K',
        problem: `<p>Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $1$. Cạnh $SA$ vuông góc với đáy và $SA = \\sqrt{2}$. Gọi $E, F$ lần lượt là trung điểm của $BC$ và $CD$. Điểm $M$ thuộc cạnh $SA$ sao cho $SM = 2MA$. Gọi $H$ là giao điểm của $AC$ và $EF$, $I$ là trung điểm $MH$. Mặt phẳng $(P)$ đi qua $B, D, I$ cắt $SC$ tại $K$.</p>
        <p class="pl-4">a) Tính tỉ số $\\dfrac{SK}{SC}$ và độ dài $BK$.</p>
        <p class="pl-4">b) Tính khoảng cách từ $K$ đến mặt phẳng $(SBD)$.</p>`,
        hint: 'Trong mặt phẳng $(SAC)$, gọi $O = AC \\cap BD$, đường thẳng $OI$ cắt $SC$ tại $K$ (vì $BD \\cap (SAC) = O$ nên $(BDI) \\cap (SAC) = OI$). Biết $O$ là trung điểm $AC$, $H$ là trung điểm $OC$ ($\\implies \\frac{AO}{OH} = 2$) và $I$ là trung điểm $MH$. Dùng định lý Menelaus hoặc véc-tơ trong $\\triangle SAC$ tìm ngay tỉ số $\\frac{SK}{KC}$, từ đó suy ra $\\frac{d(K, (SBD))}{d(C, (SBD))} = \\frac{OK}{OI}$ hoặc $\\frac{SK}{SC}$.'
    },
    {
        id: 'd13_c41_45', topic: 'cd5', subtopic: '5.1. Góc, Góc nhị diện & Khoảng cách trong không gian',
        source: 'Đề 13 - Câu 41 & Câu 45 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Hình chóp S.ABCD có SA = SB = SC = a, SD = a√2: Chứng minh SA ⊥ SC và tính d(SM, BD)',
        problem: `<p><strong>1. [Đề 13 - Câu 45 - Tự luận]:</strong> Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình thoi nhưng không là hình vuông. Biết rằng $SA = SB = SC = a, SD = a\\sqrt{2}$ và thể tích khối chóp đã cho bằng $\\dfrac{a^3\\sqrt{11}}{12}$.</p>
        <p class="pl-4">a) Chứng minh rằng $SA \\perp SC$.</p>
        <p class="pl-4">b) Gọi $M$ là trung điểm của cạnh $CD$. Tính khoảng cách giữa hai đường thẳng $SM$ và $BD$.</p>
        <p class="mt-2"><strong>2. [Đề 13 - Câu 41]:</strong> Cho khối lăng trụ tam giác $ABC.A\'B\'C\'$ có đáy $ABC$ là tam giác vuông cân với cạnh huyền $AB = 2$. Mặt phẳng $(AA\'B)$ vuông góc với mặt phẳng $(ABC)$, $AA\' = \\sqrt{3}$, góc $\\widehat{A\'AB}$ nhọn và mặt phẳng $(A\'AC)$ tạo với mặt phẳng $(ABC)$ một góc $60^\\circ$. Tính thể tích khối lăng trụ đã cho.</p>`,
        hint: 'Ở Câu 45a: Gọi $O = AC \\cap BD$. Vì $SA = SC$ nên $SO \\perp AC$; mặt khác $ABCD$ là hình thoi nên $BD \\perp AC \\implies AC \\perp (SBD)$. Gọi $H$ là hình chiếu của $S$ lên $BD$, vì $SA = SB = SC$ nên $HA = HB = HC \\implies \\triangle ABC$ vuông tại $B$? Không, $H \\in BD$ mà $HA = HC$ (luôn đúng do $AC \\perp BD$), để $HA = HB$ thì $H$ là tâm ngoại tiếp $\\triangle ABC$. Kết hợp hệ thức đường trung tuyến trong $\\triangle SBD$ suy ra $AC = a\\sqrt{2} \\implies SA^2 + SC^2 = AC^2 \\implies SA \\perp SC$!'
    },
    {
        id: 'd14_c17_22_23', topic: 'cd5', subtopic: '5.1. Góc, Góc nhị diện & Khoảng cách trong không gian',
        source: 'Đề 14 - Câu 17, Câu 22 & Câu 23 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Tổ hợp 3 bài Tự luận Liên trường Nghệ An: Khoảng cách đến trọng tâm G, Góc nhị diện tháp kính & Góc 2 đường',
        problem: `<p><strong>1. [Đề 14 - Câu 17]:</strong> Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình chữ nhật, $AB = 2, AD = 4$; $M$ là trung điểm của cạnh $SD$, $G$ là trọng tâm tam giác $ACD$; thể tích của khối chóp $S.ABCD$ bằng $8$. Tính khoảng cách giữa hai đường thẳng $SG$ và $BM$.</p>
        <p class="mt-2"><strong>2. [Đề 14 - Câu 22 - Tự luận]:</strong> Một công ty kiến trúc muốn thiết kế một tháp kính có dạng hình chóp tứ giác đều $S.ABCD$, mỗi thanh trụ kính tạo thành cạnh bên của tháp có chiều dài bằng $30\\text{ m}$. Góc phẳng nhị diện $[B, SA, D]$ có số đo là $\\alpha$ thỏa mãn $\\cos\\alpha = -\\dfrac{1}{2}$ (tức $\\alpha = 120^\\circ$). Hãy tính thể tích phần không gian bên trong tháp kính đã thiết kế.</p>
        <p class="mt-2"><strong>3. [Đề 14 - Câu 23 - Tự luận]:</strong> Cho lăng trụ tam giác $ABC.A\'B\'C\'$ có đáy $ABC$ là tam giác cân tại $A$, $AB = a, \\widehat{BAC} = 120^\\circ$. Hình chiếu vuông góc của $A\'$ lên mặt phẳng $(ABC)$ là điểm $H$ thuộc đường thẳng đi qua $B$ và vuông góc với $BC$ ($H$ và $A$ cùng phía bờ $BC$). Góc giữa đường thẳng $BB\'$ và mặt phẳng đáy thỏa mãn $\\tan\\varphi = \\sqrt{2}$. Trên đoạn thẳng $B\'C\'$ lấy điểm $M$ sao cho $B\'M = 2MC\'$. Biết $A\'H = a$. Tính côsin góc giữa hai đường thẳng $AM$ và $B\'C$.</p>`,
        hint: 'Ở Câu 22 (Tháp kính): Gọi $O = AC \\cap BD$. Hạ $BH \\perp SA$ tại $H$, do tính đối xứng nên $DH \\perp SA$ tại $H$, suy ra góc nhị diện $[B, SA, D]$ chính là $\\widehat{BHD} = 120^\\circ$. Đặt cạnh đáy bằng $x \\implies BD = x\\sqrt{2}, OB = \\frac{x\\sqrt{2}}{2}$. Trong $\\triangle BHD$ cân tại $H$ có $\\widehat{BHD} = 120^\\circ \\implies OH = \\frac{OB}{\\sqrt{3}} = \\frac{x}{\\sqrt{6}}$. Mặt khác trong $\\triangle SOA$ vuông tại $O$: $OH = \\frac{SO \\cdot OA}{SA}$, giải tìm $x$ và $SO$ cực nhanh!'
    },
    {
        id: 'd16_c40_45', topic: 'cd5', subtopic: '5.1. Góc, Góc nhị diện & Khoảng cách trong không gian',
        source: 'Đề 16 - Câu 40 & Câu 45 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Hình chóp có góc SBA = SCA = 90° & Tính thể tích tứ diện MNPQ nằm trên 2 đường chéo nhau',
        problem: `<p><strong>1. [Đề 16 - Câu 45 - Tự luận]:</strong> Cho hình chóp tam giác $S.ABC$ có đáy $ABC$ là tam giác đều cạnh $2a$ và $\\widehat{SBA} = \\widehat{SCA} = 90^\\circ$. Gọi $M$ là trung điểm của $BC$.</p>
        <p class="pl-4">a) Chứng minh $SM \\perp BC$.</p>
        <p class="pl-4">b) Biết góc giữa đường thẳng $SA$ và mặt đáy bằng $45^\\circ$. Tính khoảng cách từ điểm $B$ đến mặt phẳng $(SAC)$.</p>
        <p class="mt-2"><strong>2. [Đề 16 - Câu 40]:</strong> Cho lăng trụ đứng tam giác $ABC.A\'B\'C\'$ có đáy là tam giác vuông cân tại $B$, $AB = BC = 2$. Gọi $M, N$ lần lượt là trung điểm $BC$ và $BB\'$. Trên đoạn $AM, CN$ lấy các điểm $P, Q$ tương ứng sao cho $PQ = \\text{const}$... Tính thể tích khối tứ diện $AB\'CM$ (hoặc $AMPQ$) biết $AA\' = 4$.</p>`,
        hint: 'Ở Câu 45: a) $\\triangle SBA = \\triangle SCA$ (cạnh huyền $SA$ chung, $AB = AC = 2a$) $\\implies SB = SC \\implies \\triangle SBC$ cân tại $S \\implies SM \\perp BC$. b) Gọi $H$ là hình chiếu của $S$ lên $(ABC)$. Vì $SB \\perp AB \\implies HB \\perp AB$; vì $SC \\perp AC \\implies HC \\perp AC$. Do đó $ABHC$ nội tiếp đường tròn đường kính $AH \\implies AH = \\frac{2a}{\\sin 60^\\circ} = \\frac{4a}{\\sqrt{3}}$. Góc $\\widehat{SAH} = 45^\\circ \\implies SH = AH = \\frac{4a}{\\sqrt{3}}$. Từ thể tích $V_{S.ABC}$ và diện tích $\\triangle SAC$ vuông tại $C$, suy ra ngay $d(B, (SAC)) = \\frac{3V_{S.ABC}}{S_{\\triangle SAC}}$!'
    },
    {
        id: 'd18_c22_23', topic: 'cd5', subtopic: '5.1. Góc, Góc nhị diện & Khoảng cách trong không gian',
        source: 'Đề 18 - Câu 22 & Câu 23 (Tự luận Chuyên Phan Bội Châu)', isKey: true, isTuLuan: true,
        title: 'Đề Tự luận Chuyên Phan Bội Châu: Khoảng cách 2 đường chéo nhau, Nhị diện & Cực trị thiết diện chóp',
        problem: `<p><strong>1. [Đề 18 - Câu 22 - Tự luận]:</strong> Cho hình chóp $S.ABC$ có $AB = 3a, AC = 4a, BC = 5a$. Gọi $H$ là hình chiếu vuông góc của $S$ lên mặt phẳng $(ABC)$, $M$ là trung điểm $BC$. Biết $SH = a\\sqrt{3}$ và $H$ là tâm đường tròn nội tiếp tam giác $ABC$.</p>
        <p class="pl-4">a) Tính khoảng cách giữa hai đường thẳng $SA$ và $BC$.</p>
        <p class="pl-4">b) Tính côsin số đo góc nhị diện $[S, BC, A]$.</p>
        <p class="mt-2"><strong>2. [Đề 18 - Câu 23 - Tự luận]:</strong> Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành. Trên cạnh $SA, SB$ lần lượt lấy các điểm $M, N$ sao cho $\\dfrac{SM}{SA} = \\dfrac{1}{2}, \\dfrac{SN}{SB} = \\dfrac{1}{3}$. Một mặt phẳng $(\\alpha)$ không đi qua $S$, đi qua $M, N$ lần lượt cắt các cạnh $SC, SD$ tại các điểm $P, Q$. Tìm vị trí của $P, Q$ sao cho thể tích hình chóp $S.MNPQ$ đạt giá trị nhỏ nhất.</p>`,
        hint: 'Câu 22: Tam giác $ABC$ vuông tại $A$ ($3a, 4a, 5a$) có bán kính đường tròn nội tiếp $r = \\frac{3a + 4a - 5a}{2} = a$. Vậy khoảng cách từ $H$ đến cả 3 cạnh $AB, BC, CA$ đều bằng $r = a$! Do đó, hạ $HK \\perp BC \\implies HK = a$ và $\\widehat{SKH}$ chính là góc phẳng nhị diện $[S, BC, A]$, suy ra $\\cos\\widehat{SKH} = \\frac{HK}{\\sqrt{SH^2+HK^2}} = \\frac{1}{2}$! Để tính $d(SA, BC)$, dựng đường thẳng $d$ qua $A$ song song $BC$, chiếu từ chân đường cao $H$ lên $d$.'
    },
    {
        id: 'd23_c35_d27_c20', topic: 'cd5', subtopic: '5.3. Tỉ số thể tích, Thiết diện & Cực trị hình không gian',
        source: 'Đề 23 - Câu 35 & Đề 27 - Câu 20, Câu 22', isKey: true, isTuLuan: false,
        title: 'Cực trị góc giữa đường thẳng và mặt phẳng quay quanh trục & Cực trị thể tích thiết diện vuông góc',
        problem: `<p><strong>1. [Đề 23 - Câu 35]:</strong> Cho hình chóp $S.ABCD$ có đáy là hình thoi cạnh bằng $a$, $\\widehat{ABC} = 60^\\circ, SA \\perp (ABCD)$ và $SA = a\\sqrt{3}$. Giả sử $(P)$ là mặt phẳng thay đổi, luôn đi qua $A$ và vuông góc với mặt phẳng $(SCD)$. Gọi $\\alpha$ là góc giữa đường thẳng $BD$ và mặt phẳng $(P)$. Tìm giá trị lớn nhất của $\\sin\\alpha$.</p>
        <p class="mt-2"><strong>2. [Đề 27 - Câu 20]:</strong> Cho hình chóp tứ giác $S.ABCD$ có đáy là hình vuông cạnh bằng $2$; $SA = 4$ và $SA$ vuông góc với mặt phẳng đáy $(ABCD)$. Gọi $M, N$ là hai điểm thay đổi trên hai cạnh $BC, CD$ sao cho mặt phẳng $(SMN)$ vuông góc với mặt phẳng $(SAC)$. Đặt $BM = x, DN = y$, tính tổng $T = \\dfrac{1}{x^2} + \\dfrac{1}{y^2}$ (hoặc tìm vị trí $M, N$ khi thể tích khối chóp $S.AMN$ đạt giá trị lớn nhất).</p>`,
        hint: '1) Hạ $AH \\perp (SCD)$, vì $(P)$ luôn đi qua $A$ và vuông góc $(SCD)$ nên $(P)$ luôn chứa đường thẳng cố định $AH$! Góc giữa $BD$ và $(P)$ đạt GTLN khi góc giữa $BD$ và hình chiếu đạt cực trị (tức $\\sin\\alpha = \\frac{d(B, (P))}{OB} \\le \\frac{d(B, AH)}{OB}$). 2) Vì $(SMN) \\perp (SAC)$ nên giao tuyến $MN$ với đáy phải vuông góc với $AC$ (do $SA \\perp (ABCD)$), suy ra $MN \\parallel BD$!'
    },
    {
        id: 'd05_c32', topic: 'cd5', subtopic: '5.2. Khối đa diện thực tế & Trải phẳng hình không gian',
        source: 'Đề 05 - Câu 32', isKey: true, isTuLuan: false,
        title: 'Cắt 8 đỉnh của khối lập phương tạo khối đa diện 14 mặt có diện tích tất cả các mặt bằng nhau',
        problem: `<p>Một loại đá quý có dạng khối lập phương, cạnh bằng $20\\text{ (cm)}$. Để làm đồ mỹ nghệ, với mỗi đỉnh của khối lập phương người ta cắt khối lập phương bởi một mặt phẳng vuông góc với đường chéo của hình lập phương xuất phát từ đỉnh đó để tạo thành một khối mới có $14$ mặt ($8$ mặt tam giác đều và $6$ mặt bát giác) mà diện tích tất cả các mặt bằng nhau. Thể tích của khối thu được sau khi cắt là bao nhiêu $\\text{cm}^3$ (làm tròn đến hàng đơn vị)?</p>`,
        hint: 'Gọi $x$ là độ dài đoạn bị cắt trên mỗi cạnh tính từ đỉnh ($0 < x < 10$). Mặt cắt ở mỗi góc là tam giác đều cạnh $x\\sqrt{2}$ có diện tích $S_1 = \\frac{\\sqrt{3}}{4}(x\\sqrt{2})^2 = \\frac{\\sqrt{3}}{2}x^2$. Mỗi mặt hình vuông ban đầu còn lại diện tích $S_2 = 20^2 - 4 \\cdot \\frac{1}{2}x^2 = 400 - 2x^2$. Giải $S_1 = S_2 \\implies x^2 = \\frac{800}{4 + \\sqrt{3}}$. Thể tích còn lại: $V = 20^3 - 8 \\cdot \\frac{1}{6}x^3$.'
    },
    {
        id: 'd06_c24', topic: 'cd5', subtopic: '5.2. Khối đa diện thực tế & Trải phẳng hình không gian',
        source: 'Đề 06 - Câu 24 (Tự luận)', isKey: true, isTuLuan: true, diagram: 'd06_c24',
        title: 'Cực trị tổng độ dài bóng nắng của 12 cạnh hình hộp chữ nhật trên mặt sân',
        problem: `<p>An dùng $12$ thanh sắt ghép thành khung một hình hộp chữ nhật có ba cạnh dài $20\\text{ cm}, 30\\text{ cm}, 60\\text{ cm}$. Vào lúc ánh nắng mặt trời vuông góc với mặt sân, An để hình hộp đó trong không trung, các cạnh của hình hộp được in bóng là các đoạn thẳng trên sân. Giả sử các tia nắng song song với nhau và mặt sân phẳng. Tìm giá trị lớn nhất và giá trị nhỏ nhất của tổng độ dài bóng tất cả $12$ cạnh của hình hộp chữ nhật.</p>`,
        hint: 'Gọi $\\vec{k}$ là vectơ đơn vị phương tia nắng (vuông góc mặt sân), tạo với 3 cạnh đôi một vuông góc của hình hộp các góc $\\alpha, \\beta, \\gamma \\in [0; \\frac{\\pi}{2}]$. Khi đó $\\cos^2\\alpha + \\cos^2\\beta + \\cos^2\\gamma = 1$. Độ dài bóng của cạnh $a$ trên sân là $a\\sin\\alpha$. Tổng độ dài bóng 12 cạnh: $L = 4(20\\sin\\alpha + 30\\sin\\beta + 60\\sin\\gamma)$. Dùng BĐT Cauchy-Schwarz: $L \\le 4\\sqrt{(20^2+30^2+60^2)(\\sin^2\\alpha + \\sin^2\\beta + \\sin^2\\gamma)} = 4 \\cdot 70 \\cdot \\sqrt{2} = 280\\sqrt{2}\\text{ cm}$. Còn GTNN là $L_{\\min} = 4(20 + 30) = 200\\text{ cm}$!'
    },
    {
        id: 'd07_c28', topic: 'cd5', subtopic: '5.2. Khối đa diện thực tế & Trải phẳng hình không gian',
        source: 'Đề 07 - Câu 28', isKey: true, isTuLuan: false,
        title: 'Tính thể tích chiếc đôn gỗ 8 đỉnh có 2 mặt đáy là hình vuông xoay lệch nhau',
        problem: `<p>Bác An làm nghề gỗ muốn thiết kế một chiếc đôn bằng gỗ. Chiếc đôn có dạng là hình đa diện gồm có $8$ đỉnh $A, B, C, D, M, N, P, Q$; hai mặt $ABCD$ và $MNPQ$ là hai hình vuông và nằm trên hai mặt phẳng song song, hình chiếu vuông góc của $M, N, P, Q$ lên mặt phẳng $(ABCD)$ lần lượt là trung điểm của các cạnh $AB, BC, CD, DA$. Biết $MAB, NBC, PCD, QDA$ là các tam giác đều cạnh $4\\text{ dm}$, hỏi thể tích của chiếc đôn như trên bằng bao nhiêu deximet khối (làm tròn đến hàng phần chục)?</p>`,
        hint: 'Cạnh hình vuông lớn $ABCD$ là $AB = 4\\text{ dm}$, suy ra cạnh hình vuông nhỏ $MNPQ$ là $MN = 2\\sqrt{2}\\text{ dm}$. Đường cao của tam giác đều $MAB$ là $2\\sqrt{3}\\text{ dm} \\implies$ chiều cao chiếc đôn $h = 2\\sqrt{3}\\text{ dm}$ (vì hình chiếu của $M$ là trung điểm $AB$ nên mặt $(MAB) \\perp (ABCD)$!). Dựng hình hộp chữ nhật đáy $ABCD$ cao $h$ có $V_{\\text{hộp}} = 16 \\cdot 2\\sqrt{3}$, trừ đi 4 khối chóp tứ giác ở 4 góc.'
    },
    {
        id: 'd09_c03', topic: 'cd5', subtopic: '5.2. Khối đa diện thực tế & Trải phẳng hình không gian',
        source: 'Đề 17 - Câu 39 & Đề 29 - Câu 28', isKey: true, isTuLuan: false, diagram: 'd17_c39',
        title: 'Trải phẳng mặt bên hình chóp đều để tìm độ dài dây đèn led quấn quanh ngắn nhất',
        problem: `<p><strong>[Đề 17 - Câu 39]:</strong> Người ta cần trang trí một kim tự tháp hình chóp tứ giác đều $S.ABCD$ cạnh bên bằng $6\\text{ m}$, góc ở đỉnh của mỗi mặt bên bằng $30^\\circ$ bằng đường gấp khúc dây đèn led vòng quanh kim tự tháp $AEFGHIJKL$ (quấn $2$ vòng quanh 4 mặt bên từ $A$ đến $L \\in SA$). Trong đó, điểm $L$ cố định và $SL = 2\\text{ m}$. Hỏi khi đó cần dùng ít nhất bao nhiêu mét dây đèn led để trang trí?</p>
        <p class="mt-2"><strong>[Đề 29 - Câu 28]:</strong> Cho hình chóp tam giác đều $S.ABC$ có $SA = 6\\text{ m}, AB = 3\\text{ m}$. Người thợ điện muốn đi một đường điện xuất phát từ đỉnh $A$ nối đến các cạnh $SB, SC$ rồi trở về $A$. Biết giá $1\\text{ m}$ dây điện là $50\\,000$ đồng. Tính số tiền tối thiểu để mua dây điện.</p>`,
        hint: 'Phương pháp trải phẳng: Với Đề 17 Câu 39, quấn 2 vòng qua 4 mặt bên có góc ở đỉnh $30^\\circ$, khi trải phẳng 8 tam giác mặt bên liên tiếp ta được góc ở đỉnh tổng cộng là $8 \\times 30^\\circ = 240^\\circ$ (góc lớn) $\\implies$ góc nhỏ tạo bởi $SA$ đầu và $SA$ cuối là $360^\\circ - 240^\\circ = 120^\\circ$. Độ dài ngắn nhất là đoạn thẳng $AL = \\sqrt{SA^2 + SL^2 - 2\\cdot SA \\cdot SL \\cos 120^\\circ} = \\sqrt{6^2 + 2^2 + 12} = \\sqrt{52}\\text{ m}$!'
    },
    {
        id: 'qn27_c19_tl', topic: 'cd5', subtopic: '5.1. Góc, Góc nhị diện & Khoảng cách trong không gian',
        source: 'Đề Cụm 5 Quảng Ninh 2026-2027 - Câu 19 & Câu 3 (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Hình chóp có mặt bên SAB đều vuông góc đáy, cho d(C, (SHD)) tính thể tích và góc giữa SC, HD',
        problem: `<p><strong>1. [Câu 19 - Tự luận]:</strong> Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình thang vuông tại $A$ và $B$, $AB = BC = 2a$. Tam giác $SAB$ đều và nằm trong mặt phẳng vuông góc với mặt phẳng $(ABCD)$. Gọi $H$ là trung điểm của $AB$, biết rằng khoảng cách từ $C$ đến mặt phẳng $(SHD)$ bằng $\\dfrac{a\\sqrt{10}}{2}$.</p>
        <p class="pl-4">a) Tính thể tích của khối chóp $S.HBCD$.</p>
        <p class="pl-4">b) Tính côsin của góc giữa hai đường thẳng $SC$ và $HD$.</p>
        <p class="mt-2"><strong>2. [Câu 3]:</strong> Cho hình lăng trụ $ABC.A\'B\'C\'$ có $AA\' = 2\\sqrt{13}a$, tam giác $ABC$ vuông tại $C$ và $\\widehat{ABC} = 30^\\circ$, góc giữa cạnh bên $CC\'$ và mặt đáy $(ABC)$ bằng $60^\\circ$. Hình chiếu vuông góc của $B\'$ lên $(ABC)$ trùng với trọng tâm $G$ của tam giác $ABC$. Tính thể tích khối tứ diện $A\'.ABC$ theo $a$.</p>`,
        hint: '1) Vì $SH \\perp (ABCD)$ nên $(SHD) \\perp (ABCD)$ theo giao tuyến $HD \\implies d(C, (SHD)) = d(C, HD) = \\frac{a\\sqrt{10}}{2}$. Đặt $AD = x$, dùng diện tích $\\triangle HCD$ tìm được $x = 3a$. Để tính $\\cos(SC, HD)$, tách $\\overrightarrow{SC} \\cdot \\overrightarrow{HD} = (\\overrightarrow{SH} + \\overrightarrow{HC}) \\cdot \\overrightarrow{HD} = \\overrightarrow{HC} \\cdot \\overrightarrow{HD} = 5a^2 \\implies \\cos(SC, HD) = \\frac{\\sqrt{5}}{4}$.'
    },
    {
        id: 'na27_tl_c3', topic: 'cd5', subtopic: '5.1. Góc, Góc nhị diện & Khoảng cách trong không gian',
        source: 'Đề Chính Thức Sở Nghệ An 2026-2027 - Câu III (Tự luận)', isKey: true, isTuLuan: true,
        title: 'Hình chóp S.ABC có SA = SC = SM = a√5: Tính góc đường - mặt và tìm điểm I cách đều hai mặt phẳng',
        problem: `<p>Cho hình chóp $S.ABC$ có đáy $ABC$ là tam giác vuông tại $A$, $BC = 2a$ và $\\widehat{ABC} = 60^\\circ$. Gọi $M$ là trung điểm $BC$, $H$ là hình chiếu vuông góc của $S$ lên mặt phẳng $(ABC)$. Biết $SA = SC = SM = a\\sqrt{5}$.</p>
        <p class="pl-4">1) Tính thể tích khối chóp $S.ABC$ và côsin của góc giữa đường thẳng $SC$ với mặt phẳng $(SAB)$.</p>
        <p class="pl-4">2) Gọi $E$ là trung điểm $SC$, $I$ là điểm nằm trên đoạn $AE$ sao cho khoảng cách từ $I$ đến mặt phẳng $(ABC)$ bằng khoảng cách từ $I$ đến mặt phẳng $(SHC)$. Tính độ dài đoạn thẳng $AI$.</p>`,
        hint: 'Trong $\\triangle ABC$ vuông tại $A$ có $\\widehat{B} = 60^\\circ, BC = 2a \\implies AB = a, AC = a\\sqrt{3}$ và $MA = MC = MB = a$. Vì $SA = SC = SM$ nên hình chiếu $H$ của $S$ lên $(ABC)$ chính là tâm đường tròn ngoại tiếp $\\triangle AMC$! Đặt tỉ số $\\frac{AI}{AE} = k \\in (0; 1)$ để biểu diễn $d(I, (ABC))$ và $d(I, (SHC))$ theo $k$, từ đó giải tìm $k$ và tính $AI$.'
    },
    {
        id: 'na27_p3_c2_tn_c6', topic: 'cd5', subtopic: '5.3. Tỉ số thể tích, Thiết diện & Cực trị hình không gian',
        source: 'Đề Sở Nghệ An 2026-2027 (Phần III Câu 2) & Tây Nam Nghệ An (Câu 3, Câu 6 Tự luận)', isKey: true, isTuLuan: true,
        title: 'Cực trị đường cao khung lều tứ diện (BC ⊥ AD) & Khoảng cách, góc nhị diện trong hình hộp thoi',
        problem: `<p><strong>1. [Sở Nghệ An 2026-2027 - Phần III Câu 2]:</strong> Thiết kế mô hình khung một chiếc lều cắm trại có dạng khối tứ diện $ABCD$ (với tất cả các mặt là tam giác nhọn). Hai thanh giằng chính $BC$ và $AD$ chéo nhau và vuông góc với nhau ($BC \\perp AD$), khoảng cách ngắn nhất giữa hai thanh này cố định là $d = 2,5\\text{ m}$; số đo của góc phẳng nhị diện $[A, BC, D]$ bằng $60^\\circ$. Gọi $h_a, h_d$ lần lượt là chiều cao hạ từ đỉnh $A$ và đỉnh $D$ xuống các mặt đối diện $(BCD)$ và $(ABC)$. Tìm giá trị lớn nhất của biểu thức $T = \\dfrac{h_a + h_d}{h_a \\cdot h_d}$.</p>
        <p class="mt-2"><strong>2. [Tây Nam Nghệ An 2026-2027 - Câu 3 Tự luận]:</strong> Cho hình hộp $ABCD.A\'B\'C\'D\'$ có tất cả các cạnh đều bằng $1$ và các góc phẳng ở đỉnh $A$ đều bằng $60^\\circ$ ($\\widehat{BAD} = \\widehat{BAA\'} = \\widehat{DAA\'} = 60^\\circ$).</p>
        <p class="pl-4">a) Tính thể tích khối hộp và tính khoảng cách giữa hai đường thẳng $AB$ và $A\'C\'$.</p>
        <p class="pl-4">b) Tính côsin của góc nhị diện $[C\', BC, D]$.</p>`,
        hint: '1) Vì $BC \\perp AD$, dựng mặt phẳng $(P)$ vuông góc $BC$ tại $H$ và cắt $AD$ tại $K \\implies HK = d(BC, AD) = 2,5$ và $HK \\perp AD$. Trong $\\triangle AHD$ có $\\widehat{AHD} = 60^\\circ$, đường cao $HK = 2,5$: dùng công thức diện tích/thể tích suy ra $\\frac{1}{h_a} + \\frac{1}{h_d} = \\frac{HD + HA}{2,5 \\cdot AD} = \\frac{\\sin\\beta + \\sin\\gamma}{2,5\\sin 60^\\circ} \\le \\frac{2\\sin 60^\\circ}{2,5\\sin 60^\\circ} = \\frac{2}{2,5} = 0,8$! 2) Tứ diện $A.A\'BD$ là tứ diện đều cạnh $1$, hình chiếu của $A\'$ lên $(ABCD)$ là trọng tâm $\\triangle ABD$.'
    },
    {
        id: 'hue27_tl_c5', topic: 'cd5', subtopic: '5.2. Khối đa diện thực tế & Trải phẳng hình không gian',
        source: 'Đề Chính Thức TP. Huế 2026-2027 - Câu 5 (Tự luận) & Đề Sở Nghệ An Câu 1d', isKey: true, isTuLuan: true,
        title: 'Trải phẳng mặt bên khối gỗ hình chóp tìm dây nối 2 trọng tâm ngắn nhất & Tứ diện đều trên 2 đường chéo nhau',
        problem: `<p><strong>1. [Đề TP. Huế 2026-2027 - Câu 5 Tự luận]:</strong> Một khối gỗ đặc có dạng hình chóp $S.ABCD$ với đáy $ABCD$ là hình chữ nhật, mặt bên $SAB$ là tam giác vuông cân có cạnh huyền $AB = 2a$ và nằm trong mặt phẳng vuông góc với mặt đáy, đồng thời tam giác $SCD$ là tam giác đều.</p>
        <p class="pl-4">a) Tính độ dài cạnh $AD$ theo $a$.</p>
        <p class="pl-4">b) Người ta muốn nối một sợi dây nằm trên bề mặt của khối gỗ từ trọng tâm $G_1$ của tam giác $SAB$ đến trọng tâm $G_2$ của tam giác $SCD$. Tính độ dài ngắn nhất của sợi dây theo $a$.</p>
        <p class="mt-2"><strong>2. [Đề Sở Nghệ An 2026-2027 - Phần II Câu 1]:</strong> Cho hình lập phương $ABCD.A\'B\'C\'D\'$ cạnh $a$. Tính số đo góc nhị diện $[A\', AC\', B]$ và tính thể tích của khối tứ diện đều có hai đỉnh nằm trên đường thẳng $AC\'$ và hai đỉnh còn lại nằm trên đường thẳng $BA\'$.</p>`,
        hint: '1a) Gọi $M, N$ là trung điểm $AB, CD \\implies SM \\perp (ABCD), SM = a$. Vì $\\triangle SCD$ đều cạnh $2a$ nên $SN = a\\sqrt{3} \\implies MN = AD = \\sqrt{SN^2 - SM^2} = a\\sqrt{2}$. 1b) So sánh 2 cách trải phẳng: Trải qua cạnh bên $SC$ (hoặc $SD$) so với trải qua mặt đáy $ABCD$, dùng định lý côsin tính $G_1G_2 = \\frac{2a\\sqrt{4+\\sqrt{3}}}{3}$. 2) Tương tự Câu 4.1 Đề TP.HCM 2026: Tính khoảng cách $d(AC\', BA\') = \\frac{a}{\\sqrt{6}} = \\frac{x}{\\sqrt{2}} \\implies$ cạnh tứ diện đều $x = \\frac{a}{\\sqrt{3}} \\implies V = \\frac{a^3\\sqrt{6}}{108}$.'
    },
    {
        id: 'bn27_chop_ghep', topic: 'cd5', subtopic: '5.1. Góc, Góc nhị diện & Khoảng cách trong không gian',
        source: 'Đề Cụm Bắc Ninh 2026-2027 (Phần II Câu 1, Câu 3, Câu 8 & Phần III Câu 5)', isKey: true, isTuLuan: true,
        title: 'Tổ hợp 3 bài Hình không gian thuần túy Bắc Ninh: Hai mặt bên vuông góc, Thiết diện vuông góc & Cực trị thể tích',
        problem: `<p><strong>1.</strong> Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $a$. Các tam giác $SAB, SCD$ cân tại $S$, có tổng diện tích bằng $\\dfrac{5a^2}{8}$ và mặt phẳng $(SAB)$ vuông góc với mặt phẳng $(SCD)$. Gọi $H$ là hình chiếu vuông góc của $S$ trên $(ABCD)$ và $M, N$ là trung điểm $AB, CD$. Chứng minh $(SMN) \\perp (ABCD)$ và tính khoảng cách từ $H$ đến mặt phẳng $(SBC)$.</p>
        <p class="mt-2"><strong>2.</strong> Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình chữ nhật với $AB = 4$, cạnh bên $SA \\perp (ABCD)$. Góc giữa đường thẳng $SD$ và mặt phẳng $(SAB)$ là $\\alpha$ thỏa mãn $\\tan\\alpha = \\dfrac{1}{2}$, khoảng cách giữa hai đường thẳng $SA$ và $BD$ bằng $\\dfrac{12}{5}$. Tính thể tích khối chóp $S.ABCD$.</p>
        <p class="mt-2"><strong>3.</strong> Cho khối chóp tứ giác đều $S.ABCD$ có khoảng cách từ đỉnh $A$ đến mặt phẳng $(SBC)$ bằng $2a$. Tìm số đo góc nhị diện $[S, AD, B]$ khi thể tích khối chóp $S.ABCD$ đạt giá trị nhỏ nhất.</p>`,
        hint: '1) Trong $\\triangle SMN$ vuông tại $S$ có đường cao $SH$, cạnh huyền $MN = a$ và $SM + SN = \\frac{5a}{4} \\implies SM, SN$ là nghiệm của hệ $u+v = \\frac{5a}{4}, u^2+v^2 = a^2 \\implies \\{u,v\\} = \\{\\frac{3a}{4}, a\\}$?... Lưu ý $S_{SAB} + S_{SCD} = \\frac{1}{2}a(SM + SN) = \\frac{5a^2}{8} \\implies SM + SN = \\frac{5a}{4}$! 2) Vì $AD \\perp (SAB)$ nên góc $(SD, (SAB)) = \\widehat{ASD} = \\alpha \\implies \\tan\\alpha = \\frac{AD}{SA} = \\frac{1}{2}$. Khoảng cách $d(SA, BD) = d(A, BD) = \\frac{AB \\cdot AD}{\\sqrt{AB^2+AD^2}} = \\frac{12}{5} \\implies AD = 3, SA = 6 \\implies V = 24$.'
    },
    {
        id: 'th27_nualucgiac_oabc', topic: 'cd5', subtopic: '5.1. Góc, Góc nhị diện & Khoảng cách trong không gian',
        source: 'Đề KSCL Cụm Thanh Hóa 2026-2027 - Phần II Câu 3 & Phần III Câu 5 (Chuyển Tự luận)', isKey: true, isTuLuan: true,
        title: 'Hình chóp đáy nửa lục giác đều có góc SDA = SOB = 90° (Tính d(DI, BF)) & Tứ diện OABC biết 3 góc ở đỉnh O',
        problem: `<p><strong>1. [Đề Cụm Thanh Hóa 2026-2027 - Phần III Câu 5]:</strong> Cho hình chóp $S.ABCD$ có đáy $ABCD$ là nửa lục giác đều nội tiếp đường tròn tâm $O$ đường kính $AD = 2BC = 4$, biết $\\widehat{SDA} = \\widehat{SOB} = 90^\\circ$ và góc giữa hai mặt phẳng $(SAD)$ và $(ABCD)$ bằng $60^\\circ$. Gọi $I, F$ lần lượt là trung điểm của $SA$ và $IA$.</p>
        <p class="pl-4">a) Gọi $H$ là hình chiếu vuông góc của $S$ trên mặt phẳng $(ABCD)$. Chứng minh $HD \\perp AD, HO \\perp OB$ và tính độ dài đường cao $SH$.</p>
        <p class="pl-4">b) Tính khoảng cách giữa hai đường thẳng chéo nhau $DI$ và $BF$.</p>
        <p class="mt-2"><strong>2. [Đề Cụm Thanh Hóa 2026-2027 - Phần II Câu 3]:</strong> Cho tứ diện $OABC$ có $OA = OB = OC = 2$ và $\\widehat{BOC} = 60^\\circ, \\widehat{AOB} = 120^\\circ, \\widehat{AOC} = 90^\\circ$. Gọi $H$ là hình chiếu vuông góc của $O$ trên $(ABC)$, $N$ là hình chiếu vuông góc của $B$ trên $(OAC)$ và $G$ là trọng tâm tứ diện $OABC$.</p>
        <p class="pl-4">a) Chứng minh tam giác $ABC$ vuông tại $C$, tính thể tích khối tứ diện $OABC$ và côsin góc giữa hai mặt phẳng $(OBC), (OAC)$.</p>
        <p class="pl-4">b) Tính tỉ số thể tích $\\dfrac{V_{OHNG}}{V_{OABC}}$.</p>`,
        hint: '1a) Do $SH \\perp (ABCD)$ và $SD \\perp AD, SO \\perp OB$, theo định lý 3 đường vuông góc suy ra $HD \\perp AD$ và $HO \\perp OB$. Vì $\\widehat{BOD} = 120^\\circ$ và $\\widehat{HOB} = 90^\\circ \\implies \\widehat{HOD} = 30^\\circ$. Trong $\\triangle HOD$ vuông tại $D$ ($OD = 2$): $HD = OD\\tan 30^\\circ = \\frac{2}{\\sqrt{3}}$. Góc $((SAD), (ABCD)) = \\widehat{SDH} = 60^\\circ \\implies SH = HD\\tan 60^\\circ = 2$! 1b) Gọi $O$ là trung điểm $AD$, vì $F$ là trung điểm $IA$ nên $OF \\parallel DI \\implies DI \\parallel (BOF) \\implies d(DI, BF) = d(D, (BOF)) = d(A, (BOF))$, chuyển về chân đường cao của $F$ (trung điểm $IA$, cao $\\frac{1}{4}SH = \\frac{1}{2}$) được $d = \\frac{6}{\\sqrt{37}} \\approx 0,99$. 2) Tính 3 cạnh đáy: $AB = 2\\sqrt{3}, AC = 2\\sqrt{2}, BC = 2 \\implies AB^2 = AC^2 + BC^2 \\implies \\triangle ABC$ vuông tại $C$, suy ra $H$ là trung điểm $AB$, $OH = 1, V_{OABC} = \\frac{2\\sqrt{2}}{3}$ và $V_{OHNG} = \\frac{1}{16}V_{OABC}$.'
    },
    {
        id: 'hh27_langtru_chopcut', topic: 'cd5', subtopic: '5.3. Tỉ số thể tích, Thiết diện & Cực trị hình không gian',
        source: 'Đề KSCL Cụm Hoằng Hóa Lần 1 (Phần III Câu 1) & Lần 2 (Phần II Câu 6) - Chuyển Tự luận', isKey: true, isTuLuan: true, diagram: 'vdc_chopcut',
        title: 'Bơm chất lỏng vào vật lưu niệm lăng trụ rỗng chóp cụt đều & Cực trị thể tích chóp khi đoạn MN = a/2 di động',
        problem: `<p><strong>1. [Đề Hoằng Hóa Lần 1 - Phần III Câu 1]:</strong> Một vật lưu niệm bằng thủy tinh có dạng hình lăng trụ tứ giác đều có đáy $ABCD$ là hình vuông cạnh $AB = 10\\text{ cm}$. Phía bên trong làm bằng nhựa đặc là hình chóp cụt tứ giác đều $MNPQ.ABCD$ có đáy nhỏ $MN = 5\\text{ cm}$ (nằm trên mặt đáy trên $A\'B\'C\'D\'$ với tâm trùng nhau, các đỉnh $M, N, P, Q$ thuộc các đường chéo đáy trên) và có cùng chiều cao với lăng trụ như hình vẽ. Biết khoảng cách từ điểm $B$ đến mặt phẳng $(CDQP)$ bằng $3\\sqrt{10}\\text{ cm}$. Tính thể tích phần khoảng trống bên trong vật lưu niệm để bơm chất lỏng màu (tính theo đơn vị lít).</p>
        <p class="mt-2"><strong>2. [Đề Hoằng Hóa Lần 2 - Phần II Câu 6]:</strong> Cho hình lăng trụ đứng $ABC.A_1B_1C_1$ có đáy $ABC$ là tam giác vuông cân tại $A$, $AB = AC = a$ và cạnh bên $AA_1 = a\\sqrt{2}$. Gọi $M, N$ lần lượt là hai điểm di động trên các đoạn thẳng $A_1C_1$ và $BC_1$ sao cho $MN = \\dfrac{a}{2}$. Tìm giá trị nhỏ nhất của thể tích khối chóp $A.A_1BNM$ theo $a$.</p>`,
        hint: '1) Vì $AB \\parallel CD$ nên $d(B, (CDQP)) = d(A, (CDQP)) = 3\\sqrt{10}\\text{ cm}$. Gọi $h$ là chiều cao lăng trụ, khoảng cách giữa hình chiếu của $P, Q$ đến cạnh $CD$ là $\\frac{10 - 5}{2} = 2,5\\text{ cm}$. Hạ đường vuông góc từ tâm đáy hoặc từ trung điểm $AB$ lên mặt bên $(CDQP)$: $\\frac{10 \\cdot h}{\\sqrt{h^2 + 2,5^2}} = 3\\sqrt{10} \\implies h = 6\\text{ cm}$. Thể tích phần trống: $V = V_{\\text{lăng trụ}} - V_{\\text{chóp cụt}} = 100 \\cdot 6 - \\frac{6}{3}(100 + 25 + \\sqrt{100 \\cdot 25}) = 600 - 350 = 250\\text{ cm}^3 = 0,25$ lít (nếu $M,N,P,Q$ xoay $45^\\circ$ trên đường chéo thì khoảng cách hình chiếu đến $CD$ là $5 - \\frac{5}{2\\sqrt{2}}$, hãy chú ý hình vẽ $M,N,P,Q$ nằm trên đường chéo $A\'C\', B\'D\'$ của mặt trên nên $MN \\parallel A\'B\'$, khoảng cách hình chiếu bằng $2,5\\text{ cm}$!). 2) Chứng minh $\\triangle A_1C_1B$ vuông tại $A_1$ và $\\widehat{BC_1A_1} = 60^\\circ$. Hạ $AK \\perp A_1B \\implies AK \\perp (A_1BC_1)$ với $AK = \\frac{a\\sqrt{6}}{3}$ không đổi! Do đó $V_{A.A_1BNM}$ nhỏ nhất $\\iff S_{A_1BNM}$ nhỏ nhất $\\iff S_{\\triangle C_1MN}$ lớn nhất. Áp dụng định lý côsin trong $\\triangle C_1MN$ có $MN = \\frac{a}{2}, \\widehat{C_1} = 60^\\circ$ suy ra $C_1M \\cdot C_1N \\le \\frac{a^2}{4} \\implies V_{\\min} = \\frac{7\\sqrt{2}}{48}a^3$.'
    },
    {
        id: 'vdc_rubik_3bi_lapphuong', topic: 'cd5', subtopic: '5.2. Khối đa diện thực tế & Trải phẳng hình không gian',
        source: 'Ngân hàng VD-VDC - Chương I Câu 53, Câu 370 & Đề KTNL 0426 Câu 16 (Chuyển Tự luận)', isKey: true, isTuLuan: true,
        title: 'Thiết kế đế kê khối Rubik từ 3 tấm mica & Bài toán thả khối lập phương vào ly hình trụ chứa 3 viên bi cầu',
        problem: `<p><strong>1. [Đề KTNL 0426 - Câu 16]:</strong> Anh Đạt tự thiết kế một khối đế kê rubik $(T)$ từ ba tấm nhựa mica trong suốt hình chữ nhật có kích thước lần lượt là $5 \\times 10, 5 \\times 10$ và $2\\sqrt{5} \\times 10$ (đơn vị: $\\text{cm}$). Anh cắt thành ba hình thang vuông có các cạnh bên (mép cắt nghiêng) bằng nhau và vừa khít với ba mặt đôi một vuông góc tại một đỉnh $S$ của khối lập phương rubik, sau đó ghép lại thành khối lăng trụ cụt $(T)$ có mặt đáy dưới là tam giác có độ dài 3 cạnh là $5, 5$ và $2\\sqrt{5}\\text{ cm}$.</p>
        <p class="pl-4">a) Tính độ dài cạnh của khối lập phương rubik và tính góc hợp bởi mặt đáy trên (mặt phẳng chứa 3 mép cắt đỡ rubik) và mặt đáy dưới của khối đế $(T)$.</p>
        <p class="pl-4">b) Nếu đỉnh cao nhất của khối đế $(T)$ cách mặt đáy dưới $10\\text{ cm}$, hãy tính khoảng cách từ đỉnh thấp nhất $S$ của khối rubik đến mặt đáy dưới của đế $(T)$.</p>
        <p class="mt-2"><strong>2. [Ngân hàng VD-VDC - Câu 53]:</strong> Một bình thủy tinh hình trụ không nắp được xếp vào ba viên bi cầu bằng nhau bán kính $\\sqrt{3}\\text{ dm}$ sao cho các viên bi đều tiếp xúc với đáy, đôi một tiếp xúc nhau và tiếp xúc với mặt xung quanh của bình. Người ta đổ đầy nước vào bình rồi đặt nhẹ lên miệng bình một khối lập phương $ABCD.A\'B\'C\'D\'$ đặc sao cho đường chéo $AC\'$ vuông góc với đáy bình và ba cạnh $AA\', AB, AD$ tiếp xúc với miệng bình. Quan sát thấy lượng nước tràn ra ngoài bằng $\\dfrac{1}{16}$ lượng nước ban đầu có trong bình. Tính thể tích của bình thủy tinh.</p>`,
        hint: '1) Ba mép cắt nghiêng trên mặt trên của đế $(T)$ đỡ khít góc vuông đỉnh $S$ của khối lập phương rubik nên mặt phẳng đáy trên cắt 3 mặt bên theo một tam giác có 3 cạnh tỉ lệ hoặc tạo thành tứ diện vuông tại $S$: gọi $x, y, z$ là độ cao chênh lệch trên 3 cạnh bên của lăng trụ đứng đáy tam giác cân $(5, 5, 2\\sqrt{5})$, hình chiếu 3 cạnh từ đỉnh $S$ cho $5^2 + h_1^2, 5^2 + h_2^2, 20 + h_3^2$... Từ đó tìm được cạnh rubik bằng $\\sqrt{30}\\text{ cm}$ và góc giữa hai đáy bằng $30^\\circ$! 2) Tâm của 3 viên bi bán kính $r = \\sqrt{3}$ tạo thành tam giác đều cạnh $2r = 2\\sqrt{3}$ có bán kính ngoại tiếp $\\frac{2r}{\\sqrt{3}} = 2 \\implies$ bán kính đáy bình hình trụ là $R = 2 + r = 2 + \\sqrt{3}\\text{ dm}$. Khi đặt khối lập phương có đường chéo $AC\'$ thẳng đứng và 3 cạnh xuất phát từ $A$ tiếp xúc vòng tròn miệng bình bán kính $R$, phần chìm trong nước của khối lập phương là một khối chóp tam giác đều $A.MNP$ (tứ diện vuông tại $A$ có 3 cạnh đôi một vuông góc bằng nhau $AM = AN = AP = a$) mà đường tròn miệng bình bán kính $R$ chính là đường tròn nội tiếp tam giác đều $MNP$ cạnh $a\\sqrt{2}$! Suy ra $R = \\frac{a\\sqrt{2} \\cdot \\sqrt{3}}{6} = \\frac{a\\sqrt{6}}{6} \\implies a = R\\sqrt{6}$ và thể tích nước tràn ra là $V_{\\text{tràn}} = \\frac{1}{6}a^3 = \\frac{\\sqrt{6}}{6}R^3$!'
    },
    {
        id: 'vdc_2matphang_gocnhonhat', topic: 'cd5', subtopic: '5.1. Góc, Góc nhị diện & Khoảng cách trong không gian',
        source: 'Ngân hàng VD-VDC - Chương II Bài tập 8 (Trang 200) & Câu 200, Câu 466', isKey: true, isTuLuan: true,
        title: 'Cực trị góc giữa hai đường thẳng nằm trên hai mặt của góc nhị diện & Góc đường - mặt với thiết diện trực tâm',
        problem: `<p><strong>1.</strong> Cho hai mặt phẳng $(P), (Q)$ cắt nhau theo giao tuyến $d$ và tạo thành góc nhị diện $[P, d, Q]$ có số đo bằng $\\dfrac{5\\pi}{6}$ ($150^\\circ$). Đường thẳng $a$ nằm trong mặt phẳng $(P)$ và tạo với giao tuyến $d$ một góc bằng $\\dfrac{\\pi}{3}$ ($60^\\circ$). Xét đường thẳng $b$ thay đổi nằm trong mặt phẳng $(Q)$, hãy tìm giá trị nhỏ nhất của $\\tan(a, b)$.</p>
        <p class="mt-2"><strong>2.</strong> Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $a$, $SA = a\\sqrt{2}$ và $SA \\perp (ABCD)$. Gọi $M, N$ lần lượt là hình chiếu vuông góc của đỉnh $A$ trên các cạnh $SB$ và $SD$.</p>
        <p class="pl-4">a) Chứng minh rằng $SC \\perp (AMN)$ và tính diện tích tam giác $AMN$.</p>
        <p class="pl-4">b) Tính số đo góc giữa đường thẳng $SB$ và mặt phẳng $(AMN)$, đồng thời tính số đo góc giữa hai mặt phẳng $(AMN)$ và $(ABCD)$.</p>`,
        hint: '1) Nguyên lý cơ bản của Hình không gian thuần túy: Góc giữa đường thẳng $a$ và một đường thẳng $b \\subset (Q)$ bất kì luôn lớn hơn hoặc bằng góc giữa đường thẳng $a$ và mặt phẳng $(Q)$! Do đó $(a, b)$ đạt GTNN khi $b$ là hình chiếu vuông góc của $a$ trên $(Q)$, tức là $(a, b)_{\\min} = (a, (Q))$. Lấy điểm $A \\in a$, hạ $AK \\perp d$ ($A K = OA\\sin 60^\\circ$) và hạ $AH \\perp (Q)$ ($\\widehat{AKH} = 180^\\circ - 150^\\circ = 30^\\circ \\implies AH = AK\\sin 30^\\circ = OA \\frac{\\sqrt{3}}{4}$). Suy ra $\\sin(a, (Q)) = \\frac{AH}{OA} = \\frac{\\sqrt{3}}{4} \\implies \\tan(a, b)_{\\min} = \\frac{\\sqrt{39}}{13}$! 2) Vì $BC \\perp (SAB) \\implies BC \\perp AM$, kết hợp $AM \\perp SB \\implies AM \\perp (SBC) \\implies AM \\perp SC$. Tương tự $AN \\perp SC \\implies SC \\perp (AMN)$. Do đó góc giữa $SB$ và $(AMN)$ phụ với góc $\\widehat{BSC}$, hoặc tính trực tiếp từ $\\triangle SBC$ vuông tại $B$!'
    },

    // ================= CHUYÊN ĐỀ 6: HÌNH HỌC GIẢI TÍCH OXYZ & CỰC TRỊ TỌA ĐỘ (ƯU TIÊN) =================
    {
        id: 'hcm25_b6', topic: 'cd6', subtopic: 'Đề chính thức TP.HCM 2024 - 2025',
        source: 'Đề TP.HCM 2024-2025 - Bài 6 (3,0 điểm)', isKey: true, isTuLuan: true,
        title: 'Cực trị độ dài đoạn thẳng MN nối 2 đường tròn nằm trên 2 mặt phẳng song song trong Oxyz',
        problem: `<p>Trong không gian với hệ trục tọa độ $Oxyz$, cho các điểm $A(0; 7; 2), B(0; 0; 10,8)$. Tìm giá trị nhỏ nhất và giá trị lớn nhất của độ dài đoạn thẳng $MN$, biết $M$ là điểm thuộc mặt phẳng $(Oxy)$ thỏa mãn $AM = 2,5$ và $N$ thuộc mặt phẳng $(\\alpha): z - 12 = 0$ thỏa mãn $BN = 1,3$.</p>`,
        hint: 'Hình chiếu của $A$ lên $(Oxy)$ là $I(0;7;0)$ với $AI = 2 \\implies IM = \\sqrt{2,5^2 - 2^2} = 1,5$. Hình chiếu của $B$ lên $(\\alpha): z=12$ là $J(0;0;12)$ với $BJ = 1,2 \\implies JN = \\sqrt{1,3^2 - 1,2^2} = 0,5$. Đặt $M(1,5\\sin t_1; 7 + 1,5\\cos t_1; 0)$ và $N(0,5\\sin t_2; 0,5\\cos t_2; 12)$, hoặc dùng bất đẳng thức tam giác cho hình chiếu của $M, N$ trên $(Oxy)$.'
    },
    {
        id: 'd03_p3_c04', topic: 'cd6', subtopic: '6.1. Giao tuyến Mặt cầu - Mặt phẳng & Cực trị độ dài',
        source: 'Đề 03 - Phần III - Câu 4', isKey: true, isTuLuan: false,
        title: 'Bài toán 3 vệ tinh GPS: Quỹ tích giao tuyến 2 mặt cầu là đường tròn, tìm cực trị MC',
        problem: `<p>Trong không gian $Oxyz$, giả sử tại một thời điểm có ba vệ tinh $A, B, C$ ở ba vị trí có tọa độ tương ứng là $A(3; -2; 6), B(0; 1; 6), C(2; 4; -1)$. Biết khoảng cách từ một thiết bị định vị GPS ở vị trí $M$ đến các vệ tinh $A$ và $B$ tương ứng bằng $MA = \\sqrt{14}$ và $MB = \\sqrt{26}$. Hãy tính khoảng cách nhỏ nhất từ thiết bị GPS nói trên đến vệ tinh $C$ (làm tròn kết quả đến hàng phần chục).</p>`,
        hint: 'Ta có $AB = \\sqrt{3^2 + (-3)^2 + 0^2} = 3\\sqrt{2} = \\sqrt{18}$. Xét $\\triangle MAB$ có $MA^2 = 14, MB^2 = 26, AB^2 = 18$: Điểm $M$ thuộc đường tròn giao tuyến $(T)$ của hai mặt cầu tâm $A$ và tâm $B$, nằm trong mặt phẳng $(P) \\perp AB$ tại $H \\in AB$. Từ $MB^2 - MA^2 = HB^2 - HA^2 = 12$ tìm được tọa độ tâm $H$ và bán kính $r = HM$, sau đó dùng công thức $\\min MC = \\sqrt{d(C,(P))^2 + (K H - r)^2}$.'
    },
    {
        id: 'd03_p3_c05', topic: 'cd6', subtopic: '6.2. Tâm tỉ cự & Cực trị tổng bình phương khoảng cách',
        source: 'Đề 05 - Câu 30 & Đề 23 - Câu 39', isKey: true, isTuLuan: false,
        title: 'Điểm M di động trên mặt phẳng (P), tìm cực trị biểu thức k.MA² + l.MB² + m.MC²',
        problem: `<p><strong>[Đề 05 - Câu 30]:</strong> Trong không gian $Oxyz$, cho $4$ điểm $A(1; 0; 2), B(-2; 1; 3), C(3; 2; 4), D(6; 9; -5)$. Điểm $M(x_0; y_0; z_0)$ di động trên mặt phẳng $(ABC)$. Khi biểu thức $T = MA^2 + 2MB^2 - MC^2 + 2MD^2$ đạt giá trị nhỏ nhất thì tổng $x_0 + y_0 + z_0$ bằng bao nhiêu?</p>
        <p class="mt-2"><strong>[Đề 23 - Câu 39]:</strong> Trong hệ trục tọa độ $Oxyz$, cho các điểm $A(1; 2; -1), B(3; 0; 3), C(2; 4; 1)$. Điểm $M(a; b; c)$ thay đổi thuộc mặt phẳng $(P): 2x - y + 2z - 4 = 0$. Khi biểu thức $P = 2MA^2 + MB^2 + MC^2$ đạt giá trị nhỏ nhất thì tổng $a + b + c$ bằng bao nhiêu?</p>`,
        hint: 'Trình bày tự luận bằng phương pháp Tâm tỉ cự: Gọi $I$ là điểm thỏa mãn $\\sum k_i \\overrightarrow{IA_i} = \\vec{0}$, tức là $I = \\frac{\\sum k_i A_i}{\\sum k_i}$. Khi đó $P = (\\sum k_i) MI^2 + \\text{hằng số}$. Do $\\sum k_i > 0$, $P$ đạt GTNN khi và chỉ khi $M$ là hình chiếu vuông góc của $I$ lên mặt phẳng $(P)$!'
    },
    {
        id: 'd04_c05', topic: 'cd6', subtopic: '6.3. Bài toán thực tế gắn hệ trục tọa độ Oxyz',
        source: 'Đề 04 - Câu 5 (Tự luận) & Đề 08 - Câu 21 & Đề 16 - Câu 37', isKey: true, isTuLuan: true,
        title: 'Bài toán thực tế chuyển động trong Oxyz: Đào đường hầm xuyên núi, Khinh khí cầu, Cẩu trục',
        problem: `<p><strong>[Đề 04 - Câu 5 - Tự luận]:</strong> Xét một hệ trục tọa độ $Oxyz$, đơn vị độ dài trên mỗi trục là $\\text{kilômét}$. Có hai tổ công nhân đồng thời đào đường hầm xuyên núi. Tổ thứ nhất bắt đầu đào từ vị trí điểm $A(1; 2; 0)$, đi thẳng xuyên qua vị trí điểm $D(4; 6; 0)$ với vận tốc đào không đổi là $20\\text{ m/ngày}$. Cùng thời điểm đó, tổ thứ hai bắt đầu đào một đường hầm khác, xuất phát từ vị trí điểm $B(9; 3; 0)$ và cũng đào theo đường thẳng với vận tốc đào không đổi. Mục tiêu đặt ra là hai đường hầm này sẽ gặp nhau tại vị trí điểm $C$ (trên tia $AD$) cách vị trí điểm $A$ một khoảng $10$ kilômét. Để cả hai tổ công nhân đồng thời đào đến vị trí điểm $C$ trong cùng một thời điểm thì vận tốc đào hầm của tổ thứ hai bằng bao nhiêu mét/ngày?</p>`,
        hint: 'Ta có $\\overrightarrow{AD} = (3; 4; 0) \\implies AD = 5\\text{ km}$. Điểm $C$ thuộc tia $AD$ cách $A$ một khoảng $AC = 10\\text{ km} = 2AD \\implies \\overrightarrow{AC} = 2\\overrightarrow{AD} = (6; 8; 0) \\implies C(7; 10; 0)$. Tính độ dài $BC = \\sqrt{(7-9)^2 + (10-3)^2 + 0^2} = \\sqrt{53}\\text{ km}$. Do thời gian đào bằng nhau nên $\\frac{v_2}{v_1} = \\frac{BC}{AC} \\implies v_2 = 20 \\cdot \\frac{\\sqrt{53}}{10} = 2\\sqrt{53}\\text{ m/ngày}$.'
    },
    {
        id: 'd04_c08', topic: 'cd6', subtopic: '6.1. Giao tuyến Mặt cầu - Mặt phẳng & Cực trị độ dài',
        source: 'Đề 04 - Câu 8 (Tự luận) & Đề 20 - Câu 27 & Đề 23 - Câu 9', isKey: true, isTuLuan: true,
        title: 'Hai điểm M, N di động trên mặt phẳng (Oxy) có vectơ MN cố định, tìm cực trị |AM - BN| hoặc AM + BN',
        problem: `<p><strong>[Đề 04 - Câu 8 - Tự luận]:</strong> Trong không gian với hệ toạ độ $Oxyz$, cho hai điểm $A(1; 2; 3), B(4; -1; 2)$ và vectơ $\\vec{u} = (3; 4; 0)$. Các điểm $M, N$ thay đổi trên mặt phẳng $(Oxy)$ sao cho $\\overrightarrow{MN}$ cùng hướng với $\\vec{u}$ và $MN = 10$. Tìm giá trị lớn nhất của $|AM - BN|$.</p>
        <p class="mt-2"><strong>[Đề 20 - Câu 27]:</strong> Trong không gian với hệ tọa độ $Oxyz$, cho hai điểm $A(1; 2; 1)$ và $B(2; -1; 3)$. Hai điểm $M, N$ thay đổi trên mặt phẳng $(Oxy)$ sao cho $\\overrightarrow{MN} = (1; 2; 0)$. Khi $AM + BN$ nhỏ nhất, tính tổng hoành độ của $M$ và tung độ của $N$.</p>`,
        hint: 'Kỹ thuật tịnh tiến vectơ: Vì $\\overrightarrow{MN}$ cùng hướng với $\\vec{u} = (3; 4; 0)$ và $MN = 10 = 2|\\vec{u}|$, ta có $\\overrightarrow{MN} = (6; 8; 0)$ cố định! Dựng điểm $A\'$ sao cho $\\overrightarrow{AA\'} = \\overrightarrow{MN} \\implies A\'(7; 10; 3)$ và $AA\'NM$ là hình bình hành nên $AM = A\'N$. Bài toán quy về 1 điểm $N \\in (Oxy)$: Để tìm $\\max |A\'N - BN|$, vì $A\'(7;10;3)$ và $B(4;-1;2)$ cùng phía so với $(Oxy)$, ta có $|A\'N - BN| \\le A\'B$, dấu bằng xảy ra khi $N$ là giao điểm của đường thẳng $A\'B$ với mặt phẳng $(Oxy)$!'
    },
    {
        id: 'd05_c08', topic: 'cd6', subtopic: '6.1. Giao tuyến Mặt cầu - Mặt phẳng & Cực trị độ dài',
        source: 'Đề 08 - Câu 4 & Đề 28 - Câu 24 & Đề 30 - Câu 27', isKey: true, isTuLuan: false,
        title: 'Điểm M thuộc mặt phẳng thỏa mãn MA ⊥ MB (giao mặt cầu và mặt phẳng), tìm cực trị MC',
        problem: `<p>Trong không gian $Oxyz$, cho tam giác $ABC$ biết $A(2; 0; 0), B(0; 2; 0), C(2; 2; 3)$ (hoặc $A(1; 2; 2), B(3; 0; 2), C(5; 4; 5)$). Điểm $M$ thay đổi trên mặt phẳng $(P): x + y - z + 2 = 0$ (hoặc mặt phẳng $(Oxy)$) sao cho $\\widehat{AMB} = 90^\\circ$ (tức $MA \\perp MB$). Tìm giá trị nhỏ nhất và giá trị lớn nhất của độ dài đoạn thẳng $MC$.</p>`,
        hint: 'Vì $MA \\perp MB$ nên $M$ thuộc mặt cầu $(S)$ đường kính $AB$ (tâm $I$ là trung điểm $AB$, bán kính $R = \\frac{AB}{2}$). Giao của mặt cầu $(S)$ và mặt phẳng $(P)$ là đường tròn $(T)$ có tâm $H$ (hình chiếu của $I$ lên $(P)$) và bán kính $r = \\sqrt{R^2 - IH^2}$. Gọi $K$ là hình chiếu của $C$ lên $(P)$, khi đó $\\min MC = \\sqrt{CK^2 + (KH - r)^2}$ và $\\max MC = \\sqrt{CK^2 + (KH + r)^2}$.'
    },
    {
        id: 'd07_c19', topic: 'cd6', subtopic: '6.1. Giao tuyến Mặt cầu - Mặt phẳng & Cực trị độ dài',
        source: 'Đề 07 - Câu 19 & Đề 15 - Câu 18, 19', isKey: true, isTuLuan: false,
        title: 'Hai điểm M, N di động trên 2 cạnh chéo nhau theo tỉ lệ tham số t, tìm MN ngắn nhất',
        problem: `<p><strong>[Đề 07 - Câu 19]:</strong> Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình chữ nhật $AB = 2, AD = 4$, đường thẳng $SA$ vuông góc với mặt phẳng $(ABCD)$ và $SA = 4$. Gọi $M, N$ là các điểm thỏa mãn $\\overrightarrow{SM} = m\\overrightarrow{SA}, \\overrightarrow{BN} = n\\overrightarrow{BD}$ với $m + n = 1$ ($m, n \\in [0; 1]$) và độ dài đoạn $MN$ nhỏ nhất. Tính giá trị của $MN_{\\min}$.</p>
        <p class="mt-2"><strong>[Đề 15 - Câu 19]:</strong> Một kỹ sư thiết kế mô hình trang trí cho một sân khấu nổi có dạng hình lập phương $ABCD.A_1B_1C_1D_1$ với độ dài các cạnh bằng $5\\text{ m}$. Người kỹ sư muốn thiết kế một dàn đèn ánh sáng nối từ một điểm $M$ trên đoạn thẳng $AD_1$ xuống một điểm $N$ trên đoạn thẳng $BD$ thỏa mãn $AM = DN$. Dàn đèn ánh sáng $MN$ có chiều dài ngắn nhất là bao nhiêu mét?</p>`,
        hint: 'Ở Đề 15 Câu 19: Gắn hệ trục $Oxyz$ với $A(0;0;0), B(5;0;0), D(0;5;0), A_1(0;0;5), D_1(0;5;5)$. Đặt $\\frac{AM}{AD_1} = \\frac{DN}{DB} = t \\in [0; 1]$ (vì $AD_1 = DB = 5\\sqrt{2}$). Khi đó $M(0; 5t; 5t)$ và $N(5t; 5 - 5t; 0)$. Bình phương độ dài: $MN^2 = (5t)^2 + (5 - 10t)^2 + (-5t)^2 = 150t^2 - 100t + 25$, đạt GTNN tại $t = \\frac{1}{3}$ với $MN_{\\min} = \\frac{5\\sqrt{3}}{3}\\text{ m}$!'
    },
    {
        id: 'd15_c02_d19_c31', topic: 'cd6', subtopic: '6.1. Giao tuyến Mặt cầu - Mặt phẳng & Cực trị độ dài',
        source: 'Đề 15 - Câu 2 & Đề 19 - Câu 31', isKey: true, isTuLuan: false,
        title: 'Cực trị tọa độ Oxyz nâng cao: Phép nghịch đảo OM.ON = 8 và Mặt cầu ngoại tiếp đường tròn di động',
        problem: `<p><strong>1. [Đề 15 - Câu 2]:</strong> Trong không gian với hệ tọa độ $Oxyz$, cho các điểm $A(4; 0; 0), B(0; 8; 0), C(0; 0; 12)$. Gọi $M, N$ là hai điểm phân biệt thay đổi thỏa mãn $M \\in (ABC)$ và $O, M, N$ thẳng hàng đồng thời $\\overrightarrow{OM} \\cdot \\overrightarrow{ON} = 8$. Tìm giá trị nhỏ nhất của biểu thức $P = NA^2 + NB^2 + NC^2$.</p>
        <p class="mt-2"><strong>2. [Đề 19 - Câu 31]:</strong> Trong không gian $Oxyz$, cho điểm $A(0; 0; 2)$ và $B(3; 4; 2)$. Xét điểm $M$ thay đổi sao cho $AM$ luôn vuông góc với $OB$ và diện tích tam giác $OAM$ bằng $2$. Khi độ dài đoạn thẳng $MB$ đạt giá trị lớn nhất, tính khoảng cách từ $M$ đến mặt phẳng $(Oxy)$.</p>`,
        hint: '1) Mặt phẳng $(ABC): \\frac{x}{4} + \\frac{y}{8} + \\frac{z}{12} = 1 \\iff 6x + 3y + 2z = 24$. Gọi $H$ là hình chiếu của $O$ lên $(ABC) \\implies OH = \\frac{24}{7}$. Vì $\\overrightarrow{OM} \\cdot \\overrightarrow{ON} = 8$ và $M \\in (ABC)$, ta có $\\overrightarrow{ON} \\cdot \\overrightarrow{OH} = \\overrightarrow{ON} \\cdot \\overrightarrow{OM} = 8$ không đổi! Vậy điểm $N$ luôn thuộc một mặt phẳng cố định $(Q) \\perp OH$, dùng tâm tỉ cự của $A, B, C$ là xong! 2) Vì $OA = 2$ và $S_{\\triangle OAM} = 2$ nên khoảng cách từ $M$ đến trục $Oz$ (đường thẳng $OA$) bằng $2$. Kết hợp $AM \\perp OB$ suy ra $M$ thuộc giao của mặt trụ trục $Oz$ bán kính $2$ và mặt phẳng qua $A$ vuông góc $OB$.'
    },
    {
        id: 'd17_c01', topic: 'cd6', subtopic: '6.1. Giao tuyến Mặt cầu - Mặt phẳng & Cực trị độ dài',
        source: 'Đề 17 - Câu 1 & Đề 25 - Câu 29', isKey: true, isTuLuan: false,
        title: 'Mặt phẳng chứa giao tuyến hai mặt cầu & Bài toán hai con nhện trên 2 dây tơ chéo nhau',
        problem: `<p><strong>[Đề 17 - Câu 1]:</strong> Trong không gian $Oxyz$, cho các điểm $A(1; 2; 3), B(3; 4; 5)$. Gọi $(P)$ là mặt phẳng chứa đường tròn giao tuyến của hai mặt cầu $(S_1): (x-1)^2 + (y-1)^2 + (z-2)^2 = 9$ và $(S_2): x^2 + y^2 + z^2 - 4x - 2y - 2z + 2 = 0$. Gọi $M, N$ là hai điểm thuộc $(P)$ sao cho $MN = 1$. Tìm giá trị nhỏ nhất của $AM + BN$.</p>
        <p class="mt-2"><strong>[Đề 25 - Câu 29]:</strong> Căn phòng là hình hộp chữ nhật $ABCD.A\'B\'C\'D\'$ với đáy $ABCD$ là hình vuông cạnh bằng $4\\text{ m}$, chiều cao $AA\' = 3\\text{ m}$. Con nhện thứ nhất $M$ di chuyển trên đường dây tơ nối từ đỉnh $A$ đến trung điểm $I$ của $CC\'$, con nhện thứ hai $N$ di chuyển trên đường dây tơ nối từ $B\'$ đến tâm $O$ của mặt đáy $ABCD$. Tính khoảng cách giữa hai con nhện khi đường thẳng $MN$ vuông góc với trần nhà.</p>`,
        hint: 'Ở Đề 17 Câu 1: Trừ vế theo vế phương trình hai mặt cầu $(S_1)$ và $(S_2)$ để thu được ngay phương trình mặt phẳng $(P)$ chứa đường tròn giao tuyến! Ở Đề 25 Câu 29: Chọn $A(0;0;0), B(4;0;0), D(0;4;0), A\'(0;0;3) \\implies I(4;4; 1,5), B\'(4;0;3), O(2;2;0)$. Tham số hóa $M(4u; 4u; 1,5u) \\in AI$ và $N(4-2v; 2v; 3-3v) \\in B\'O$. Vì $MN$ vuông góc trần nhà $(Oxy)$ nên $x_M = x_N$ và $y_M = y_N \\implies 4u = 4-2v = 2v \\implies v = 1, u = \\frac{1}{2}$, suy ra độ dài $MN = |z_M - z_N|$.'
    },
    {
        id: 'na27_tl_c5', topic: 'cd6', subtopic: '6.2. Tâm tỉ cự & Cực trị tổng bình phương khoảng cách',
        source: 'Đề Chính Thức Sở Nghệ An 2026-2027 - Câu V (Tự luận - Câu lấy điểm 20/20)', isKey: true, isTuLuan: true,
        title: 'Bài toán phân loại Giải Nhất Sở Nghệ An 2026-2027: Tâm tỉ cự kết hợp quỹ tích mặt nón / đường tròn trong không gian',
        problem: `<p>Cho hình lăng trụ đều $ABC.A\'B\'C\'$, đáy $ABC$ có cạnh $2\\sqrt{3}$, chiều cao $AA\' = 6$. Gọi $I$ là trung điểm của cạnh bên $AA\'$. Một điểm $M$ di động trong không gian sao cho tam giác $IAM$ cân tại $I$, diện tích tam giác $IAM$ bằng $\\dfrac{9\\sqrt{7}}{8}$ và $\\widehat{AIM}$ là góc tù. Gọi $D$ là điểm đối xứng của $A$ qua $BC$. Điểm $P$ thỏa mãn $PA^2 + PB^2 + PC^2 + PD^2 + PA\'^2$ đạt giá trị nhỏ nhất. Tìm giá trị lớn nhất của khoảng cách giữa hai đường thẳng $PM$ và cạnh bên $AA\'$.</p>`,
        hint: 'Gắn hệ trục $Oxyz$ với $I(0;0;0)$ là gốc tọa độ, tia $IA\'$ là tia $Oz \\implies A(0;0;-3), A\'(0;0;3), IA = 3$. Vì $\\triangle IAM$ cân tại $I$ ($IM = IA = 3$), $S_{\\triangle IAM} = \\frac{1}{2} IA \\cdot IM \\sin\\widehat{AIM} = \\frac{9\\sqrt{7}}{8} \\implies \\sin\\widehat{AIM} = \\frac{\\sqrt{7}}{4}$ và $\\widehat{AIM}$ tù nên $\\cos\\widehat{AIM} = -\\frac{3}{4}$. Suy ra hình chiếu của $M$ lên trục $AA\'$ cố định và khoảng cách từ $M$ đến trục $AA\'$ bằng $r = 3\\sin\\widehat{AIM} = \\frac{3\\sqrt{7}}{4}$! Điểm $P$ là trọng tâm hệ 5 điểm $(A, B, C, D, A\')$. Khoảng cách $d(PM, AA\')$ quy về hình chiếu trên mặt phẳng vuông góc với $AA\'$ (bài toán đường thẳng cắt đường tròn tâm $I$ bán kính $r$)!'
    },
    {
        id: 'bn27_tt1_oxyz', topic: 'cd6', subtopic: '6.1. Giao tuyến Mặt cầu - Mặt phẳng & Cực trị độ dài',
        source: 'Đề Cụm TT1-QV1-LVT Bắc Ninh 2026-2027 - Phần II Câu 1 & Phần III Câu 1 (Chuyển Tự luận)', isKey: true, isTuLuan: true,
        title: 'Cực trị tích vô hướng và độ dài MA.MB trên mặt phẳng (Oxy) & Tâm tỉ cự bậc cao MD⁴ - 16/3.MD³',
        problem: `<p><strong>1.</strong> Trong không gian với hệ tọa độ $Oxyz$, cho hai điểm $A(1; 2; 3), B(4; 1; -1)$. Gọi $M(x_0; y_0; z_0)$ là điểm thuộc mặt phẳng $(Oxy)$ sao cho $MA^2 + MB^2 - 2\\overrightarrow{MA}\\cdot\\overrightarrow{MB} + (\\overrightarrow{MA}\\cdot\\overrightarrow{MB})^2 = 26$ và tích độ dài $MA \\cdot MB$ đạt giá trị lớn nhất (biết $y_0 > 1$). Tìm tọa độ điểm $M$.</p>
        <p class="mt-2"><strong>2.</strong> Trong không gian $Oxyz$, cho 4 điểm $A(3; -2; -1), B(1; 4; 6), C(3; 38; -16), D(2; 5; 1)$. Điểm $M(a; b; c)$ thay đổi làm cho biểu thức $P = MD^4 - \\dfrac{16}{3}MD^3 - 4MA^2 - 5MB^2 - MC^2$ (hoặc $+ 4MA^2 + 5MB^2 + MC^2$) đạt cực trị. Tìm giá trị lớn nhất của $Q = a + b + c$.</p>`,
        hint: '1) Chú ý hằng đẳng thức: $MA^2 + MB^2 - 2\\overrightarrow{MA}\\cdot\\overrightarrow{MB} = (\\overrightarrow{MA} - \\overrightarrow{MB})^2 = AB^2 = (4-1)^2 + (1-2)^2 + (-1-3)^2 = 26$! Do đó giả thiết rút gọn ngay thành $(\\overrightarrow{MA}\\cdot\\overrightarrow{MB})^2 = 0 \\iff \\overrightarrow{MA} \\cdot \\overrightarrow{MB} = 0 \\iff MA \\perp MB$! Vậy $M$ thuộc đường tròn giao tuyến của mặt cầu đường kính $AB$ với mặt phẳng $(Oxy)$, và $MA \\cdot MB = 2 S_{\\triangle MAB} = AB \\cdot d(M, AB)$ đạt GTLN khi $M$ xa đường thẳng $AB$ nhất trên đường tròn đó!'
    },
    {
        id: 'qn27_c7_vy_c10', topic: 'cd6', subtopic: '6.3. Bài toán thực tế gắn hệ trục tọa độ Oxyz',
        source: 'Đề Cụm 5 Quảng Ninh 2026-2027 (Câu 7), Việt Yên 1 (Câu 10) & Bắc Ninh (Giỏ hoa treo)', isKey: true, isTuLuan: true,
        title: 'Tứ diện vuông tại M trong Oxyz, Đếm điểm nguyên theo tỉ số thể tích & Cân bằng lực giỏ hoa 3 dây',
        problem: `<p><strong>1. [Đề Cụm 5 Quảng Ninh 2026-2027]:</strong> Trong không gian tọa độ $Oxyz$, cho $A(2; 0; 0), B(0; 2; 0), C(0; 0; 2)$. Tìm tọa độ điểm $M(x_M; y_M; z_M)$ trong không gian (không trùng với $A, B, C$ và gốc $O$) thỏa mãn $\\widehat{AMB} = \\widehat{BMC} = \\widehat{CMA} = 90^\\circ$.</p>
        <p class="mt-2"><strong>2. [Đề THPT Việt Yên 1 Bắc Ninh 2026-2027]:</strong> Cho hình lập phương $ABCD.A\'B\'C\'D\'$ có $A(0;0;0), B(15;0;0), D(0;15;0), A\'(0;0;15)$. Có bao nhiêu điểm $M$ có tọa độ nguyên thuộc miền trong của hình lập phương thỏa mãn $V_{M.ABCD} = 4 V_{M.A\'B\'C\'D\'}$ và $V_{M.ABB\'A\'} = \\dfrac{1}{4} V_{M.CDD\'C\'}$?</p>
        <p class="mt-2"><strong>3. [Đề Cụm Bắc Ninh 2026-2027]:</strong> Một giỏ hoa treo trong nhà bằng $3$ sợi dây không giãn, mỗi sợi dài $60\\text{ cm}$. Giá đỡ là miếng gỗ hình tròn bán kính $20\\text{ cm}$. Ba sợi dây thắt chung một đầu bên trên, đầu còn lại buộc vào $3$ điểm tạo thành tam giác đều trên mép gỗ. Biết mỗi sợi dây chịu lực căng không quá $18\\text{ N}$ và trọng lượng miếng gỗ là $5\\text{ N}$. Tính trọng lượng tối đa của chậu hoa để dây không bị đứt.</p>`,
        hint: '1) Do vai trò đối xứng của $A, B, C$, trừ từng cặp phương trình $\\overrightarrow{MA}\\cdot\\overrightarrow{MB} = \\overrightarrow{MB}\\cdot\\overrightarrow{MC} = \\overrightarrow{MC}\\cdot\\overrightarrow{MA} = 0$ suy ra $x = y = z = \\frac{4}{3} \\implies M(\\frac{4}{3}; \\frac{4}{3}; \\frac{4}{3})$. 2) Với $M(x; y; z) \\in (0; 15)^3$: Từ tỉ số thể tích suy ra $z = 4(15-z) \\implies z = 12$ và $y = \\frac{1}{4}(15-y) \\implies y = 3$, còn $x \\in \\{1; 2; \\dots; 14\\}$ có $14$ điểm nguyên! 3) Chiều cao hình chóp đều là $h = \\sqrt{60^2 - 20^2} = 40\\sqrt{2}\\text{ cm}$. Tổng lực nâng tối đa theo phương thẳng đứng là $3 \\cdot 18 \\cdot \\frac{40\\sqrt{2}}{60} = 36\\sqrt{2}\\text{ N}$, trừ đi $5\\text{ N}$ miếng gỗ được $\\approx 45,9\\text{ N}$.'
    },
    {
        id: 'vdc_4vetinh_thienthach', topic: 'cd6', subtopic: '6.3. Bài toán thực tế gắn hệ trục tọa độ Oxyz',
        source: 'Ngân hàng VD-VDC - Chương I Câu 81 & Câu 85 (Không phải cực trị - Chuyển Tự luận)', isKey: true, isTuLuan: true,
        title: 'Xác định tọa độ thiết bị từ 4 vệ tinh GPS & Bài toán trạm quan sát theo dõi quỹ đạo Thiên thạch qua mặt cầu',
        problem: `<p><strong>1. [Định vị GPS từ 4 vệ tinh]:</strong> Trong không gian với hệ tọa độ $Oxyz$, tại cùng một thời điểm, vị trí của một thiết bị $M(a; b; c)$ được xác định bởi bốn vệ tinh đặt tại các điểm $A(3; 1; 0), B(3; 6; 6), C(4; 6; 2)$ và $D(6; 2; 14)$ nhờ bộ thu phát tín hiệu đo được khoảng cách $MA = 3, MB = 6, MC = 5, MD = 13$. Hãy tìm tọa độ điểm $M(a; b; c)$ và tính khoảng cách từ $M$ đến gốc tọa độ $O$.</p>
        <p class="mt-2"><strong>2. [Quỹ đạo thiên thạch qua vùng phủ sóng mặt cầu]:</strong> Coi Trái Đất là khối cầu tâm $O(0;0;0)$ bán kính $6400\\text{ km}$, các trạm quan sát theo dõi được các vật thể ở độ cao không vượt quá $6600\\text{ km}$ so với mực nước biển (tức cách tâm $O$ không quá $13000\\text{ km}$). Chọn hệ trục tọa độ $Oxyz$ có gốc $O$ tại tâm Trái Đất, đơn vị trên mỗi trục là $1000\\text{ km}$. Một thiên thạch chuyển động thẳng đều từ điểm $M(6; 20; 0)$ đến điểm $N(-6; -12; 16)$.</p>
        <p class="pl-4">a) Viết phương trình tham số của đường thẳng $MN$ và tìm tọa độ vị trí đầu tiên $A$, vị trí cuối cùng $B$ mà thiên thạch di chuyển trong phạm vi theo dõi của hệ thống quan sát.</p>
        <p class="pl-4">b) Tính quãng đường $AB$ (theo $\\text{km}$) và tính thời gian thiên thạch đi từ $M$ đến $N$ biết thời gian nó di chuyển trong vùng quan sát $AB$ là $3$ phút.</p>`,
        hint: '1) Kỹ thuật giải hệ phương trình 4 mặt cầu cực gọn: Viết phương trình 4 mặt cầu: $(x-x_i)^2 + (y-y_i)^2 + (z-z_i)^2 = R_i^2$. Lấy phương trình (1) trừ lần lượt các phương trình (2), (3), (4) để khử toàn bộ $x^2 + y^2 + z^2$, thu được hệ 3 phương trình bậc nhất 3 ẩn $a, b, c$: $\\begin{cases} 10b + 12c = 45 \\\\ 2a + 10b + 4c = 35 \\\\ 6a + 2b + 28c = 80 \\end{cases} \\implies M(1; 2; 2) \\implies OM = 3$! 2) $\\overrightarrow{MN} = (-12; -32; 16) = -4(3; 8; -4) \\implies d_{MN}: x = 6 - 3t, y = 20 - 8t, z = 4t$ ($M$ ứng với $t=0$, $N$ ứng với $t=4$). Vùng quan sát có bán kính $R = 6,4 + 6,6 = 13$ (nghìn km). Giải $x^2 + y^2 + z^2 = 13^2 \\iff (6-3t)^2 + (20-8t)^2 + 16t^2 = 169 \\iff 89t^2 - 356t + 267 = 0 \\iff t = 1$ hoặc $t = 3$. Vậy $A(3; 12; 4)$ và $B(-3; -4; 12)$, đồng thời $AB = \\frac{3-1}{4}MN = \\frac{1}{2}MN$ nên thời gian đi từ $M$ đến $N$ là $2 \\times 3 = 6$ phút!'
    },
    {
        id: 'vdc_tuongchan_bongnha', topic: 'cd6', subtopic: '6.3. Bài toán thực tế gắn hệ trục tọa độ Oxyz',
        source: 'Ngân hàng VD-VDC - Chương I Câu 219, Câu 270, Câu 394 & Câu 450 (Không phải cực trị - Chuyển Tự luận)', isKey: true, isTuLuan: true, diagram: 'vdc_battuong',
        title: 'Bài toán Phép chiếu xuyên tâm trong Oxyz: Bức tường chắn sóng trạm phát & Bóng của mái nhà / cửa lều trên màn',
        problem: `<p><strong>1. [Vùng mất sóng sau bức tường chắn]:</strong> Trong không gian $Oxyz$ (đơn vị trên mỗi trục là $1\\text{ mét}$), mặt đất là mặt phẳng $(Oxy)$. Một bức tường hình chữ nhật $ABCD$ có chiều cao $3\\text{ m}$ được dựng thẳng đứng vuông góc với mặt đất với hai chân tường ở $A(2; 1; 0)$ và $B(0; 2; 0)$. Một trạm phát sóng đặt tại điểm $S(3; 3; 6)$ phát sóng truyền thẳng ra xung quanh, nhưng khi gặp bức tường $ABCD$ thì bị chắn lại tạo thành một vùng mất sóng phía sau bức tường trên mặt đất. Một người đi bộ trên mặt đất từ vị trí $P(-4; -4; 0)$ theo đường thẳng hướng về gốc tọa độ $O(0; 0; 0)$ với vận tốc không đổi $v = 1\\text{ m/s}$. Tính thời gian kể từ lúc người đó xuất phát tại $P$ cho đến khi bắt đầu bước vào vùng mất sóng.</p>
        <p class="mt-2"><strong>2. [Bóng của mái nhà trên màn chắn]:</strong> Trong một cảnh dựng phim, mái nhà là hình chóp tứ giác đều $S.ABCD$ có chiều cao bằng $2\\text{ m}$, bốn đỉnh đáy là $A(6; 4; 2), B(6; 6; 2), C(4; 6; 2), D(4; 4; 2)$. Một đèn chiếu đặt tại điểm $L(5; 10; 2)$ chiếu sáng mái nhà lên một bức màn đặt trùng với mặt phẳng tọa độ $(Oxz)$, tạo thành bóng của mái nhà là một hình tam giác $S\'B\'C\'$. Tìm tọa độ đỉnh chóp $S$, các điểm bóng $S\', B\', C\'$ và tính diện tích bóng tam giác $S\'B\'C\'$ trên màn.</p>`,
        hint: '1) Đỉnh trên của tường là $D(2; 1; 3)$ và $C(0; 2; 3)$. Vì $S(3; 3; 6)$ có cao độ $z_S = 6$ gấp đôi cao độ cạnh trên $CD$ ($z = 3$), nên phép chiếu xuyên tâm từ $S$ biến $D(2;1;3), C(0;2;3)$ thành $D\'(1; -1; 0), C\'(-3; 1; 0)$ trên mặt đất $(Oxy)$! Vùng mất sóng trên mặt đất là hình thang $ABD\'C\'$ giới hạn bởi đường thẳng $AB: x + 2y - 4 = 0$ và $C\'D\': x + 2y + 1 = 0$. Người đi từ $P(-4; -4; 0)$ về $O(0;0;0)$ dọc theo đường thẳng $y = x$, cắt ranh giới $C\'D\'$ tại $K(-\\frac{1}{3}; -\\frac{1}{3}; 0)$. Quãng đường đi được là $PK = \\frac{11\\sqrt{2}}{3}\\text{ m} \\implies t = \\frac{11\\sqrt{2}}{3}$ giây! 2) Tâm của hình vuông $ABCD$ là $I(5; 5; 2) \\implies$ đỉnh chóp $S(5; 5; 4)$. Tìm giao điểm của các tia $LS, LB, LC$ với mặt phẳng màn chắn $(Oxz): y = 0$ được $S\'(5; 0; 6), B\'(7; 0; 2), C\'(3; 0; 2) \\implies B\'C\' = 4$, chiều cao hạ từ $S\'$ bằng $6 - 2 = 4 \\implies S_{\\triangle S\'B\'C\'} = \\frac{1}{2} \\cdot 4 \\cdot 4 = 8\\text{ m}^2$.'
    },
    {
        id: 'vdc_canbangluc_congcohoc', topic: 'cd6', subtopic: '6.3. Bài toán thực tế gắn hệ trục tọa độ Oxyz',
        source: 'Ngân hàng VD-VDC - Chương I Câu 150, 247, 265, 506 & Đề Hoằng Hóa Lần 1 Câu 10 (Chuyển Tự luận)', isKey: true, isTuLuan: true,
        title: 'Hệ lực trong không gian Oxyz: Cân bằng vật nặng treo trên 3 dây cáp không đối xứng & Chân máy quay phim',
        problem: `<p><strong>1. [Hệ 3 dây treo không đối xứng]:</strong> Trong không gian $Oxyz$ (mặt phẳng $(Oxy)$ song song với mặt đất, trục $Oz$ hướng thẳng đứng lên trên), một vật nặng được treo cân bằng bởi ba sợi dây không dãn có một đầu gắn cố định tại các điểm $A(-2; -1; 0), B(2; -1; 0), C(0; 4; 0)$ trên trần nhà, đầu kia cùng buộc vào vật tại điểm $D(0; 0; -4)$. Biết rằng mỗi sợi dây được thiết kế chịu được lực căng tối đa là $15\\text{ N}$. Hãy phân tích mối liên hệ giữa độ lớn các lực căng $\\vec{F}_1, \\vec{F}_2, \\vec{F}_3$ trên ba dây $DA, DB, DC$ và tìm trọng lượng tối đa $P_{\\max}$ của vật để không có sợi dây nào bị đứt.</p>
        <p class="mt-2"><strong>2. [Giá đỡ 3 chân và 4 chân đều]:</strong> Một chiếc máy quay phim có trọng lượng $300\\text{ N}$ được đặt tại điểm $E(0; 0; 6)$ trên một giá đỡ ba chân có các điểm tiếp xúc mặt đất là $A_1(0; 1; 0), A_2\\left(\\dfrac{\\sqrt{3}}{2}; -\\dfrac{1}{2}; 0\\right), A_3\\left(-\\dfrac{\\sqrt{3}}{2}; -\\dfrac{1}{2}; 0\\right)$. Tìm tọa độ các vectơ lực $\\vec{F}_1, \\vec{F}_2, \\vec{F}_3$ tác dụng dọc theo ba chân giá đỡ và tính độ lớn lực nén trên mỗi chân.</p>`,
        hint: '1) Ta có $\\overrightarrow{DA} = (-2; -1; 4)$ (độ dài $\\sqrt{21}$), $\\overrightarrow{DB} = (2; -1; 4)$ (độ dài $\\sqrt{21}$) và $\\overrightarrow{DC} = (0; 4; 4)$ (độ dài $4\\sqrt{2}$). Đặt $\\vec{F}_1 = x\\overrightarrow{DA}, \\vec{F}_2 = y\\overrightarrow{DB}, \\vec{F}_3 = z\\overrightarrow{DC}$ ($x, y, z > 0$). Điều kiện cân bằng lực $\\vec{F}_1 + \\vec{F}_2 + \\vec{F}_3 = -\\vec{P} = (0; 0; P)$ cho hệ: $\\begin{cases} -2x + 2y = 0 \\\\ -x - y + 4z = 0 \\\\ 4x + 4y + 4z = P \\end{cases} \\implies x = y = 2z$ và $P = 20z$. Khi đó độ lớn lực căng trên 3 dây là $F_1 = F_2 = 2z\\sqrt{21}$ và $F_3 = 4z\\sqrt{2}$. Vì $2\\sqrt{21} > 4\\sqrt{2}$ nên dây $DA, DB$ luôn căng hơn dây $DC$! Để không dây nào đứt thì $F_1 = F_2 = 2z\\sqrt{21} \\le 15 \\implies z \\le \\frac{15}{2\\sqrt{21}} \\implies P_{\\max} = 20z = \\frac{150}{\\sqrt{21}}\\text{ N}$!'
    },
    {
        id: 'th27_tamnoitiep_tructam', topic: 'cd6', subtopic: '6.2. Tâm tỉ cự & Cực trị tổng bình phương khoảng cách',
        source: 'Đề KSCL Cụm Thanh Hóa 2026-2027 (Phần I Câu 10, Phần II Câu 6) & Chương II Câu 21, 561 (Chuyển Tự luận)', isKey: true, isTuLuan: true,
        title: 'Tâm đường tròn nội tiếp, Chân đường phân giác, Trực tâm trong Oxyz & Trung điểm đoạn thẳng di động trên mặt phẳng',
        problem: `<p><strong>1. [Tâm nội tiếp, Phân giác & Mặt phẳng qua trục tọa độ]:</strong></p>
        <p class="pl-4">a) Trong không gian $Oxyz$, cho hai điểm $A(2; 2; 1)$ và $B\\left(-\\dfrac{8}{3}; \\dfrac{4}{3}; \\dfrac{8}{3}\\right)$. Tìm tọa độ tâm đường tròn nội tiếp $I(a; b; c)$ của tam giác $OAB$ và chân đường phân giác trong $D$ kẻ từ đỉnh $O$ của tam giác $OAB$.</p>
        <p class="pl-4">b) Cho hai điểm $M(1; 2; 3), N(5; -4; -1)$. Mặt phẳng $(P)$ chứa trục $Ox$ và cắt đoạn thẳng $MN$ tại điểm $K$ sao cho $d(N, (P)) = 2d(M, (P))$. Tìm tọa độ giao điểm $K$ và viết phương trình mặt phẳng $(P)$.</p>
        <p class="mt-2"><strong>2. [Đề Cụm Thanh Hóa 2026-2027 - Phần II Câu 6]:</strong> Trong không gian $Oxyz$, cho hai điểm $A(1; 2; 3), B(3; -1; 1)$ và hai điểm $M, N$ thay đổi trên mặt phẳng $(Oxz)$ sao cho điểm $I(1; 0; 2)$ luôn là trung điểm của đoạn thẳng $MN$. Tìm tọa độ điểm $M$ và $N$ để biểu thức $P = 2MA^2 + NB^2 + \\overrightarrow{MA} \\cdot \\overrightarrow{NB}$ đạt giá trị nhỏ nhất.</p>`,
        hint: '1a) Tính độ dài 3 cạnh của $\\triangle OAB$: $OA = 3, OB = 4$ và $\\overrightarrow{OA}\\cdot\\overrightarrow{OB} = 0 \\implies \\triangle OAB$ vuông tại $O$, cạnh huyền $AB = 5$. Áp dụng đẳng thức vectơ tâm đường tròn nội tiếp: $BC\\overrightarrow{IA} + CA\\overrightarrow{IB} + AB\\overrightarrow{IO} = \\vec{0} \\implies I = \\frac{4A + 3B + 5O}{4 + 3 + 5} = (0; 1; 1)$. Chân đường phân giác trong $D \\in AB$ thỏa $\\overrightarrow{DA} + \\frac{OA}{OB}\\overrightarrow{DB} = \\vec{0}$. 1b) Vì $K = MN \\cap (P)$ nằm giữa $M, N$ và $d(N, (P)) = 2d(M, (P))$ nên $\\frac{KN}{KM} = 2 \\implies \\overrightarrow{KN} = -2\\overrightarrow{KM} \\implies K = \\frac{2M + N}{3} = (\\frac{7}{3}; 0; \\frac{5}{3})$. 2) Gọi $M(a; 0; c) \\in (Oxz)$, vì $I(1; 0; 2)$ là trung điểm $MN$ nên $N(2-a; 0; 4-c)$. Thay tọa độ vào rút gọn được $P = 2(a - \\frac{1}{2})^2 + 2(c - 3)^2 + \\frac{21}{2} \\ge \\frac{21}{2}$, đạt GTNN bằng $\\frac{21}{2}$ tại $M(\\frac{1}{2}; 0; 3)$ và $N(\\frac{3}{2}; 0; 1)$.'
    },
    {
        id: 'vdc_tiepdien_cuc_tri_oxyz', topic: 'cd6', subtopic: '6.1. Giao tuyến Mặt cầu - Mặt phẳng & Cực trị độ dài',
        source: 'Ngân hàng VD-VDC - Chương II Câu 44, 62, 123, 551 & Đề KTNL 0426 Câu 21 (Chuyển Tự luận)', isKey: true, isTuLuan: true,
        title: 'Mặt phẳng đi qua các tiếp điểm từ điểm ngoài mặt cầu (Mặt phẳng đối cực) & Cực trị thể tích tứ diện tiếp diện OABC',
        problem: `<p><strong>1.</strong> Trong không gian $Oxyz$, cho mặt cầu $(S): (x - 1)^2 + (y - 2)^2 + (z + 4)^2 = 27$ có tâm $I$.</p>
        <p class="pl-4">a) Giả sử từ điểm $A(6; 1; -3)$ kẻ các tiếp tuyến đến mặt cầu $(S)$, gọi $B, C, D$ là các tiếp điểm phân biệt trên $(S)$ (hoặc các điểm trên $(S)$ sao cho $\\widehat{ABI} = \\widehat{ACI} = \\widehat{ADI} = 90^\\circ$). Viết phương trình mặt phẳng $(BCD)$.</p>
        <p class="pl-4">b) Xét điểm $M$ di động trên mặt phẳng $(Oxy)$ sao cho từ $M$ kẻ được ba tiếp tuyến $MA, MB, MC$ đến mặt cầu $(S)$ ($A, B, C$ là các tiếp điểm) thỏa mãn $\\widehat{AMB} = 60^\\circ, \\widehat{BMC} = 90^\\circ, \\widehat{CMA} = 120^\\circ$. Chứng minh khoảng cách $IM$ không đổi và tìm giá trị lớn nhất của độ dài $OM$.</p>
        <p class="mt-2"><strong>2.</strong> Trong không gian $Oxyz$, cho mặt cầu $(S): x^2 + y^2 + z^2 = R^2$ (với $R = 9$). Điểm $M(x_0; y_0; z_0)$ thuộc mặt cầu $(S)$ ở góc phần tám thứ nhất ($x_0, y_0, z_0 > 0$). Tiếp diện của $(S)$ tại $M$ cắt ba tia $Ox, Oy, Oz$ lần lượt tại $A, B, C$. Viết phương trình tiếp diện tại $M$ và tìm tọa độ điểm $M$ để thể tích khối tứ diện $OABC$ đạt giá trị nhỏ nhất.</p>`,
        hint: '1a) Trong $\\triangle ABI$ vuông tại $B$ có đường cao $BH \\perp IA$: $IH \\cdot IA = R^2$, suy ra mặt phẳng $(BCD)$ vuông góc với $IA$ và cách $I$ một khoảng $IH = \\frac{R^2}{IA}$ (hoặc dùng tích vô hướng $\\overrightarrow{IB}\\cdot\\overrightarrow{IA} = \\overrightarrow{IB}\\cdot(\\overrightarrow{IB} + \\overrightarrow{BA}) = R^2$). 1b) Đặt $MA = MB = MC = x > 0$. Dùng định lý côsin trong 3 tam giác $MAB, MBC, MCA$ được $AB = x, BC = x\\sqrt{2}, CA = x\\sqrt{3} \\implies AB^2 + BC^2 = CA^2 \\implies \\triangle ABC$ vuông tại $B$, tâm ngoại tiếp $H$ là trung điểm $CA$ với bán kính $r = \\frac{x\\sqrt{3}}{2}$. Trong $\\triangle IAM$ vuông tại $A$: $AH = r = \\frac{x\\sqrt{3}}{2} \\implies \\sin\\widehat{IMA} = \\frac{r}{x} = \\frac{\\sqrt{3}}{2} \\implies \\cos\\widehat{IMA} = \\frac{1}{2} \\implies x = R\\sqrt{3} = 9$ và $IM = \\sqrt{R^2 + x^2} = 2R = 6\\sqrt{3}$! 2) Phương trình tiếp diện tại $M(x_0; y_0; z_0) \\in (S)$ là $x_0 x + y_0 y + z_0 z = R^2$, cắt 3 trục tại $A(\\frac{R^2}{x_0};0;0), B(0;\\frac{R^2}{y_0};0), C(0;0;\\frac{R^2}{z_0})$. Thể tích $V_{OABC} = \\frac{R^6}{6 x_0 y_0 z_0}$, theo BĐT Cauchy $x_0^2 + y_0^2 + z_0^2 = R^2 \\ge 3(x_0 y_0 z_0)^{2/3} \\implies x_0 y_0 z_0 \\le \\frac{R^3}{3\\sqrt{3}}$, đạt GTNN khi $x_0 = y_0 = z_0 = \\frac{R}{\\sqrt{3}}$.'
    }
];

