import React from "react";
import { AbsoluteFill } from "remotion";
import { BackgroundType } from "../types";
import { renderExtendedBackground } from "./BackgroundsExtended";

export const SceneBackground: React.FC<{ type: BackgroundType }> = ({ type }) => {
  switch (type) {
    case "office_desk":
      return (
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, #1e293b 0%, #0f172a 75%, #020617 100%)",
          }}
        >
          <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#1e3a8a" />
              </linearGradient>
              <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fef08a" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Wall panels */}
            <rect x="0" y="0" width="1920" height="800" fill="#1e293b" />
            <rect x="0" y="760" width="1920" height="24" fill="#334155" />

            {/* Window with night/evening view */}
            <rect x="130" y="95" width="380" height="440" rx="14" fill="url(#skyGrad)" stroke="#475569" strokeWidth="14" />
            <circle cx="420" cy="180" r="36" fill="#fef9c3" opacity="0.9" />
            <path d="M 137 440 Q 250 380 340 430 T 503 410 L 503 528 L 137 528 Z" fill="#0f172a" opacity="0.55" />
            <line x1="320" y1="95" x2="320" y2="535" stroke="#475569" strokeWidth="10" />
            <line x1="130" y1="315" x2="510" y2="315" stroke="#475569" strokeWidth="10" />

            {/* Wall Clock */}
            <circle cx="960" cy="185" r="64" fill="#f8fafc" stroke="#334155" strokeWidth="10" />
            <line x1="960" y1="185" x2="960" y2="142" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
            <line x1="960" y1="185" x2="995" y2="195" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
            <circle cx="960" cy="185" r="5" fill="#0f172a" />

            {/* Detailed Bookshelf */}
            <rect x="1380" y="100" width="400" height="520" rx="10" fill="#27272a" stroke="#3f3f46" strokeWidth="10" />
            {[230, 360, 490].map((y, row) => (
              <g key={row}>
                <rect x="1390" y={y} width="380" height="14" fill="#52525b" />
                {[0, 1, 2, 3, 4, 5, 6].map((b) => (
                  <rect
                    key={b}
                    x={1415 + b * 46}
                    y={y - 78 - ((b * 13 + row * 7) % 24)}
                    width={34}
                    height={78 + ((b * 13 + row * 7) % 24)}
                    rx="4"
                    fill={["#ef4444", "#3b82f6", "#f59e0b", "#10b981", "#8b5cf6", "#ec4899", "#06b6d4"][(b + row) % 7]}
                    stroke="#09090b"
                    strokeWidth="2.5"
                  />
                ))}
              </g>
            ))}

            {/* Desk */}
            <rect x="0" y="784" width="1920" height="296" fill="#78350f" />
            <rect x="0" y="784" width="1920" height="22" fill="#b45309" />

            {/* Desk Lamp + Glow */}
            <circle cx="290" cy="680" r="240" fill="url(#lampGlow)" />
            <path d="M 210 784 L 245 640 L 310 610" fill="none" stroke="#94a3b8" strokeWidth="12" strokeLinecap="round" />
            <ellipse cx="215" cy="784" rx="48" ry="12" fill="#475569" />
            <polygon points="280,585 350,610 330,655 270,630" fill="#facc15" stroke="#0f172a" strokeWidth="4" />

            {/* Laptop on desk */}
            <rect x="1360" y="640" width="240" height="140" rx="10" fill="#0f172a" stroke="#64748b" strokeWidth="6" />
            <rect x="1376" y="656" width="208" height="108" rx="4" fill="#38bdf8" opacity="0.25" />
            <polygon points="1330,784 1630,784 1660,806 1300,806" fill="#94a3b8" stroke="#334155" strokeWidth="4" />
          </svg>
        </AbsoluteFill>
      );

    case "stairs":
      return (
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, #1e1b4b 0%, #09090b 100%)",
          }}
        >
          <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
            <defs>
              <radialGradient id="sconce" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fde047" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Wainscoting wall */}
            <rect x="0" y="0" width="1920" height="1080" fill="#1e1b4b" />
            <rect x="0" y="540" width="1920" height="540" fill="#17153b" />

            {/* Arched Window */}
            <path d="M 1100 380 L 1100 180 A 130 130 0 0 1 1360 180 L 1360 380 Z" fill="#0ea5e9" opacity="0.35" stroke="#6366f1" strokeWidth="10" />
            <circle cx="1270" cy="190" r="32" fill="#fef08a" opacity="0.85" />

            {/* Framed Paintings */}
            {[220, 480, 740].map((x, i) => (
              <g key={i}>
                <rect x={x} y={180 - i * 35} width="170" height="220" rx="8" fill="#312e81" stroke="#f59e0b" strokeWidth="8" />
                <circle cx={x + 85} cy={260 - i * 35} r="36" fill="#6366f1" opacity="0.55" />
                <path d={`M ${x + 15} ${375 - i * 35} L ${x + 70} ${310 - i * 35} L ${x + 155} ${375 - i * 35} Z`} fill="#4338ca" />
              </g>
            ))}

            {/* Wall Sconce */}
            <circle cx="980" cy="250" r="140" fill="url(#sconce)" />
            <polygon points="955,220 1005,220 1015,270 945,270" fill="#fef08a" stroke="#78350f" strokeWidth="4" />

            {/* Steps + Red Carpet Runner */}
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <g key={i}>
                <rect
                  x={160 + i * 220}
                  y={900 - i * 90}
                  width={1760 - i * 220}
                  height={98}
                  fill={i % 2 === 0 ? "#334155" : "#475569"}
                  stroke="#0f172a"
                  strokeWidth="4"
                />
                <rect
                  x={160 + i * 220}
                  y={900 - i * 90}
                  width={1760 - i * 220}
                  height={16}
                  fill="#991b1b"
                />
              </g>
            ))}

            {/* Handrail & Balusters */}
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <line
                key={i}
                x1={230 + i * 220}
                y1={900 - i * 90}
                x2={230 + i * 220}
                y2={745 - i * 90}
                stroke="#94a3b8"
                strokeWidth="12"
              />
            ))}
            <line x1="160" y1="775" x2="1700" y2="145" stroke="#e2e8f0" strokeWidth="20" strokeLinecap="round" />
          </svg>
        </AbsoluteFill>
      );

    case "classroom":
      return (
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, #57534e 0%, #292524 100%)",
          }}
        >
          <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
            {/* Classroom Wall */}
            <rect x="0" y="0" width="1920" height="840" fill="#e7e5e4" />
            <rect x="0" y="650" width="1920" height="190" fill="#d6d3d1" />

            {/* Left Sunlit Windows */}
            {[60, 260].map((x, idx) => (
              <g key={idx}>
                <rect x={x} y="90" width="170" height="460" fill="#bae6fd" stroke="#78350f" strokeWidth="12" />
                <line x1={x} y1="320" x2={x + 170} y2="320" stroke="#78350f" strokeWidth="10" />
              </g>
            ))}
            {/* Sunbeams */}
            <polygon points="60,90 430,90 880,840 160,840" fill="#fef08a" opacity="0.16" />

            {/* Clock */}
            <circle cx="960" cy="80" r="46" fill="#ffffff" stroke="#1c1917" strokeWidth="6" />
            <line x1="960" y1="80" x2="960" y2="52" stroke="#1c1917" strokeWidth="4" strokeLinecap="round" />
            <line x1="960" y1="80" x2="982" y2="88" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />

            {/* Blackboard */}
            <rect x="520" y="150" width="1120" height="470" rx="10" fill="#14532d" stroke="#78350f" strokeWidth="20" />
            <text
              x="1080"
              y="415"
              fontSize="120"
              fontWeight="800"
              fill="rgba(255,255,255,0.9)"
              textAnchor="middle"
              fontFamily="monospace"
            >
              7 × 8 = ?
            </text>
            {/* Chalk tray */}
            <rect x="540" y="620" width="1080" height="22" fill="#92400e" />
            <rect x="640" y="608" width="42" height="12" rx="3" fill="#ffffff" />
            <rect x="700" y="604" width="76" height="16" rx="3" fill="#f59e0b" />

            {/* Wooden Floor */}
            <rect x="0" y="840" width="1920" height="240" fill="#92400e" />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <line key={i} x1={i * 320} y1="840" x2={i * 320 - 120} y2="1080" stroke="#78350f" strokeWidth="4" />
            ))}

            {/* Student Desks Silhouette */}
            {[220, 1440].map((x, idx) => (
              <g key={idx}>
                <rect x={x} y="770" width="260" height="26" rx="6" fill="#b45309" stroke="#451a03" strokeWidth="4" />
                <line x1={x + 30} y1="796" x2={x + 30} y2="910" stroke="#475569" strokeWidth="10" />
                <line x1={x + 230} y1="796" x2={x + 230} y2="910" stroke="#475569" strokeWidth="10" />
              </g>
            ))}
          </svg>
        </AbsoluteFill>
      );

    case "prehistoric_cave":
      return (
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, #7c2d12 0%, #431407 100%)",
          }}
        >
          <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="sunsetSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4c1d95" />
                <stop offset="55%" stopColor="#ea580c" />
                <stop offset="100%" stopColor="#facc15" />
              </linearGradient>
              <radialGradient id="fireGlow" cx="50%" cy="75%" r="50%">
                <stop offset="0%" stopColor="#fb923c" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Distant Sunset Outside Cave */}
            <rect x="0" y="0" width="1920" height="1080" fill="url(#sunsetSky)" />
            <circle cx="960" cy="560" r="140" fill="#fef08a" opacity="0.8" />
            <path d="M 0 760 L 380 560 L 740 720 L 1180 540 L 1600 710 L 1920 600 L 1920 1080 L 0 1080 Z" fill="#292524" />

            {/* Cave Interior Arch + Stalactites */}
            <path
              d="M 0 0 L 1920 0 L 1920 1080 L 1580 1080 Q 1540 310 960 240 Q 380 310 340 1080 L 0 1080 Z"
              fill="#1c1917"
            />
            <polygon points="560,260 600,370 640,240" fill="#1c1917" />
            <polygon points="880,220 915,345 950,220" fill="#1c1917" />
            <polygon points="1240,250 1280,385 1325,270" fill="#1c1917" />

            {/* Cave Paintings on Rock Wall */}
            <g stroke="#d97706" strokeWidth="5" fill="none" opacity="0.55">
              <circle cx="170" cy="480" r="24" />
              <path d="M 170 504 L 170 560 M 145 525 L 195 525 M 170 560 L 145 595 M 170 560 L 195 595" />
              <path d="M 1680 500 Q 1740 460 1790 510 L 1775 560 M 1690 505 L 1680 560" />
            </g>

            {/* Warm Campfire Bounce Light */}
            <rect x="0" y="0" width="1920" height="1080" fill="url(#fireGlow)" />
            <rect x="0" y="845" width="1920" height="235" fill="#292524" />
            <ellipse cx="960" cy="855" rx="520" ry="22" fill="#44403c" />
          </svg>
        </AbsoluteFill>
      );

    case "forest":
      return (
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, #065f46 0%, #022c22 100%)",
          }}
        >
          <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="forestSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0f766e" />
                <stop offset="100%" stopColor="#064e3b" />
              </linearGradient>
            </defs>

            <rect x="0" y="0" width="1920" height="1080" fill="url(#forestSky)" />
            {/* Sunbeams */}
            <polygon points="480,0 740,0 1120,1080 680,1080" fill="#a7f3d0" opacity="0.12" />
            <polygon points="1080,0 1280,0 1620,1080 1280,1080" fill="#a7f3d0" opacity="0.1" />

            {/* Distant misty mountains & silhouettes */}
            <path d="M 0 680 Q 480 520 960 660 T 1920 620 L 1920 1080 L 0 1080 Z" fill="#064e3b" />
            {[110, 340, 620, 880, 1140, 1410, 1690].map((x, i) => (
              <polygon
                key={i}
                points={`${x},320 ${x - 95},820 ${x + 95},820`}
                fill="#047857"
                opacity="0.45"
              />
            ))}

            {/* Foreground Detailed Trees */}
            {[150, 440, 1480, 1770].map((x, idx) => (
              <g key={idx}>
                <rect x={x - 28} y={340} width={56} height={540} fill="#451a03" />
                <circle cx={x} cy={270} r={160} fill="#059669" />
                <circle cx={x - 85} cy={360} r={115} fill="#047857" />
                <circle cx={x + 85} cy={360} r={115} fill="#047857" />
                <circle cx={x} cy={230} r={95} fill="#10b981" opacity="0.7" />
              </g>
            ))}

            {/* Mossy Ground & Bushes */}
            <rect x="0" y="850" width="1920" height="230" fill="#14532d" />
            <ellipse cx="320" cy="865" rx="180" ry="42" fill="#166534" />
            <ellipse cx="1580" cy="865" rx="200" ry="48" fill="#166534" />
          </svg>
        </AbsoluteFill>
      );

    case "blueprint":
      return (
        <AbsoluteFill
          style={{
            backgroundColor: "#0c4a6e",
          }}
        >
          <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
            <defs>
              <pattern id="smallGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
              </pattern>
              <pattern id="bigGrid" width="200" height="200" patternUnits="userSpaceOnUse">
                <rect width="200" height="200" fill="url(#smallGrid)" />
                <path d="M 200 0 L 0 0 0 200" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />
              </pattern>
            </defs>
            <rect width="1920" height="1080" fill="url(#bigGrid)" />
            {/* Technical Frame & Compass Rings */}
            <rect x="44" y="44" width="1832" height="992" fill="none" stroke="rgba(186,230,253,0.45)" strokeWidth="3" />
            <circle cx="960" cy="540" r="340" fill="none" stroke="rgba(186,230,253,0.2)" strokeWidth="2" strokeDasharray="14 10" />
            <circle cx="960" cy="540" r="460" fill="none" stroke="rgba(186,230,253,0.14)" strokeWidth="2" />
            <line x1="960" y1="60" x2="960" y2="1020" stroke="rgba(186,230,253,0.15)" strokeWidth="1.5" />
            <line x1="60" y1="540" x2="1860" y2="540" stroke="rgba(186,230,253,0.15)" strokeWidth="1.5" />
          </svg>
        </AbsoluteFill>
      );

    case "dark_studio":
      return (
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, #120b07 0%, #090604 100%)",
          }}
        >
          <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
            <defs>
              <radialGradient id="nightChandelier" cx="50%" cy="20%" r="52%">
                <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.42" />
                <stop offset="50%" stopColor="#d97706" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#090604" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="nightSkyWin" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#020617" />
                <stop offset="65%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e1b4b" />
              </linearGradient>
              <radialGradient id="warmCandle" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fde047" stopOpacity="0.55" />
                <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Dark Moody Library Wall */}
            <rect x="0" y="0" width="1920" height="835" fill="#180f0a" />
            <rect x="0" y="690" width="1920" height="145" fill="#120b07" />
            <rect x="0" y="680" width="1920" height="16" fill="#3f2312" />
            <rect x="0" y="825" width="1920" height="16" fill="#451a03" />

            {/* Grand Arched Window Looking Out to Starry Night */}
            <path
              d="M 650 680 L 650 280 A 310 260 0 0 1 1270 280 L 1270 680 Z"
              fill="url(#nightSkyWin)"
              stroke="#3f2312"
              strokeWidth="22"
            />
            {/* Night Stars & Crescent Moon */}
            {[720, 790, 860, 1020, 1140, 1210, 750, 1080].map((sx, i) => (
              <circle key={i} cx={sx} cy={130 + (i * 47) % 210} r={i % 2 === 0 ? 3.5 : 2} fill="#ffffff" opacity="0.85" />
            ))}
            <circle cx="1110" cy="210" r="46" fill="#fef9c3" opacity="0.92" />
            <circle cx="1128" cy="198" r="40" fill="#091024" />
            {/* Faint Moonlight Beam */}
            <polygon points="690,340 1230,340 1430,840 490,840" fill="#93c5fd" opacity="0.06" />

            {/* Window Mullions */}
            <line x1="960" y1="22" x2="960" y2="680" stroke="#3f2312" strokeWidth="14" />
            <line x1="805" y1="100" x2="805" y2="680" stroke="#3f2312" strokeWidth="8" />
            <line x1="1115" y1="100" x2="1115" y2="680" stroke="#3f2312" strokeWidth="8" />
            <line x1="650" y1="320" x2="1270" y2="320" stroke="#3f2312" strokeWidth="12" />
            <line x1="650" y1="500" x2="1270" y2="500" stroke="#3f2312" strokeWidth="10" />

            {/* Carved Wooden Pillars & Velvet Curtains */}
            {[585, 1300].map((px, i) => (
              <g key={i}>
                <rect x={px} y="40" width="38" height="795" fill="#2c180c" stroke="#0c0a09" strokeWidth="4" />
                <rect x={px - 8} y="40" width="54" height="32" fill="#451a03" />
                <rect x={px - 8} y="800" width="54" height="35" fill="#451a03" />
              </g>
            ))}
            <path d="M 630 140 Q 700 400 655 680 L 622 680 L 622 140 Z" fill="#5c1111" stroke="#280505" strokeWidth="4" />
            <path d="M 1290 140 Q 1220 400 1265 680 L 1298 680 L 1298 140 Z" fill="#5c1111" stroke="#280505" strokeWidth="4" />

            {/* Multi-Tiered Dark Bookshelves with Scrolls & Relics */}
            {[30, 1360].map((bx, side) => (
              <g key={side}>
                <rect x={bx} y="55" width="525" height="770" rx="8" fill="#120b07" stroke="#3f2312" strokeWidth="14" />
                <rect x={bx - 12} y="42" width="549" height="24" rx="4" fill="#451a03" stroke="#0c0a09" strokeWidth="4" />
                {[205, 355, 505, 655].map((sy, r) => (
                  <g key={r}>
                    <rect x={bx + 8} y={sy} width="509" height="16" fill="#451a03" />
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((b) => {
                      if ((r === 1 && b === 8) || (r === 2 && b === 2)) {
                        // Ancient Scroll / Vase relic on shelf
                        return (
                          <g key={b}>
                            <rect x={bx + 26 + b * 48} y={sy - 32} width="42" height="14" rx="5" fill="#d6c5a3" stroke="#0c0a09" strokeWidth="2.5" />
                            <rect x={bx + 26 + b * 48} y={sy - 18} width="42" height="14" rx="5" fill="#bfa77a" stroke="#0c0a09" strokeWidth="2.5" />
                          </g>
                        );
                      }
                      const bh = 86 + ((b * 17 + r * 11 + side * 7) % 34);
                      const bw = 36 + ((b + r) % 3) * 5;
                      const bColor = [
                        "#7f1d1d", "#1e3a8a", "#78350f", "#064e3b", "#4c1d95",
                        "#134e4a", "#881337", "#334155", "#854d0e", "#172554",
                      ][(b + r * 3 + side) % 10];
                      return (
                        <g key={b}>
                          <rect
                            x={bx + 24 + b * 48}
                            y={sy - bh}
                            width={bw}
                            height={bh}
                            rx="3"
                            fill={bColor}
                            stroke="#090604"
                            strokeWidth="2.5"
                          />
                          <line
                            x1={bx + 28 + b * 48}
                            y1={sy - bh + 18}
                            x2={bx + 20 + b * 48 + bw}
                            y2={sy - bh + 18}
                            stroke="#eab308"
                            strokeWidth="2.5"
                            opacity="0.65"
                          />
                        </g>
                      );
                    })}
                  </g>
                ))}
              </g>
            ))}

            {/* Grandfather Clock (Right Side near Pillar) */}
            <g>
              <rect x="1295" y="455" width="90" height="380" rx="8" fill="#2c180c" stroke="#0c0a09" strokeWidth="5" />
              <circle cx="1340" cy="510" r="32" fill="#fef3c7" stroke="#78350f" strokeWidth="5" />
              <line x1="1340" y1="510" x2="1340" y2="488" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
              <line x1="1340" y1="510" x2="1356" y2="516" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
              <rect x="1315" y="560" width="50" height="190" fill="#120b07" stroke="#451a03" strokeWidth="3" />
              <line x1="1340" y1="565" x2="1340" y2="710" stroke="#eab308" strokeWidth="4" />
              <circle cx="1340" cy="715" r="14" fill="#facc15" />
            </g>

            {/* Rolling Ladder (Left) */}
            <g transform="rotate(7 460 450)">
              <line x1="420" y1="70" x2="420" y2="830" stroke="#78350f" strokeWidth="14" strokeLinecap="round" />
              <line x1="500" y1="70" x2="500" y2="830" stroke="#78350f" strokeWidth="14" strokeLinecap="round" />
              {[150, 240, 330, 420, 510, 600, 690, 780].map((ly, i) => (
                <line key={i} x1="420" y1={ly} x2="500" y2={ly} stroke="#92400e" strokeWidth="9" />
              ))}
            </g>

            {/* Wall Sconce Candle Lamps */}
            {[604, 1318].map((wx, i) => (
              <g key={i}>
                <circle cx={wx} cy="340" r="105" fill="url(#warmCandle)" />
                <rect x={wx - 7} y="355" width="14" height="38" rx="4" fill="#92400e" />
                <ellipse cx={wx} cy="336" rx="10" ry="18" fill="#fef08a" />
              </g>
            ))}

            {/* Dim Warm Chandelier Overhead */}
            <circle cx="960" cy="220" r="520" fill="url(#nightChandelier)" />
            <line x1="960" y1="0" x2="960" y2="110" stroke="#78350f" strokeWidth="8" />
            <path d="M 810 150 Q 960 200 1110 150" fill="none" stroke="#92400e" strokeWidth="10" strokeLinecap="round" />
            {[810, 885, 960, 1035, 1110].map((cx, i) => (
              <g key={i}>
                <ellipse cx={cx} cy="130" rx="13" ry="19" fill="#fde047" stroke="#d97706" strokeWidth="3" />
                <circle cx={cx} cy="127" r="6" fill="#ffffff" />
              </g>
            ))}

            {/* Dark Polished Wooden Floor & Ornate Carpet */}
            <rect x="0" y="835" width="1920" height="245" fill="#2c180c" />
            <rect x="0" y="835" width="1920" height="14" fill="#451a03" />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <line key={i} x1={i * 320} y1="835" x2={i * 320 - 150} y2="1080" stroke="#120b07" strokeWidth="4" />
            ))}
            <polygon points="620,835 1300,835 1480,1080 440,1080" fill="#5c1111" stroke="#b45309" strokeWidth="6" />
            <polygon points="660,842 1260,842 1410,1072 510,1072" fill="none" stroke="#d97706" strokeWidth="3" opacity="0.65" />

            {/* Left Reading Desk: Green Lamp + Open Book + Candle */}
            <g>
              <rect x="130" y="745" width="310" height="22" rx="4" fill="#451a03" stroke="#0c0a09" strokeWidth="4" />
              <rect x="155" y="767" width="22" height="115" fill="#2c180c" />
              <rect x="395" y="767" width="22" height="115" fill="#2c180c" />
              <circle cx="220" cy="680" r="115" fill="url(#warmCandle)" />
              <rect x="212" y="695" width="14" height="50" fill="#b45309" />
              <ellipse cx="219" cy="745" rx="28" ry="8" fill="#78350f" />
              <path d="M 186 695 Q 219 662 252 695 Z" fill="#15803d" stroke="#090604" strokeWidth="3" />
              {/* Open Book + Inkwell */}
              <polygon points="285,744 335,730 385,744 335,748" fill="#fef3c7" stroke="#0c0a09" strokeWidth="3" />
              <rect x="396" y="726" width="18" height="18" rx="3" fill="#0f172a" />
              <line x1="406" y1="726" x2="420" y2="695" stroke="#f8fafc" strokeWidth="3.5" strokeLinecap="round" />
            </g>

            {/* Right Desk: Globe + Telescope + Candelabra */}
            <g>
              <rect x="1480" y="745" width="310" height="22" rx="4" fill="#451a03" stroke="#0c0a09" strokeWidth="4" />
              <rect x="1505" y="767" width="22" height="115" fill="#2c180c" />
              <rect x="1745" y="767" width="22" height="115" fill="#2c180c" />
              <circle cx="1575" cy="685" r="46" fill="#0369a1" stroke="#0c0a09" strokeWidth="4" />
              <path d="M 1550 668 Q 1575 655 1595 678 Q 1575 698 1555 692 Z" fill="#15803d" />
              <rect x="1565" y="731" width="20" height="14" fill="#92400e" />
              {/* 3-Candle Candelabra */}
              <circle cx="1700" cy="665" r="95" fill="url(#warmCandle)" />
              <rect x="1694" y="695" width="12" height="50" fill="#b45309" />
              <line x1="1675" y1="705" x2="1725" y2="705" stroke="#b45309" strokeWidth="6" />
              {[1675, 1700, 1725].map((cx, i) => (
                <g key={i}>
                  <rect x={cx - 4} y="675" width="8" height="30" fill="#fef3c7" />
                  <ellipse cx={cx} cy="667" rx="5" ry="9" fill="#fde047" />
                </g>
              ))}
            </g>
          </svg>
        </AbsoluteFill>
      );

    default:
      return <>{renderExtendedBackground(type)}</>;
  }
};
