import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { BackgroundType, ExpressionType, PoseType, PropType } from "./types";
import { SceneBackground } from "./components/Backgrounds";
import { StickFigure } from "./components/StickFigure";
import { SceneProp } from "./components/PropsAndEffects";

export type ThumbnailProps = {
  headline: string;
  subheadline?: string;
  badgeText?: string;
  background: BackgroundType;
  pose: PoseType;
  expression: ExpressionType;
  prop: PropType;
  accentColor?: string;
};

export const Thumbnail: React.FC<ThumbnailProps> = ({
  headline,
  subheadline,
  badgeText,
  background,
  pose,
  expression,
  prop,
  accentColor = "#243354",
}) => {
  const { width, height } = useVideoConfig();
  const isPortrait = height > width;

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617" }}>
      <SceneBackground type={background} />

      {/* Dramatic dark vignette for text contrast */}
      <AbsoluteFill
        style={{
          background: isPortrait
            ? "linear-gradient(180deg, rgba(2,6,23,0.82) 0%, rgba(2,6,23,0.18) 55%, rgba(2,6,23,0.7) 100%)"
            : "linear-gradient(90deg, rgba(2,6,23,0.88) 0%, rgba(2,6,23,0.55) 48%, rgba(2,6,23,0.12) 100%)",
        }}
      />

      {/* Optional Prop */}
      <div
        style={{
          position: "absolute",
          right: isPortrait ? 40 : 400,
          bottom: isPortrait ? 380 : 40,
          transform: "scale(0.95)",
        }}
      >
        <SceneProp type={prop} isPortrait={false} />
      </div>

      {/* Main Samurai Character */}
      <div
        style={{
          position: "absolute",
          right: isPortrait ? "50%" : 55,
          bottom: isPortrait ? 60 : -15,
          transform: isPortrait ? "translateX(50%)" : "none",
        }}
      >
        <StickFigure
          pose={pose}
          expression={expression}
          accentColor={accentColor}
          scale={isPortrait ? 1.25 : 1.15}
        />
      </div>

      {/* High-CTR Headline Block */}
      <div
        style={{
          position: "absolute",
          top: isPortrait ? 90 : 75,
          left: isPortrait ? 56 : 64,
          right: isPortrait ? 56 : 470,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        {badgeText && (
          <div
            style={{
              alignSelf: "flex-start",
              backgroundColor: "#ef4444",
              color: "#ffffff",
              padding: "10px 26px",
              borderRadius: 12,
              fontSize: isPortrait ? 34 : 30,
              fontWeight: 900,
              fontFamily: '"Noto Sans JP", "Segoe UI", sans-serif',
              boxShadow: "0 8px 20px rgba(0,0,0,0.45)",
              border: "3px solid #ffffff",
            }}
          >
            {badgeText}
          </div>
        )}

        <div
          style={{
            color: "#facc15",
            fontSize: isPortrait ? 86 : 82,
            fontWeight: 900,
            lineHeight: 1.12,
            fontFamily: '"Noto Sans JP", "Segoe UI", sans-serif',
            textShadow:
              "4px 4px 0 #000000, -3px -3px 0 #000000, 3px -3px 0 #000000, -3px 3px 0 #000000, 0 10px 24px rgba(0,0,0,0.7)",
          }}
        >
          {headline}
        </div>

        {subheadline && (
          <div
            style={{
              alignSelf: "flex-start",
              backgroundColor: "rgba(255, 255, 255, 0.95)",
              color: "#0f172a",
              padding: "12px 26px",
              borderRadius: 12,
              fontSize: isPortrait ? 38 : 34,
              fontWeight: 900,
              fontFamily: '"Noto Sans JP", "Segoe UI", sans-serif',
              boxShadow: "0 8px 20px rgba(0,0,0,0.4)",
            }}
          >
            {subheadline}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
