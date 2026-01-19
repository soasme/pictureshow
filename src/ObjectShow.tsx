import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  CalculateMetadataFunction,
} from "remotion";
import { Gif } from "@remotion/gif";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";
import { getAudioDurationInSeconds } from "@remotion/media-utils";

const pixeledFont = staticFile("Pixeled.ttf");

const fontFace = new FontFace("Pixeled", `url(${pixeledFont})`);
fontFace.load().then(() => {
  document.fonts.add(fontFace);
});

export const objectShowSchema = z.object({
  image: z.string(),
  text: z.string(),
  tts: z.string().optional(),
  audio: z.string().optional(),
  bg: zColor().default("#000000"),
  style: z.enum(["pixel", "normal"]).default("normal"),
  phase1Duration: z.number().optional(),
  phase2Duration: z.number().optional(),
  phase3Duration: z.number().optional(),
});

type ObjectShowProps = z.infer<typeof objectShowSchema>;

const getMediaSrc = (src: string) => {
  if (src.startsWith("http://") || src.startsWith("https://")) {
    return src;
  }
  return staticFile(src);
};

const isGif = (src: string) => {
  return src.toLowerCase().endsWith(".gif");
};

export const calculateObjectShowMetadata: CalculateMetadataFunction<
  ObjectShowProps
> = async ({ props }) => {
  const fps = 30;
  const padSeconds = 0.2;
  const defaultSeconds = 4;

  let audioDuration = defaultSeconds;
  let ttsDuration = defaultSeconds;

  if (props.audio) {
    try {
      audioDuration =
        (await getAudioDurationInSeconds(getMediaSrc(props.audio))) +
        padSeconds;
    } catch {
      audioDuration = defaultSeconds;
    }
  }

  if (props.tts) {
    try {
      ttsDuration =
        (await getAudioDurationInSeconds(getMediaSrc(props.tts))) + padSeconds;
    } catch {
      ttsDuration = defaultSeconds;
    }
  }

  const phase1Duration = Math.ceil(audioDuration * fps);
  const phase2Duration = Math.ceil(ttsDuration * fps);
  const phase3Duration = Math.ceil(audioDuration * fps);

  const totalDuration = phase1Duration + phase2Duration + phase3Duration;

  return {
    durationInFrames: totalDuration,
    fps,
    props: {
      ...props,
      phase1Duration,
      phase2Duration,
      phase3Duration,
    },
  };
};

export const ObjectShow: React.FC<ObjectShowProps> = ({
  image,
  text,
  tts,
  audio,
  bg,
  style = "normal",
  phase1Duration = 120,
  phase2Duration = 120,
  phase3Duration = 120,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const imageSize = 700;
  const centerX = width / 2 - imageSize / 2;
  const centerY = height / 2 - imageSize / 2 + 50; // slightly below center

  const phase2Start = phase1Duration;
  const phase3Start = phase1Duration + phase2Duration;
  const totalDuration = phase1Duration + phase2Duration + phase3Duration;

  // Phase 1: Image enters from right to center
  const enterProgress = interpolate(frame, [0, phase1Duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const enterX = interpolate(enterProgress, [0, 1], [width, centerX]);

  // Phase 3: Image exits from center to left
  const exitProgress = interpolate(
    frame,
    [phase3Start, totalDuration],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const exitX = interpolate(exitProgress, [0, 1], [centerX, -imageSize]);

  // Determine current X position based on phase
  let imageX: number;
  if (frame < phase1Duration) {
    imageX = enterX;
  } else if (frame < phase3Start) {
    imageX = centerX;
  } else {
    imageX = exitX;
  }

  // Text opacity during phase 2
  const textOpacity = interpolate(
    frame,
    [phase2Start, phase2Start + 10, phase3Start - 10, phase3Start],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const imageSrc = getMediaSrc(image);
  const isGifImage = isGif(image);

  const imageStyle: React.CSSProperties = {
    position: "absolute",
    left: imageX,
    top: centerY,
    width: imageSize,
    height: imageSize,
    objectFit: "contain",
    ...(style === "pixel" && {
      imageRendering: "pixelated",
      WebkitImageRendering: "pixelated",
    }),
  };

  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      {/* Phase 1: Play audio during entrance */}
      {audio && (
        <Sequence from={0} durationInFrames={phase1Duration}>
          <Audio src={getMediaSrc(audio)} />
        </Sequence>
      )}

      {/* Phase 2: Play TTS */}
      {tts && (
        <Sequence from={phase2Start} durationInFrames={phase2Duration}>
          <Audio src={getMediaSrc(tts)} />
        </Sequence>
      )}

      {/* Phase 3: Play audio during exit */}
      {audio && (
        <Sequence from={phase3Start}>
          <Audio src={getMediaSrc(audio)} />
        </Sequence>
      )}

      {/* Image */}
      {isGifImage ? (
        <Gif src={imageSrc} style={imageStyle} />
      ) : (
        <Img src={imageSrc} style={imageStyle} />
      )}

      {/* Text displayed during phase 2 */}
      <div
        style={{
          position: "absolute",
          top: 100,
          left: 0,
          right: 0,
          textAlign: "center",
          color: "white",
          fontSize: 110,
          fontWeight: "bold",
          fontFamily: "Pixeled",
          opacity: textOpacity,
          textShadow: "2px 2px 8px rgba(0, 0, 0, 0.8)",
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};
