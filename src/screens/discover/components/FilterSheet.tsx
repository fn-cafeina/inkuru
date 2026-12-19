import { Feather } from '@expo/vector-icons';
import { memo, useCallback, useEffect } from 'react';
import {
  BackHandler,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import {
  CATALOG_DEMOGRAPHIES,
  CATALOG_GENRES,
  CATALOG_STATUSES,
  CATALOG_TYPES,
  MAX_GENRES,
} from '@/source/catalogFilter';
import type { CatalogFilter, FilterOption } from '@/source/catalogFilter';
import { useColors } from '@/theme/colors';
import {
  closeFilterSheet,
  getFilterState,
  setCatalogFilter,
  useFilterState,
} from '../filterState';

// memo + stable toggle: a tap re-renders only the two chips whose active flag
// flips, not the hundred Reanimated chips the sheet mounts
const Chip = memo(function Chip({
  label,
  value,
  active,
  onToggle,
}: {
  label: string;
  value: string;
  active: boolean;
  onToggle: (value: string, active: boolean) => void;
}) {
  return (
    <AnimatedPressable
      onPress={() => onToggle(value, active)}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      className={`mb-2 mr-2 rounded-full border px-3 py-1.5 ${
        active
          ? 'border-neutral-600 bg-neutral-800'
          : 'border-neutral-800 bg-neutral-900'
      }`}
    >
      <Text
        className={`text-xs font-medium ${
          active ? 'text-white' : 'text-neutral-400'
        }`}
      >
        {label}
      </Text>
    </AnimatedPressable>
  );
});

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View className="mb-3">
      <Text className="mb-2 text-[10px] font-bold uppercase tracking-widest text-neutral-500">
        {title}
      </Text>
      <View className="flex-row flex-wrap">{children}</View>
    </View>
  );
}

function Options({
  options,
  selected,
  onToggle,
}: {
  options: FilterOption[];
  selected: string | null;
  onToggle: (value: string, active: boolean) => void;
}) {
  return (
    <>
      {options.map((option) => (
        <Chip
          key={option.value}
          label={option.label}
          value={option.value}
          active={selected === option.value}
          onToggle={onToggle}
        />
      ))}
    </>
  );
}

/**
 * Root-level sheet, mounted above the tab navigator like UpdateFlowSheet, so
 * the floating tab bar can never draw over it.
 */
export function FilterSheet() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { filter, sheetOpen } = useFilterState();

  // Reads the filter via getFilterState so chip callbacks keep a stable
  // identity and memoized chips skip re-renders
  const update = useCallback(
    (patch: Partial<CatalogFilter>) => {
      setCatalogFilter({ ...getFilterState().filter, ...patch });
    },
    [],
  );
  const toggleType = useCallback(
    (value: string, active: boolean) => update({ type: active ? null : value }),
    [update],
  );
  const toggleDemography = useCallback(
    (value: string, active: boolean) =>
      update({ demography: active ? null : value }),
    [update],
  );
  const toggleStatus = useCallback(
    (value: string, active: boolean) =>
      update({ status: active ? null : value }),
    [update],
  );
  const toggleGenre = useCallback((value: string, active: boolean) => {
    const current = getFilterState().filter;
    let genres = current.genres;

    if (active) {
      genres = current.genres.filter((genre) => genre !== value);
    } else if (current.genres.length < MAX_GENRES) {
      genres = [...current.genres, value];
    }

    if (genres !== current.genres) {
      setCatalogFilter({ ...current, genres });
    }
  }, []);

  // Back closes the sheet instead of leaving the tab with the sheet still up
  useEffect(() => {
    if (!sheetOpen) {
      return undefined;
    }

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        closeFilterSheet();
        return true;
      },
    );

    return () => subscription.remove();
  }, [sheetOpen]);

  if (!sheetOpen) {
    return null;
  }

  return (
    <View
      className="absolute inset-0 justify-end bg-black/80"
      style={{ elevation: 50 }}
    >
      <Pressable className="absolute inset-0" onPress={closeFilterSheet} />

      <View
        className="rounded-t-xl bg-neutral-900 px-5 pt-5"
        style={{ paddingBottom: insets.bottom + 16 }}
      >
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="text-xl font-bold text-white">Filtros</Text>
          <Feather
            name="x"
            size={20}
            color={colors.iconInactive}
            onPress={closeFilterSheet}
            style={{ padding: 4 }}
          />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          style={{ maxHeight: 460 }}
        >
          <Section
            title={
              filter.genres.length > 0
                ? `Género · ${filter.genres.length}/${MAX_GENRES}`
                : 'Género'
            }
          >
            {CATALOG_GENRES.map((genre) => (
              <Chip
                key={genre.value}
                label={genre.label}
                value={genre.value}
                active={filter.genres.includes(genre.value)}
                onToggle={toggleGenre}
              />
            ))}
          </Section>

          <Section title="Demografía">
            <Options
              options={CATALOG_DEMOGRAPHIES}
              selected={filter.demography}
              onToggle={toggleDemography}
            />
          </Section>

          <Section title="Tipo">
            <Options
              options={CATALOG_TYPES}
              selected={filter.type}
              onToggle={toggleType}
            />
          </Section>

          <Section title="Estado">
            <Options
              options={CATALOG_STATUSES}
              selected={filter.status}
              onToggle={toggleStatus}
            />
          </Section>
        </ScrollView>
      </View>
    </View>
  );
}
