import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, useWindowDimensions, View } from 'react-native';
import {
  useFocusEffect,
  useRouter,
  useScrollToTop,
} from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { MangaGridCard } from '@/components/MangaGridCard';
import { MangaGridSkeleton } from '@/components/Skeleton';
import { SectionTitle } from '@/components/SectionTitle';
import { Screen } from '@/components/Screen';
import { TAB_BAR_CLEARANCE } from '@/navigation/FloatingTabBar';
import { loadLibraryResult } from '@/storage/library';
import type { LibraryEntry } from '@/storage/library';
import { loadProgressMany } from '@/storage/readerProgress';
import type { ReaderProgress } from '@/storage/readerProgress';
import { GRID_CELL_PADDING, mangaCardWidth } from '@/theme/gridLayout';
import { orderLibrary, sameEntries, sameProgress } from './orderLibrary';

let cachedEntries: LibraryEntry[] | null = null;
let cachedProgress: Record<string, ReaderProgress> = {};

export default function LibraryScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<LibraryEntry>>(null);
  useScrollToTop(listRef);
  const [entries, setEntries] = useState<LibraryEntry[]>(
    () => cachedEntries ?? [],
  );
  const [progress, setProgress] =
    useState<Record<string, ReaderProgress>>(cachedProgress);
  const [loaded, setLoaded] = useState(cachedEntries !== null);
  const [failed, setFailed] = useState(false);
  const mounted = useRef(true);
  const loadTicket = useRef(0);
  const cardWidth = mangaCardWidth(width);
  const visible = useMemo(
    () => orderLibrary(entries, progress),
    [entries, progress],
  );

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async (showSpinner = false) => {
    // A ticket guards against a slow refresh resolving after the user has
    // already removed an entry, which would resurrect it from stale data.
    const ticket = ++loadTicket.current;

    setFailed(false);

    if (showSpinner) {
      setLoaded(false);
    }

    const result = await loadLibraryResult();

    if (!mounted.current || ticket !== loadTicket.current) {
      return;
    }

    if (result.failed) {
      setFailed(true);
      setLoaded(true);
      return;
    }

    const loadedProgress = await loadProgressMany(
      result.entries.map((entry) => entry.path),
    );

    if (!mounted.current || ticket !== loadTicket.current) {
      return;
    }

    const sorted = [...result.entries].sort((a, b) => b.addedAt - a.addedAt);

    cachedEntries = sorted;
    cachedProgress = loadedProgress;
    setFailed(false);
    // A focus reload usually returns exactly what is already on screen; a new
    // array identity re-renders the whole grid for nothing.
    setEntries((current) => (sameEntries(current, sorted) ? current : sorted));
    setProgress((current) =>
      sameProgress(current, loadedProgress) ? current : loadedProgress,
    );
    setLoaded(true);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const retry = () => {
    void load(true);
  };
  const openManga = useCallback(
    (path: string, title: string) =>
      router.push({ pathname: '/manga', params: { path, title } }),
    [router],
  );
  const renderItem = useCallback(
    ({ item }: { item: LibraryEntry }) => (
      // FlatList does not measure root margins, so the row gap lives in padding
      <View style={{ paddingHorizontal: GRID_CELL_PADDING }}>
        <MangaGridCard
          path={item.path}
          title={item.title}
          cover={item.cover}
          width={cardWidth}
          onOpen={openManga}
        />
      </View>
    ),
    [cardWidth, openManga],
  );
  const empty = loaded && !failed && entries.length === 0;

  return (
    <Screen>
      {entries.length > 0 ? (
        <View className="px-5 pb-3 pt-4">
          <SectionTitle>Biblioteca</SectionTitle>
        </View>
      ) : null}

      <View className="flex-1 px-5">
        {failed ? (
          <ErrorState
            message="No se pudo leer la biblioteca"
            onRetry={retry}
          />
        ) : !loaded ? (
          // Same box as the list, minus the tab bar strip: whole rows only
          <View
            className="flex-1"
            style={{
              marginBottom: insets.bottom + TAB_BAR_CLEARANCE,
              paddingTop: 16,
            }}
          >
            <MangaGridSkeleton cardWidth={cardWidth} />
          </View>
        ) : entries.length > 0 ? (
          <FlatList
            ref={listRef}
            data={visible}
            keyExtractor={(item) => item.path}
            numColumns={3}
            renderItem={renderItem}
            // The px-5 wrapper owns the outer padding; cells add the gap
            contentContainerStyle={{
              paddingTop: 4,
              paddingBottom: insets.bottom + TAB_BAR_CLEARANCE,
              flexGrow: 1,
            }}
            showsVerticalScrollIndicator={false}
          />
        ) : null}
      </View>

      {/* Same overlay box as Discover's empty state, so both center alike */}
      {empty ? (
        <View
          pointerEvents="none"
          className="absolute inset-0 items-center justify-center"
          style={{
            paddingTop: insets.top + 16,
            paddingBottom: insets.bottom + TAB_BAR_CLEARANCE,
          }}
        >
          <EmptyState
            icon="bookmark"
            title="Biblioteca vacía"
            subtitle="Guarda un manga para retomarlo aquí."
          />
        </View>
      ) : null}
    </Screen>
  );
}
