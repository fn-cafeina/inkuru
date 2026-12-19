import { Feather } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useSyncExternalStore } from 'react';
import { View } from 'react-native';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { useColors } from '@/theme/colors';
import { getUpdateState, subscribeUpdates } from '@/update/check';

// 16px gap under the pill + 60px pill (py-2 + 44px icon button).
export const TAB_BAR_CLEARANCE = 76;
const GAP_BELOW = 16;

/** Route file names under `app/(tabs)`. */
type TabName = 'index' | 'discover' | 'settings';

const ICONS: Record<TabName, keyof typeof Feather.glyphMap> = {
  index: 'bookmark',
  discover: 'compass',
  settings: 'settings',
};

/**
 * Rokimu-style floating pill: absolutely positioned over the scenes, always
 * on screen, and dots the settings tab when an update is available.
 */
export function FloatingTabBar({
  state,
  descriptors,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  const colors = useColors();
  const update = useSyncExternalStore(subscribeUpdates, getUpdateState);

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: insets.bottom + GAP_BELOW,
        alignItems: 'center',
      }}
    >
      <View
        className="flex-row items-center justify-center gap-4 rounded-xl px-4 py-2"
        style={{ backgroundColor: colors.surface, elevation: 8 }}
      >
        {state.routes.map((route, index) => {
          const descriptor = descriptors[route.key];

          if (descriptor === undefined) {
            return null;
          }

          const { options } = descriptor;
          const isFocused = state.index === index;
          const name = route.name as TabName;
          const color = isFocused ? colors.accent : colors.iconInactive;
          // The dot only means "the app found this"; with the auto-check off,
          // nothing found anything.
          const showUpdateDot =
            name === 'settings' &&
            update.autoCheck &&
            update.available !== null;

          return (
            <AnimatedPressable
              key={route.key}
              accessibilityLabel={options.title}
              onPress={() => {
                if (!isFocused) {
                  navigateToTab(route.key);
                }
              }}
              className="h-11 w-11 items-center justify-center rounded-lg"
            >
              <View className="relative">
                <Feather name={ICONS[name]} size={20} color={color} />
                {showUpdateDot ? (
                  <View
                    className="absolute -right-1 -top-1 h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: colors.accent }}
                  />
                ) : null}
              </View>
            </AnimatedPressable>
          );
        })}
      </View>
    </View>
  );
}
