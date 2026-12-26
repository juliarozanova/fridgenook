import fs from 'node:fs';
import path from 'node:path';
import jpeg from 'jpeg-js';
import { PNG } from 'pngjs';

const SRC = process.argv[2];
const PACK = process.argv[3] || '1';
const OUT_DIR = path.resolve(process.cwd(), 'public/sprites');
fs.mkdirSync(OUT_DIR, { recursive: true });

const SPRITE_PACKS = {
  '1': {
    cols: 4,
    rows: 3,
    names: [
      'adobo-bowl',
      'adobo-tacos',
      'adobo-beans',
      'sushi-bake',
      'hot-pot',
      'salmon-pasta',
      'salmon-sushi-bowl',
      'beef-stirfry',
      'pan-fried-dumplings',
      'wonton-soup',
      'garlic-egg-rice',
      'batch-pot',
    ],
  },
  '2': {
    cols: 4,
    rows: 3,
    names: [
      'quesadilla',
      'japanese-curry',
      'mapo-tofu',
      'mashed-potatoes',
      'tomato-soup',
      'beef-ragu',
      'sesame-ramen',
      'salmon-onigiri',
      'chili-noodles',
      'gochujang-pork',
      'golden-broth',
      'steamed-dumplings',
    ],
  },
  '3': {
    cols: 4,
    rows: 2,
    names: [
      'syrniki',
      'shchi',
      'kotleti-mash',
      'buckwheat-milk',
      'chicken-meatballs',
      'mirepoix',
      'steamed-dumplings',
      'kotleti-buckwheat',
    ],
  },
  '4': {
    cols: 3,
    rows: 2,
    names: [
      'sausage-kale-orecchiette',
      'sardine-kale-pasta',
      'tuscan-bean-kale-soup',
      'kale-gnocchi',
      'kale-spinach-cubes',
      'dill-cubes',
    ],
  },
  '5': {
    cols: 4,
    rows: 2,
    names: [
      'adobo-bowl',
      'sardine-kale-pasta',
      'shin-ramyun',
      'chicken-chorizo',
      'kimchi-pork',
      'beef-chilli',
      'chicken-nuggs',
      'pea-parmesan-pasta',
    ],
  },
  'single-rigatoni': {
    cols: 1,
    rows: 1,
    names: ['chorizo-kale-rigatoni'],
  },
  'single-burrito': {
    cols: 1,
    rows: 1,
    names: ['breakfast-burrito'],
  },
  '6': {
    cols: 4,
    rows: 3,
    names: [
      'sausage-aubergine-pasta',
      'breakfast-burrito',
      'crumbed-chicken-feast',
      'chicken-cacciatore-polenta',
      'garlic-green-beans',
      'roast-carrots',
      'napa-pork-rolls',
      'mille-feuille-nabe',
      'braised-napa-shrimp',
      'bubble-and-squeak',
      'zucchini-pesto-orzo',
      'gravy-corn-cubes',
    ],
  },
  '7': {
    cols: 2,
    rows: 1,
    names: ['rice-pudding', 'mash-and-peas'],
  },
};

const packConfig = SPRITE_PACKS[PACK] || SPRITE_PACKS['1'];
const SPRITE_NAMES = packConfig.names;

const raw = jpeg.decode(fs.readFileSync(SRC), { useTArray: true });
const { width, height, data } = raw;
console.log(`Decoded spritesheet: ${width}x${height}`);

const COLS = packConfig.cols;
const ROWS = packConfig.rows;
const cellW = Math.floor(width / COLS);
const cellH = Math.floor(height / ROWS);

function isNearWhite(r, g, b) {
  return r >= 238 && g >= 238 && b >= 238 && Math.max(r, g, b) - Math.min(r, g, b) <= 18;
}

function isVerySoftWhite(r, g, b) {
  return r >= 224 && g >= 224 && b >= 224 && Math.max(r, g, b) - Math.min(r, g, b) <= 22;
}

for (let row = 0; row < ROWS; row++) {
  for (let col = 0; col < COLS; col++) {
    const idxName = row * COLS + col;
    const name = SPRITE_NAMES[idxName];
    const x0 = col * cellW;
    const y0 = row * cellH;
    const w = col === COLS - 1 ? width - x0 : cellW;
    const h = row === ROWS - 1 ? height - y0 : cellH;

    // Copy cell RGBA
    const buf = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const sIdx = ((y0 + y) * width + (x0 + x)) * 4;
        const dIdx = (y * w + x) * 4;
        buf[dIdx] = data[sIdx];
        buf[dIdx + 1] = data[sIdx + 1];
        buf[dIdx + 2] = data[sIdx + 2];
        buf[dIdx + 3] = 255;
      }
    }

    // Flood-fill from all 4 cell borders to remove connected white background
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let qHead = 0;
    let qTail = 0;

    const pushIfBg = (x, y) => {
      const p = y * w + x;
      if (visited[p]) return;
      const off = p * 4;
      if (isNearWhite(buf[off], buf[off + 1], buf[off + 2])) {
        visited[p] = 1;
        queue[qTail++] = p;
      }
    };

    for (let x = 0; x < w; x++) {
      pushIfBg(x, 0);
      pushIfBg(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      pushIfBg(0, y);
      pushIfBg(w - 1, y);
    }

    while (qHead < qTail) {
      const p = queue[qHead++];
      const x = p % w;
      const y = (p - x) / w;
      buf[p * 4 + 3] = 0;

      if (x > 0) pushIfBg(x - 1, y);
      if (x < w - 1) pushIfBg(x + 1, y);
      if (y > 0) pushIfBg(x, y - 1);
      if (y < h - 1) pushIfBg(x, y + 1);
    }

    // Softly clean 1px jpeg white fringe touching transparent pixels
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const p = y * w + x;
        const off = p * 4;
        if (buf[off + 3] === 0) continue;
        const hasTransparentNeighbor =
          buf[((y - 1) * w + x) * 4 + 3] === 0 ||
          buf[((y + 1) * w + x) * 4 + 3] === 0 ||
          buf[(y * w + (x - 1)) * 4 + 3] === 0 ||
          buf[(y * w + (x + 1)) * 4 + 3] === 0;
        if (hasTransparentNeighbor && isVerySoftWhite(buf[off], buf[off + 1], buf[off + 2])) {
          buf[off + 3] = 0;
        }
      }
    }

    // Compute tight bounding box of non-transparent pixels
    let minX = w, minY = h, maxX = 0, maxY = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (buf[(y * w + x) * 4 + 3] > 20) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    const pad = 8;
    const side = Math.max(bw, bh) + pad * 2;
    const out = new PNG({ width: side, height: side });
    out.data.fill(0);

    const offsetX = Math.floor((side - bw) / 2);
    const offsetY = Math.floor((side - bh) / 2);

    for (let y = 0; y < bh; y++) {
      for (let x = 0; x < bw; x++) {
        const sOff = ((minY + y) * w + (minX + x)) * 4;
        const dOff = ((offsetY + y) * side + (offsetX + x)) * 4;
        out.data[dOff] = buf[sOff];
        out.data[dOff + 1] = buf[sOff + 1];
        out.data[dOff + 2] = buf[sOff + 2];
        out.data[dOff + 3] = buf[sOff + 3];
      }
    }

    const outPath = path.join(OUT_DIR, `${name}.png`);
    fs.writeFileSync(outPath, PNG.sync.write(out));
    console.log(`Saved ${name}.png (${side}x${side})`);
  }
}
