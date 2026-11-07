// Single source of truth for the collectible product artwork in /public/images.
//
// Two separate lists show this art: the achievement collection (rock-data.tsx)
// and the practice-calendar prize pool (moon.ts). They are different things —
// different ids, names and membership — but they draw on the same files, and
// when the art was renamed from EQ_* to collectible_* only one list was updated,
// so every calendar prize image 404'd. Resolving both through this map keeps a
// rename a one-line change.
//
// To add or rename art: drop the PNG in /public/images and edit FILES below.

export type ArtKey =
  | 'mat'
  | 'block'
  | 'strap'
  | 'wheel'
  | 'socks'
  | 'towel'
  | 'bottle'
  | 'cushion'
  | 'ball';

const FILES: Record<ArtKey, string> = {
  mat:     'collectible_Yoga Matt.png',
  block:   'collectible_Yoga_Block.png',
  strap:   'collectible_Yoga_Strap.png',
  wheel:   'collectible_Yoga_Wheel.png',
  socks:   'collectible_Yoga_Grip_Socks.png',
  towel:   'collectible_Yoga_Towels.png',
  bottle:  'collectible_Yoga Bottle.png',
  cushion: 'collectible_Meditation Cushion.png',
  ball:    'collectible_Yoga_Stability Ball.png',
};

/** Public URL for a piece of collectible art, with spaces encoded for <img src>. */
export function artUrl(key: ArtKey): string {
  return `/images/${encodeURIComponent(FILES[key])}`;
}
