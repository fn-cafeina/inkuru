import { useEffect, useMemo, useRef } from 'react';
import type { ComponentRef } from 'react';
import {
  AccessibilityInfo,
  FlatList,
  View,
  findNodeHandle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CHAPTER_ROW_HEIGHT,
  CHAPTER_ROW_STEP,
  ChapterRow,
} from '@/components/ChapterRow';
import { EmptyState } from '@/components/EmptyState';
import { ListDivider } from '@/components/ListDivider';
import type { MangaChapter } from '@/source/zonatmo';
import { APP_BAR_GAP } from '@/theme/spacing';
import { ReaderSheet } from './ReaderSheet';

export function ChapterPicker({
  visible,
  chapters,
  currentPath,
  readChapters,
  ratios,
  onClose,
  onSelect,
}: {
  visible: boolean;
  chapters: MangaChapter[];
  currentPath: string;
  readChapters: string[];
  /** Share of the chapter read, 0 to 1, keyed by chapter path. */
  ratios: Record<string, number>;
  onClose: () => void;
  onSelect: (chapter: MangaChapter) => void;
}) {
  const insets = useSafeAreaInsets();
  const readSet = useMemo(() => new Set(readChapters), [readChapters]);
  const currentRef = useRef<ComponentRef<typeof View>>(null);

  // A 200-chapter list opens scrolled to the current chapter for the eye; screen
  // readers would still start at the sheet header, so move the focus too.
  useEffect(() => {
    if (!visible) {
      return;
    }

    const timer = setTimeout(() => {
      const current = currentRef.current;
      const node = current ? findNodeHandle(current) : null;

      if (node !== null && node !== undefined) {
        AccessibilityInfo.setAccessibilityFocus(node);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [visible]);

  if (!visible) {
    return null;
  }

  const currentIndex = chapters.findIndex(
    (chapter) => chapter.path === currentPath,
  );

  return (
    <ReaderSheet title="Capítulos" onClose={onClose}>
      <FlatList
        data={chapters}
        keyExtractor={(item) => item.path}
        ItemSeparatorComponent={ListDivider}
        // Rows are CHAPTER_ROW_HEIGHT plus a 1px divider (CHAPTER_ROW_STEP).
        getItemLayout={(_, index) => ({
          length: CHAPTER_ROW_HEIGHT,
          offset: CHAPTER_ROW_STEP * index,
          index,
        })}
        initialScrollIndex={currentIndex >= 0 ? currentIndex : undefined}
        renderItem={({ item }) =>
          item.path === currentPath ? (
            <View ref={currentRef}>
              <ChapterRow
                title={item.title}
                state="selected"
                read={readSet.has(item.path)}
                progress={ratios[item.path]}
                className="min-h-14"
                onPress={() => onSelect(item)}
              />
            </View>
          ) : (
            <ChapterRow
              title={item.title}
              read={readSet.has(item.path)}
              progress={ratios[item.path]}
              className="min-h-14"
              onPress={() => onSelect(item)}
            />
          )
        }
        ListEmptyComponent={<EmptyState icon="book" title="Sin capítulos" />}
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: APP_BAR_GAP,
          paddingBottom: insets.bottom + 16,
        }}
        // Rows are cheap, but a 200-chapter sheet at the default windowSize 21
        // keeps ~300 of them mounted behind an overlay.
        initialNumToRender={14}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews
      />
    </ReaderSheet>
  );
}
