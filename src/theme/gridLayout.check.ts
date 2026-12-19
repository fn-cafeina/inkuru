import { GRID_CELL_PADDING, mangaCardWidth } from './gridLayout';
import { SCREEN_PADDING } from './spacing';

function assertClose(actual: number, expected: number, label: string): void {
  if (Math.abs(actual - expected) > 0.001) {
    throw new Error(
      `${label}: expected ${String(expected)}, received ${String(actual)}`,
    );
  }
}

// Three cells with 6px per side plus the screen's px-5 wrapper fill the width.
const width = 390;
const card = mangaCardWidth(width);
assertClose(
  SCREEN_PADDING * 2 + 3 * (card + GRID_CELL_PADDING * 2),
  width,
  'grid fits the screen',
);
assertClose(card, (390 - 40 - 36) / 3, 'card matches rokimu');

console.log('gridLayout ok');
