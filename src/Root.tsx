import { Composition } from "remotion";
import { ClothAndClaw } from "./scene/ClothAndClaw";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ClothAndClaw"
      component={ClothAndClaw}
      durationInFrames={360}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
