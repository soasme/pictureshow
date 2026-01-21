import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  CalculateMetadataFunction,
} from "remotion";
import { Gif } from "@remotion/gif";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";

const isRemoteSrc = (src: string) => {
  return src.startsWith("http://") || src.startsWith("https://");
};

const getMediaSrc = (src: string) => {
  if (isRemoteSrc(src)) {
    return src;
  }
  return staticFile(src);
};

const isGif = (src: string) => {
  return src.toLowerCase().endsWith(".gif");
};

const normalizeRootDir = (rootDir: string) => {
  if (!rootDir) {
    return "";
  }
  return rootDir.endsWith("/") ? rootDir : `${rootDir}/`;
};

const padIndex = (index: number) => {
  return String(index + 1).padStart(2, "0");
};

const getGifSrc = (rootDir: string, baseName: string) => {
  const base = normalizeRootDir(rootDir);
  return `${base}${baseName}.10x.gif`;
};

const ENTER_FRAMES = 120;
const HOLD_FRAMES = 60;
const EXIT_FRAMES = 120;
const ITEM_FRAMES = ENTER_FRAMES + HOLD_FRAMES + EXIT_FRAMES;
const BATCH_OFFSET = ENTER_FRAMES + HOLD_FRAMES;

export const objectMarchSchema = z.object({
  rootDir: z.string(),
  names: z.array(z.string()),
  bg: zColor().default("#000000"),
  style: z.enum(["pixel", "normal"]).default("normal"),
  bgMusic: z.string().optional(),
});

type ObjectMarchProps = z.infer<typeof objectMarchSchema>;

const getTotalDurationInFrames = (count: number) => {
  const batchCount = Math.ceil(count / 2);
  if (batchCount === 0) {
    return 1;
  }
  return (batchCount - 1) * BATCH_OFFSET + ITEM_FRAMES;
};

export const calculateObjectMarchMetadata: CalculateMetadataFunction<
  ObjectMarchProps
> = ({ props }) => {
  return {
    durationInFrames: getTotalDurationInFrames(props.names.length),
    fps: 30,
    props,
  };
};

export const ObjectMarch: React.FC<ObjectMarchProps> = ({
  rootDir,
  names,
  bg,
  style = "normal",
  bgMusic,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const imageSize = 500;

  const centerX = width / 2 - imageSize / 2;
  const rightOutsideX = width + imageSize;
  const leftOutsideX = -imageSize;

  const topY = height * 0.25 - imageSize / 2;
  const bottomY = height * 0.75 - imageSize / 2;

  const totalDuration = getTotalDurationInFrames(names.length);
  const base = normalizeRootDir(rootDir);

  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      {bgMusic && (
        <Audio
          src={getMediaSrc(bgMusic)}
          loop
          startFrom={0}
          endAt={totalDuration}
        />
      )}

      {names.map((name, index) => {
        const baseName = padIndex(index);
        const image = getGifSrc(base, baseName);
        const batchIndex = Math.floor(index / 2);
        const batchStart = batchIndex * BATCH_OFFSET;
        const localFrame = frame - batchStart;

        if (localFrame < 0 || localFrame > ITEM_FRAMES) {
          return null;
        }

        let x = centerX;
        if (localFrame < ENTER_FRAMES) {
          x = interpolate(localFrame, [0, ENTER_FRAMES], [rightOutsideX, centerX], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
        } else if (localFrame >= ENTER_FRAMES + HOLD_FRAMES) {
          x = interpolate(
            localFrame,
            [ENTER_FRAMES + HOLD_FRAMES, ITEM_FRAMES],
            [centerX, leftOutsideX],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }
          );
        }

        const y = index % 2 === 0 ? topY : bottomY;
        const imageStyle: React.CSSProperties = {
          position: "absolute",
          left: x,
          top: y,
          width: imageSize,
          height: imageSize,
          objectFit: "contain",
          ...(style === "pixel" && {
            imageRendering: "pixelated",
            WebkitImageRendering: "pixelated",
          }),
        };

        return isGif(image) ? (
          <Gif key={`${index}-${name}`} src={getMediaSrc(image)} style={imageStyle} />
        ) : (
          <Img key={`${index}-${name}`} src={getMediaSrc(image)} style={imageStyle} />
        );
      })}
    </AbsoluteFill>
  );
};
