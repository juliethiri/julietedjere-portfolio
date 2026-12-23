// Renders the mark in public/favicon.svg into the PNG icons that browsers,
// search results and phone home screens ask for. Run with: npm run generate:icons
import console from 'node:console';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const markPath = path.join(root, 'public/favicon.svg');
const iconDirectory = path.join(root, 'public/icons');
const ink = '#14110f';

const sizes = [48, 96, 192, 512];

async function renderMark(size) {
  const mark = await readFile(markPath);
  return sharp(mark, { density: 384 }).resize(size, size).png().toBuffer();
}

async function main() {
  await mkdir(iconDirectory, { recursive: true });

  for (const size of sizes) {
    const buffer = await renderMark(size);
    const target = path.join(iconDirectory, `icon-${size}.png`);
    await sharp(buffer).toFile(target);
    console.log(`wrote ${path.relative(root, target)}`);
  }

  const touchTarget = path.join(root, 'public/apple-touch-icon.png');
  await sharp(await renderMark(180)).toFile(touchTarget);
  console.log(`wrote ${path.relative(root, touchTarget)}`);

  // Maskable icons are cropped to a circle by some launchers. Keep the mark
  // inside the central 80 per cent safe area on a full-bleed background.
  const inner = Math.round(512 * 0.72);
  const offset = Math.round((512 - inner) / 2);
  const maskableTarget = path.join(iconDirectory, 'icon-maskable-512.png');
  await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: ink,
    },
  })
    .composite([{ input: await renderMark(inner), top: offset, left: offset }])
    .png()
    .toFile(maskableTarget);
  console.log(`wrote ${path.relative(root, maskableTarget)}`);
}

await main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
