import { useCallback, useEffect, useRef, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useRouter, useScrollToTop } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { MangaGridCard } from '@/components/MangaGridCard';
import { MangaGridSkeleton } from '@/components/Skeleton';
import { TAB_BAR_CLEARANCE } from '@/navigation/FloatingTabBar';
import { EMPTY_FILTER, filterSummary } from '@/source/catalogFilter';
import type { CatalogFilter } from '@/source/catalogFilter';
import type { MangaListItem } from '@/source/zonatmo';
import { useColors } from '@/theme/colors';
import { GRID_CELL_PADDING, mangaCardWidth } from '@/theme/gridLayout';
import {
  openFilterSheet,
  setCatalogFilter,
  useFilterState,
} from './filterState';
import { useDiscoverFeed } from './useDiscoverFeed';

export default function DiscoverScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [input, setInput] = useState('');
  const [term, setTerm] = useState('');
  const { filter } = useFilterState();
  const summary = filterSummary(filter);
  const searching = input.trim().length > 0;

  useEffect(() => {
    const trimmed = input.trim();

    if (trimmed === '') {
      return undefined;
    }

    const timer = setTimeout(() => setTerm(trimmed), 300);

    return () => clearTimeout(timer);
  }, [input]);

  const handleTextChange = (text: string) => {
    setInput(text);

    // Clearing the input resets at once instead of waiting for the debounce
    if (text.trim() === '') {
      setTerm('');
    }
  };

  const clear = () => {
    handleTextChange('');
  };

  return (
    <View className="flex-1 bg-black">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'android' ? 'height' : 'padding'}
      >
        <View
          className="px-5 pb-4"
          style={{ paddingTop: insets.top + 16 }}
        >
          <View className="h-12 flex-row items-center rounded-xl border border-neutral-800 bg-neutral-900 px-4">
            <Feather
              name="search"
              size={18}
              color={colors.iconInactive}
              style={{ marginRight: 8 }}
            />
            <TextInput
              value={input}
              onChangeText={handleTextChange}
              onSubmitEditing={() => setTerm(input.trim())}
              accessibilityLabel="Buscar manga"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
              placeholder="Buscar manga..."
              placeholderTextColor={colors.iconInactive}
              className="h-12 flex-1 text-base text-white"
            />
            {input ? (
              <Feather
                name="x"
                size={16}
                color={colors.iconInactive}
                accessibilityLabel="Limpiar búsqueda"
                onPress={clear}
                style={{ padding: 8 }}
              />
            ) : null}
          </View>

          {/* The suggest endpoint takes no filters, so the sheet stays out of
              the way while a query is typed */}
          {!searching ? (
            <View className="mt-3 flex-row items-center">
              <AnimatedPressable
                onPress={openFilterSheet}
                accessibilityLabel="Filtrar el catálogo"
                className={`flex-row items-center rounded-full border px-3 py-1.5 ${
                  summary !== null
                    ? 'border-neutral-600 bg-neutral-800'
                    : 'border-neutral-800 bg-neutral-900'
                }`}
              >
                <Feather
                  name="sliders"
                  size={12}
                  color={summary !== null ? colors.accent : colors.iconInactive}
                />
                <Text
                  className={`ml-2 text-xs ${
                    summary !== null ? 'text-white' : 'text-neutral-400'
                  }`}
                >
                  {summary ?? 'Filtros'}
                </Text>
              </AnimatedPressable>
              {summary !== null ? (
                <Feather
                  name="x"
                  size={14}
                  color={colors.iconInactive}
                  accessibilityLabel="Limpiar filtros"
                  onPress={() => setCatalogFilter(EMPTY_FILTER)}
                  style={{ padding: 8 }}
                />
              ) : null}
            </View>
          ) : null}
        </View>

        <DiscoverResults term={term} filter={filter} />
      </KeyboardAvoidingView>
    </View>
  );
}

type GridStatus = 'items' | 'loading' | 'error' | 'empty';

