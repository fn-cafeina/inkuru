import { useEffect, useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Animated, Easing, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { GRID_CELL_PADDING } from '@/theme/gridLayout';
import { COVER_ASPECT_RATIO } from '@/theme/layout';

type Props = {
  className?: string;
  style?: StyleProp<ViewStyle>;
};

// One pulse for every placeholder on screen: starting a loop per skeleton made
// grids flicker out of phase. Tone and cadence follow rokimu: neutral-800,
// 0.45 to 1 over 800ms, never a solid fill and never the accent.
const opacity = new Animated.Value(0.45);
let pulse: Animated.CompositeAnimation | null = null;
let subscribers = 0;

function subscribePulse() {
  subscribers += 1;

  if (subscribers === 1) {
    pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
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

export function Skeleton({ className, style }: Props) {
  const reduced = useReducedMotion();

  useEffect(() => (reduced ? undefined : subscribePulse()), [reduced]);

  return (
    <Animated.View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      className={`bg-neutral-800 ${className ?? ''}`}
      style={[{ opacity }, style]}
    />
  );
}

const ROW_GAP = 12;
const CONTENT_TOP = 4;
// mt-2 + two 20px title line boxes (14px bone + 6px leading)
const TITLE_BLOCK = 8 + 20 + 20;

/** Mirrors the shared 3-column grid card: cover, then the two title lines.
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
      {Array.from({ length: fitted }).map((_, row) => (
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
              <View className="mt-2 gap-1.5 pb-1.5">
                <Skeleton className="h-3.5 w-[85%] rounded" />
                <Skeleton className="h-3.5 w-[55%] rounded" />
              </View>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
