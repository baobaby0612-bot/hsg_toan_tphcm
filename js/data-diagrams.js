/* HSG Toán 12 TP.HCM — Thư viện hình vẽ SVG gốc */
// SVG Diagrams Library for Original Exam Figures
const DIAGRAMS = {
    hcm25_b3: `
        <svg viewBox="0 0 420 260" class="w-full max-w-md">
            <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8"/>
                </marker>
            </defs>
            <path d="M 60 100 Q 195 30 330 100 L 330 100 C 310 185 260 220 120 220 Q 85 220 60 100 Z" fill="rgba(99, 102, 241, 0.18)" />
            <line x1="20" y1="100" x2="395" y2="100" stroke="#94a3b8" stroke-width="1.5" marker-end="url(#arrow)"/>
            <line x1="120" y1="245" x2="120" y2="18" stroke="#94a3b8" stroke-width="1.5" marker-end="url(#arrow)"/>
            <path d="M 60 100 Q 195 32 330 100" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
            <path d="M 60 100 Q 88 220 120 220" fill="none" stroke="#f43f5e" stroke-width="2.5"/>
            <path d="M 120 220 C 240 220 300 205 330 100" fill="none" stroke="#a855f7" stroke-width="2.5"/>
            <line x1="150" y1="100" x2="150" y2="70" stroke="#64748b" stroke-dasharray="3,3"/>
            <line x1="120" y1="70" x2="150" y2="70" stroke="#64748b" stroke-dasharray="3,3"/>
            <circle cx="60" cy="100" r="3.5" fill="#f8fafc"/>
            <circle cx="120" cy="220" r="3.5" fill="#f8fafc"/>
            <circle cx="330" cy="100" r="3.5" fill="#f8fafc"/>
            <circle cx="150" cy="70" r="3.5" fill="#fbbf24"/>
            <text x="45" y="92" fill="#f8fafc" font-size="12" font-weight="bold">A(-2;0)</text>
            <text x="126" y="234" fill="#f8fafc" font-size="12" font-weight="bold">B(0;-4)</text>
            <text x="332" y="92" fill="#f8fafc" font-size="12" font-weight="bold">C(7;0)</text>
            <text x="142" y="60" fill="#fbbf24" font-size="12" font-weight="bold">D(1;k)</text>
            <text x="215" y="55" fill="#38bdf8" font-size="12" font-weight="bold">(C₁)</text>
            <text x="62" y="185" fill="#f43f5e" font-size="12" font-weight="bold">(C₂)</text>
            <text x="265" y="195" fill="#a855f7" font-size="12" font-weight="bold">(C₃)</text>
            <text x="108" y="114" fill="#94a3b8" font-size="11">O</text>
            <text x="385" y="115" fill="#94a3b8" font-size="12" font-style="italic">x</text>
            <text x="128" y="26" fill="#94a3b8" font-size="12" font-style="italic">y</text>
        </svg>
    `,
    hcm25_b5: `
        <svg viewBox="0 0 300 280" class="w-full max-w-xs">
            <polygon points="150,20 70,95 135,130" fill="rgba(99,102,241,0.12)" stroke="#818cf8" stroke-width="2"/>
            <polygon points="150,20 135,130 230,95" fill="rgba(56,189,248,0.12)" stroke="#818cf8" stroke-width="2"/>
            <line x1="70" y1="95" x2="230" y2="95" stroke="#818cf8" stroke-width="1.5" stroke-dasharray="5,4"/>
            <line x1="70" y1="95" x2="70" y2="215" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="135" y1="130" x2="135" y2="250" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="230" y1="95" x2="230" y2="215" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="70" y1="215" x2="135" y2="250" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="135" y1="250" x2="230" y2="215" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="70" y1="215" x2="230" y2="215" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="5,4"/>
            <line x1="150" y1="20" x2="70" y2="215" stroke="#f43f5e" stroke-width="1.5" stroke-dasharray="4,4"/>
            <text x="146" y="14" fill="#f8fafc" font-size="13" font-weight="bold">S</text>
            <text x="52" y="98" fill="#f8fafc" font-size="13" font-weight="bold">A</text>
            <text x="120" y="142" fill="#f8fafc" font-size="13" font-weight="bold">B</text>
            <text x="236" y="98" fill="#f8fafc" font-size="13" font-weight="bold">C</text>
            <text x="48" y="222" fill="#f8fafc" font-size="13" font-weight="bold">A'</text>
            <text x="130" y="268" fill="#f8fafc" font-size="13" font-weight="bold">B'</text>
            <text x="236" y="222" fill="#f8fafc" font-size="13" font-weight="bold">C'</text>
        </svg>
    `,
    hcm26_c3: `
        <svg viewBox="0 0 340 240" class="w-full max-w-sm">
            <path d="M 50 200 C 95 200 120 185 140 120 C 160 55 185 40 250 40 L 250 200 Z" fill="rgba(148, 163, 184, 0.25)"/>
            <line x1="20" y1="200" x2="310" y2="200" stroke="#cbd5e1" stroke-width="1.8"/>
            <line x1="50" y1="225" x2="50" y2="15" stroke="#cbd5e1" stroke-width="1.8"/>
            <path d="M 50 200 C 95 200 120 185 140 120" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
            <path d="M 140 120 C 160 55 185 40 250 40" fill="none" stroke="#a855f7" stroke-width="2.5"/>
            <line x1="140" y1="200" x2="140" y2="120" stroke="#94a3b8" stroke-dasharray="4,4"/>
            <line x1="50" y1="120" x2="140" y2="120" stroke="#94a3b8" stroke-dasharray="4,4"/>
            <line x1="250" y1="200" x2="250" y2="40" stroke="#94a3b8" stroke-dasharray="4,4"/>
            <line x1="50" y1="40" x2="250" y2="40" stroke="#94a3b8" stroke-dasharray="4,4"/>
            <circle cx="140" cy="120" r="3.5" fill="#fbbf24"/>
            <circle cx="250" cy="40" r="3.5" fill="#f8fafc"/>
            <text x="125" y="112" fill="#fbbf24" font-size="13" font-weight="bold">A</text>
            <text x="85" y="175" fill="#38bdf8" font-size="13" font-weight="bold">(C₁)</text>
            <text x="185" y="78" fill="#a855f7" font-size="13" font-weight="bold">(C₂)</text>
            <text x="35" y="216" fill="#cbd5e1" font-size="12">O</text>
            <text x="136" y="216" fill="#cbd5e1" font-size="12" font-weight="bold">2</text>
            <text x="35" y="124" fill="#cbd5e1" font-size="12" font-weight="bold">2</text>
            <text x="246" y="216" fill="#cbd5e1" font-size="12" font-weight="bold">k</text>
            <text x="302" y="215" fill="#cbd5e1" font-size="12" font-style="italic">x</text>
            <text x="35" y="25" fill="#cbd5e1" font-size="12" font-style="italic">y</text>
        </svg>
    `,
    hcm26_c4: `
        <svg viewBox="0 0 340 240" class="w-full max-w-sm">
            <line x1="45" y1="25" x2="45" y2="205" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="45" y1="205" x2="125" y2="155" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
            <line x1="125" y1="155" x2="300" y2="205" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
            <line x1="45" y1="205" x2="300" y2="205" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="45" y1="25" x2="125" y2="155" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
            <line x1="45" y1="25" x2="300" y2="205" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="45" y1="205" x2="90" y2="98" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3,3"/>
            <!-- Regular Tetrahedron Gem -->
            <polygon points="80,122 60,170 210,142" fill="rgba(56, 189, 248, 0.2)" stroke="#38bdf8" stroke-width="2.5"/>
            <polygon points="80,122 145,98 210,142" fill="rgba(99, 102, 241, 0.25)" stroke="#38bdf8" stroke-width="2.5"/>
            <line x1="60" y1="170" x2="145" y2="98" stroke="#38bdf8" stroke-width="2.5"/>
            <line x1="80" y1="122" x2="210" y2="142" stroke="#38bdf8" stroke-width="2" stroke-dasharray="5,4"/>
            <text x="35" y="20" fill="#f8fafc" font-size="13" font-weight="bold">S</text>
            <text x="30" y="218" fill="#f8fafc" font-size="13" font-weight="bold">A</text>
            <text x="125" y="148" fill="#f8fafc" font-size="13" font-weight="bold">B</text>
            <text x="305" y="212" fill="#f8fafc" font-size="13" font-weight="bold">C</text>
            <text x="95" y="96" fill="#fbbf24" font-size="12" font-weight="bold">H</text>
        </svg>
    `,
    d01_c09: `
        <svg viewBox="0 0 360 220" class="w-full max-w-md">
            <polygon points="175,18 35,195 245,195" fill="none" stroke="#60a5fa" stroke-width="1.8"/>
            <line x1="175" y1="18" x2="325" y2="160" stroke="#60a5fa" stroke-width="1.8"/>
            <line x1="245" y1="195" x2="325" y2="160" stroke="#60a5fa" stroke-width="1.8"/>
            <line x1="35" y1="195" x2="115" y2="160" stroke="#60a5fa" stroke-width="1.4" stroke-dasharray="4,4"/>
            <line x1="115" y1="160" x2="325" y2="160" stroke="#60a5fa" stroke-width="1.4" stroke-dasharray="4,4"/>
            <line x1="175" y1="18" x2="115" y2="160" stroke="#60a5fa" stroke-width="1.4" stroke-dasharray="4,4"/>
            <!-- Inner Pyramid 1 -->
            <polygon points="105,106 210,106 250,89 145,89" fill="rgba(244, 63, 94, 0.15)" stroke="#f43f5e" stroke-width="1.6"/>
            <line x1="180" y1="177" x2="105" y2="106" stroke="#f43f5e" stroke-width="1.4" stroke-dasharray="3,3"/>
            <line x1="180" y1="177" x2="210" y2="106" stroke="#f43f5e" stroke-width="1.4" stroke-dasharray="3,3"/>
            <line x1="180" y1="177" x2="250" y2="89" stroke="#f43f5e" stroke-width="1.4" stroke-dasharray="3,3"/>
            <line x1="180" y1="177" x2="145" y2="89" stroke="#f43f5e" stroke-width="1.4" stroke-dasharray="3,3"/>
            <circle cx="180" cy="177" r="3" fill="#f43f5e"/>
            <text x="172" y="13" fill="#f8fafc" font-size="12" font-weight="bold">S</text>
            <text x="20" y="202" fill="#f8fafc" font-size="12" font-weight="bold">B</text>
            <text x="102" y="156" fill="#f8fafc" font-size="12" font-weight="bold">A</text>
            <text x="248" y="205" fill="#f8fafc" font-size="12" font-weight="bold">C</text>
            <text x="330" y="164" fill="#f8fafc" font-size="12" font-weight="bold">D</text>
            <text x="175" y="192" fill="#fbbf24" font-size="11" font-weight="bold">S₁</text>
            <text x="86" y="110" fill="#fbbf24" font-size="11" font-weight="bold">B₁</text>
            <text x="132" y="84" fill="#fbbf24" font-size="11" font-weight="bold">A₁</text>
            <text x="212" y="118" fill="#fbbf24" font-size="11" font-weight="bold">C₁</text>
            <text x="255" y="92" fill="#fbbf24" font-size="11" font-weight="bold">D₁</text>
        </svg>
    `,
    d01_c18: `
        <svg viewBox="0 0 320 175" class="w-full max-w-sm">
            <path d="M 40 140 A 120 120 0 0 1 280 140" fill="rgba(56, 189, 248, 0.1)" stroke="#94a3b8" stroke-width="1.5"/>
            <path d="M 220 36 A 120 120 0 0 1 280 140" fill="none" stroke="#f43f5e" stroke-width="3.5"/>
            <line x1="40" y1="140" x2="280" y2="140" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="40" y1="140" x2="220" y2="36" stroke="#fbbf24" stroke-width="3"/>
            <circle cx="40" cy="140" r="3.5" fill="#f8fafc"/>
            <circle cx="160" cy="140" r="3.5" fill="#f8fafc"/>
            <circle cx="280" cy="140" r="3.5" fill="#f8fafc"/>
            <circle cx="220" cy="36" r="4" fill="#fbbf24"/>
            <text x="32" y="160" fill="#f8fafc" font-size="13" font-weight="bold">A</text>
            <text x="155" y="160" fill="#f8fafc" font-size="13" font-weight="bold">O</text>
            <text x="276" y="160" fill="#f8fafc" font-size="13" font-weight="bold">B</text>
            <text x="218" y="25" fill="#fbbf24" font-size="13" font-weight="bold">M</text>
        </svg>
    `,
    d03_c06_mang: `
        <svg viewBox="0 0 360 140" class="w-full max-w-sm">
            <polygon points="50,30 310,30 250,110 110,110" fill="rgba(56, 189, 248, 0.15)" stroke="#38bdf8" stroke-width="2.5"/>
            <line x1="20" y1="110" x2="340" y2="110" stroke="#94a3b8" stroke-width="1.5"/>
            <path d="M 278 110 A 28 28 0 0 0 267 88" fill="rgba(16, 185, 129, 0.25)" stroke="#34d399" stroke-width="1.8"/>
            <text x="170" y="128" fill="#f8fafc" font-size="13" font-weight="bold">20</text>
            <text x="60" y="80" fill="#f8fafc" font-size="13" font-weight="bold">20</text>
            <text x="285" y="80" fill="#f8fafc" font-size="13" font-weight="bold">20</text>
            <text x="285" y="103" fill="#34d399" font-size="14" font-weight="bold">α</text>
            <text x="125" y="65" fill="#cbd5e1" font-size="12">Mặt cắt của máng xối</text>
        </svg>
    `,
    d03_p3_c06: `
        <svg viewBox="0 0 260 260" class="w-full max-w-[240px]">
            <rect x="30" y="30" width="200" height="200" fill="none" stroke="#cbd5e1" stroke-width="2"/>
            <circle cx="130" cy="130" r="100" fill="none" stroke="#38bdf8" stroke-width="1.8"/>
            <line x1="30" y1="30" x2="230" y2="230" stroke="#64748b" stroke-dasharray="4,4"/>
            <line x1="230" y1="30" x2="30" y2="230" stroke="#64748b" stroke-dasharray="4,4"/>
            <!-- 4 Parabolas -->
            <path d="M 30 30 Q 130 230 230 30" fill="none" stroke="#fbbf24" stroke-width="1.8"/>
            <path d="M 30 230 Q 130 30 230 230" fill="none" stroke="#fbbf24" stroke-width="1.8"/>
            <path d="M 30 30 Q 230 130 30 230" fill="none" stroke="#fbbf24" stroke-width="1.8"/>
            <path d="M 230 30 Q 30 130 230 230" fill="none" stroke="#fbbf24" stroke-width="1.8"/>
            <text x="14" y="28" fill="#f8fafc" font-size="13" font-weight="bold">D</text>
            <text x="235" y="28" fill="#f8fafc" font-size="13" font-weight="bold">A</text>
            <text x="14" y="242" fill="#f8fafc" font-size="13" font-weight="bold">C</text>
            <text x="235" y="242" fill="#f8fafc" font-size="13" font-weight="bold">B</text>
            <text x="178" y="88" fill="#38bdf8" font-size="12" font-weight="bold">E</text>
        </svg>
    `,
    d04_c09: `
        <svg viewBox="0 0 180 180" class="w-full max-w-[160px]">
            <rect x="15" y="15" width="150" height="150" fill="rgba(30,41,59,0.9)" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="65" y1="15" x2="65" y2="165" stroke="#cbd5e1" stroke-width="1.5"/>
            <line x1="115" y1="15" x2="115" y2="165" stroke="#cbd5e1" stroke-width="1.5"/>
            <line x1="15" y1="65" x2="165" y2="65" stroke="#cbd5e1" stroke-width="1.5"/>
            <line x1="15" y1="115" x2="165" y2="115" stroke="#cbd5e1" stroke-width="1.5"/>
        </svg>
    `,
    d05_c31: `
        <svg viewBox="0 0 380 240" class="w-full max-w-md">
            <line x1="20" y1="200" x2="360" y2="200" stroke="#94a3b8" stroke-width="1.8"/>
            <line x1="190" y1="220" x2="190" y2="15" stroke="#94a3b8" stroke-width="1.8"/>
            <!-- Arch Parabola -->
            <path d="M 60 200 Q 190 -100 320 200" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
            <!-- Cubic Bridge XY -->
            <path d="M 60 95 C 140 95 240 130 320 130" fill="none" stroke="#fbbf24" stroke-width="2.5"/>
            <!-- Cables PQ and MN -->
            <line x1="175" y1="53" x2="175" y2="110" stroke="#f43f5e" stroke-width="2"/>
            <line x1="205" y1="53" x2="205" y2="115" stroke="#f43f5e" stroke-width="2"/>
            <circle cx="60" cy="95" r="3" fill="#f8fafc"/>
            <circle cx="320" cy="130" r="3" fill="#f8fafc"/>
            <circle cx="102" cy="100" r="3" fill="#34d399"/>
            <circle cx="287" cy="128" r="3" fill="#34d399"/>
            <text x="12" y="90" fill="#f8fafc" font-size="11" font-weight="bold">X(-40;40)</text>
            <text x="322" y="125" fill="#f8fafc" font-size="11" font-weight="bold">Y(40;30)</text>
            <text x="45" y="216" fill="#cbd5e1" font-size="11">A(-40)</text>
            <text x="310" y="216" fill="#cbd5e1" font-size="11">B(40)</text>
            <text x="195" y="45" fill="#38bdf8" font-size="11" font-weight="bold">60</text>
            <text x="160" y="65" fill="#f43f5e" font-size="11">Q</text>
            <text x="162" y="122" fill="#f43f5e" font-size="11">P</text>
            <text x="208" y="65" fill="#f43f5e" font-size="11">N</text>
            <text x="208" y="128" fill="#f43f5e" font-size="11">M</text>
        </svg>
    `,
    d06_c24: `
        <svg viewBox="0 0 320 220" class="w-full max-w-xs">
            <!-- Sun rays -->
            <line x1="110" y1="10" x2="110" y2="42" stroke="#fbbf24" stroke-width="1.8"/>
            <line x1="140" y1="10" x2="140" y2="42" stroke="#fbbf24" stroke-width="1.8"/>
            <line x1="170" y1="10" x2="170" y2="42" stroke="#fbbf24" stroke-width="1.8"/>
            <line x1="200" y1="10" x2="200" y2="42" stroke="#fbbf24" stroke-width="1.8"/>
            <!-- 3D Box -->
            <polygon points="80,75 180,75 230,55 130,55" fill="rgba(56,189,248,0.15)" stroke="#38bdf8" stroke-width="1.8"/>
            <polygon points="80,75 180,75 180,125 80,125" fill="rgba(56,189,248,0.1)" stroke="#38bdf8" stroke-width="1.8"/>
            <polygon points="180,75 230,55 230,105 180,125" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" stroke-width="1.8"/>
            <!-- Ground plane -->
            <polygon points="40,195 260,195 295,155 75,155" fill="rgba(148,163,184,0.12)" stroke="#94a3b8" stroke-width="1.5"/>
            <polygon points="95,182 185,182 225,165 135,165" fill="none" stroke="#cbd5e1" stroke-width="1.4" stroke-dasharray="4,3"/>
            <text x="32" y="108" fill="#cbd5e1" font-size="11">20 cm</text>
            <text x="115" y="142" fill="#cbd5e1" font-size="11">30 cm</text>
            <text x="212" y="126" fill="#cbd5e1" font-size="11">60 cm</text>
            <text x="115" y="212" fill="#94a3b8" font-size="11">Mặt sân (mặt ngang)</text>
        </svg>
    `,
    d07_c31: `
        <svg viewBox="0 0 240 210" class="w-full max-w-[220px]">
            <polygon points="120,30 40,170 200,170" fill="none" stroke="#94a3b8" stroke-width="2"/>
            <circle cx="120" cy="30" r="18" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
            <circle cx="40" cy="170" r="18" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
            <circle cx="200" cy="170" r="18" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
            <circle cx="80" cy="100" r="18" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/>
            <circle cx="160" cy="100" r="18" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/>
            <circle cx="120" cy="170" r="18" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/>
            <text x="115" y="35" fill="#f8fafc" font-size="14" font-weight="bold">A</text>
            <text x="35" y="175" fill="#f8fafc" font-size="14" font-weight="bold">B</text>
            <text x="195" y="175" fill="#f8fafc" font-size="14" font-weight="bold">C</text>
            <text x="73" y="105" fill="#fbbf24" font-size="14" font-weight="bold">M</text>
            <text x="155" y="105" fill="#fbbf24" font-size="14" font-weight="bold">P</text>
            <text x="114" y="175" fill="#fbbf24" font-size="14" font-weight="bold">N</text>
        </svg>
    `,
    d09_c18: `
        <svg viewBox="0 0 320 240" class="w-full max-w-xs">
            <line x1="20" y1="90" x2="300" y2="90" stroke="#94a3b8" stroke-width="2"/>
            <line x1="20" y1="160" x2="300" y2="160" stroke="#94a3b8" stroke-width="2"/>
            <line x1="90" y1="90" x2="90" y2="20" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="150" y1="90" x2="150" y2="160" stroke="#fbbf24" stroke-width="2.5"/>
            <line x1="225" y1="160" x2="225" y2="225" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="90" y1="20" x2="150" y2="90" stroke="#38bdf8" stroke-width="1.8"/>
            <line x1="90" y1="52" x2="150" y2="90" stroke="#38bdf8" stroke-width="1.8"/>
            <line x1="150" y1="160" x2="225" y2="195" stroke="#38bdf8" stroke-width="1.8"/>
            <line x1="150" y1="160" x2="225" y2="225" stroke="#38bdf8" stroke-width="1.8"/>
            <text x="75" y="24" fill="#f8fafc" font-size="12" font-weight="bold">A</text>
            <text x="73" y="56" fill="#38bdf8" font-size="12" font-weight="bold">M</text>
            <text x="75" y="84" fill="#cbd5e1" font-size="12" font-weight="bold">H</text>
            <text x="154" y="84" fill="#fbbf24" font-size="12" font-weight="bold">E</text>
            <text x="154" y="175" fill="#fbbf24" font-size="12" font-weight="bold">F</text>
            <text x="230" y="155" fill="#cbd5e1" font-size="12" font-weight="bold">K</text>
            <text x="232" y="198" fill="#38bdf8" font-size="12" font-weight="bold">N</text>
            <text x="232" y="226" fill="#f8fafc" font-size="12" font-weight="bold">B</text>
        </svg>
    `,
    d12_c19: `
        <svg viewBox="0 0 380 140" class="w-full max-w-md">
            <!-- Square 0 -->
            <rect x="15" y="45" width="80" height="80" fill="none" stroke="#94a3b8" stroke-width="1.8"/>
            <text x="12" y="40" fill="#cbd5e1" font-size="10">A</text>
            <text x="92" y="40" fill="#cbd5e1" font-size="10">B</text>
            <!-- H1 -->
            <path d="M 140 125 L 140 45 L 167 45 L 167 18 L 193 18 L 193 45 L 220 45 L 220 125 Z" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" stroke-width="1.8"/>
            <text x="173" y="90" fill="#38bdf8" font-size="12" font-weight="bold">H₁</text>
            <!-- H2 -->
            <path d="M 265 125 L 265 45 L 274 45 L 274 36 L 283 36 L 283 45 L 292 45 L 292 18 L 301 18 L 301 9 L 310 9 L 310 18 L 319 18 L 319 45 L 328 45 L 328 36 L 337 36 L 337 45 L 345 45 L 345 125 Z" fill="rgba(168,85,247,0.15)" stroke="#a855f7" stroke-width="1.8"/>
            <text x="298" y="90" fill="#a855f7" font-size="12" font-weight="bold">H₂</text>
        </svg>
    `,
    d15_c21: `
        <svg viewBox="0 0 260 260" class="w-full max-w-[240px]">
            <circle cx="130" cy="130" r="105" fill="rgba(244, 63, 94, 0.25)" stroke="#f43f5e" stroke-width="2"/>
            <!-- 6 Parabolic Petals + Hexagon -->
            <polygon points="95,69 165,69 200,130 165,191 95,191 60,130" fill="#0f172a" stroke="#cbd5e1" stroke-width="1.8"/>
            <path d="M 95 69 Q 130 -19 165 69 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/>
            <path d="M 95 191 Q 130 279 165 191 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/>
            <path d="M 165 69 Q 259 82 200 130 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/>
            <path d="M 200 130 Q 259 178 165 191 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/>
            <path d="M 95 69 Q 1 82 60 130 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/>
            <path d="M 60 130 Q 1 178 95 191 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/>
            <circle cx="130" cy="130" r="2.5" fill="#f8fafc"/>
        </svg>
    `,
    d16_c41: `
        <svg viewBox="0 0 320 220" class="w-full max-w-sm">
            <path d="M 45 185 L 45 45 C 65 110 80 110 105 90 C 130 70 150 95 170 185 Z" fill="rgba(148,163,184,0.2)"/>
            <line x1="20" y1="185" x2="295" y2="185" stroke="#cbd5e1" stroke-width="1.8"/>
            <line x1="45" y1="205" x2="45" y2="15" stroke="#cbd5e1" stroke-width="1.8"/>
            <path d="M 45 45 C 65 110 80 110 105 90 C 130 70 150 95 170 185" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
            <line x1="115" y1="15" x2="255" y2="185" stroke="#f43f5e" stroke-width="2"/>
            <circle cx="45" cy="45" r="3" fill="#f8fafc"/>
            <circle cx="75" cy="98" r="3" fill="#fbbf24"/>
            <circle cx="118" cy="82" r="3" fill="#fbbf24"/>
            <circle cx="170" cy="185" r="3" fill="#f8fafc"/>
            <text x="28" y="48" fill="#f8fafc" font-size="11">8</text>
            <text x="18" y="102" fill="#fbbf24" font-size="10">5,4</text>
            <text x="14" y="84" fill="#fbbf24" font-size="10">6,75</text>
            <text x="72" y="200" fill="#cbd5e1" font-size="11">2</text>
            <text x="115" y="200" fill="#cbd5e1" font-size="11">5</text>
            <text x="167" y="200" fill="#cbd5e1" font-size="11">8</text>
            <text x="250" y="200" fill="#cbd5e1" font-size="11">13</text>
            <text x="160" y="50" fill="#f43f5e" font-size="12" font-weight="bold">d</text>
        </svg>
    `,
    d17_c39: `
        <svg viewBox="0 0 280 230" class="w-full max-w-xs">
            <polygon points="140,20 40,195 190,195" fill="none" stroke="#60a5fa" stroke-width="2"/>
            <line x1="140" y1="20" x2="245" y2="155" stroke="#60a5fa" stroke-width="2"/>
            <line x1="190" y1="195" x2="245" y2="155" stroke="#60a5fa" stroke-width="2"/>
            <line x1="40" y1="195" x2="95" y2="155" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4,4"/>
            <line x1="95" y1="155" x2="245" y2="155" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4,4"/>
            <line x1="140" y1="20" x2="95" y2="155" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4,4"/>
            <!-- LED spiral path -->
            <polyline points="40,195 85,142 208,132 185,95 118,92 98,105 155,82 126,62" fill="none" stroke="#fbbf24" stroke-width="2.2"/>
            <text x="136" y="14" fill="#f8fafc" font-size="12" font-weight="bold">S</text>
            <text x="25" y="205" fill="#f8fafc" font-size="12" font-weight="bold">A</text>
            <text x="192" y="208" fill="#f8fafc" font-size="12" font-weight="bold">D</text>
            <text x="252" y="160" fill="#f8fafc" font-size="12" font-weight="bold">C</text>
            <text x="82" y="152" fill="#f8fafc" font-size="12" font-weight="bold">B</text>
            <text x="108" y="64" fill="#fbbf24" font-size="11" font-weight="bold">L</text>
        </svg>
    `,
    d17_c44: `
        <svg viewBox="0 0 360 220" class="w-full max-w-md">
            <rect x="30" y="20" width="280" height="168" fill="none" stroke="#cbd5e1" stroke-width="2"/>
            <path d="M 30 20 Q 170 135 310 20 Z" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" stroke-width="2"/>
            <path d="M 30 188 Q 170 73 310 188 Z" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" stroke-width="2"/>
            <circle cx="170" cy="104" r="24" fill="rgba(251,191,36,0.25)" stroke="#fbbf24" stroke-width="2"/>
            <text x="155" y="208" fill="#f8fafc" font-size="12" font-weight="bold">14 m</text>
            <text x="318" y="110" fill="#f8fafc" font-size="12" font-weight="bold">12 m</text>
            <text x="85" y="62" fill="#38bdf8" font-size="11" font-weight="bold">(P₁)</text>
            <text x="235" y="62" fill="#38bdf8" font-size="11" font-weight="bold">(P₂)</text>
            <text x="162" y="108" fill="#fbbf24" font-size="11" font-weight="bold">(C)</text>
        </svg>
    `,
    d20_c47: `
        <svg viewBox="0 0 340 190" class="w-full max-w-sm">
            <g stroke="#64748b" stroke-width="1">
                <!-- 11 cols x 6 rows grid -->
                <rect x="25" y="20" width="275" height="150" fill="none" stroke="#cbd5e1" stroke-width="1.8"/>
                <line x1="50" y1="20" x2="50" y2="170"/><line x1="75" y1="20" x2="75" y2="170"/><line x1="100" y1="20" x2="100" y2="170"/><line x1="125" y1="20" x2="125" y2="170"/><line x1="150" y1="20" x2="150" y2="170"/><line x1="175" y1="20" x2="175" y2="170"/><line x1="200" y1="20" x2="200" y2="170"/><line x1="225" y1="20" x2="225" y2="170"/><line x1="250" y1="20" x2="250" y2="170"/><line x1="275" y1="20" x2="275" y2="170"/>
                <line x1="25" y1="45" x2="300" y2="45"/><line x1="25" y1="70" x2="300" y2="70"/><line x1="25" y1="95" x2="300" y2="95"/><line x1="25" y1="120" x2="300" y2="120"/><line x1="25" y1="145" x2="300" y2="145"/>
            </g>
            <circle cx="25" cy="20" r="3.5" fill="#38bdf8"/>
            <circle cx="300" cy="170" r="3.5" fill="#38bdf8"/>
            <circle cx="25" cy="170" r="3.5" fill="#a855f7"/>
            <circle cx="300" cy="20" r="3.5" fill="#a855f7"/>
            <circle cx="225" cy="70" r="4" fill="#fbbf24"/>
            <text x="12" y="18" fill="#38bdf8" font-size="12" font-weight="bold">A</text>
            <text x="305" y="180" fill="#38bdf8" font-size="12" font-weight="bold">B</text>
            <text x="12" y="182" fill="#a855f7" font-size="12" font-weight="bold">E</text>
            <text x="305" y="18" fill="#a855f7" font-size="12" font-weight="bold">F</text>
            <text x="215" y="64" fill="#fbbf24" font-size="12" font-weight="bold">I</text>
        </svg>
    `,
    d21_c43: `
        <svg viewBox="0 0 360 210" class="w-full max-w-md">
            <rect x="40" y="25" width="270" height="150" fill="none" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="20" y1="100" x2="335" y2="100" stroke="#94a3b8" stroke-width="1.5"/>
            <line x1="190" y1="190" x2="190" y2="10" stroke="#94a3b8" stroke-width="1.5"/>
            <!-- Fish Logo bounded by 2 parabolas -->
            <path d="M 40 40 Q 190 230 310 100 Q 190 -30 40 160 Z" fill="rgba(99, 102, 241, 0.35)" stroke="#818cf8" stroke-width="2.2"/>
            <text x="195" y="114" fill="#f8fafc" font-size="11">O</text>
            <text x="245" y="45" fill="#38bdf8" font-size="11" font-weight="bold">y = f(x)</text>
            <text x="245" y="165" fill="#a855f7" font-size="11" font-weight="bold">y = g(x)</text>
            <text x="45" y="188" fill="#cbd5e1" font-size="10">1 dm</text>
            <text x="115" y="188" fill="#cbd5e1" font-size="10">4 dm</text>
            <text x="235" y="188" fill="#cbd5e1" font-size="10">4 dm</text>
            <text x="8" y="65" fill="#cbd5e1" font-size="10">2 dm</text>
            <text x="8" y="140" fill="#cbd5e1" font-size="10">3 dm</text>
        </svg>
    `,
    bn27_dao: `
        <svg viewBox="0 0 320 230" class="w-full max-w-xs">
            <!-- Semi-circle Island -->
            <path d="M 70 45 L 250 45 A 90 90 0 0 1 70 45 Z" fill="rgba(250, 204, 21, 0.22)" stroke="#fbbf24" stroke-width="2"/>
            <!-- Axis AC -->
            <line x1="160" y1="45" x2="160" y2="195" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
            <!-- Paths BE, BD, BA -->
            <line x1="160" y1="165" x2="88" y2="99" stroke="#38bdf8" stroke-width="2.2"/>
            <line x1="160" y1="165" x2="232" y2="99" stroke="#38bdf8" stroke-width="2.2"/>
            <line x1="160" y1="165" x2="160" y2="195" stroke="#38bdf8" stroke-width="2.5"/>
            <!-- Dam -->
            <rect x="30" y="195" width="260" height="16" fill="rgba(52, 211, 153, 0.25)" stroke="#34d399" stroke-width="1.5"/>
            <circle cx="160" cy="45" r="3" fill="#f8fafc"/>
            <circle cx="160" cy="165" r="3.5" fill="#38bdf8"/>
            <circle cx="160" cy="195" r="3.5" fill="#f8fafc"/>
            <circle cx="88" cy="99" r="3" fill="#fbbf24"/>
            <circle cx="232" cy="99" r="3" fill="#fbbf24"/>
            <text x="52" y="42" fill="#f8fafc" font-size="12" font-weight="bold">M</text>
            <text x="155" y="36" fill="#f8fafc" font-size="12" font-weight="bold">C</text>
            <text x="255" y="42" fill="#f8fafc" font-size="12" font-weight="bold">N</text>
            <text x="68" y="105" fill="#fbbf24" font-size="12" font-weight="bold">E</text>
            <text x="240" y="105" fill="#fbbf24" font-size="12" font-weight="bold">D</text>
            <text x="167" y="170" fill="#38bdf8" font-size="12" font-weight="bold">B</text>
            <text x="145" y="191" fill="#f8fafc" font-size="12" font-weight="bold">A</text>
            <text x="110" y="75" fill="#fde047" font-size="12" font-weight="bold">Đảo</text>
            <text x="45" y="207" fill="#34d399" font-size="11" font-weight="bold">Đập</text>
        </svg>
    `,
    hue27_csc: `
        <svg viewBox="0 0 210 210" class="w-full max-w-[190px]">
            <rect x="15" y="15" width="180" height="180" fill="none" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="51" y1="15" x2="51" y2="195" stroke="#94a3b8" stroke-width="1.2"/>
            <line x1="87" y1="15" x2="87" y2="195" stroke="#94a3b8" stroke-width="1.2"/>
            <line x1="123" y1="15" x2="123" y2="195" stroke="#94a3b8" stroke-width="1.2"/>
            <line x1="159" y1="15" x2="159" y2="195" stroke="#94a3b8" stroke-width="1.2"/>
            <line x1="15" y1="51" x2="195" y2="51" stroke="#94a3b8" stroke-width="1.2"/>
            <line x1="15" y1="87" x2="195" y2="87" stroke="#94a3b8" stroke-width="1.2"/>
            <line x1="15" y1="123" x2="195" y2="123" stroke="#94a3b8" stroke-width="1.2"/>
            <line x1="15" y1="159" x2="195" y2="159" stroke="#94a3b8" stroke-width="1.2"/>
            <text x="61" y="39" fill="#38bdf8" font-size="14" font-weight="bold">15</text>
            <text x="169" y="75" fill="#38bdf8" font-size="14" font-weight="bold">30</text>
            <text x="97" y="111" fill="#38bdf8" font-size="14" font-weight="bold">14</text>
            <text x="28" y="183" fill="#38bdf8" font-size="14" font-weight="bold">0</text>
            <text x="172" y="183" fill="#fbbf24" font-size="15" font-weight="bold" font-style="italic">x</text>
        </svg>
    `,
    vy27_vuon: `
        <svg viewBox="0 0 260 260" class="w-full max-w-[230px]">
            <rect x="30" y="30" width="200" height="200" fill="none" stroke="#cbd5e1" stroke-width="2"/>
            <path d="M 30 30 Q 130 130 230 30 Z" fill="rgba(244, 63, 94, 0.2)" stroke="#f43f5e" stroke-width="2"/>
            <path d="M 30 230 Q 130 130 230 230 Z" fill="rgba(244, 63, 94, 0.2)" stroke="#f43f5e" stroke-width="2"/>
            <line x1="10" y1="130" x2="250" y2="130" stroke="#94a3b8" stroke-width="1.5"/>
            <line x1="130" y1="250" x2="130" y2="10" stroke="#94a3b8" stroke-width="1.5"/>
            <text x="14" y="28" fill="#f8fafc" font-size="12" font-weight="bold">A</text>
            <text x="234" y="28" fill="#f8fafc" font-size="12" font-weight="bold">B</text>
            <text x="234" y="242" fill="#f8fafc" font-size="12" font-weight="bold">C</text>
            <text x="14" y="242" fill="#f8fafc" font-size="12" font-weight="bold">D</text>
            <text x="134" y="88" fill="#fbbf24" font-size="11" font-weight="bold">2</text>
            <text x="134" y="42" fill="#cbd5e1" font-size="11">4</text>
            <text x="215" y="144" fill="#cbd5e1" font-size="11">4</text>
        </svg>
    `,
    bn27_cross: `
        <svg viewBox="0 0 220 220" class="w-full max-w-[190px]">
            <line x1="110" y1="45" x2="110" y2="175" stroke="#94a3b8" stroke-width="2.5"/>
            <line x1="45" y1="110" x2="175" y2="110" stroke="#94a3b8" stroke-width="2.5"/>
            <circle cx="110" cy="45" r="22" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
            <circle cx="110" cy="175" r="22" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
            <circle cx="45" cy="110" r="22" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
            <circle cx="175" cy="110" r="22" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
            <circle cx="110" cy="110" r="22" fill="#1e293b" stroke="#fbbf24" stroke-width="2.5"/>
            <text x="104" y="50" fill="#f8fafc" font-size="15" font-weight="bold">A</text>
            <text x="104" y="180" fill="#f8fafc" font-size="15" font-weight="bold">C</text>
            <text x="39" y="115" fill="#f8fafc" font-size="15" font-weight="bold">B</text>
            <text x="169" y="115" fill="#f8fafc" font-size="15" font-weight="bold">D</text>
            <text x="104" y="115" fill="#fbbf24" font-size="15" font-weight="bold">O</text>
        </svg>
    `,
    bn27_beboi: `
        <svg viewBox="0 0 380 165" class="w-full max-w-md">
            <polygon points="25,35 155,35 255,35 355,35 355,85 255,85 155,125 25,125" fill="rgba(56, 189, 248, 0.16)" stroke="#38bdf8" stroke-width="2"/>
            <line x1="155" y1="35" x2="155" y2="125" stroke="#94a3b8" stroke-dasharray="4,4"/>
            <line x1="255" y1="35" x2="255" y2="85" stroke="#94a3b8" stroke-dasharray="4,4"/>
            <text x="55" y="26" fill="#f8fafc" font-size="11" font-weight="bold">Khu vực I (10m)</text>
            <text x="162" y="26" fill="#fbbf24" font-size="11" font-weight="bold">Trung gian (8m)</text>
            <text x="268" y="26" fill="#f8fafc" font-size="11" font-weight="bold">Khu vực II (8m)</text>
            <text x="4" y="85" fill="#cbd5e1" font-size="11">2m</text>
            <text x="132" y="85" fill="#cbd5e1" font-size="11">2m</text>
            <text x="260" y="68" fill="#cbd5e1" font-size="11">1,2m</text>
            <text x="80" y="142" fill="#cbd5e1" font-size="11">10 m (rộng 8 m)</text>
        </svg>
    `,
    th27_captreo: `
        <svg viewBox="0 0 340 210" class="w-full max-w-sm">
            <line x1="20" y1="125" x2="320" y2="125" stroke="#94a3b8" stroke-width="1.5"/>
            <line x1="110" y1="195" x2="110" y2="15" stroke="#94a3b8" stroke-width="1.5"/>
            <path d="M 55 180 C 80 40 110 55 155 125 C 195 185 235 190 275 40" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
            <line x1="110" y1="125" x2="75" y2="95" stroke="#34d399" stroke-width="1.5" stroke-dasharray="4,3"/>
            <line x1="110" y1="125" x2="250" y2="95" stroke="#34d399" stroke-width="1.5" stroke-dasharray="4,3"/>
            <line x1="110" y1="125" x2="133" y2="95" stroke="#f43f5e" stroke-width="2"/>
            <circle cx="75" cy="95" r="3.5" fill="#fbbf24"/>
            <circle cx="250" cy="95" r="3.5" fill="#fbbf24"/>
            <circle cx="133" cy="95" r="3.5" fill="#f43f5e"/>
            <circle cx="110" cy="65" r="3" fill="#a855f7"/>
            <circle cx="153" cy="135" r="3.5" fill="#e879f9"/>
            <text x="30" y="92" fill="#fbbf24" font-size="11" font-weight="bold">A(-1;2)</text>
            <text x="256" y="98" fill="#fbbf24" font-size="11" font-weight="bold">B(4;2)</text>
            <text x="130" y="86" fill="#f43f5e" font-size="11" font-weight="bold">M</text>
            <text x="115" y="62" fill="#cbd5e1" font-size="10">(0;4)</text>
            <text x="158" y="148" fill="#e879f9" font-size="11" font-weight="bold">I</text>
            <text x="95" y="140" fill="#cbd5e1" font-size="11">O</text>
        </svg>
    `,
    hh27_hoboi: `
        <svg viewBox="0 0 280 240" class="w-full max-w-xs">
            <rect x="40" y="25" width="192" height="192" fill="none" stroke="#60a5fa" stroke-width="2"/>
            <path d="M 40 73 C 58 145 72 145 100 110 C 125 78 142 65 160 115 L 184 217 L 40 217 Z" fill="rgba(56, 189, 248, 0.25)" stroke="#38bdf8" stroke-width="2"/>
            <line x1="184" y1="25" x2="232" y2="217" stroke="#f43f5e" stroke-width="2.5"/>
            <circle cx="72" cy="132" r="3" fill="#fbbf24"/>
            <circle cx="136" cy="73" r="3" fill="#fbbf24"/>
            <text x="24" y="224" fill="#f8fafc" font-size="12" font-weight="bold">A</text>
            <text x="236" y="224" fill="#f8fafc" font-size="12" font-weight="bold">B</text>
            <text x="236" y="24" fill="#f8fafc" font-size="12" font-weight="bold">C</text>
            <text x="24" y="24" fill="#f8fafc" font-size="12" font-weight="bold">D</text>
            <text x="24" y="76" fill="#38bdf8" font-size="12" font-weight="bold">E</text>
            <text x="68" y="124" fill="#fbbf24" font-size="12" font-weight="bold">F</text>
            <text x="134" y="65" fill="#fbbf24" font-size="12" font-weight="bold">I</text>
            <text x="178" y="233" fill="#38bdf8" font-size="12" font-weight="bold">G</text>
            <text x="178" y="18" fill="#f43f5e" font-size="12" font-weight="bold">H</text>
        </svg>
    `,
    vdc_hamchui: `
        <svg viewBox="0 0 360 200" class="w-full max-w-sm">
            <path d="M 30 165 Q 140 15 250 165 L 232 165 Q 140 42 48 165 Z" fill="rgba(56, 189, 248, 0.28)" stroke="#38bdf8" stroke-width="2"/>
            <path d="M 250 165 L 330 120 Q 235 -15 125 120" fill="none" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4,4"/>
            <line x1="20" y1="165" x2="265" y2="165" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="140" y1="165" x2="140" y2="90" stroke="#fbbf24" stroke-width="1.8"/>
            <line x1="140" y1="165" x2="235" y2="120" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,3"/>
            <text x="22" y="180" fill="#f8fafc" font-size="11" font-weight="bold">A</text>
            <text x="45" y="180" fill="#f8fafc" font-size="11" font-weight="bold">B</text>
            <text x="135" y="180" fill="#fbbf24" font-size="11" font-weight="bold">H</text>
            <text x="225" y="180" fill="#f8fafc" font-size="11" font-weight="bold">C</text>
            <text x="248" y="180" fill="#f8fafc" font-size="11" font-weight="bold">D</text>
            <text x="145" y="106" fill="#fbbf24" font-size="11" font-weight="bold">I</text>
            <text x="145" y="84" fill="#38bdf8" font-size="11" font-weight="bold">K</text>
            <text x="240" y="122" fill="#cbd5e1" font-size="11" font-weight="bold">T</text>
        </svg>
    `,
    vdc_donghocat: `
        <svg viewBox="0 0 220 260" class="w-full max-w-[200px]">
            <ellipse cx="110" cy="25" rx="65" ry="14" fill="none" stroke="#cbd5e1" stroke-width="1.8"/>
            <ellipse cx="110" cy="235" rx="65" ry="14" fill="none" stroke="#cbd5e1" stroke-width="1.8"/>
            <line x1="45" y1="25" x2="45" y2="235" stroke="#cbd5e1" stroke-width="1.8"/>
            <line x1="175" y1="25" x2="175" y2="235" stroke="#cbd5e1" stroke-width="1.8"/>
            <path d="M 45 25 Q 110 235 175 25" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4,3"/>
            <path d="M 45 235 Q 110 25 175 235" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4,3"/>
            <ellipse cx="110" cy="95" rx="36" ry="8" fill="rgba(251, 191, 36, 0.25)" stroke="#fbbf24" stroke-width="1.8"/>
            <line x1="110" y1="130" x2="110" y2="60" stroke="#f43f5e" stroke-width="1.5" stroke-dasharray="3,3"/>
            <text x="116" y="85" fill="#f43f5e" font-size="12" font-weight="bold">h</text>
            <text x="48" y="102" fill="#fbbf24" font-size="11" font-weight="bold">8π</text>
        </svg>
    `,
    vdc_bentre: `
        <svg viewBox="0 0 240 220" class="w-full max-w-[220px]">
            <rect x="40" y="30" width="160" height="160" fill="none" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="15" y1="80" x2="225" y2="80" stroke="#94a3b8" stroke-width="1.5"/>
            <line x1="120" y1="205" x2="120" y2="10" stroke="#94a3b8" stroke-width="1.5"/>
            <path d="M 40 30 Q 120 130 200 30 L 200 190 Q 120 -30 40 190 Z" fill="rgba(251, 191, 36, 0.25)" stroke="#fbbf24" stroke-width="2"/>
            <text x="24" y="28" fill="#f8fafc" font-size="12" font-weight="bold">A</text>
            <text x="205" y="28" fill="#f8fafc" font-size="12" font-weight="bold">D</text>
            <text x="24" y="202" fill="#f8fafc" font-size="12" font-weight="bold">B</text>
            <text x="205" y="202" fill="#f8fafc" font-size="12" font-weight="bold">C</text>
            <text x="106" y="95" fill="#38bdf8" font-size="12" font-weight="bold">O</text>
        </svg>
    `,
    vdc_vatthe: `
        <svg viewBox="0 0 260 200" class="w-full max-w-xs">
            <ellipse cx="130" cy="145" rx="85" ry="32" fill="rgba(56, 189, 248, 0.12)" stroke="#38bdf8" stroke-width="2"/>
            <path d="M 45 145 Q 130 15 215 145" fill="rgba(99, 102, 241, 0.22)" stroke="#818cf8" stroke-width="2"/>
            <polygon points="130,35 90,168 170,122" fill="rgba(251, 191, 36, 0.28)" stroke="#fbbf24" stroke-width="2"/>
            <line x1="130" y1="145" x2="235" y2="145" stroke="#cbd5e1" stroke-width="1.5"/>
            <line x1="130" y1="145" x2="165" y2="188" stroke="#cbd5e1" stroke-width="1.5"/>
            <text x="228" y="138" fill="#cbd5e1" font-size="12" font-style="italic">y</text>
            <text x="172" y="192" fill="#cbd5e1" font-size="12" font-style="italic">x</text>
            <text x="112" y="105" fill="#fbbf24" font-size="11" font-weight="bold">S(x)</text>
        </svg>
    `,
    vdc_battuong: `
        <svg viewBox="0 0 300 230" class="w-full max-w-xs">
            <line x1="90" y1="160" x2="25" y2="215" stroke="#94a3b8" stroke-width="1.5"/>
            <line x1="90" y1="160" x2="270" y2="160" stroke="#94a3b8" stroke-width="1.5"/>
            <line x1="90" y1="160" x2="90" y2="15" stroke="#94a3b8" stroke-width="1.5"/>
            <polygon points="65,180 145,160 145,95 65,115" fill="rgba(56, 189, 248, 0.35)" stroke="#38bdf8" stroke-width="2"/>
            <line x1="165" y1="30" x2="165" y2="195" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="4,3"/>
            <circle cx="165" cy="30" r="4" fill="#fbbf24"/>
            <text x="174" y="34" fill="#fbbf24" font-size="12" font-weight="bold">S(3;3;6)</text>
            <text x="48" y="192" fill="#f8fafc" font-size="11" font-weight="bold">A</text>
            <text x="150" y="155" fill="#f8fafc" font-size="11" font-weight="bold">B</text>
            <text x="150" y="92" fill="#f8fafc" font-size="11" font-weight="bold">C</text>
            <text x="48" y="112" fill="#f8fafc" font-size="11" font-weight="bold">D</text>
            <text x="76" y="155" fill="#cbd5e1" font-size="11">O</text>
        </svg>
    `,
                d20_c45: `
        <svg viewBox="0 0 420 220" class="w-full max-w-md">
            <defs>
                <marker id="arrow_d20" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8"/>
                </marker>
            </defs>
            <!-- Ground/water axis Ox -->
            <line x1="20" y1="110" x2="400" y2="110" stroke="#94a3b8" stroke-width="1.5" marker-end="url(#arrow_d20)"/>
            <line x1="60" y1="205" x2="60" y2="15" stroke="#94a3b8" stroke-width="1.5" marker-end="url(#arrow_d20)"/>
            <!-- Shaded Hill (0 to 2) -->
            <path d="M 60 110 Q 115 15 170 30 Q 215 45 250 110 Z" fill="rgba(34, 197, 94, 0.18)" />
            <!-- Shaded Lake (2 to 3) -->
            <path d="M 250 110 Q 285 175 320 175 Q 338 175 345 110 Z" fill="rgba(56, 189, 248, 0.22)" />
            <!-- Cubic Curve: hill & lake -->
            <path d="M 35 150 C 45 130 52 118 60 110 C 105 25 185 25 250 110 C 285 175 320 175 345 110 C 358 75 375 25 390 10" fill="none" stroke="#2563eb" stroke-width="2.5"/>
            <!-- Height marker on hill -->
            <line x1="140" y1="110" x2="140" y2="35" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="3,3"/>
            <circle cx="140" cy="35" r="3.5" fill="#dc2626"/>
            <text x="145" y="42" fill="#dc2626" font-size="11" font-weight="bold">528 m (ngọn đồi)</text>
            <!-- Depth marker on lake -->
            <line x1="305" y1="110" x2="305" y2="168" stroke="#0284c7" stroke-width="1.5" stroke-dasharray="3,3"/>
            <circle cx="305" cy="168" r="3.5" fill="#0284c7"/>
            <text x="312" y="172" fill="#0284c7" font-size="11" font-weight="bold">đáy hồ (h = ?)</text>
            <!-- Key points -->
            <circle cx="60" cy="110" r="3.5" fill="#0f172a"/>
            <circle cx="250" cy="110" r="3.5" fill="#0f172a"/>
            <circle cx="345" cy="110" r="3.5" fill="#0f172a"/>
            <text x="48" y="125" fill="#0f172a" font-size="12" font-weight="bold">O</text>
            <text x="245" y="125" fill="#0f172a" font-size="12" font-weight="bold">M (2 km)</text>
            <text x="340" y="125" fill="#0f172a" font-size="12" font-weight="bold">N (3 km)</text>
            <text x="390" y="128" fill="#475569" font-size="12" font-style="italic">x (km)</text>
            <text x="68" y="25" fill="#475569" font-size="12" font-style="italic">y</text>
            <text x="170" y="98" fill="#15803d" font-size="11" font-weight="bold">OM = 2 km (chân đồi)</text>
            <text x="270" y="98" fill="#0369a1" font-size="11" font-weight="bold">MN = 1 km</text>
        </svg>
    `,
    d15_c05: `
        <svg viewBox="0 0 300 240" class="w-full max-w-xs">
            <!-- Outer square A1 B1 C1 D1 -->
            <rect x="50" y="20" width="200" height="200" fill="none" stroke="#000000" stroke-width="2"/>
            <!-- Second nested square A2 B2 C2 D2 (dividing 1:3 ratio) -->
            <polygon points="100,20 250,70 200,220 50,170" fill="rgba(99, 102, 241, 0.12)" stroke="#2563eb" stroke-width="1.8"/>
            <!-- Third nested square A3 B3 C3 D3 -->
            <polygon points="137.5,32.5 237.5,107.5 162.5,207.5 62.5,132.5" fill="rgba(56, 189, 248, 0.16)" stroke="#0891b2" stroke-width="1.5"/>
            <!-- Labels -->
            <text x="36" y="25" fill="#000000" font-size="12" font-weight="bold">A₁</text>
            <text x="254" y="25" fill="#000000" font-size="12" font-weight="bold">B₁</text>
            <text x="254" y="228" fill="#000000" font-size="12" font-weight="bold">C₁</text>
            <text x="36" y="228" fill="#000000" font-size="12" font-weight="bold">D₁</text>
            <text x="96" y="14" fill="#2563eb" font-size="11" font-weight="bold">A₂</text>
            <text x="256" y="74" fill="#2563eb" font-size="11" font-weight="bold">B₂</text>
            <text x="204" y="234" fill="#2563eb" font-size="11" font-weight="bold">C₂</text>
            <text x="36" y="174" fill="#2563eb" font-size="11" font-weight="bold">D₂</text>
        </svg>
    `,
    vdc_chopcut: `
        <svg viewBox="0 0 300 210" class="w-full max-w-xs">
            <polygon points="75,35 225,35 265,65 35,65" fill="none" stroke="#94a3b8" stroke-width="1.5"/>
            <polygon points="75,155 225,155 265,185 35,185" fill="none" stroke="#cbd5e1" stroke-width="1.8"/>
            <line x1="35" y1="65" x2="35" y2="185" stroke="#cbd5e1" stroke-width="1.8"/>
            <line x1="265" y1="65" x2="265" y2="185" stroke="#cbd5e1" stroke-width="1.8"/>
            <line x1="75" y1="35" x2="75" y2="155" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,3"/>
            <line x1="225" y1="35" x2="225" y2="155" stroke="#94a3b8" stroke-width="1.5"/>
            <polygon points="112,45 188,45 208,58 92,58" fill="rgba(56, 189, 248, 0.3)" stroke="#38bdf8" stroke-width="2"/>
            <line x1="92" y1="58" x2="35" y2="185" stroke="#38bdf8" stroke-width="2"/>
            <line x1="208" y1="58" x2="265" y2="185" stroke="#38bdf8" stroke-width="2"/>
            <line x1="112" y1="45" x2="75" y2="155" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4,3"/>
            <line x1="188" y1="45" x2="225" y2="155" stroke="#38bdf8" stroke-width="1.8"/>
            <text x="18" y="195" fill="#f8fafc" font-size="11" font-weight="bold">B</text>
            <text x="270" y="195" fill="#f8fafc" font-size="11" font-weight="bold">C</text>
            <text x="60" y="155" fill="#cbd5e1" font-size="11" font-weight="bold">A</text>
            <text x="232" y="155" fill="#cbd5e1" font-size="11" font-weight="bold">D</text>
            <text x="75" y="68" fill="#38bdf8" font-size="11" font-weight="bold">N</text>
            <text x="212" y="68" fill="#38bdf8" font-size="11" font-weight="bold">P</text>
            <text x="102" y="40" fill="#38bdf8" font-size="11" font-weight="bold">M</text>
            <text x="192" y="40" fill="#38bdf8" font-size="11" font-weight="bold">Q</text>
        </svg>
    `
};

