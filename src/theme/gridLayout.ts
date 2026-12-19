import { GRID_GAP, SCREEN_PADDING } from './spacing';

export const CARD_GAP = GRID_GAP;

/** Rokimu geometry: each cell pads gap/2 per side, so the gap is charged once
 *  per column including the outer edges. The parent supplies px-5. */
export const GRID_CELL_PADDING = CARD_GAP / 2;

/** Width of one card in the 3-column manga grid for a given screen width. */
export const mangaCardWidth = (width: number) =>
  (width - SCREEN_PADDING * 2 - CARD_GAP * 3) / 3;
