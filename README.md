# Remotion video

<p align="center">
  <a href="https://github.com/remotion-dev/logo">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-dark.apng">
      <img alt="Animated Remotion Logo" src="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-light.gif">
    </picture>
  </a>
</p>

Welcome to your Remotion project!

## Commands

**Install Dependencies**

```console
pnpm i
```

**Start Preview**

```console
pnpm run dev
```

**Render video**

```console
pnpm exec remotion render ObjectMarch /tmp/objectshows.mp4 --props '{ "rootDir": "http://localhost:8000/pictureshow/sea-animal-speed/", "names": [ "Starfish, 1 km/h", "Seahorse, 2 km/h", "Pufferfish, 3 km/h", "Jellyfish, 8 km/h", "Crab, 10 km/h", "Sea turtle, 35 km/h", "Penguin, 36 km/h", "Octopus, 40 km/h", "Shark, 50 km/h", "Dolphin, 60 km/h", "Swordfish, 97 km/h", "Sailfish, 110 km/h" ], "style": "pixel", "bg": "#090b0f", "bgMusic": "https://cdn1.suno.ai/3c946e1d-f814-49f5-9a62-c0f4399832ba.mp3" }'
```

**Upgrade Remotion**

```console
pnpm exec remotion upgrade
```

## Workflow

1. Create pixel animations in a dedicated pixel tool (for example: piskelapp.com, Pixelorama, Aseprite, pixellab.ai, or Photopea). Export each animation as `01.gif`, `02.gif`, and so on.
2. Upscale the GIFs:
   ```console
   pnpm upscale-gif /path/to/dir --upscale 1000
   ```
   This produces `01.10x.gif`, `02.10x.gif`, and so on.
3. Compose audio in BeepBox. Use chiptune waveforms at 120 BPM; one section is sufficient. Save as `01.audio.mp3`, `02.audio.mp3`, and so on.
4. Generate TTS audio (for example via https://huggingface.co/spaces/ResembleAI/Chatterbox). Save as `01.tts.wav`, `02.tts.wav`, and so on.
5. Generate background music in Suno using:
   ```
   Chiptune instrumental loop in classic handheld style, 115 BPM, Bright square waves carry a bouncy, singable lead; tight arpeggiated triads outline the harmony, Simple pulse-channel bass walks underneath with a light, syncopated noise-channel backbeat, Designed as a short, looping overworld theme with a quick, hopeful energy arc and clear 4-bar phrases
   ```
6. Prepare a JSON configuration, for example:
   ```json
   {
     "rootDir": "http://localhost:8000/pictureshow/sea-animal-speed/",
     "names": [
       "Starfish, 1 km/h",
       "Seahorse, 2 km/h",
       "Pufferfish, 3 km/h",
       "Jellyfish, 8 km/h",
       "Crab, 10 km/h",
       "Sea turtle, 35 km/h",
       "Penguin, 36 km/h",
       "Octopus, 40 km/h",
       "Shark, 50 km/h",
       "Dolphin, 60 km/h",
       "Swordfish, 97 km/h",
       "Sailfish, 110 km/h"
     ],
     "style": "pixel",
     "bg": "#090b0f",
     "bgMusic": "https://cdn1.suno.ai/3c946e1d-f814-49f5-9a62-c0f4399832ba.mp3"
   }
   ```
7. Render with Remotion:
   ```console
   pnpm exec remotion render ObjectShows --props ''
   pnpm exec remotion render ObjectMarch --props ''
   ```
   Alternatively, render from the Remotion UI via `pnpm run dev`.

## Docs

Get started with Remotion by reading the [fundamentals page](https://www.remotion.dev/docs/the-fundamentals).

## Help

We provide help on our [Discord server](https://discord.gg/6VzzNDwUwV).

## Issues

Found an issue with Remotion? [File an issue here](https://github.com/remotion-dev/remotion/issues/new).

## License

Note that for some entities a company license is needed. [Read the terms here](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
