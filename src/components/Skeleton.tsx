import { useEffect, useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Animated, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { reader } from '@/theme/colors';
import { GRID_CELL_PADDING } from '@/theme/gridLayout';
import { COVER_ASPECT_RATIO } from '@/theme/layout';

type Props = {
  className?: string;
  style?: StyleProp<ViewStyle>;
  tone?: 'auto' | 'dark';
};

// One pulse for every placeholder on screen: starting a loop per skeleton made
// grids flicker out of phase. Amplitude and cadence follow rokimu.
const opacity = new Animated.Value(0.3);
let pulse: Animated.CompositeAnimation | null = null;
let subscribers = 0;

function subscribePulse() {
  subscribers += 1;

  if (subscribers === 1) {
    pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    );
    pulse.start();
  }

  return () => {
    subscribers -= 1;

    if (subscribers === 0) {
      pulse?.stop();
      pulse = null;
    }
  };
}

export function Skeleton({ className, style, tone = 'auto' }: Props) {
  const reduced = useReducedMotion();

  useEffect(() => (reduced ? undefined : subscribePulse()), [reduced]);

  return (
    <Animated.View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      className={`${tone === 'dark' ? '' : 'bg-neutral-800'} ${className ?? ''}`}
      // A pulsing block over the reader's black canvas is invisible, so the
      // dark tone gets its own lighter block.
      style={[
        { opacity },
        tone === 'dark' ? { backgroundColor: reader.border } : null,
        style,
      ]}
    />
  );
}

const ROW_GAP = 12;
const CONTENT_TOP = 4;
// mt-2 + two 20px title lines
const TITLE_BLOCK = 8 + 20 + 20;

/** Mirrors the shared 3-column grid: covers, then the two title lines.
 *  The px-5 wrapper and tab bar offset live in the screen. */
export function MangaGridSkeleton({ cardWidth }: { cardWidth: number }) {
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
      {Array.from({ length: fitted }).map((__, row) => (
        <View key={`row-${row}`} className="flex-row">
          {Array.from({ length: 3 }).map((_, column) => (
            <View
              key={`card-${row}-${column}`}
              className="mb-3"
              style={{ paddingHorizontal: GRID_CELL_PADDING }}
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
