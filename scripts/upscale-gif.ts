#!/usr/bin/env npx ts-node

import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

function parseArgs(): { input: string; scale: number } {
  const args = process.argv.slice(2);
  let input = "";
  let scale = 100;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--upscale" && args[i + 1]) {
      scale = parseInt(args[i + 1], 10);
      i++;
    } else if (!args[i].startsWith("--")) {
      input = args[i];
    }
  }

  if (!input) {
    console.error("Usage: pnpm upscale-gif <file-or-directory> --upscale <percentage>");
    console.error("Example: pnpm upscale-gif image.gif --upscale 200");
    console.error("         pnpm upscale-gif ./gifs --upscale 300");
    process.exit(1);
  }

  if (isNaN(scale) || scale < 100) {
    console.error("Error: --upscale must be a number >= 100");
    process.exit(1);
  }

  return { input, scale };
}

function getGifFiles(inputPath: string): string[] {
  const stat = fs.statSync(inputPath);

  if (stat.isFile()) {
    if (inputPath.toLowerCase().endsWith(".gif")) {
      return [inputPath];
    }
    console.error("Error: Input file is not a GIF");
    process.exit(1);
  }

  if (stat.isDirectory()) {
    const files = fs.readdirSync(inputPath);
    // Skip already upscaled files (e.g., image.2x.gif, image.10x.gif) and dot files
    const upscaledPattern = /\.\d+x\.gif$/i;
    return files
      .filter((f) => f.toLowerCase().endsWith(".gif") && !upscaledPattern.test(f) && !f.startsWith("."))
      .map((f) => path.join(inputPath, f));
  }

  return [];
}

function upscaleGif(inputFile: string, scale: number): void {
  const scaleMultiplier = scale / 100;
  const ext = path.extname(inputFile);
  const baseName = inputFile.slice(0, -ext.length);
  const outputFile = `${baseName}.${scale / 100}x.gif`;

  // Check if ffmpeg is available
  try {
    execSync("which ffmpeg", { stdio: "ignore" });
  } catch {
    console.error("Error: ffmpeg is not installed. Please install ffmpeg first.");
    process.exit(1);
  }

  console.log(`Upscaling ${inputFile} to ${scale}% (${scaleMultiplier}x)...`);

  // Use ffmpeg to upscale the GIF without smoothing
  // flags=neighbor uses nearest-neighbor interpolation (no smoothing)
  // split creates two streams, palettegen generates palette preserving transparency,
  // paletteuse applies the palette
  const command = `ffmpeg -y -i "${inputFile}" -filter_complex "[0:v]scale=iw*${scaleMultiplier}:ih*${scaleMultiplier}:flags=neighbor,split[v0][v1];[v0]palettegen=reserve_transparent=on[p];[v1][p]paletteuse" "${outputFile}"`;

  try {
    execSync(command, { stdio: "inherit" });
    console.log(`Created: ${outputFile}`);
  } catch (error) {
    console.error(`Failed to upscale ${inputFile}`);
    throw error;
  }
}

function main() {
  const { input, scale } = parseArgs();
  const resolvedPath = path.resolve(input);

  if (!fs.existsSync(resolvedPath)) {
    console.error(`Error: ${input} does not exist`);
    process.exit(1);
  }

  const gifFiles = getGifFiles(resolvedPath);

  if (gifFiles.length === 0) {
    console.error("No GIF files found");
    process.exit(1);
  }

  console.log(`Found ${gifFiles.length} GIF file(s)`);
  console.log(`Scale: ${scale}% (${scale / 100}x)`);
  console.log("");

  for (const file of gifFiles) {
    upscaleGif(file, scale);
  }

  console.log("");
  console.log("Done!");
}

main();
