import { GRID_GAP, SCREEN_PADDING } from './spacing';

export const CARD_GAP = GRID_GAP;

/** Width of one card in the 3-column manga grid for a given screen width. */
export const mangaCardWidth = (width: number) =>
  Math.floor(
    (width - SCREEN_PADDING * 2 - CARD_GAP * 2) / 3,
  );

/** Rokimu's browse grid: each cell pads gap/2 per side, so the gap is charged
 *  once per column including the outer edges. */
export const BROWSE_CELL_PADDING = CARD_GAP / 2;

export const browseCardWidth = (width: number) =>
  (width - SCREEN_PADDING * 2 - CARD_GAP * 3) / 3;
