import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Skeleton } from '@/components/Skeleton';
import { COVER_ASPECT_RATIO } from '@/theme/layout';

const RELATED_CARD_WIDTH = 100;

/**
 * Honest detail placeholder, block by block in the order the real screen draws
 * them: cover, title and status, tags, the read button, the collapsed synopsis,
 * the related carousel, the chapters heading and range chips, then the chapter
 * cards. Blocks that only appear on some mangas, like the progress bar and the
 * expanded synopsis link, stay out.
 */
export function MangaSkeleton({ topBar }: { topBar: ReactNode }) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={{ flex: 1 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
    >
      {topBar}
      <View className="flex-row px-5">
        <View
          className="overflow-hidden rounded-2xl"
          style={{ width: '34%', aspectRatio: COVER_ASPECT_RATIO }}
        >
          <Skeleton className="h-full w-full rounded-2xl" />
        </View>
        <View className="ml-4 flex-1">
          <Skeleton className="h-6 w-4/5 rounded" />
          <Skeleton className="mt-2 h-6 w-3/5 rounded" />
          <Skeleton className="mt-2 h-[22px] w-[72px] self-start rounded-lg" />
        </View>
      </View>

      <View className="mt-4 flex-row gap-1.5 px-5">
        <Skeleton className="h-5 w-12 rounded-md" />
        <Skeleton className="h-5 w-16 rounded-md" />
        <Skeleton className="h-5 w-14 rounded-md" />
      </View>

      <View className="mt-4 px-5">
        <Skeleton className="h-14 rounded-xl" />
      </View>

      {/* Real synopsis is text-sm on leading-6 collapsed at 6 lines:
          14px bone + 10px gap = 24px line */}
      <View className="mt-6 px-5">
        <Skeleton className="mb-3 h-3.5 w-16 rounded" />
        <View className="gap-2.5">
          <Skeleton className="h-3.5 w-full rounded" />
          <Skeleton className="h-3.5 w-[92%] rounded" />
          <Skeleton className="h-3.5 w-full rounded" />
          <Skeleton className="h-3.5 w-[88%] rounded" />
          <Skeleton className="h-3.5 w-[95%] rounded" />
          <Skeleton className="h-3.5 w-[65%] rounded" />
        </View>
      </View>

      {/* Real related carousel: 100dp cards, 12dp gap, 12px titles in two lines */}
      <View className="mt-6 px-5">
        <Skeleton className="mb-3 h-3.5 w-24 rounded" />
        <View className="flex-row gap-3 overflow-hidden">
          {Array.from({ length: 3 }, (_, index) => (
            <View key={index} style={{ width: RELATED_CARD_WIDTH }}>
              <Skeleton
                className="rounded-xl"
                style={{
                  width: RELATED_CARD_WIDTH,
                  height: RELATED_CARD_WIDTH / COVER_ASPECT_RATIO,
                }}
              />
              <View className="mt-1.5 gap-1">
                <Skeleton className="h-3 w-[90%] rounded" />
                <Skeleton className="h-3 w-[55%] rounded" />
              </View>
            </View>
          ))}
        </View>
      </View>

      <View className="mt-6 flex-row items-center justify-between px-5">
        <Skeleton className="h-3.5 w-28 rounded" />
        <Skeleton className="h-5 w-5 rounded" />
      </View>

      <View className="mt-3 flex-row gap-3 overflow-hidden px-5 pb-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-8 w-[90px] rounded-lg" />
        ))}
      </View>

      {Array.from({ length: 6 }, (_, index) => (
        <View key={index}>
          {index > 0 ? <View className="h-3" /> : null}
          <View className="mx-5 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900">
            <View className="flex-row items-center justify-between p-4">
              <Skeleton className="h-4 w-28 rounded" />
              <Skeleton className="h-6 w-6 rounded-full" />
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
