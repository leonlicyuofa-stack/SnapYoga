// Build step for the SnapYoga marketing site.
//
//   node marketing/build.mjs
//
// 1. Optimises the source artwork from ../public/images into images/*.webp,
//    sized to how it is actually used on the page.
// 2. Writes standalone.html — the same page with every image inlined as a
//    data URI, so it renders when opened straight from disk. index.html keeps
//    its external files, which is what you want on a real server.

import sharp from 'sharp';
import { readFile, writeFile, readdir, unlink } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '..', 'public', 'images');
const out = join(here, 'images');

// name on the site -> [source file, width it is rendered at (x2 for retina)]
const assets = {
  'reading-hero':    ['dynamic_flow.png', 900],
  'pose-alignment':  ['structural_alignment.png', 800],
  'pose-crow':       ['arm_balancing.png', 700],
  'pose-backbend':   ['backbend_alignment.png', 700],
  'pose-strength':   ['strength.png', 700],
  'pose-flexibility':['flexibility.png', 600],
  'warrior-iii':     ['yoga_type_balance.png', 400],
  'pose-mobility':   ['mobility.png', 400],
  'member':          ['girl 1.png', 420],
  'app-icon':        ['snapyoga_app_icon_light_mode.png', 200],
  'app-icon-dark':   ['snapyoga_app_icon_dark_mode.png', 200],
  'c-strap':         ['collectible_Yoga_Strap.png', 360],
  'c-block':         ['collectible_Yoga_Block.png', 360],
  'c-wheel':         ['collectible_Yoga_Wheel.png', 360],
  'c-cushion':       ['collectible_Meditation Cushion.png', 360],
  'c-socks':         ['collectible_Yoga_Grip_Socks.png', 360],
  'c-bottle':        ['collectible_Yoga Bottle.png', 360],
};

let total = 0;
for (const [name, [file, width]] of Object.entries(assets)) {
  const buf = await sharp(join(src, file))
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 76 })
    .toBuffer();
  await writeFile(join(out, `${name}.webp`), buf);
  total += buf.length;
  console.log(`${name}.webp  ${(buf.length / 1024).toFixed(0)} KB`);
}
console.log(`\nartwork total: ${(total / 1024).toFixed(0)} KB`);

// drop any leftover PNGs now that the webp versions exist
for (const f of await readdir(out)) {
  if (f.endsWith('.png')) await unlink(join(out, f));
}

// inline everything into a single portable file
let html = await readFile(join(here, 'index.html'), 'utf8');
const inlined = await Promise.all(
  Object.keys(assets).map(async (name) => {
    const b64 = (await readFile(join(out, `${name}.webp`))).toString('base64');
    return [`images/${name}.webp`, `data:image/webp;base64,${b64}`];
  })
);
for (const [path, uri] of inlined) html = html.split(path).join(uri);
await writeFile(join(here, 'standalone.html'), html);

const kb = (Buffer.byteLength(html) / 1024).toFixed(0);
console.log(`standalone.html: ${kb} KB (opens straight from disk)`);
