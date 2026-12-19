import { useSyncExternalStore } from 'react';

import { EMPTY_FILTER } from '@/source/catalogFilter';
import type { CatalogFilter } from '@/source/catalogFilter';

type FilterState = {
  filter: CatalogFilter;
  sheetOpen: boolean;
};

let state: FilterState = { filter: EMPTY_FILTER, sheetOpen: false };
const listeners = new Set<() => void>();

function emit(next: FilterState): void {
  state = next;

  for (const listener of listeners) {
    listener();
  }
}

export function subscribeFilterState(listener: () => void): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getFilterState(): FilterState {
  return state;
}

export function useFilterState(): FilterState {
  return useSyncExternalStore(subscribeFilterState, getFilterState);
}

export function setCatalogFilter(filter: CatalogFilter): void {
  if (JSON.stringify(filter) === JSON.stringify(state.filter)) {
    return;
  }

  emit({ ...state, filter });
}

export function openFilterSheet(): void {
  emit({ ...state, sheetOpen: true });
}

export function closeFilterSheet(): void {
  emit({ ...state, sheetOpen: false });
}
