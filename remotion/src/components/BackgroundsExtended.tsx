import React from "react";
import { AbsoluteFill } from "remotion";
import { BackgroundType } from "../types";

const SkyBackdrop: React.FC<{
  top: string;
  bottom: string;
  children?: React.ReactNode;
}> = ({ top, bottom, children }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)` }}>
    <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
      {children}
    </svg>
  </AbsoluteFill>
);

const WindowGrid: React.FC<{
  x: number;
  y: number;
  cols: number;
  rows: number;
  w?: number;
  h?: number;
  gap?: number;
  litColor?: string;
}> = ({ x, y, cols, rows, w = 22, h = 30, gap = 14, litColor = "#fef08a" }) => (
  <g>
    {Array.from({ length: rows }).map((_, r) =>
      Array.from({ length: cols }).map((__, c) => {
        const lit = (r * 7 + c * 11) % 3 !== 0;
        return (
          <rect
            key={`${r}-${c}`}
            x={x + c * (w + gap)}
            y={y + r * (h + gap)}
            width={w}
            height={h}
            rx={3}
            fill={lit ? litColor : "#1e293b"}
            opacity={lit ? 0.85 : 0.65}
          />
        );
      })
    )}
  </g>
);

export const renderExtendedBackground = (type: BackgroundType): React.ReactNode => {
  switch (type) {
    case "japanese_temple":
      return (
        <SkyBackdrop top="#fecdd3" bottom="#fef3c7">
          <circle cx="960" cy="420" r="190" fill="#fb7185" opacity="0.45" />
          {/* Distant pagoda & hills */}
          <path d="M 0 760 Q 450 580 960 720 T 1920 690 L 1920 1080 L 0 1080 Z" fill="#fda4af" opacity="0.6" />
          <path d="M 0 800 Q 320 710 680 780 T 1920 770 L 1920 1080 L 0 1080 Z" fill="#fb7185" opacity="0.35" />
          {/* Stone lanterns */}
          {[360, 1560].map((lx, i) => (
            <g key={i}>
              <rect x={lx - 18} y="730" width="36" height="120" fill="#a8a29e" stroke="#44403c" strokeWidth="4" />
              <rect x={lx - 32} y="670" width="64" height="60" rx="6" fill="#d6d3d1" stroke="#44403c" strokeWidth="4" />
              <rect x={lx - 16} y="685" width="32" height="32" fill="#fef08a" />
              <polygon points={`${lx - 48},670 ${lx},630 ${lx + 48},670`} fill="#78716c" stroke="#44403c" strokeWidth="4" />
            </g>
          ))}
          {/* Torii Gate */}
          <rect x="610" y="340" width="52" height="520" fill="#dc2626" stroke="#7f1d1d" strokeWidth="6" />
          <rect x="1258" y="340" width="52" height="520" fill="#dc2626" stroke="#7f1d1d" strokeWidth="6" />
          <rect x="594" y="800" width="84" height="60" fill="#1e293b" />
          <rect x="1242" y="800" width="84" height="60" fill="#1e293b" />
          <path d="M 480 305 Q 960 365 1440 305 L 1415 360 Q 960 405 505 360 Z" fill="#1e293b" stroke="#0f172a" strokeWidth="6" />
          <rect x="535" y="425" width="850" height="38" fill="#dc2626" stroke="#7f1d1d" strokeWidth="5" />
          <rect x="935" y="360" width="50" height="65" fill="#1e293b" />
          {/* Sakura Trees */}
          {[140, 310, 1610, 1780].map((x, i) => (
            <g key={i}>
              <rect x={x - 16} y="320" width="32" height="530" fill="#451a03" />
              <circle cx={x} cy={220 + (i % 2) * 50} r="135" fill="#f472b6" opacity="0.82" />
              <circle cx={x + 55} cy={280} r="95" fill="#fbcfe8" opacity="0.88" />
            </g>
          ))}
          <rect x="0" y="850" width="1920" height="230" fill="#78716c" />
          <polygon points="740,850 1180,850 1320,1080 600,1080" fill="#a8a29e" />
        </SkyBackdrop>
      );

    case "samurai_castle":
      return (
        <SkyBackdrop top="#0f172a" bottom="#312e81">
          {/* Stars & Full Moon */}
          {[140, 310, 520, 740, 1180, 1620, 1800].map((sx, i) => (
            <circle key={i} cx={sx} cy={90 + (i * 53) % 240} r="3" fill="#ffffff" opacity="0.7" />
          ))}
          <circle cx="1440" cy="230" r="115" fill="#fef9c3" opacity="0.92" />
          {/* Stone Wall Base */}
          <polygon points="560,850 640,680 1280,680 1360,850" fill="#475569" stroke="#1e293b" strokeWidth="6" />
          {[720, 780].map((y, r) => (
            <line key={r} x1={620 - r * 30} y1={y} x2={1300 + r * 30} y2={y} stroke="#334155" strokeWidth="4" />
          ))}
          {/* Castle Tiers with windows */}
          <rect x="740" y="510" width="440" height="170" fill="#f1f5f9" stroke="#1e293b" strokeWidth="6" />
          <WindowGrid x={790} y={550} cols={7} rows={2} w={26} h={36} gap={24} litColor="#fde047" />
          <polygon points="650,510 960,425 1270,510" fill="#1e293b" stroke="#0f172a" strokeWidth="5" />
          <rect x="800" y="340" width="320" height="105" fill="#f1f5f9" stroke="#1e293b" strokeWidth="6" />
          <WindowGrid x={850} y={370} cols={5} rows={1} w={24} h={34} gap={24} litColor="#fde047" />
          <polygon points="730,340 960,260 1190,340" fill="#1e293b" stroke="#0f172a" strokeWidth="5" />
          <rect x="860" y="195" width="200" height="75" fill="#f1f5f9" stroke="#1e293b" strokeWidth="6" />
          <polygon points="810,195 960,120 1110,195" fill="#1e293b" stroke="#0f172a" strokeWidth="5" />
          {/* Golden Shachihoko ornaments */}
          <circle cx="815" cy="188" r="10" fill="#facc15" />
          <circle cx="1105" cy="188" r="10" fill="#facc15" />
          {/* Moat & Ground */}
          <rect x="0" y="850" width="1920" height="90" fill="#0f172a" />
          <rect x="0" y="940" width="1920" height="140" fill="#1e293b" />
        </SkyBackdrop>
      );

    case "bamboo_grove":
      return (
        <SkyBackdrop top="#064e3b" bottom="#a7f3d0">
          {/* Mist shafts */}
          <polygon points="350,0 620,0 980,1080 560,1080" fill="#ecfdf5" opacity="0.18" />
          <polygon points="1180,0 1440,0 1760,1080 1320,1080" fill="#ecfdf5" opacity="0.16" />
          {/* Distant thin bamboo */}
          {[200, 340, 500, 720, 1180, 1390, 1570, 1740].map((x, i) => (
            <rect key={`bg${i}`} x={x} y="0" width="18" height="870" fill="#047857" opacity="0.45" />
          ))}
          {/* Foreground detailed bamboo */}
          {[100, 250, 420, 580, 1320, 1480, 1650, 1810].map((x, idx) => (
            <g key={idx}>
              <rect x={x} y="0" width={idx % 2 === 0 ? 36 : 26} height="900" fill={idx % 2 === 0 ? "#15803d" : "#16a34a"} stroke="#14532d" strokeWidth="3" />
              {[150, 320, 490, 660, 810].map((y, j) => (
                <g key={j}>
                  <line x1={x - 3} y1={y} x2={x + (idx % 2 === 0 ? 39 : 29)} y2={y} stroke="#14532d" strokeWidth="6" />
                  <ellipse cx={x + 42} cy={y - 12} rx="22" ry="7" fill="#22c55e" transform={`rotate(-20 ${x + 42} ${y - 12})`} />
                </g>
              ))}
            </g>
          ))}
          <rect x="0" y="850" width="1920" height="230" fill="#14532d" />
          <polygon points="780,850 1140,850 1340,1080 580,1080" fill="#57534e" />
        </SkyBackdrop>
      );

    case "edo_street":
      return (
        <SkyBackdrop top="#0f172a" bottom="#431407">
          <circle cx="960" cy="210" r="95" fill="#fef3c7" opacity="0.85" />
          {/* Distant Edo roofs */}
          <path d="M 480 650 L 960 540 L 1440 650 L 1440 850 L 480 850 Z" fill="#292524" opacity="0.7" />
          {/* Left & Right Traditional Edo Machiya Houses */}
          {[80, 1380].map((x, side) => (
            <g key={side}>
              <rect x={x} y="250" width="460" height="600" fill="#451a03" stroke="#1c1917" strokeWidth="8" />
              {/* Tiled Roof + Eaves */}
              <polygon points={`${x - 45},260 ${x + 230},135 ${x + 505},260`} fill="#1c1917" stroke="#09090b" strokeWidth="6" />
              <rect x={x - 20} y="485" width="500" height="24" fill="#292524" />
              {/* Glowing Shoji Windows */}
              <rect x={x + 45} y="300" width="160" height="145" fill="#fef08a" opacity="0.82" stroke="#1c1917" strokeWidth="6" />
              <rect x={x + 255} y="300" width="160" height="145" fill="#fef08a" opacity="0.82" stroke="#1c1917" strokeWidth="6" />
              <line x1={x + 125} y1="300" x2={x + 125} y2="445" stroke="#78350f" strokeWidth="4" />
              <line x1={x + 335} y1="300" x2={x + 335} y2="445" stroke="#78350f" strokeWidth="4" />
              {/* Noren Curtains */}
              {[0, 1, 2, 3].map((n) => (
                <rect key={n} x={x + 60 + n * 86} y="510" width="76" height="90" rx="4" fill={side === 0 ? "#1e3a8a" : "#991b1b"} stroke="#09090b" strokeWidth="3" />
              ))}
              {/* Hanging Red Lanterns */}
              <ellipse cx={x + 230} cy="660" rx="42" ry="56" fill="#ef4444" stroke="#7f1d1d" strokeWidth="5" />
              <text x={x + 230} y="675" fontSize="34" fontWeight="900" fill="#fef08a" textAnchor="middle">酒</text>
            </g>
          ))}
          {/* Cobblestone Street */}
          <rect x="0" y="850" width="1920" height="230" fill="#292524" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <ellipse key={i} cx={240 + i * 240} cy={950 + (i % 2) * 35} rx="65" ry="18" fill="#44403c" />
          ))}
        </SkyBackdrop>
      );

    case "zen_garden":
      return (
        <SkyBackdrop top="#fef3c7" bottom="#fde68a">
          {/* Temple Veranda */}
          <rect x="0" y="60" width="1920" height="90" fill="#451a03" />
          <rect x="140" y="150" width="1640" height="700" fill="#e7e5e4" stroke="#78350f" strokeWidth="16" />
          {/* Raked sand waves */}
          {[250, 320, 390, 460, 530, 600, 670, 740].map((y, i) => (
            <path key={i} d={`M 180 ${y} Q 560 ${y - 24} 960 ${y} T 1740 ${y}`} fill="none" stroke="#a8a29e" strokeWidth="5" />
          ))}
          {/* Concentric rings around rocks */}
          <ellipse cx="420" cy="600" rx="145" ry="85" fill="none" stroke="#a8a29e" strokeWidth="4" />
          <ellipse cx="420" cy="600" rx="100" ry="60" fill="#57534e" stroke="#292524" strokeWidth="5" />
          <ellipse cx="1480" cy="540" rx="165" ry="95" fill="none" stroke="#a8a29e" strokeWidth="4" />
          <ellipse cx="1480" cy="540" rx="115" ry="68" fill="#44403c" stroke="#292524" strokeWidth="5" />
          {/* Bonsai Pine Tree */}
          <path d="M 1550 850 Q 1580 680 1680 620" fill="none" stroke="#451a03" strokeWidth="26" strokeLinecap="round" />
          <ellipse cx="1690" cy="590" rx="110" ry="44" fill="#15803d" />
          <ellipse cx="1590" cy="640" rx="85" ry="34" fill="#166534" />
          <rect x="0" y="850" width="1920" height="230" fill="#78350f" />
        </SkyBackdrop>
      );

    case "ancient_ruins":
      return (
        <SkyBackdrop top="#0284c7" bottom="#fde68a">
          <circle cx="320" cy="210" r="95" fill="#fef08a" opacity="0.9" />
          <path d="M 0 740 Q 480 640 960 730 T 1920 710 L 1920 1080 L 0 1080 Z" fill="#0369a1" opacity="0.35" />
          {/* Broken Architrave */}
          <rect x="170" y="190" width="380" height="44" fill="#d6d3d1" stroke="#78716c" strokeWidth="5" />
          <rect x="1390" y="250" width="360" height="44" fill="#d6d3d1" stroke="#78716c" strokeWidth="5" />
          {/* Fluted Columns */}
          {[240, 460, 1460, 1680].map((x, i) => (
            <g key={i}>
              <rect x={x - 38} y={234 + (i > 1 ? 60 : 0)} width="76" height={616 - (i > 1 ? 60 : 0)} fill="#e7e5e4" stroke="#78716c" strokeWidth="6" />
              <line x1={x - 14} y1={244 + (i > 1 ? 60 : 0)} x2={x - 14} y2="840" stroke="#a8a29e" strokeWidth="4" />
              <line x1={x + 14} y1={244 + (i > 1 ? 60 : 0)} x2={x + 14} y2="840" stroke="#a8a29e" strokeWidth="4" />
            </g>
          ))}
          <rect x="0" y="850" width="1920" height="230" fill="#a8a29e" />
          <ellipse cx="460" cy="875" rx="90" ry="24" fill="#65a30d" />
          <ellipse cx="1460" cy="880" rx="110" ry="26" fill="#65a30d" />
        </SkyBackdrop>
      );

    case "desert_pyramids":
      return (
        <SkyBackdrop top="#9a3412" bottom="#fde047">
          <circle cx="960" cy="480" r="170" fill="#fef9c3" opacity="0.88" />
          {/* Pyramids with shaded sides */}
          <polygon points="150,850 560,330 970,850" fill="#d97706" stroke="#78350f" strokeWidth="6" />
          <polygon points="560,330 970,850 680,850" fill="#92400e" opacity="0.65" />
          <polygon points="1020,850 1390,410 1760,850" fill="#f59e0b" stroke="#78350f" strokeWidth="6" />
          <polygon points="1390,410 1760,850 1480,850" fill="#b45309" opacity="0.6" />
          {/* Desert Dunes & Palm */}
          <path d="M 0 850 Q 480 780 960 850 T 1920 820 L 1920 1080 L 0 1080 Z" fill="#eab308" />
          <rect x="180" y="640" width="22" height="220" fill="#78350f" />
          <ellipse cx="190" cy="640" rx="95" ry="24" fill="#15803d" transform="rotate(-15 190 640)" />
          <ellipse cx="190" cy="640" rx="95" ry="24" fill="#16a34a" transform="rotate(20 190 640)" />
        </SkyBackdrop>
      );

    case "snowy_mountain":
      return (
        <SkyBackdrop top="#0f172a" bottom="#38bdf8">
          <path d="M 0 210 Q 480 110 960 250 T 1920 170 L 1920 310 Q 1440 370 960 290 T 0 330 Z" fill="#34d399" opacity="0.32" />
          <polygon points="0,850 480,260 960,850" fill="#64748b" />
          <polygon points="480,260 330,450 480,410 630,450" fill="#f8fafc" />
          <polygon points="760,850 1340,200 1920,850" fill="#475569" />
          <polygon points="1340,200 1170,410 1340,375 1510,410" fill="#f8fafc" />
          {/* Snow-covered pine trees */}
          {[140, 290, 1620, 1780].map((x, i) => (
            <g key={i}>
              <polygon points={`${x},540 ${x - 75},850 ${x + 75},850`} fill="#0f766e" />
              <polygon points={`${x},540 ${x - 36},685 ${x + 36},685`} fill="#ffffff" />
            </g>
          ))}
          <rect x="0" y="850" width="1920" height="230" fill="#e2e8f0" />
        </SkyBackdrop>
      );

    case "volcano":
      return (
        <SkyBackdrop top="#450a0a" bottom="#ea580c">
          <polygon points="340,850 810,290 1110,290 1580,850" fill="#1c1917" stroke="#09090b" strokeWidth="8" />
          <polygon points="830,290 960,470 1090,290" fill="#facc15" />
          <path d="M 920 310 Q 850 560 740 850" fill="none" stroke="#f97316" strokeWidth="28" strokeLinecap="round" />
          <path d="M 1010 310 Q 1080 540 1180 850" fill="none" stroke="#ef4444" strokeWidth="18" strokeLinecap="round" />
          <circle cx="880" cy="175" r="55" fill="#57534e" opacity="0.72" />
          <circle cx="1040" cy="135" r="72" fill="#44403c" opacity="0.65" />
          <rect x="0" y="850" width="1920" height="230" fill="#292524" />
          <ellipse cx="960" cy="960" rx="680" ry="45" fill="#ea580c" opacity="0.45" />
        </SkyBackdrop>
      );

    case "ocean_beach":
      return (
        <SkyBackdrop top="#0284c7" bottom="#bae6fd">
          <circle cx="1540" cy="200" r="95" fill="#fef08a" />
          {/* Clouds */}
          <ellipse cx="420" cy="190" rx="130" ry="42" fill="#ffffff" opacity="0.85" />
          <ellipse cx="1080" cy="150" rx="150" ry="48" fill="#ffffff" opacity="0.78" />
          {/* Distant Island */}
          <path d="M 1240 620 Q 1380 520 1540 620 Z" fill="#047857" />
          <rect x="0" y="620" width="1920" height="230" fill="#0369a1" />
          <path d="M 0 840 Q 480 800 960 840 T 1920 840 L 1920 1080 L 0 1080 Z" fill="#fde047" />
          <path d="M 0 835 Q 480 795 960 835 T 1920 835" fill="none" stroke="#ffffff" strokeWidth="14" opacity="0.85" />
          {/* Palm Tree Left */}
          <path d="M 160 860 Q 190 600 240 460" fill="none" stroke="#78350f" strokeWidth="30" strokeLinecap="round" />
          <ellipse cx="240" cy="460" rx="120" ry="26" fill="#16a34a" transform="rotate(-18 240 460)" />
          <ellipse cx="240" cy="460" rx="120" ry="26" fill="#22c55e" transform="rotate(24 240 460)" />
        </SkyBackdrop>
      );

    case "deep_underwater":
      return (
        <SkyBackdrop top="#0c4a6e" bottom="#020617">
          <polygon points="420,0 740,0 980,1080 280,1080" fill="#38bdf8" opacity="0.12" />
          <polygon points="1140,0 1420,0 1660,1080 960,1080" fill="#38bdf8" opacity="0.1" />
          {/* Seaweed & Corals */}
          {[140, 220, 1680, 1760].map((x, i) => (
            <path key={i} d={`M ${x} 1080 Q ${x - 35} 880 ${x + 20} 700 T ${x} 520`} fill="none" stroke="#10b981" strokeWidth="22" strokeLinecap="round" opacity="0.7" />
          ))}
          <circle cx="340" cy="860" r="65" fill="#f43f5e" opacity="0.75" />
          <circle cx="1540" cy="880" r="75" fill="#a855f7" opacity="0.75" />
          <path d="M 0 860 Q 480 780 960 860 T 1920 860 L 1920 1080 L 0 1080 Z" fill="#0f172a" />
        </SkyBackdrop>
      );

    case "stormy_night":
      return (
        <SkyBackdrop top="#020617" bottom="#334155">
          <polygon points="480,180 410,440 500,440 430,700 620,380 520,380" fill="#fef08a" opacity="0.88" />
          <polygon points="1460,160 1390,380 1470,380 1410,600 1580,330 1490,330" fill="#fde047" opacity="0.75" />
          <ellipse cx="420" cy="160" rx="290" ry="92" fill="#1e293b" />
          <ellipse cx="960" cy="140" rx="350" ry="102" fill="#0f172a" />
          <ellipse cx="1480" cy="170" rx="290" ry="92" fill="#1e293b" />
          {/* Distant City/Trees Silhouette */}
          <path d="M 0 850 L 0 680 L 240 620 L 420 710 L 1460 720 L 1680 610 L 1920 690 L 1920 850 Z" fill="#0f172a" />
          <rect x="0" y="850" width="1920" height="230" fill="#020617" />
        </SkyBackdrop>
      );

    case "savanna_sunset":
      return (
        <SkyBackdrop top="#9a3412" bottom="#facc15">
          <circle cx="960" cy="600" r="200" fill="#fef08a" />
          <path d="M 0 760 L 480 690 L 960 760 L 1480 680 L 1920 750 L 1920 850 L 0 850 Z" fill="#7c2d12" opacity="0.55" />
          <rect x="260" y="420" width="34" height="430" fill="#1c1917" />
          <ellipse cx="277" cy="400" rx="210" ry="48" fill="#1c1917" />
          <rect x="1600" y="490" width="26" height="360" fill="#1c1917" />
          <ellipse cx="1613" cy="475" rx="150" ry="38" fill="#1c1917" />
          <rect x="0" y="850" width="1920" height="230" fill="#292524" />
        </SkyBackdrop>
      );

    case "apocalypse_city":
      return (
        <SkyBackdrop top="#450a0a" bottom="#78350f">
          <circle cx="960" cy="360" r="140" fill="#ef4444" opacity="0.35" />
          {[80, 290, 520, 1280, 1520, 1740].map((x, i) => (
            <g key={i}>
              <rect x={x} y={240 + (i % 3) * 90} width="160" height={610 - (i % 3) * 90} fill="#1c1917" stroke="#09090b" strokeWidth="6" />
              <WindowGrid x={x + 25} y={320 + (i % 3) * 90} cols={3} rows={4} litColor="#ea580c" />
              <polygon points={`${x},${240 + (i % 3) * 90} ${x + 80},${310 + (i % 3) * 90} ${x + 160},${240 + (i % 3) * 90}`} fill="#450a0a" />
            </g>
          ))}
          <rect x="0" y="850" width="1920" height="230" fill="#292524" />
        </SkyBackdrop>
      );

    case "tokyo_night":
      return (
        <SkyBackdrop top="#09090b" bottom="#1e1b4b">
          {/* Tokyo Tower silhouette in back */}
          <polygon points="880,850 945,220 975,220 1040,850" fill="none" stroke="#ef4444" strokeWidth="10" opacity="0.55" />
          <line x1="900" y1="620" x2="1020" y2="620" stroke="#ef4444" strokeWidth="10" opacity="0.55" />
          {[80, 310, 1410, 1650].map((x, i) => (
            <g key={i}>
              <rect x={x} y="150" width="210" height="700" fill="#18181b" stroke="#27272a" strokeWidth="6" />
              <WindowGrid x={x + 28} y={450} cols={4} rows={5} litColor="#38bdf8" />
              <rect x={x + 22} y="210" width="166" height="68" rx="8" fill={i % 2 === 0 ? "#ec4899" : "#06b6d4"} />
              <text x={x + 105} y="256" fontSize="34" fontWeight="900" fill="#ffffff" textAnchor="middle">
                {["東京", "RAMEN", "渋谷", "24H"][i]}
              </text>
              <rect x={x + 22} y="310" width="166" height="58" rx="8" fill={i % 2 === 0 ? "#f59e0b" : "#a855f7"} />
            </g>
          ))}
          <rect x="0" y="850" width="1920" height="230" fill="#09090b" />
          <rect x="0" y="850" width="1920" height="12" fill="#ec4899" opacity="0.5" />
        </SkyBackdrop>
      );

    case "cafe_shop":
      return (
        <SkyBackdrop top="#451a03" bottom="#78350f">
          {/* Brick / Warm Wall */}
          <rect x="0" y="0" width="1920" height="820" fill="#573b26" />
          {/* Menu Chalkboard */}
          <rect x="180" y="130" width="520" height="330" rx="12" fill="#1c1917" stroke="#b45309" strokeWidth="12" />
          <text x="440" y="245" fontSize="54" fontWeight="800" fill="#fef3c7" textAnchor="middle">COFFEE MENU</text>
          <text x="440" y="325" fontSize="34" fill="#fde68a" textAnchor="middle">Espresso · Latte · Matcha</text>
          <text x="440" y="385" fontSize="32" fill="#fca5a5" textAnchor="middle">★ Fresh Baked Croissant ★</text>
          {/* Large Cafe Window */}
          <rect x="1140" y="130" width="580" height="380" rx="12" fill="#bae6fd" opacity="0.78" stroke="#78350f" strokeWidth="14" />
          <line x1="1430" y1="130" x2="1430" y2="510" stroke="#78350f" strokeWidth="10" />
          {/* Pendant Lamps */}
          {[880, 1040].map((lx, i) => (
            <g key={i}>
              <line x1={lx} y1="0" x2={lx} y2="170" stroke="#0c0a09" strokeWidth="5" />
              <polygon points={`${lx - 45},220 ${lx + 45},220 ${lx + 20},170 ${lx - 20},170`} fill="#facc15" stroke="#0c0a09" strokeWidth="4" />
            </g>
          ))}
          {/* Wooden Counter */}
          <rect x="0" y="760" width="1920" height="320" fill="#92400e" />
          <rect x="0" y="760" width="1920" height="22" fill="#b45309" />
        </SkyBackdrop>
      );

    case "subway_station":
      return (
        <SkyBackdrop top="#1e293b" bottom="#0f172a">
          {/* Station Tile Wall */}
          <rect x="0" y="0" width="1920" height="840" fill="#cbd5e1" />
          <rect x="0" y="120" width="1920" height="85" fill="#1d4ed8" />
          <text x="960" y="180" fontSize="48" fontWeight="900" fill="#ffffff" textAnchor="middle">TOKYO STATION · 03</text>
          {/* Subway Train Body */}
          <rect x="140" y="290" width="1640" height="470" rx="24" fill="#e2e8f0" stroke="#334155" strokeWidth="10" />
          <rect x="140" y="530" width="1640" height="44" fill="#0284c7" />
          {[240, 560, 880, 1200, 1520].map((wx, i) => (
            <rect key={i} x={wx} y="340" width="220" height="160" rx="14" fill="#38bdf8" opacity="0.45" stroke="#475569" strokeWidth="6" />
          ))}
          <rect x="0" y="840" width="1920" height="240" fill="#475569" />
          <rect x="0" y="840" width="1920" height="20" fill="#facc15" />
        </SkyBackdrop>
      );

    case "rooftop_city":
      return (
        <SkyBackdrop top="#1d4ed8" bottom="#fb7185">
          <circle cx="960" cy="460" r="140" fill="#fef08a" opacity="0.8" />
          {[60, 260, 470, 690, 1180, 1400, 1640].map((x, i) => (
            <g key={i}>
              <rect x={x} y={380 + (i % 3) * 70} width="170" height={490} fill="#1e293b" stroke="#0f172a" strokeWidth="4" />
              <WindowGrid x={x + 25} y={420 + (i % 3) * 70} cols={3} rows={6} litColor="#fef08a" />
            </g>
          ))}
          <rect x="0" y="850" width="1920" height="230" fill="#334155" />
          {/* Chain-link / Safety Railing */}
          <line x1="0" y1="730" x2="1920" y2="730" stroke="#cbd5e1" strokeWidth="12" />
          {[120, 360, 600, 840, 1080, 1320, 1560, 1800].map((px, i) => (
            <line key={i} x1={px} y1="730" x2={px} y2="850" stroke="#94a3b8" strokeWidth="10" />
          ))}
        </SkyBackdrop>
      );

    case "cozy_bedroom":
      return (
        <SkyBackdrop top="#312e81" bottom="#1e1b4b">
          {/* Bedroom Wall & Poster */}
          <rect x="160" y="150" width="420" height="380" rx="14" fill="#0ea5e9" opacity="0.45" stroke="#475569" strokeWidth="14" />
          <line x1="370" y1="150" x2="370" y2="530" stroke="#475569" strokeWidth="10" />
          <rect x="780" y="170" width="280" height="200" rx="10" fill="#4338ca" stroke="#f59e0b" strokeWidth="8" />
          {/* Bed */}
          <rect x="1220" y="610" width="560" height="240" rx="16" fill="#4338ca" stroke="#1e1b4b" strokeWidth="8" />
          <rect x="1260" y="540" width="180" height="80" rx="14" fill="#f8fafc" />
          {/* Nightstand & Lamp */}
          <rect x="1060" y="700" width="130" height="150" fill="#78350f" stroke="#451a03" strokeWidth="5" />
          <polygon points="1085,610 1165,610 1145,550 1105,550" fill="#fde047" stroke="#78350f" strokeWidth="4" />
          <rect x="0" y="850" width="1920" height="230" fill="#78350f" />
        </SkyBackdrop>
      );

    case "library_hall":
      return (
        <SkyBackdrop top="#292524" bottom="#1c1917">
          {[80, 430, 1180, 1530].map((x, idx) => (
            <g key={idx}>
              <rect x={x} y="90" width="310" height="760" fill="#451a03" stroke="#1c1917" strokeWidth="10" />
              {[240, 420, 600, 760].map((y, r) => (
                <g key={r}>
                  <rect x={x + 12} y={y} width="286" height="16" fill="#78350f" />
                  {[0, 1, 2, 3, 4].map((b) => (
                    <rect
                      key={b}
                      x={x + 24 + b * 54}
                      y={y - 94}
                      width="38"
                      height="94"
                      rx="4"
                      fill={["#b45309", "#1e3a8a", "#991b1b", "#065f46", "#57534e"][(b + r + idx) % 5]}
                      stroke="#0c0a09"
                      strokeWidth="3"
                    />
                  ))}
                </g>
              ))}
            </g>
          ))}
          <rect x="0" y="850" width="1920" height="230" fill="#573b26" />
        </SkyBackdrop>
      );

    case "supermarket":
      return (
        <SkyBackdrop top="#f1f5f9" bottom="#cbd5e1">
          <rect x="640" y="90" width="640" height="90" rx="12" fill="#0284c7" />
          <text x="960" y="152" fontSize="48" fontWeight="900" fill="#ffffff" textAnchor="middle">SUPERMARKET · AISLE 1</text>
          {[100, 1320].map((x, side) => (
            <g key={side}>
              <rect x={x} y="190" width="500" height="660" fill="#334155" stroke="#1e293b" strokeWidth="8" />
              {[310, 470, 630, 780].map((y, r) => (
                <g key={r}>
                  <rect x={x + 10} y={y} width="480" height="14" fill="#94a3b8" />
                  {[0, 1, 2, 3, 4].map((k) => (
                    <rect key={k} x={x + 30 + k * 90} y={y - 78} width="64" height="78" rx="6" fill={["#ef4444", "#22c55e", "#f59e0b", "#3b82f6", "#ec4899"][(k + r) % 5]} stroke="#0f172a" strokeWidth="3" />
                  ))}
                </g>
              ))}
            </g>
          ))}
          <rect x="0" y="850" width="1920" height="230" fill="#e2e8f0" />
        </SkyBackdrop>
      );

    case "science_lab":
      return (
        <SkyBackdrop top="#0f172a" bottom="#1e293b">
          <rect x="260" y="120" width="1400" height="360" rx="14" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="8" />
          <circle cx="520" cy="300" r="85" fill="none" stroke="#38bdf8" strokeWidth="5" />
          <ellipse cx="520" cy="300" rx="135" ry="40" fill="none" stroke="#7dd3fc" strokeWidth="4" transform="rotate(35 520 300)" />
          <ellipse cx="520" cy="300" rx="135" ry="40" fill="none" stroke="#7dd3fc" strokeWidth="4" transform="rotate(-35 520 300)" />
          <text x="1150" y="290" fontSize="64" fontWeight="900" fill="#38bdf8" textAnchor="middle">E = mc²</text>
          <text x="1150" y="370" fontSize="36" fill="#bae6fd" textAnchor="middle">H₂O · CO₂ · DNA</text>
          {/* Glowing Beakers on Lab Bench */}
          <rect x="0" y="790" width="1920" height="290" fill="#cbd5e1" />
          {[220, 320, 1560, 1660].map((bx, i) => (
            <g key={i}>
              <rect x={bx} y="670" width="54" height="120" rx="8" fill="rgba(186,230,253,0.4)" stroke="#0f172a" strokeWidth="4" />
              <rect x={bx + 4} y="720" width="46" height="66" rx="4" fill={i % 2 === 0 ? "#22c55e" : "#a855f7"} />
            </g>
          ))}
        </SkyBackdrop>
      );

    case "space_cosmos":
      return (
        <SkyBackdrop top="#020617" bottom="#1e1b4b">
          <ellipse cx="960" cy="400" rx="680" ry="220" fill="#4f46e5" opacity="0.16" transform="rotate(-14 960 400)" />
          {[140, 320, 520, 740, 1180, 1380, 1590, 1780].map((x, i) => (
            <circle key={i} cx={x} cy={100 + (i * 97) % 540} r={(i % 3) + 2.5} fill="#ffffff" opacity="0.88" />
          ))}
          <circle cx="380" cy="290" r="130" fill="#6366f1" />
          <ellipse cx="380" cy="290" rx="225" ry="46" fill="none" stroke="#a5b4fc" strokeWidth="14" transform="rotate(-18 380 290)" />
          <circle cx="1520" cy="250" r="95" fill="#f43f5e" />
          <path d="M 0 860 Q 480 800 960 860 T 1920 840 L 1920 1080 L 0 1080 Z" fill="#1e293b" />
        </SkyBackdrop>
      );

    case "mars_surface":
      return (
        <SkyBackdrop top="#7c2d12" bottom="#fb923c">
          <circle cx="1520" cy="220" r="58" fill="#fef3c7" />
          <path d="M 0 740 Q 480 600 960 720 T 1920 680 L 1920 1080 L 0 1080 Z" fill="#9a3412" />
          {/* Mars Dome Habitat */}
          <path d="M 140 850 A 160 130 0 0 1 460 850 Z" fill="#e2e8f0" stroke="#475569" strokeWidth="8" />
          <rect x="260" y="775" width="80" height="75" fill="#38bdf8" stroke="#0f172a" strokeWidth="4" />
          {/* Craters */}
          <rect x="0" y="850" width="1920" height="230" fill="#c2410c" />
          <ellipse cx="1480" cy="940" rx="140" ry="30" fill="#9a3412" />
        </SkyBackdrop>
      );

    case "cyber_matrix":
      return (
        <SkyBackdrop top="#09090b" bottom="#2e1065">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <line key={i} x1={i * 240} y1="0" x2={i * 240} y2="1080" stroke="#a855f7" strokeWidth="2.5" opacity="0.28" />
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={i} x1="0" y1={i * 200} x2="1920" y2={i * 200} stroke="#06b6d4" strokeWidth="2.5" opacity="0.28" />
          ))}
          <circle cx="960" cy="450" r="240" fill="none" stroke="#22d3ee" strokeWidth="5" strokeDasharray="24 14" opacity="0.5" />
          <rect x="0" y="850" width="1920" height="230" fill="#1e1b4b" />
        </SkyBackdrop>
      );

    case "server_room":
      return (
        <SkyBackdrop top="#020617" bottom="#0f172a">
          {[140, 440, 1240, 1540].map((x, idx) => (
            <g key={idx}>
              <rect x={x} y="140" width="240" height="710" rx="8" fill="#1e293b" stroke="#334155" strokeWidth="8" />
              {[200, 300, 400, 500, 600, 700].map((y, j) => (
                <g key={j}>
                  <rect x={x + 24} y={y} width="192" height="44" rx="4" fill="#0f172a" />
                  <circle cx={x + 50} cy={y + 22} r="6" fill={j % 2 === 0 ? "#22c55e" : "#38bdf8"} />
                  <rect x={x + 76} y={y + 18} width="110" height="8" rx="3" fill="#334155" />
                </g>
              ))}
            </g>
          ))}
          <rect x="0" y="850" width="1920" height="230" fill="#1e293b" />
        </SkyBackdrop>
      );

    case "factory_floor":
      return (
        <SkyBackdrop top="#27272a" bottom="#18181b">
          {[320, 1600].map((cx, i) => (
            <g key={i}>
              <circle cx={cx} cy="320" r="140" fill="none" stroke="#52525b" strokeWidth="36" strokeDasharray="34 22" />
              <circle cx={cx} cy="320" r="45" fill="#3f3f46" />
            </g>
          ))}
          <rect x="0" y="820" width="1920" height="260" fill="#3f3f46" />
          <rect x="0" y="820" width="1920" height="24" fill="#f59e0b" />
        </SkyBackdrop>
      );

    case "fishing_lake":
      return (
        <SkyBackdrop top="#7dd3fc" bottom="#fef3c7">
          {/* Distant layered misty mountains */}
          <path d="M 0 540 L 340 310 L 680 490 L 1060 280 L 1460 470 L 1920 330 L 1920 580 L 0 580 Z" fill="#64748b" opacity="0.45" />
          <path d="M 0 580 Q 480 450 960 540 T 1920 500 L 1920 640 L 0 640 Z" fill="#15803d" opacity="0.72" />
          {/* Shimmering Lake Water */}
          <rect x="0" y="560" width="1920" height="520" fill="#0e7490" />
          <rect x="0" y="560" width="1920" height="45" fill="#0891b2" opacity="0.6" />
          {[630, 690, 760, 840].map((wy, i) => (
            <line
              key={i}
              x1={220 + i * 110}
              y1={wy}
              x2={520 + i * 130}
              y2={wy}
              stroke="#bae6fd"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.38"
            />
          ))}
          {/* Floating red-white bobber + ripple */}
          <ellipse cx="1290" cy="695" rx="44" ry="12" fill="none" stroke="#e0f2fe" strokeWidth="4" opacity="0.7" />
          <circle cx="1290" cy="686" r="12" fill="#ef4444" stroke="#1e293b" strokeWidth="3" />
          <path d="M 1278 686 A 12 12 0 0 0 1302 686 Z" fill="#ffffff" />
          {/* Wooden Fishing Pier in perspective */}
          <polygon points="620,1080 1300,1080 1120,760 800,760" fill="#78350f" stroke="#292524" strokeWidth="6" />
          {[800, 860, 930, 1010].map((py, i) => (
            <line key={i} x1={790 - i * 42} y1={py} x2={1130 + i * 42} y2={py} stroke="#451a03" strokeWidth="5" />
          ))}
          <rect x="780" y="720" width="28" height="120" rx="4" fill="#451a03" stroke="#1c1917" strokeWidth="4" />
          <rect x="1112" y="720" width="28" height="120" rx="4" fill="#451a03" stroke="#1c1917" strokeWidth="4" />
          {/* Shoreline Cattails / Reeds */}
          {[90, 140, 195, 1730, 1790, 1845].map((rx, i) => (
            <g key={i}>
              <line x1={rx} y1="1080" x2={rx + (i % 2 === 0 ? 18 : -16)} y2="740" stroke="#166534" strokeWidth="9" strokeLinecap="round" />
              <ellipse cx={rx + (i % 2 === 0 ? 14 : -12)} cy="775" rx="10" ry="28" fill="#78350f" />
            </g>
          ))}
        </SkyBackdrop>
      );

    case "fishing_pier_sunset":
      return (
        <SkyBackdrop top="#7c2d12" bottom="#fdba74">
          <circle cx="960" cy="430" r="145" fill="#fef08a" opacity="0.92" />
          {/* Distant dark hills */}
          <path d="M 0 580 Q 420 470 900 560 T 1920 530 L 1920 620 L 0 620 Z" fill="#431407" opacity="0.82" />
          {/* Sunset lake water + golden sun reflection */}
          <rect x="0" y="590" width="1920" height="490" fill="#1e3a5f" />
          {[620, 665, 720, 785, 860].map((ry, i) => (
            <rect
              key={i}
              x={840 - i * 32}
              y={ry}
              width={240 + i * 64}
              height="14"
              rx="7"
              fill="#fbbf24"
              opacity={0.75 - i * 0.1}
            />
          ))}
          {/* Distant small boat silhouette */}
          <path d="M 380 650 L 540 650 L 510 682 L 410 682 Z" fill="#1c1917" />
          {/* Wooden pier deck */}
          <polygon points="540,1080 1380,1080 1160,770 760,770" fill="#5c2d16" stroke="#1c1917" strokeWidth="6" />
          <rect x="742" y="725" width="30" height="130" rx="5" fill="#292524" />
          <rect x="1148" y="725" width="30" height="130" rx="5" fill="#292524" />
        </SkyBackdrop>
      );

    case "hospital_room":
      return (
        <SkyBackdrop top="#e0f2fe" bottom="#bae6fd">
          <rect x="0" y="760" width="1920" height="320" fill="#cbd5e1" />
          <rect x="0" y="742" width="1920" height="22" fill="#0ea5e9" opacity="0.65" />
          {/* X-ray lightbox */}
          <rect x="180" y="180" width="380" height="310" rx="14" fill="#0f172a" stroke="#64748b" strokeWidth="14" />
          <rect x="206" y="206" width="328" height="258" rx="8" fill="#0284c7" opacity="0.32" />
          <ellipse cx="370" cy="335" rx="68" ry="86" fill="none" stroke="#bae6fd" strokeWidth="8" opacity="0.85" />
          <line x1="370" y1="260" x2="370" y2="415" stroke="#bae6fd" strokeWidth="6" opacity="0.85" />
          {/* Heart monitor */}
          <rect x="1340" y="220" width="380" height="230" rx="14" fill="#0f172a" stroke="#475569" strokeWidth="12" />
          <polyline
            points="1370,340 1445,340 1475,270 1510,405 1545,295 1575,340 1690,340"
            fill="none"
            stroke="#22c55e"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Medical cross badge */}
          <circle cx="960" cy="240" r="88" fill="#ffffff" stroke="#0284c7" strokeWidth="10" />
          <rect x="936" y="188" width="48" height="104" rx="8" fill="#ef4444" />
          <rect x="908" y="216" width="104" height="48" rx="8" fill="#ef4444" />
        </SkyBackdrop>
      );

    case "human_body_inside":
      return (
        <SkyBackdrop top="#450a0a" bottom="#1e1b4b">
          <defs>
            <radialGradient id="cellGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fb7185" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#881337" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Vessel tunnel arcs */}
          <path d="M 0 180 Q 960 40 1920 200 L 1920 0 L 0 0 Z" fill="#7f1d1d" opacity="0.7" />
          <path d="M 0 880 Q 960 1020 1920 860 L 1920 1080 L 0 1080 Z" fill="#7f1d1d" opacity="0.8" />
          {/* Glowing bio-glows */}
          <circle cx="480" cy="480" r="320" fill="url(#cellGlow)" />
          <circle cx="1440" cy="520" r="280" fill="url(#cellGlow)" />
          {/* Stylized red blood cells */}
          {[
            [260, 420, 74, 34, -18],
            [620, 620, 60, 28, 14],
            [980, 380, 82, 36, -8],
            [1320, 660, 68, 30, 20],
            [1620, 440, 76, 32, -15],
            [800, 760, 52, 24, 10],
          ].map(([cx, cy, rx, ry, rot], i) => (
            <g key={`rbc-${i}`} transform={`translate(${cx}, ${cy}) rotate(${rot})`}>
              <ellipse cx="0" cy="0" rx={rx} ry={ry} fill="#dc2626" stroke="#fecdd3" strokeWidth="4" opacity="0.9" />
              <ellipse cx="0" cy="0" rx={rx * 0.48} ry={ry * 0.36} fill="#991b1b" opacity="0.75" />
            </g>
          ))}
          {/* Subtle neural sparks */}
          <polyline
            points="120,280 340,340 480,260 720,330 960,240 1240,310 1560,250 1800,320"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="4"
            opacity="0.45"
          />
        </SkyBackdrop>
      );

    case "museum_hall":
      return (
        <SkyBackdrop top="#1e293b" bottom="#0f172a">
          {/* Marble columns */}
          {[140, 520, 1280, 1660].map((x) => (
            <g key={`col-${x}`}>
              <rect x={x} y="90" width="110" height="760" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="4" />
              <rect x={x - 16} y="65" width="142" height="34" rx="6" fill="#cbd5e1" />
              <rect x={x - 16} y="832" width="142" height="34" rx="6" fill="#cbd5e1" />
            </g>
          ))}
          {/* Spotlight cone */}
          <polygon points="960,0 640,860 1280,860" fill="#fef08a" opacity="0.16" />
          {/* Display pedestal */}
          <rect x="820" y="620" width="280" height="240" rx="8" fill="#334155" stroke="#94a3b8" strokeWidth="5" />
          <rect x="800" y="595" width="320" height="32" rx="6" fill="#facc15" />
          {/* Polished floor */}
          <rect x="0" y="860" width="1920" height="220" fill="#475569" />
          <rect x="0" y="860" width="1920" height="14" fill="#94a3b8" />
        </SkyBackdrop>
      );

    case "medieval_village":
      return (
        <SkyBackdrop top="#38bdf8" bottom="#fed7aa">
          {/* Distant castle */}
          <rect x="1320" y="340" width="280" height="380" fill="#64748b" />
          <polygon points="1300,340 1360,240 1420,340" fill="#334155" />
          <polygon points="1500,340 1560,220 1620,340" fill="#334155" />
          {/* Timber houses */}
          {[
            [120, 440, 290, 320, "#92400e", "#fef3c7"],
            [450, 490, 250, 270, "#7c2d12", "#fde68a"],
            [800, 460, 280, 300, "#991b1b", "#ffedd5"],
          ].map(([x, y, w, h, roof, wall], i) => (
            <g key={`mv-${i}`}>
              <rect x={x as number} y={y as number} width={w as number} height={h as number} fill={wall as string} stroke="#451a03" strokeWidth="6" />
              <polygon
                points={`${(x as number) - 20},${y as number} ${(x as number) + (w as number) / 2},${(y as number) - 110} ${(x as number) + (w as number) + 20},${y as number}`}
                fill={roof as string}
                stroke="#451a03"
                strokeWidth="6"
              />
              <rect x={(x as number) + 95} y={(y as number) + 170} width="70" height="120" rx="6" fill="#78350f" />
            </g>
          ))}
          {/* Cobblestone ground */}
          <rect x="0" y="760" width="1920" height="320" fill="#57534e" />
          <rect x="0" y="760" width="1920" height="22" fill="#a8a29e" />
        </SkyBackdrop>
      );

    case "desert_canyon":
      return (
        <SkyBackdrop top="#f97316" bottom="#fef08a">
          <circle cx="960" cy="360" r="140" fill="#fde047" opacity="0.9" />
          {/* Layered red rock mesas */}
          <polygon points="0,780 0,380 280,380 390,560 660,560 760,780" fill="#b45309" />
          <polygon points="1180,780 1280,520 1560,520 1650,330 1920,330 1920,780" fill="#c2410c" />
          <polygon points="0,840 360,640 720,720 1220,660 1640,740 1920,620 1920,1080 0,1080" fill="#9a3412" />
          {/* Canyon floor */}
          <rect x="0" y="830" width="1920" height="250" fill="#7c2d12" />
        </SkyBackdrop>
      );

    case "thunder_peaks":
      return (
        <SkyBackdrop top="#0f172a" bottom="#334155">
          {/* Glowing cloud band */}
          <ellipse cx="420" cy="180" rx="340" ry="110" fill="#1e293b" />
          <ellipse cx="1020" cy="150" rx="420" ry="120" fill="#0f172a" />
          <ellipse cx="1560" cy="200" rx="360" ry="110" fill="#1e293b" />
          {/* Lightning bolts */}
          <polyline
            points="620,190 560,360 650,390 520,620"
            fill="none"
            stroke="#fef08a"
            strokeWidth="12"
            strokeLinejoin="round"
          />
          <polyline
            points="1320,210 1380,380 1290,410 1410,600"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="10"
            strokeLinejoin="round"
          />
          {/* Jagged peaks */}
          <polygon points="0,1080 280,520 620,860 980,440 1340,800 1680,480 1920,760 1920,1080" fill="#020617" />
          <polygon points="980,440 1120,580 960,620 840,560" fill="#94a3b8" opacity="0.55" />
        </SkyBackdrop>
      );

    case "courtroom_stage":
    default:
      return (
        <SkyBackdrop top="#1e1b4b" bottom="#09090b">
          <polygon points="960,0 520,860 1400,860" fill="#fef08a" opacity="0.18" />
          <rect x="0" y="0" width="220" height="860" fill="#7f1d1d" />
          <rect x="1700" y="0" width="220" height="860" fill="#7f1d1d" />
          <rect x="0" y="850" width="1920" height="230" fill="#78350f" />
        </SkyBackdrop>
      );
  }
};
