import React from "react";
import { CalculateMetadataFunction, Composition } from "remotion";
import { MainVideo } from "./MainVideo";
import { Thumbnail, ThumbnailProps } from "./Thumbnail";
import { ProjectData } from "./types";
import defaultProject from "./project.json";

const calculateMetadata: CalculateMetadataFunction<ProjectData> = ({
  props,
}) => {
  const sum = props.shots.reduce((acc, s) => acc + s.durationInFrames, 0);
  return {
    durationInFrames: Math.max(1, sum),
    fps: props.fps || 30,
    width: props.width || 1920,
    height: props.height || 1080,
  };
};

export const RemotionRoot: React.FC = () => {
  const project = defaultProject as ProjectData;
  const totalFrames = Math.max(
    1,
    project.shots.reduce((acc, s) => acc + s.durationInFrames, 0)
  );

  const defaultThumb: ThumbnailProps = {
    headline: project.title || "WHAT IF?",
    subheadline: "衝撃の真実",
    badgeText: "NEW VIDEO",
    background: project.shots[0]?.background || "dark_studio",
    pose: "shock",
    expression: "shocked",
    prop: project.shots[0]?.prop || "lightbulb",
  };

  return (
    <>
      <Composition
        id="MainVideo"
        component={MainVideo}
        durationInFrames={totalFrames}
        fps={project.fps || 30}
        width={project.width || 1920}
        height={project.height || 1080}
        defaultProps={project}
        calculateMetadata={calculateMetadata}
      />
      <Composition
        id="Thumbnail"
        component={Thumbnail}
        durationInFrames={1}
        fps={30}
        width={1280}
        height={720}
        defaultProps={defaultThumb}
        calculateMetadata={({ props }) => {
          const p = props as ThumbnailProps & { width?: number; height?: number };
          return {
            durationInFrames: 1,
            fps: 30,
            width: p.width || 1280,
            height: p.height || 720,
          };
        }}
      />
    </>
  );
};