function gridStatus(
  hasItems: boolean,
  busy: boolean,
  hasError: boolean,
): GridStatus {
  if (hasItems) return 'items';
  if (busy) return 'loading';
  return hasError ? 'error' : 'empty';
}

function errorCopy(term: string): string {
  return term ? 'No se pudo buscar' : 'No se pudo cargar el catálogo';
}

function emptyCopy(term: string): {
  icon: 'search' | 'book-open';
  title: string;
  subtitle: string;
} {
  if (term) {
    return {
      icon: 'search',
      title: `Sin resultados para «${term}»`,
      subtitle: 'Prueba con otro término.',
    };
  }

  return {
    icon: 'book-open',
    title: 'Sin resultados',
    subtitle: 'Prueba con otros filtros.',
  };
}

function DiscoverResults({
  term,
  filter,
}: {
  term: string;
  filter: CatalogFilter;
}) {
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<MangaListItem>>(null);
  useScrollToTop(listRef);
  const {
    items,
    loading,
    fetching,
    hasError,
    refreshing,
    reload,
    refresh,
    loadMore,
    loadingMore,
  } = useDiscoverFeed(term, filter);
  const cardWidth = mangaCardWidth(width);
  const status = gridStatus(
    items.length > 0,
    loading || fetching,
    hasError,
  );

  useEffect(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [term, filter]);

  const openManga = useCallback(
    (path: string, title: string) =>
      router.push({ pathname: '/manga', params: { path, title } }),
    [router],
  );

  const renderItem = useCallback(
    ({ item }: { item: MangaListItem }) => (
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

  return (
    <>
      <View className="flex-1 px-5">
        {status === 'items' ? (
          <FlatList
            ref={listRef}
            data={items}
            keyExtractor={(item) => item.path}
            numColumns={3}
            renderItem={renderItem}
            // The px-5 wrapper owns the outer padding; cells add the gap
            contentContainerStyle={{
              paddingTop: 4,
              paddingBottom: TAB_BAR_CLEARANCE + insets.bottom,
              flexGrow: 1,
            }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={refresh}
                colors={[colors.accent]}
                progressBackgroundColor={colors.surface}
              />
            }
          />
        ) : null}

        {status === 'loading' ? (
          // Same box as the list, minus the tab bar strip: whole rows only
          <View
            className="flex-1"
            style={{ marginBottom: TAB_BAR_CLEARANCE + insets.bottom }}
          >
            <MangaGridSkeleton cardWidth={cardWidth} />
          </View>
        ) : null}

      </View>

      {/* Same overlay box as the empty state; box-none keeps the search header reachable */}
      {status === 'error' ? (
        <View
          pointerEvents="box-none"
          className="absolute inset-0 items-center justify-center"
          style={{ paddingTop: insets.top + 16, paddingBottom: TAB_BAR_CLEARANCE + insets.bottom }}
        >
          <ErrorState message={errorCopy(term)} onRetry={reload} />
        </View>
      ) : null}

      {/* Overlay, not a list empty component: centers like the library one */}
      {status === 'empty' ? (
        <View
          pointerEvents="none"
          className="absolute inset-0 items-center justify-center"
          style={{ paddingTop: insets.top + 16, paddingBottom: TAB_BAR_CLEARANCE + insets.bottom }}
        >
          <EmptyState {...emptyCopy(term)} />
        </View>
      ) : null}

      {/* Overlay, not a list footer: the footer sits a screen below the trigger */}
      {loadingMore ? (
        <View
          pointerEvents="none"
          className="absolute left-0 right-0 items-center"
          style={{ bottom: TAB_BAR_CLEARANCE + insets.bottom + 8 }}
        >
          <View className="rounded-full border border-neutral-800 bg-neutral-900 px-4 py-2">
            <ActivityIndicator size="small" color={colors.accent} />
          </View>
        </View>
      ) : null}
    </>
  );
}
