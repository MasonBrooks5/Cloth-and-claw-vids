import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { CityMap } from "./CityMap";
import { HeaterHud } from "./HeaterHud";
import { HeaterWarning, PinLabels, RouteCard } from "./MapOverlay";
import { SurvivedPanel } from "./SurvivedPanel";
import { T } from "./timeline";

const a = (f: string) => staticFile(`audio/taco-run/${f}`);

/** Gate by absolute frame (children read absolute frame numbers). */
const Between: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  return frame >= from && frame < to ? <>{children}</> : null;
};

const Soundtrack: React.FC = () => (
  <>
    <Sequence from={T.vo1} name="VO 1 hook" layout="none">
      <Audio src={a("vo1.mp3")} />
    </Sequence>
    <Sequence from={T.vo2} name="VO 2 objective" layout="none">
      <Audio src={a("vo2.mp3")} />
    </Sequence>
    <Sequence from={T.vo3} name="VO 3 twist" layout="none">
      <Audio src={a("vo3.mp3")} />
    </Sequence>
    <Sequence from={T.vo4} name="VO 4 payoff" layout="none">
      <Audio src={a("vo4.mp3")} />
    </Sequence>
    {[0, T.hudStart - 4, T.hudEnd - 12].map((f) => (
      <Sequence key={`w${f}`} from={f} name="Whoosh" layout="none">
        <Audio src={a("whoosh.wav")} volume={0.35} />
      </Sequence>
    ))}
    <Sequence from={T.heaterDies} name="Heater blip" layout="none">
      <Audio src={a("blip.wav")} volume={0.5} />
    </Sequence>
    {[0, 6, 12].map((d) => (
      <Sequence key={`b${d}`} from={T.eliminate + d} name="Flash blip" layout="none">
        <Audio src={a("blip.wav")} volume={0.35} />
      </Sequence>
    ))}
    {[0, 3].map((d) => (
      <Sequence key={`d${d}`} from={T.eliminate + 22 + d} name="Drop" layout="none">
        <Audio src={a("drop.wav")} volume={0.6} />
      </Sequence>
    ))}
    <Sequence from={T.arrive} name="Arrival chime" layout="none">
      <Audio src={a("chime.wav")} volume={0.45} />
    </Sequence>
  </>
);

export const TacoRunMission: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #18203A 0%, #0A0D18 75%)" }}>
      {/* 3D map is skipped while the HUD fully covers it (saves render time). */}
      <Between from={0} to={T.hudStart + 13}>
        <CityMap />
        <PinLabels />
        <RouteCard />
        <Between from={372} to={T.hudStart + 13}>
          <HeaterWarning />
        </Between>
      </Between>
      <Between from={T.hudEnd - 13} to={T.end}>
        <CityMap />
        <PinLabels />
        <RouteCard />
      </Between>
      <Between from={T.hudStart} to={T.hudEnd + 1}>
        <HeaterHud />
      </Between>
      <Between from={T.arrive} to={T.end}>
        <SurvivedPanel />
      </Between>
      <Soundtrack />
    </AbsoluteFill>
  );
};
