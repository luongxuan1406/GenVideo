import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PropType } from "../types";

export const SceneProp: React.FC<{ type: PropType; isPortrait?: boolean }> = ({
  type,
  isPortrait = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (type === "none") return null;

  const pop = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 140 },
  });
  const isGroundedProp = [
    "cat",
    "fire",
    "clock",
    "blackboard",
    "coffee_cup",
    "trophy",
    "laptop",
    "globe",
    "factory",
    "microscope",
    "heart",
    "brain",
  ].includes(type);
  const floatY = isGroundedProp ? 0 : Math.sin(frame * 0.12) * 7;
  const scale = interpolate(pop, [0, 1], [0.68, 1]) * (isPortrait ? 0.86 : 0.96);

  return (
    <div
      style={{
        position: "absolute",
        right: isPortrait ? 44 : 180,
        bottom: isGroundedProp
          ? isPortrait
            ? 300
            : 155
          : isPortrait
          ? 580
          : 270,
        transform: `translateY(${floatY}px) scale(${scale})`,
        filter:
          "drop-shadow(3px 0 0 #fff7e6) drop-shadow(-3px 0 0 #fff7e6) drop-shadow(0 3px 0 #fff7e6) drop-shadow(0 -3px 0 #fff7e6) drop-shadow(0 12px 20px rgba(26,17,11,0.45))",
      }}
    >
      {isGroundedProp && (
        <div
          style={{
            position: "absolute",
            bottom: 4,
            left: "50%",
            width: 140,
            height: 24,
            borderRadius: "50%",
            backgroundColor: "rgba(18, 12, 8, 0.45)",
            transform: "translateX(-50%)",
            filter: "blur(5px)",
            zIndex: -1,
          }}
        />
      )}
      {type === "coffee_cup" && (
        <svg width="200" height="200" viewBox="0 0 200 200">
          <ellipse cx="95" cy="165" rx="70" ry="16" fill="#cbd5e1" />
          <rect x="45" y="75" width="90" height="82" rx="14" fill="#f8fafc" stroke="#1e293b" strokeWidth="6" />
          <path d="M 135 92 C 165 92 165 138 135 138" fill="none" stroke="#f8fafc" strokeWidth="12" />
          <ellipse cx="90" cy="75" rx="45" ry="10" fill="#78350f" />
          <path d="M 75 55 Q 65 35 80 20 M 105 55 Q 95 35 110 20" fill="none" stroke="#e2e8f0" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
        </svg>
      )}

      {type === "cat" && (
        <svg width="200" height="180" viewBox="0 0 200 180">
          <ellipse cx="105" cy="130" rx="52" ry="34" fill="#f59e0b" stroke="#1e293b" strokeWidth="5" />
          <circle cx="65" cy="92" r="28" fill="#f59e0b" stroke="#1e293b" strokeWidth="5" />
          <polygon points="44,72 52,44 68,66" fill="#f59e0b" stroke="#1e293b" strokeWidth="4" />
          <polygon points="68,66 84,44 88,72" fill="#f59e0b" stroke="#1e293b" strokeWidth="4" />
          <circle cx="56" cy="90" r="4" fill="#0f172a" />
          <circle cx="74" cy="90" r="4" fill="#0f172a" />
          <path d="M 155 125 Q 185 95 170 65" fill="none" stroke="#f59e0b" strokeWidth="12" strokeLinecap="round" />
        </svg>
      )}

      {type === "fire" && (
        <svg width="200" height="220" viewBox="0 0 200 220">
          <rect x="40" y="165" width="120" height="22" rx="10" fill="#78350f" transform="rotate(-12 100 175)" />
          <rect x="40" y="165" width="120" height="22" rx="10" fill="#92400e" transform="rotate(12 100 175)" />
          <path
            d="M 100 25 C 145 85 155 135 100 170 C 45 135 55 85 100 25 Z"
            fill="#f97316"
            transform={`scale(1, ${0.95 + Math.sin(frame * 0.35) * 0.08})`}
            style={{ transformOrigin: "100px 170px" }}
          />
          <path d="M 100 65 C 125 105 130 135 100 160 C 70 135 75 105 100 65 Z" fill="#facc15" />
        </svg>
      )}

      {type === "lightbulb" && (
        <svg width="180" height="210" viewBox="0 0 180 210">
          <circle cx="90" cy="82" r="52" fill="#fde047" stroke="#eab308" strokeWidth="6" />
          <rect x="68" y="132" width="44" height="32" rx="8" fill="#94a3b8" stroke="#1e293b" strokeWidth="4" />
          <line x1="90" y1="6" x2="90" y2="20" stroke="#fde047" strokeWidth="6" strokeLinecap="round" />
          <line x1="22" y1="45" x2="36" y2="54" stroke="#fde047" strokeWidth="6" strokeLinecap="round" />
          <line x1="158" y1="45" x2="144" y2="54" stroke="#fde047" strokeWidth="6" strokeLinecap="round" />
        </svg>
      )}

      {type === "clock" && (
        <svg width="190" height="190" viewBox="0 0 190 190">
          <circle cx="95" cy="95" r="72" fill="#f8fafc" stroke="#1e293b" strokeWidth="10" />
          <line x1="95" y1="95" x2="95" y2="48" stroke="#0f172a" strokeWidth="7" strokeLinecap="round" />
          <line
            x1="95"
            y1="95"
            x2="132"
            y2="95"
            stroke="#ef4444"
            strokeWidth="5"
            strokeLinecap="round"
            transform={`rotate(${-frame * 8} 95 95)`}
          />
        </svg>
      )}

      {type === "spear" && (
        <svg width="240" height="240" viewBox="0 0 240 240">
          <line x1="30" y1="210" x2="190" y2="50" stroke="#92400e" strokeWidth="14" strokeLinecap="round" />
          <polygon points="175,35 220,20 205,65" fill="#cbd5e1" stroke="#1e293b" strokeWidth="4" />
        </svg>
      )}

      {type === "coins" && (
        <svg width="220" height="200" viewBox="0 0 220 200">
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${i * 38}, ${(2 - i) * 18})`}>
              <ellipse cx="70" cy="115" rx="46" ry="20" fill="#d97706" stroke="#1e293b" strokeWidth="4" />
              <ellipse cx="70" cy="100" rx="46" ry="20" fill="#facc15" stroke="#1e293b" strokeWidth="4" />
              <text x="70" y="108" fontSize="22" fontWeight="900" fill="#92400e" textAnchor="middle">¥</text>
            </g>
          ))}
        </svg>
      )}

      {(type === "chart_up" || type === "chart_down") && (
        <svg width="260" height="220" viewBox="0 0 260 220">
          <rect x="16" y="16" width="228" height="188" rx="16" fill="#0f172a" stroke="#334155" strokeWidth="5" />
          {[0, 1, 2, 3].map((i) => {
            const heights = type === "chart_up" ? [45, 75, 105, 138] : [135, 105, 72, 42];
            const barH = interpolate(pop, [0, 1], [8, heights[i]]);
            return (
              <rect
                key={i}
                x={42 + i * 48}
                y={175 - barH}
                width="32"
                height={barH}
                rx="6"
                fill={type === "chart_up" ? "#22c55e" : "#ef4444"}
              />
            );
          })}
          <path
            d={type === "chart_up" ? "M 40 130 L 110 95 L 155 75 L 210 38" : "M 40 45 L 110 78 L 155 110 L 210 148"}
            fill="none"
            stroke="#facc15"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </svg>
      )}

      {type === "scroll" && (
        <svg width="220" height="200" viewBox="0 0 220 200">
          <rect x="44" y="42" width="132" height="122" fill="#fef3c7" stroke="#78350f" strokeWidth="5" />
          <rect x="28" y="30" width="164" height="22" rx="10" fill="#b45309" stroke="#451a03" strokeWidth="4" />
          <rect x="28" y="152" width="164" height="22" rx="10" fill="#b45309" stroke="#451a03" strokeWidth="4" />
          <line x1="70" y1="78" x2="150" y2="78" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
          <line x1="70" y1="102" x2="150" y2="102" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
          <line x1="70" y1="126" x2="120" y2="126" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
        </svg>
      )}

      {type === "katana" && (
        <svg width="240" height="220" viewBox="0 0 240 220">
          <line x1="40" y1="185" x2="205" y2="25" stroke="#e2e8f0" strokeWidth="12" strokeLinecap="round" />
          <line x1="40" y1="185" x2="80" y2="145" stroke="#1e293b" strokeWidth="14" strokeLinecap="round" />
          <ellipse cx="82" cy="143" rx="18" ry="8" transform="rotate(-45 82 143)" fill="#f59e0b" stroke="#1e293b" strokeWidth="3" />
        </svg>
      )}

      {type === "factory" && (
        <svg width="240" height="220" viewBox="0 0 240 220">
          <rect x="35" y="100" width="170" height="90" fill="#475569" stroke="#0f172a" strokeWidth="5" />
          <polygon points="35,100 80,68 80,100 125,68 125,100 170,68 170,100" fill="#334155" stroke="#0f172a" strokeWidth="5" />
          <rect x="172" y="34" width="24" height="66" fill="#7f1d1d" stroke="#0f172a" strokeWidth="4" />
          <circle cx={184 + Math.sin(frame * 0.2) * 6} cy={22} r={12} fill="#cbd5e1" opacity="0.7" />
        </svg>
      )}

      {type === "rocket" && (
        <svg width="200" height="230" viewBox="0 0 200 230">
          <path d="M 100 22 C 138 64 138 130 124 164 L 76 164 C 62 130 62 64 100 22 Z" fill="#f8fafc" stroke="#1e293b" strokeWidth="5" />
          <polygon points="74,125 44,168 76,162" fill="#ef4444" stroke="#1e293b" strokeWidth="4" />
          <polygon points="126,125 156,168 124,162" fill="#ef4444" stroke="#1e293b" strokeWidth="4" />
          <circle cx="100" cy="88" r="18" fill="#38bdf8" stroke="#1e293b" strokeWidth="4" />
          <polygon points="84,164 100,210 116,164" fill="#f97316" />
        </svg>
      )}

      {type === "megaphone" && (
        <svg width="220" height="200" viewBox="0 0 220 200">
          <polygon points="45,86 155,40 155,155 45,112" fill="#ef4444" stroke="#1e293b" strokeWidth="5" strokeLinejoin="round" />
          <rect x="65" y="112" width="22" height="45" rx="6" fill="#334155" stroke="#1e293b" strokeWidth="4" />
          <path d="M 172 72 Q 192 98 172 124" fill="none" stroke="#facc15" strokeWidth="6" strokeLinecap="round" />
        </svg>
      )}

      {type === "laptop" && (
        <svg width="240" height="190" viewBox="0 0 240 190">
          <rect x="35" y="34" width="170" height="106" rx="10" fill="#0f172a" stroke="#475569" strokeWidth="5" />
          <rect x="48" y="46" width="144" height="82" fill="#38bdf8" opacity="0.8" />
          <polygon points="18,140 222,140 236,162 4,162" fill="#cbd5e1" stroke="#1e293b" strokeWidth="4" />
        </svg>
      )}

      {type === "magnifying_glass" && (
        <svg width="200" height="200" viewBox="0 0 200 200">
          <circle cx="88" cy="82" r="52" fill="rgba(186,230,253,0.45)" stroke="#1e293b" strokeWidth="10" />
          <line x1="125" y1="119" x2="174" y2="168" stroke="#78350f" strokeWidth="18" strokeLinecap="round" />
        </svg>
      )}

      {type === "globe" && (
        <svg width="210" height="210" viewBox="0 0 210 210">
          <circle cx="105" cy="105" r="76" fill="#0284c7" stroke="#0f172a" strokeWidth="6" />
          <path d="M 62 72 Q 92 52 118 76 Q 102 108 74 102 Z" fill="#22c55e" />
          <path d="M 118 112 Q 148 100 158 134 Q 134 156 112 142 Z" fill="#22c55e" />
          <ellipse cx="105" cy="105" rx="76" ry="26" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="4" />
        </svg>
      )}

      {type === "trophy" && (
        <svg width="200" height="220" viewBox="0 0 200 220">
          <path d="M 55 42 L 145 42 L 132 118 Q 100 144 68 118 Z" fill="#facc15" stroke="#854d0e" strokeWidth="5" />
          <rect x="88" y="132" width="24" height="36" fill="#eab308" stroke="#854d0e" strokeWidth="4" />
          <rect x="64" y="168" width="72" height="22" rx="6" fill="#451a03" />
        </svg>
      )}

      {type === "blackboard" && (
        <svg width="240" height="190" viewBox="0 0 240 190">
          <rect x="20" y="24" width="200" height="130" rx="8" fill="#14532d" stroke="#78350f" strokeWidth="10" />
          <text x="120" y="98" fontSize="36" fontWeight="800" fill="#ffffff" textAnchor="middle">A + B = C</text>
        </svg>
      )}

      {type === "fishing_rod" && (
        <svg width="250" height="240" viewBox="0 0 250 240">
          {/* Cork handle & rod */}
          <line x1="36" y1="212" x2="72" y2="174" stroke="#b45309" strokeWidth="14" strokeLinecap="round" />
          <path d="M 70 176 Q 130 96 212 36" fill="none" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
          {/* Spinning reel */}
          <circle cx="76" cy="176" r="15" fill="#94a3b8" stroke="#0f172a" strokeWidth="4" />
          <circle cx="76" cy="176" r="6" fill="#facc15" />
          {/* Fishing line & bobbing red-white float */}
          <line x1="212" y1="36" x2="212" y2={158 + Math.sin(frame * 0.2) * 8} stroke="#e2e8f0" strokeWidth="3" />
          <g transform={`translate(212, ${166 + Math.sin(frame * 0.2) * 8})`}>
            <ellipse cx="0" cy="16" rx="26" ry="7" fill="none" stroke="#7dd3fc" strokeWidth="3" opacity="0.8" />
            <circle cx="0" cy="0" r="13" fill="#ef4444" stroke="#0f172a" strokeWidth="3.5" />
            <path d="M -13 0 A 13 13 0 0 0 13 0 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
          </g>
        </svg>
      )}

      {type === "fish" && (
        <svg
          width="230"
          height="180"
          viewBox="0 0 230 180"
          style={{
            transform: `rotate(${Math.sin(frame * 0.35) * 9}deg)`,
            transformOrigin: "center center",
          }}
        >
          {/* Tail fin */}
          <polygon points="154,90 206,52 194,90 206,128" fill="#f97316" stroke="#0f172a" strokeWidth="4.5" strokeLinejoin="round" />
          {/* Dorsal fin */}
          <path d="M 76 58 Q 108 22 138 56 Z" fill="#fb923c" stroke="#0f172a" strokeWidth="4" strokeLinejoin="round" />
          {/* Fish body */}
          <ellipse cx="102" cy="90" rx="64" ry="38" fill="#0ea5e9" stroke="#0f172a" strokeWidth="5" />
          <path d="M 48 94 Q 102 126 156 94 Q 102 108 48 94 Z" fill="#bae6fd" opacity="0.85" />
          {/* Scales & gill */}
          <path d="M 78 66 Q 88 90 78 114" fill="none" stroke="#0369a1" strokeWidth="4" strokeLinecap="round" />
          <path d="M 104 72 Q 112 90 104 108" fill="none" stroke="#0369a1" strokeWidth="3.5" strokeLinecap="round" />
          {/* Eye */}
          <circle cx="62" cy="82" r="8" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
          <circle cx="60" cy="82" r="3.5" fill="#0f172a" />
          {/* Splash drops */}
          <circle cx="28" cy="54" r="6" fill="#7dd3fc" />
          <circle cx="42" cy="36" r="4.5" fill="#bae6fd" />
        </svg>
      )}

      {type === "brain" && (
        <svg width="200" height="190" viewBox="0 0 200 190">
          <path
            d="M 100 32 C 62 24 34 52 38 86 C 22 104 34 142 68 144 C 76 164 100 166 100 152 C 100 166 124 164 132 144 C 166 142 178 104 162 86 C 166 52 138 24 100 32 Z"
            fill="#f472b6"
            stroke="#1e293b"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path d="M 100 36 L 100 150" stroke="#9d174d" strokeWidth="5" />
          <path d="M 56 76 Q 76 62 90 82 M 144 76 Q 124 62 110 82 M 58 116 Q 78 104 92 120 M 142 116 Q 122 104 108 120" fill="none" stroke="#9d174d" strokeWidth="5" strokeLinecap="round" />
        </svg>
      )}

      {type === "heart" && (
        <svg width="190" height="190" viewBox="0 0 190 190" style={{ transform: `scale(${1 + Math.abs(Math.sin(frame * 0.22)) * 0.08})` }}>
          <path
            d="M 95 162 C 42 126 20 92 24 60 C 28 32 62 20 84 44 L 95 56 L 106 44 C 128 20 162 32 166 60 C 170 92 148 126 95 162 Z"
            fill="#ef4444"
            stroke="#1e293b"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <ellipse cx="64" cy="64" rx="14" ry="8" fill="#fca5a5" opacity="0.7" transform="rotate(-25 64 64)" />
        </svg>
      )}

      {type === "dna_helix" && (
        <svg width="170" height="220" viewBox="0 0 170 220">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const y = 26 + i * 28;
            const swing = Math.sin(frame * 0.14 + i * 0.9) * 34;
            return (
              <g key={`dna-${i}`}>
                <line x1={85 - swing} y1={y} x2={85 + swing} y2={y} stroke="#facc15" strokeWidth="6" strokeLinecap="round" />
                <circle cx={85 - swing} cy={y} r="10" fill="#38bdf8" stroke="#0f172a" strokeWidth="3.5" />
                <circle cx={85 + swing} cy={y} r="10" fill="#a855f7" stroke="#0f172a" strokeWidth="3.5" />
              </g>
            );
          })}
        </svg>
      )}

      {type === "microscope" && (
        <svg width="190" height="220" viewBox="0 0 190 220">
          <rect x="35" y="182" width="120" height="22" rx="8" fill="#334155" stroke="#0f172a" strokeWidth="5" />
          <path d="M 122 182 Q 148 122 110 74" fill="none" stroke="#64748b" strokeWidth="14" strokeLinecap="round" />
          <rect x="64" y="34" width="32" height="92" rx="8" fill="#e2e8f0" stroke="#0f172a" strokeWidth="5" transform="rotate(24 80 80)" />
          <rect x="52" y="138" width="68" height="12" rx="4" fill="#0ea5e9" stroke="#0f172a" strokeWidth="4" />
        </svg>
      )}

      {type === "lightning_bolt" && (
        <svg width="180" height="220" viewBox="0 0 180 220" style={{ transform: `scale(${0.96 + Math.sin(frame * 0.45) * 0.06})` }}>
          <polygon
            points="108,16 42,118 92,118 68,204 146,96 96,96"
            fill="#facc15"
            stroke="#1e293b"
            strokeWidth="7"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {type === "shield" && (
        <svg width="180" height="210" viewBox="0 0 180 210">
          <path
            d="M 90 18 L 154 44 V 104 C 154 148 122 178 90 194 C 58 178 26 148 26 104 V 44 Z"
            fill="#38bdf8"
            stroke="#0f172a"
            strokeWidth="7"
            strokeLinejoin="round"
          />
          <path d="M 90 36 L 136 56 V 102 C 136 134 114 156 90 170 Z" fill="#0284c7" opacity="0.7" />
          <polygon points="90,66 102,94 130,96 108,114 114,142 90,126 66,142 72,114 50,96 78,94" fill="#facc15" stroke="#0f172a" strokeWidth="3.5" />
        </svg>
      )}
    </div>
  );
};

export const CalloutCard: React.FC<{
  text?: string;
  subtext?: string;
  isPortrait?: boolean;
}> = ({ text, subtext, isPortrait = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!text) return null;

  const enter = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 150 },
  });

  const translateY = interpolate(enter, [0, 1], [-40, 0]);
  const opacity = interpolate(enter, [0, 1], [0, 1]);

  return (
    <div
      style={{
        position: "absolute",
        top: isPortrait ? 155 : 130,
        left: isPortrait ? 60 : undefined,
        right: isPortrait ? 60 : 90,
        transform: `translateY(${translateY}px)`,
        opacity,
        backgroundColor: "rgba(15, 23, 42, 0.9)",
        border: "3px solid #facc15",
        borderRadius: 20,
        padding: isPortrait ? "16px 26px" : "20px 34px",
        boxShadow: "0 16px 36px rgba(0,0,0,0.5)",
        maxWidth: isPortrait ? 960 : 460,
        textAlign: isPortrait ? "center" : "left",
      }}
    >
      <div
        style={{
          color: "#facc15",
          fontSize: 52,
          fontWeight: 900,
          fontFamily: '"Noto Sans JP", "Segoe UI", sans-serif',
          lineHeight: 1.15,
        }}
      >
        {text}
      </div>
      {subtext && (
        <div
          style={{
            color: "#e2e8f0",
            fontSize: 26,
            fontWeight: 600,
            marginTop: 8,
            fontFamily: '"Noto Sans JP", "Segoe UI", sans-serif',
          }}
        >
          {subtext}
        </div>
      )}
    </div>
  );
};

export const RewindOverlay: React.FC<{ active?: boolean }> = ({ active }) => {
  const frame = useCurrentFrame();
  if (!active) return null;

  const blink = interpolate(Math.sin(frame * 0.4), [-1, 1], [0.45, 1]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        border: "8px solid rgba(56, 189, 248, 0.35)",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 48,
          left: 60,
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "12px 26px",
          borderRadius: 12,
          backgroundColor: "rgba(15, 23, 42, 0.85)",
          border: "2px solid #38bdf8",
          color: "#f8fafc",
          fontSize: 34,
          fontWeight: 800,
          fontFamily: "sans-serif",
          opacity: blink,
        }}
      >
        <span>⏪ REWIND</span>
      </div>
    </div>
  );
};
