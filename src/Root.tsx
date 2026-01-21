import "./index.css";
import { Composition } from "remotion";
import { HelloWorld, myCompSchema } from "./HelloWorld";
import { Logo, myCompSchema2 } from "./HelloWorld/Logo";
import { ObjectShow, objectShowSchema, calculateObjectShowMetadata } from "./ObjectShow";
import {
  ObjectShows,
  objectShowsSchema,
  calculateObjectShowsMetadata,
} from "./ObjectShows";
import {
  ObjectMarch,
  objectMarchSchema,
  calculateObjectMarchMetadata,
} from "./ObjectMarch";

// Each <Composition> is an entry in the sidebar!

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        // You can take the "id" to render a video:
        // npx remotion render HelloWorld
        id="HelloWorld"
        component={HelloWorld}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        // You can override these props for each render:
        // https://www.remotion.dev/docs/parametrized-rendering
        schema={myCompSchema}
        defaultProps={{
          titleText: "Welcome to Remotion",
          titleColor: "#000000",
          logoColor1: "#91EAE4",
          logoColor2: "#86A8E7",
        }}
      />

      {/* Mount any React component to make it show up in the sidebar and work on it individually! */}
      <Composition
        id="OnlyLogo"
        component={Logo}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        schema={myCompSchema2}
        defaultProps={{
          logoColor1: "#91dAE2" as const,
          logoColor2: "#86A8E7" as const,
        }}
      />

      <Composition
        id="ObjectShow"
        component={ObjectShow}
        calculateMetadata={calculateObjectShowMetadata}
        durationInFrames={360}
        fps={30}
        width={1920}
        height={1080}
        schema={objectShowSchema}
        defaultProps={{
          image: "01.10x.gif",
          style: "pixel",
          text: "Sea Star",
          tts: "01.tts.wav",
          audio: "01.audio.mp3",
          bg: "#090b0f",
        }}
      />

      <Composition
        id="ObjectShows"
        component={ObjectShows}
        calculateMetadata={calculateObjectShowsMetadata}
        durationInFrames={360}
        fps={30}
        width={1920}
        height={1080}
        schema={objectShowsSchema}
        defaultProps={{
          rootDir: "",
          names: ["Sea Star"],
          style: "pixel",
          bg: "#090b0f",
        }}
      />

      <Composition
        id="ObjectMarch"
        component={ObjectMarch}
        calculateMetadata={calculateObjectMarchMetadata}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        schema={objectMarchSchema}
        defaultProps={{
          rootDir: "",
          names: ["Sea Star"],
          style: "pixel",
          bg: "#090b0f",
          bgMusic: "01.audio.mp3",
        }}
      />
    </>
  );
};
