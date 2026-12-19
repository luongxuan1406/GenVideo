import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const splitWordPopChunks = (text: string): string[] => {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const words = clean.split(" ");
  if (words.length <= 1) {
    // Japanese/Chinese without spaces: split into 4-5 char chunks
    const out: string[] = [];
    for (let i = 0; i < clean.length; i += 5) {
      out.push(clean.slice(i, i + 5));
    }
    return out;
  }
  const chunks: string[] = [];
  let i = 0;
  while (i < words.length) {
    const w = words[i];
    if (w.length >= 10 || /[\d?!%]/.test(w)) {
      chunks.push(w);
      i += 1;
    } else if (i + 2 < words.length && `${w} ${words[i + 1]} ${words[i + 2]}`.length <= 16) {
      chunks.push(`${w} ${words[i + 1]} ${words[i + 2]}`);
      i += 3;
    } else if (i + 1 < words.length) {
      chunks.push(`${w} ${words[i + 1]}`);
      i += 2;
    } else {
      chunks.push(w);
      i += 1;
    }
  }
  return chunks;
};

export const WordPopCaptions: React.FC<{
  text: string;
  durationInFrames: number;
  isPortrait: boolean;
}> = ({ text, durationInFrames, isPortrait }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const chunks = splitWordPopChunks(text);
  if (chunks.length === 0) return null;

  const framesPerChunk = Math.max(8, durationInFrames / chunks.length);
  const chunkIdx = Math.min(chunks.length - 1, Math.floor(frame / framesPerChunk));
  const localFrame = frame - chunkIdx * framesPerChunk;

  const pop = spring({
    frame: Math.max(0, localFrame),
    fps,
    config: { damping: 14, stiffness: 310, mass: 0.5 },
  });
  const scale = interpolate(pop, [0, 1], [0.9, 1]);

  const activeText = chunks[chunkIdx];
  const isHighlight = /[\d?!%]/.test(activeText);

  return (
    <div
      style={{
        position: "absolute",
        bottom: isPortrait ? "15.5%" : "7.5%",
        left: isPortrait ? 40 : 120,
        right: isPortrait ? 40 : 120,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 26,
      }}
    >
      <div
        style={{
          transform: `scale(${scale})`,
          color: isHighlight ? "#ffd84a" : "#ffffff",
          fontSize: isPortrait ? 58 : 54,
          fontWeight: 900,
          fontFamily: '"Nunito", "Baloo 2", "Segoe UI", system-ui, sans-serif',
          textAlign: "center",
          lineHeight: 1.15,
          whiteSpace: "nowrap",
          WebkitTextStroke: isPortrait ? "12px #110d0a" : "10px #110d0a",
          paintOrder: "stroke fill",
          textShadow: "0 6px 14px rgba(0,0,0,0.72)",
          maxWidth: isPortrait ? 980 : 1560,
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {activeText}
      </div>
    </div>
  );
};
