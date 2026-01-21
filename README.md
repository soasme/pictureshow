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

## Docs

Get started with Remotion by reading the [fundamentals page](https://www.remotion.dev/docs/the-fundamentals).

## Help

We provide help on our [Discord server](https://discord.gg/6VzzNDwUwV).

## Issues

Found an issue with Remotion? [File an issue here](https://github.com/remotion-dev/remotion/issues/new).

## License

Note that for some entities a company license is needed. [Read the terms here](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
