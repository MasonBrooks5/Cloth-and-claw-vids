import { Composition, Folder } from "remotion";
import { ClothAndClaw } from "./compositions/claymation-night-shift/ClothAndClaw";
import { TacoRunMission } from "./compositions/taco-run-mission/TacoRunMission";
import { PenguinsBuiltDifferent } from "./compositions/penguins-built-different/PenguinsBuiltDifferent";
import { ClothAndClawBarnaby } from "./compositions/cloth-and-claw-barnaby/Barnaby";
import { StudioCheck } from "./compositions/_studio-check/StudioCheck";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ClothAndClaw"
        component={ClothAndClaw}
        durationInFrames={360}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TacoRunMission"
        component={TacoRunMission}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PenguinsBuiltDifferent"
        component={PenguinsBuiltDifferent}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ClothAndClawBarnaby"
        component={ClothAndClawBarnaby}
        durationInFrames={720}
        fps={30}
        width={1080}
        height={1920}
      />
      <Folder name="Utilities">
        <Composition
          id="StudioCheck"
          component={StudioCheck}
          durationInFrames={60}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
    </>
  );
};
