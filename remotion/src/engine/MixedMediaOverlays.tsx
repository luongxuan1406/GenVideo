import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { MixedOverlayType } from "../types";

export const MixedMediaOverlay: React.FC<{
  type?: MixedOverlayType;
  title?: string;
  subtitle?: string;
}> = ({ type, title, subtitle }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height > width;

  if (!type || type === "none") return null;

  const pop = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.7 },
  });

  if (type === "chapter_bumper") {
    const scale = interpolate(pop, [0, 1], [0.88, 1]);
    const lineWidth = interpolate(pop, [0, 1], [0, isPortrait ? 320 : 440]);
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(10, 12, 22, 0.54)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: isPortrait ? "0 64px" : "0 140px",
          pointerEvents: "none",
          zIndex: 29,
        }}
      >
        <div
          style={{
            transform: `scale(${scale})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
            textAlign: "center",
          }}
        >
          <div
            style={{
              color: "#facc15",
              fontSize: isPortrait ? 34 : 38,
              fontWeight: 900,
              letterSpacing: 6,
              textTransform: "uppercase",
              textShadow: "0 4px 12px rgba(0,0,0,0.7)",
              fontFamily: '"Segoe UI", system-ui, sans-serif',
            }}
          >
            {subtitle || "CHƯƠNG TIẾP THEO"}
          </div>
          <div
            style={{
              width: lineWidth,
              height: 4,
              borderRadius: 999,
              background: "linear-gradient(90deg, rgba(250,204,21,0), #facc15, rgba(250,204,21,0))",
            }}
          />
          <div
            style={{
              color: "#ffffff",
              fontSize: isPortrait ? 64 : 76,
              fontWeight: 900,
              lineHeight: 1.15,
              fontFamily: '"Segoe UI", system-ui, sans-serif',
              WebkitTextStroke: "8px #110d0a",
              paintOrder: "stroke fill",
              textShadow: "0 8px 24px rgba(0,0,0,0.75)",
            }}
          >
            {title || "BÍ MẬT ĐẰNG SAU"}
          </div>
        </div>
      </div>
    );
  }

  if (type === "grid_counter") {
    const scale = interpolate(pop, [0, 1], [0.78, 1]);
    const litCount = Math.min(9, Math.floor(frame / 4) + 1);
    const badgeNum = (title || "9").slice(0, 10);
    const badgeFontSize = badgeNum.length > 5 ? 26 : badgeNum.length > 3 ? 32 : 40;
    const cellColors = [
      "#fef3c7",
      "#fde68a",
      "#fed7aa",
      "#e0f2fe",
      "#dbeafe",
      "#fce7f3",
      "#dcfce7",
      "#fef9c3",
      "#fee2e2",
    ];
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(12, 16, 30, 0.56)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          zIndex: 28,
        }}
      >
        <div
          style={{
            width: isPortrait ? "80%" : 540,
            backgroundColor: "#fffaf0",
            border: "6px solid #2d211b",
            borderRadius: 24,
            padding: 28,
            boxShadow: "0 18px 44px rgba(0,0,0,0.55)",
            transform: `scale(${scale})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 12,
              width: "100%",
            }}
          >
            {cellColors.map((bg, idx) => {
              const active = idx < litCount;
              return (
                <div
                  key={`gc-${idx}`}
                  style={{
                    height: isPortrait ? 110 : 88,
                    borderRadius: 14,
                    backgroundColor: active ? bg : "#e2e8f0",
                    border: "4px solid #2d211b",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 32,
                    fontWeight: 900,
                    color: active ? "#2d211b" : "#94a3b8",
                    transform: active ? "scale(1)" : "scale(0.92)",
                    opacity: active ? 1 : 0.45,
                  }}
                >
                  #{idx + 1}
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, width: "100%", justifyContent: "center" }}>
            <div
              style={{
                minWidth: 96,
                height: 82,
                padding: "0 26px",
                borderRadius: 999,
                backgroundColor: "#ef4444",
                border: "5px solid #2d211b",
                color: "#ffffff",
                fontSize: badgeFontSize,
                fontWeight: 900,
                whiteSpace: "nowrap",
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 6px 0 #2d211b",
                fontFamily: '"Segoe UI", system-ui, sans-serif',
              }}
            >
              {badgeNum}
            </div>
            <div
              style={{
                fontSize: isPortrait ? 30 : 28,
                fontWeight: 900,
                color: "#2d211b",
                textTransform: "uppercase",
                lineHeight: 1.2,
                fontFamily: '"Segoe UI", system-ui, sans-serif',
              }}
            >
              {subtitle || "LẦN LẶP LẠI"}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === "logic_flow") {
    const scale = interpolate(pop, [0, 1], [0.82, 1]);
    const dashOffset = -(frame * 2.5);
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(10, 14, 32, 0.62)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          zIndex: 28,
        }}
      >
        <div
          style={{
            width: isPortrait ? "86%" : 760,
            backgroundColor: "#141933",
            border: "5px solid #facc15",
            borderRadius: 24,
            padding: "32px 28px",
            boxShadow: "0 20px 52px rgba(0,0,0,0.65)",
            transform: `scale(${scale})`,
            color: "#ffffff",
            fontFamily: '"Segoe UI", system-ui, sans-serif',
          }}
        >
          <div
            style={{
              textAlign: "center",
              fontSize: isPortrait ? 34 : 36,
              fontWeight: 900,
              color: "#facc15",
              marginBottom: 24,
              textTransform: "uppercase",
            }}
          >
            {title || "QUY LUẬT BÍ ẨN"}
          </div>
          <svg width="100%" height={isPortrait ? 240 : 210} viewBox="0 0 680 210">
            {/* Node 1 */}
            <rect x="8" y="55" width="204" height="100" rx="18" fill="#1e293b" stroke="#94a3b8" strokeWidth="5" />
            <text x="110" y="113" fill="#f8fafc" fontSize="22" fontWeight="800" textAnchor="middle">
              NGUYÊN NHÂN
            </text>
            {/* Animated dashed trajectory arrow */}
            <path
              d="M 218 105 Q 252 45 282 85"
              fill="none"
              stroke="#ffffff"
              strokeWidth="6"
              strokeDasharray="12 10"
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
            />
            {/* Mystery dashed slot [?] */}
            <rect
              x="284"
              y="50"
              width="112"
              height="110"
              rx="18"
              fill="rgba(250,204,21,0.14)"
              stroke="#facc15"
              strokeWidth="5"
              strokeDasharray="10 8"
            />
            <text x="340" y="124" fill="#facc15" fontSize="58" fontWeight="900" textAnchor="middle">
              ?
            </text>
            <path
              d="M 402 105 Q 434 155 464 105"
              fill="none"
              stroke="#facc15"
              strokeWidth="6"
              strokeDasharray="12 10"
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
            />
            {/* Node 2 */}
            <rect x="468" y="55" width="204" height="100" rx="18" fill="#fef08a" stroke="#2d211b" strokeWidth="5" />
            <text x="570" y="113" fill="#2d211b" fontSize="23" fontWeight="900" textAnchor="middle">
              KẾT QUẢ
            </text>
          </svg>
          {subtitle && (
            <div
              style={{
                textAlign: "center",
                fontSize: isPortrait ? 26 : 24,
                fontWeight: 700,
                color: "#e2e8f0",
                marginTop: 10,
              }}
            >
              {subtitle}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (type === "comparison_split") {
    const scale = interpolate(pop, [0, 1], [0.82, 1]);
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(12, 16, 28, 0.52)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          zIndex: 28,
        }}
      >
        <div
          style={{
            width: isPortrait ? "88%" : 780,
            display: "flex",
            gap: 20,
            transform: `scale(${scale})`,
            fontFamily: '"Segoe UI", system-ui, sans-serif',
          }}
        >
          <div
            style={{
              flex: 1,
              backgroundColor: "#ecfdf5",
              border: "6px solid #15803d",
              borderRadius: 22,
              padding: "28px 20px",
              textAlign: "center",
              boxShadow: "0 14px 32px rgba(0,0,0,0.45)",
            }}
          >
            <div style={{ fontSize: 56, marginBottom: 8 }}>✔</div>
            <div style={{ fontSize: 30, fontWeight: 900, color: "#14532d" }}>
              {title || "CÁCH LÀM ĐÚNG"}
            </div>
          </div>
          <div
            style={{
              flex: 1,
              backgroundColor: "#fef2f2",
              border: "6px solid #b91c1c",
              borderRadius: 22,
              padding: "28px 20px",
              textAlign: "center",
              boxShadow: "0 14px 32px rgba(0,0,0,0.45)",
            }}
          >
            <div style={{ fontSize: 56, marginBottom: 8 }}>🚫</div>
            <div style={{ fontSize: 30, fontWeight: 900, color: "#7f1d1d" }}>
              {subtitle || "SAI LẦM CHÍ MẠNG"}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === "newspaper") {
    const scale = interpolate(pop, [0, 1], [0.65, 1]);
    const rot = interpolate(pop, [0, 1], [-14, -5]);
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          zIndex: 28,
        }}
      >
        <div
          style={{
            width: "76%",
            maxWidth: 680,
            backgroundColor: "#f7f3e6",
            border: "5px solid #1f1a18",
            borderRadius: 12,
            padding: "24px 28px",
            boxShadow: "12px 14px 0 rgba(31,26,24,0.85)",
            transform: `scale(${scale}) rotate(${rot}deg)`,
            color: "#1f1a18",
            fontFamily: "Georgia, 'Times New Roman', serif",
          }}
        >
          <div
            style={{
              borderBottom: "4px solid #1f1a18",
              paddingBottom: 8,
              marginBottom: 14,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: 1.5,
              textTransform: "uppercase",
            }}
          >
            <span>THE CHRONICLE</span>
            <span>SPECIAL EDITION</span>
          </div>
          <div
            style={{
              fontSize: 38,
              fontWeight: 900,
              lineHeight: 1.15,
              textTransform: "uppercase",
              marginBottom: 12,
            }}
          >
            {title || "BREAKING STORY"}
          </div>
          {subtitle && (
            <div
              style={{
                fontSize: 22,
                lineHeight: 1.35,
                fontFamily: "system-ui, -apple-system, sans-serif",
                fontWeight: 600,
                color: "#334155",
              }}
            >
              {subtitle}
            </div>
          )}
          <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
            <div style={{ flex: 1, height: 8, background: "#cbd5e1", borderRadius: 4 }} />
            <div style={{ flex: 1, height: 8, background: "#cbd5e1", borderRadius: 4 }} />
          </div>
        </div>
      </div>
    );
  }

  if (type === "diagram_ok" || type === "diagram_bad") {
    const isOk = type === "diagram_ok";
    const accent = isOk ? "#22c55e" : "#ef4444";
    const scale = interpolate(pop, [0, 1], [0.4, 1]);
    return (
      <div
        style={{
          position: "absolute",
          top: "18%",
          right: "10%",
          pointerEvents: "none",
          zIndex: 28,
          transform: `scale(${scale})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        <svg width="116" height="116" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="52" fill={accent} stroke="#1f1a18" strokeWidth="7" />
          {isOk ? (
            <path
              d="M34 62 L52 80 L88 40"
              fill="none"
              stroke="#ffffff"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <path
              d="M40 40 L80 80 M80 40 L40 80"
              fill="none"
              stroke="#ffffff"
              strokeWidth="12"
              strokeLinecap="round"
            />
          )}
        </svg>
        {title && (
          <div
            style={{
              background: "#ffffff",
              color: "#1f1a18",
              border: "4px solid #1f1a18",
              borderRadius: 10,
              padding: "6px 14px",
              fontSize: 22,
              fontWeight: 900,
              boxShadow: "4px 5px 0 #1f1a18",
            }}
          >
            {title}
          </div>
        )}
      </div>
    );
  }

  if (type === "arrow_expand") {
    const pulse = Math.sin(frame * 0.25) * 12;
    return (
      <div
        style={{
          position: "absolute",
          top: "26%",
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 36 + pulse,
          pointerEvents: "none",
          zIndex: 28,
        }}
      >
        <svg width="96" height="64" viewBox="0 0 96 64">
          <path
            d="M90 22 L42 22 L42 6 L6 32 L42 58 L42 42 L90 42 Z"
            fill="#ef4444"
            stroke="#1f1a18"
            strokeWidth="6"
            strokeLinejoin="round"
          />
        </svg>
        <svg width="96" height="64" viewBox="0 0 96 64">
          <path
            d="M6 22 L54 22 L54 6 L90 32 L54 58 L54 42 L6 42 Z"
            fill="#22c55e"
            stroke="#1f1a18"
            strokeWidth="6"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  if (type === "timeline_bar") {
    const scale = interpolate(pop, [0, 1], [0.84, 1]);
    const progress = interpolate(frame, [4, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const rawSteps = (subtitle || "KHỞI ĐẦU | BIẾN CỐ | ĐỘT PHÁ | HÔM NAY")
      .split(/\s*\|\s*|\s*→\s*|\s*->\s*/)
      .filter(Boolean)
      .slice(0, 4);
    const steps = rawSteps.length >= 2 ? rawSteps : ["BƯỚC 1", "BƯỚC 2", "BƯỚC 3", "KẾT QUẢ"];
    const nodeColors = ["#fef08a", "#bae6fd", "#fecaca", "#bbf7d0"];
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(10, 14, 28, 0.56)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          zIndex: 28,
        }}
      >
        <div
          style={{
            width: isPortrait ? "86%" : 760,
            backgroundColor: "#fffaf0",
            border: "6px solid #2d211b",
            borderRadius: 24,
            padding: 32,
            boxShadow: "0 18px 44px rgba(0,0,0,0.55)",
            transform: `scale(${scale})`,
            display: "flex",
            flexDirection: "column",
            gap: 28,
          }}
        >
          <div style={{ fontSize: isPortrait ? 38 : 34, fontWeight: 900, color: "#2d211b", textAlign: "center", textTransform: "uppercase", fontFamily: '"Segoe UI", system-ui, sans-serif' }}>
            {title || "DÒNG THỜI GIAN"}
          </div>
          <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "flex-start", paddingTop: 12 }}>
            <div style={{ position: "absolute", left: "8%", right: "8%", top: 34, height: 10, borderRadius: 999, backgroundColor: "#e2e8f0", border: "3px solid #2d211b" }} />
            <div style={{ position: "absolute", left: "8%", width: `${progress * 84}%`, top: 34, height: 10, borderRadius: 999, backgroundColor: "#ef4444" }} />
            {steps.map((label, idx) => {
              const active = progress >= idx / Math.max(1, steps.length - 1) - 0.05;
              return (
                <div key={`tl-${idx}`} style={{ width: `${100 / steps.length}%`, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, zIndex: 1 }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 999,
                      backgroundColor: active ? nodeColors[idx % nodeColors.length] : "#e2e8f0",
                      border: "5px solid #2d211b",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 26,
                      fontWeight: 900,
                      color: "#2d211b",
                      transform: active ? "scale(1.08)" : "scale(0.88)",
                    }}
                  >
                    {idx + 1}
                  </div>
                  <div style={{ fontSize: isPortrait ? 24 : 22, fontWeight: 800, color: active ? "#2d211b" : "#94a3b8", textAlign: "center", fontFamily: '"Segoe UI", system-ui, sans-serif' }}>
                    {label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (type === "stat_vs_bar") {
    const scale = interpolate(pop, [0, 1], [0.82, 1]);
    const parts = (subtitle || "A | B").split(/\s*\|\s*|\s+vs\s+/i).filter(Boolean);
    const leftLabel = (parts[0] || "TRƯỚC").slice(0, 22);
    const rightLabel = (parts[1] || "SAU").slice(0, 22);
    const leftFill = interpolate(frame, [4, 28], [0, 42], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const rightFill = interpolate(frame, [8, 34], [0, 92], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(10, 14, 28, 0.56)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          zIndex: 28,
        }}
      >
        <div
          style={{
            width: isPortrait ? "86%" : 700,
            backgroundColor: "#fffaf0",
            border: "6px solid #2d211b",
            borderRadius: 24,
            padding: 32,
            boxShadow: "0 18px 44px rgba(0,0,0,0.55)",
            transform: `scale(${scale})`,
            display: "flex",
            flexDirection: "column",
            gap: 22,
            fontFamily: '"Segoe UI", system-ui, sans-serif',
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: isPortrait ? 36 : 32, fontWeight: 900, color: "#2d211b", textTransform: "uppercase" }}>
              {title || "SO SÁNH TỶ LỆ"}
            </div>
            <div style={{ padding: "8px 20px", borderRadius: 999, backgroundColor: "#facc15", border: "4px solid #2d211b", fontSize: 24, fontWeight: 900, color: "#2d211b", whiteSpace: "nowrap" }}>
              VS
            </div>
          </div>
          {[
            { label: leftLabel, pct: leftFill, color: "#3b82f6" },
            { label: rightLabel, pct: rightFill, color: "#ef4444" },
          ].map((row, idx) => (
            <div key={`sv-${idx}`} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, fontWeight: 900, color: "#2d211b" }}>
                <span>{row.label}</span>
                <span>{Math.round(row.pct)}%</span>
              </div>
              <div style={{ width: "100%", height: 40, borderRadius: 999, backgroundColor: "#e2e8f0", border: "4px solid #2d211b", overflow: "hidden" }}>
                <div style={{ width: `${row.pct}%`, height: "100%", backgroundColor: row.color, borderRight: "4px solid #2d211b" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === "quiz_card") {
    const scale = interpolate(pop, [0, 1], [0.8, 1]);
    const options = (subtitle || "A. Bình thường | B. Bất ngờ | C. Không thể tin | D. Sự thật sốc")
      .split(/\s*\|\s*/)
      .filter(Boolean)
      .slice(0, 4);
    const items = options.length >= 2 ? options : ["A. Giả thuyết 1", "B. Giả thuyết 2", "C. Đáp án bất ngờ"];
    const pulse = 1 + Math.sin(frame * 0.25) * 0.025;
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(10, 14, 28, 0.56)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          zIndex: 28,
        }}
      >
        <div
          style={{
            width: isPortrait ? "86%" : 680,
            backgroundColor: "#fffaf0",
            border: "6px solid #2d211b",
            borderRadius: 24,
            padding: 30,
            boxShadow: "0 18px 44px rgba(0,0,0,0.55)",
            transform: `scale(${scale})`,
            display: "flex",
            flexDirection: "column",
            gap: 16,
            fontFamily: '"Segoe UI", system-ui, sans-serif',
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ padding: "8px 18px", borderRadius: 12, backgroundColor: "#7c3aed", border: "4px solid #2d211b", color: "#fff", fontSize: 28, fontWeight: 900, whiteSpace: "nowrap" }}>
              ĐỐ BẠN?
            </div>
            <div style={{ fontSize: isPortrait ? 32 : 28, fontWeight: 900, color: "#2d211b" }}>
              {title || "BẠN CHỌN ĐÁP ÁN NÀO?"}
            </div>
          </div>
          {items.map((opt, idx) => {
            const appear = frame >= idx * 5 + 3;
            const isHighlight = idx === items.length - 1 && frame > 28;
            return (
              <div
                key={`qz-${idx}`}
                style={{
                  padding: "16px 22px",
                  borderRadius: 16,
                  backgroundColor: isHighlight ? "#fde047" : "#f8fafc",
                  border: "4px solid #2d211b",
                  boxShadow: "0 5px 0 #2d211b",
                  fontSize: 26,
                  fontWeight: 900,
                  color: "#2d211b",
                  opacity: appear ? 1 : 0.18,
                  transform: `scale(${isHighlight ? pulse : 1})`,
                }}
              >
                {isHighlight ? `★ ${opt}` : opt}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (type === "warning_stamp") {
    const slam = spring({ frame, fps, config: { damping: 10, stiffness: 280, mass: 0.65 } });
    const scale = interpolate(slam, [0, 1], [1.9, 1]);
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          zIndex: 30,
        }}
      >
        <div
          style={{
            transform: `scale(${scale}) rotate(-8deg)`,
            padding: isPortrait ? "26px 46px" : "24px 62px",
            borderRadius: 20,
            border: "10px solid #dc2626",
            backgroundColor: "rgba(255, 241, 242, 0.94)",
            boxShadow: "0 14px 36px rgba(0,0,0,0.45)",
            textAlign: "center",
            fontFamily: '"Segoe UI", system-ui, sans-serif',
          }}
        >
          <div style={{ fontSize: isPortrait ? 62 : 70, fontWeight: 900, color: "#dc2626", letterSpacing: 4, lineHeight: 1.05, textTransform: "uppercase" }}>
            {title || "CẢNH BÁO"}
          </div>
          {subtitle && (
            <div style={{ fontSize: isPortrait ? 28 : 26, fontWeight: 900, color: "#7f1d1d", marginTop: 8, textTransform: "uppercase" }}>
              {subtitle}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (type === "checklist_reveal") {
    const scale = interpolate(pop, [0, 1], [0.82, 1]);
    const rawItems = (subtitle || "Ý chính 1 | Ý chính 2 | Ý chính 3")
      .split(/\s*\|\s*|\s*;\s*/)
      .filter(Boolean)
      .slice(0, 4);
    const items = rawItems.length >= 1 ? rawItems : ["Điểm nhấn quan trọng"];
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(10, 14, 28, 0.56)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          zIndex: 28,
        }}
      >
        <div
          style={{
            width: isPortrait ? "86%" : 680,
            backgroundColor: "#fffaf0",
            border: "6px solid #2d211b",
            borderRadius: 24,
            padding: 32,
            boxShadow: "0 18px 44px rgba(0,0,0,0.55)",
            transform: `scale(${scale})`,
            display: "flex",
            flexDirection: "column",
            gap: 16,
            fontFamily: '"Segoe UI", system-ui, sans-serif',
          }}
        >
          <div style={{ fontSize: isPortrait ? 38 : 34, fontWeight: 900, color: "#2d211b", textTransform: "uppercase", textAlign: "center" }}>
            {title || "TÓM TẮT NHANH"}
          </div>
          {items.map((row, idx) => {
            const checked = frame >= idx * 8 + 4;
            return (
              <div
                key={`cl-${idx}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "14px 20px",
                  borderRadius: 16,
                  backgroundColor: checked ? "#dcfce7" : "#f1f5f9",
                  border: "4px solid #2d211b",
                  boxShadow: "0 4px 0 #2d211b",
                  opacity: checked ? 1 : 0.4,
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    backgroundColor: checked ? "#22c55e" : "#cbd5e1",
                    border: "4px solid #2d211b",
                    color: "#fff",
                    fontSize: 28,
                    fontWeight: 900,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {checked ? "✓" : ""}
                </div>
                <div style={{ fontSize: isPortrait ? 26 : 24, fontWeight: 800, color: "#2d211b" }}>
                  {row}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (type === "scale_zoom_card") {
    const scale = interpolate(pop, [0, 1], [0.7, 1]);
    const ringScale = 1 + ((frame % 36) / 36) * 0.35;
    const ringOpacity = interpolate(frame % 36, [0, 36], [0.55, 0]);
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(10, 14, 28, 0.56)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          zIndex: 28,
        }}
      >
        <div
          style={{
            position: "relative",
            width: isPortrait ? "82%" : 600,
            backgroundColor: "#fffaf0",
            border: "6px solid #2d211b",
            borderRadius: 28,
            padding: "40px 32px",
            boxShadow: "0 18px 44px rgba(0,0,0,0.55)",
            transform: `scale(${scale})`,
            textAlign: "center",
            fontFamily: '"Segoe UI", system-ui, sans-serif',
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: -12,
              borderRadius: 34,
              border: "5px solid #facc15",
              transform: `scale(${ringScale})`,
              opacity: ringOpacity,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              fontSize: isPortrait ? 78 : 88,
              fontWeight: 900,
              color: "#ef4444",
              WebkitTextStroke: "5px #2d211b",
              paintOrder: "stroke fill",
              lineHeight: 1.05,
            }}
          >
            {title || "1000x"}
          </div>
          <div style={{ marginTop: 14, fontSize: isPortrait ? 30 : 28, fontWeight: 900, color: "#2d211b", textTransform: "uppercase" }}>
            {subtitle || "CON SỐ GÂY SỐC"}
          </div>
        </div>
      </div>
    );
  }

  // rivet_pop / spark_burst: cartoon smoke puffs + yellow starburst sparks with black outlines
  const burstScale = interpolate(pop, [0, 1], [0.3, 1.05]);
  const smokeDrift = interpolate(frame, [0, 35], [0, -38], { extrapolateRight: "clamp" });
  const smokeOpacity = interpolate(frame, [0, 8, 35], [0, 1, 0.2], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 28,
      }}
    >
      <svg
        width="340"
        height="340"
        viewBox="0 0 340 340"
        style={{
          transform: `scale(${burstScale}) translateY(${smokeDrift}px)`,
          opacity: smokeOpacity,
        }}
      >
        {/* Cartoon starburst */}
        <polygon
          points="170,22 198,112 292,86 226,158 312,210 212,218 228,312 162,238 92,306 112,214 20,196 108,148 54,70 144,108"
          fill="#facc15"
          stroke="#1f1a18"
          strokeWidth="8"
          strokeLinejoin="round"
        />
        {/* Cartoon white smoke puffs */}
        <circle cx="115" cy="115" r="32" fill="#ffffff" stroke="#1f1a18" strokeWidth="6" />
        <circle cx="222" cy="128" r="28" fill="#ffffff" stroke="#1f1a18" strokeWidth="6" />
        <circle cx="168" cy="92" r="36" fill="#ffffff" stroke="#1f1a18" strokeWidth="6" />
      </svg>
    </div>
  );
};
