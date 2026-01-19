import { AbsoluteFill, Sequence, CalculateMetadataFunction, staticFile } from "remotion";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { ObjectShow } from "./ObjectShow";

const isRemoteSrc = (src: string) => {
  return src.startsWith("http://") || src.startsWith("https://");
};

const getMediaSrc = (src: string) => {
  if (isRemoteSrc(src)) {
    return src;
  }
  return staticFile(src);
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

const getPhaseDurations = async (audio: string, tts: string) => {
  const fps = 30;
  const padSeconds = 0.2;
  const defaultSeconds = 4;

  let audioDuration = defaultSeconds;
  let ttsDuration = defaultSeconds;

  try {
    audioDuration =
      (await getAudioDurationInSeconds(getMediaSrc(audio))) + padSeconds;
  } catch {
    audioDuration = defaultSeconds;
  }

  try {
    ttsDuration = (await getAudioDurationInSeconds(getMediaSrc(tts))) + padSeconds;
  } catch {
    ttsDuration = defaultSeconds;
  }

  const phase1Duration = Math.ceil(audioDuration * fps);
  const phase2Duration = Math.ceil(ttsDuration * fps);
  const phase3Duration = Math.ceil(audioDuration * fps);

  return {
    fps,
    phase1Duration,
    phase2Duration,
    phase3Duration,
  };
};

const objectShowItemSchema = z.object({
  image: z.string(),
  text: z.string(),
  tts: z.string(),
  audio: z.string(),
  phase1Duration: z.number(),
  phase2Duration: z.number(),
  phase3Duration: z.number(),
});

export const objectShowsSchema = z.object({
  rootDir: z.string(),
  names: z.array(z.string()),
  bg: zColor().default("#000000"),
  style: z.enum(["pixel", "normal"]).default("normal"),
  items: z.array(objectShowItemSchema).optional(),
});

type ObjectShowsProps = z.infer<typeof objectShowsSchema>;

export const calculateObjectShowsMetadata: CalculateMetadataFunction<
  ObjectShowsProps
> = async ({ props }) => {
  const base = normalizeRootDir(props.rootDir);
  const items = await Promise.all(
    props.names.map(async (name, index) => {
      const baseName = padIndex(index);
      const audio = `${base}${baseName}.audio.mp3`;
      const tts = `${base}${baseName}.tts.wav`;
      const image = getGifSrc(base, baseName);
      const { phase1Duration, phase2Duration, phase3Duration } =
        await getPhaseDurations(audio, tts);

      return {
        image,
        text: name,
        tts,
        audio,
        phase1Duration,
        phase2Duration,
        phase3Duration,
      };
    })
  );

  const durationInFrames = items.reduce((total, item) => {
    return total + item.phase1Duration + item.phase2Duration + item.phase3Duration;
  }, 0);

  return {
    durationInFrames,
    fps: 30,
    props: {
      ...props,
      items,
    },
  };
};

export const ObjectShows: React.FC<ObjectShowsProps> = ({
  rootDir,
  names,
  bg,
  style,
  items,
}) => {
  const base = normalizeRootDir(rootDir);
  const fallbackItems =
    items ??
    names.map((name, index) => ({
      image: `${base}${padIndex(index)}.10x.gif`,
      text: name,
      tts: `${base}${padIndex(index)}.tts.wav`,
      audio: `${base}${padIndex(index)}.audio.mp3`,
      phase1Duration: 120,
      phase2Duration: 120,
      phase3Duration: 120,
    }));

  let currentFrame = 0;

  return (
    <AbsoluteFill>
      {fallbackItems.map((item, index) => {
        const duration =
          item.phase1Duration + item.phase2Duration + item.phase3Duration;
        const from = currentFrame;
        currentFrame += duration;

        return (
          <Sequence key={`${index}-${item.text}`} from={from} durationInFrames={duration}>
            <ObjectShow
              image={item.image}
              text={item.text}
              tts={item.tts}
              audio={item.audio}
              bg={bg}
              style={style}
              phase1Duration={item.phase1Duration}
              phase2Duration={item.phase2Duration}
              phase3Duration={item.phase3Duration}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
