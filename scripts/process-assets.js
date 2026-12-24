// One-off asset pipeline: turns source images in /review into web assets in /public/assets.
// Run with `npm run assets`.
// review/ is git-ignored, so source files never ship.
import sharp from 'sharp';
import { mkdirSync, existsSync } from 'node:fs';

const OUT = 'public/assets';
mkdirSync(`${OUT}/portraits`, { recursive: true });

// Palette lock: every portrait pixel snaps to one of these. No yellow, no orange.
const PALETTE = ['#141214', '#2A2326', '#5A5250', '#ECE6DC', '#E0505F', '#B32A3C', '#6B1E2A']
  .map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));

function nearest([r, g, b]) {
  let best = PALETTE[0], bd = Infinity;
  for (const p of PALETTE) {
    const d = 2 * (r - p[0]) ** 2 + 4 * (g - p[1]) ** 2 + 3 * (b - p[2]) ** 2;
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}

async function portrait(name, size = 64) {
  const src = `review/${name}.png`;
  if (!existsSync(src)) return console.warn('skip', src);
  const { data, info } = await sharp(src)
    .extract({ left: 96, top: 96, width: 1856, height: 1856 })
    .resize(size, size, { kernel: 'lanczos3' })
    .removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const neutralMid = mx - mn < 28 && mx > 40 && mx < 175; // flat grey backdrops -> transparent
    if (neutralMid || mx < 56) { out[j + 3] = 0; continue; }
    const [pr, pg, pb] = nearest([r, g, b]);
    out[j] = pr; out[j + 1] = pg; out[j + 2] = pb; out[j + 3] = 255;
  }
  await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png({ palette: true, compressionLevel: 9 }).toFile(`${OUT}/portraits/${name}.png`);
  console.log('portrait', name);
}

for (const n of ['arm', 'stm32', 'pwm', 'flyback']) await portrait(n);
