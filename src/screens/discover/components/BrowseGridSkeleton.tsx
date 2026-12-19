import { useState } from 'react';
import { View } from 'react-native';

import { Skeleton } from '@/components/Skeleton';
import { BROWSE_CELL_PADDING } from '@/theme/gridLayout';
import { COVER_ASPECT_RATIO } from '@/theme/layout';

const ROW_GAP = 12;
const CONTENT_TOP = 4;
// mt-2 + two 20px title lines
const TITLE_BLOCK = 8 + 20 + 20;

/** Mirrors the rokimu 3-column grid: covers, then the two title lines.
 *  The px-5 wrapper and bottom offset live in the screen. */
export function BrowseGridSkeleton({ cardWidth }: { cardWidth: number }) {
  const coverHeight = cardWidth / COVER_ASPECT_RATIO;
  const rowHeight = coverHeight + TITLE_BLOCK;
  const [height, setHeight] = useState(0);

  // Partial rows get clipped by the tab bar, so only whole rows are drawn
  const fitted = Math.max(
    0,
    Math.floor((height - CONTENT_TOP + ROW_GAP) / (rowHeight + ROW_GAP)),
  );

  return (
    <View
      className="flex-1 pt-1"
      onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
    >
      {Array.from({ length: fitted }).map((_, row) => (
        <View key={`row-${row}`} className="flex-row">
          {Array.from({ length: 3 }).map((__, column) => (
            <View
              key={`card-${row}-${column}`}
              className="mb-3"
              style={{ paddingHorizontal: BROWSE_CELL_PADDING }}
            >
              <Skeleton
                className="rounded-xl"
                style={{ width: cardWidth, height: coverHeight }}
              />
              <View className="mt-2 gap-1.5">
                <Skeleton className="h-4 w-[85%] rounded" />
                <Skeleton className="h-4 w-[55%] rounded" />
              </View>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
