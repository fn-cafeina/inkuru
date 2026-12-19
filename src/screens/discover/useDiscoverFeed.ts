import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { log, ms, reason } from '@/dev/log';
import { withTimeout } from '@/downloads/timeout';
import { useRemoteData } from '@/hooks/useRemoteData';
import { isCatalogPage } from '@/source/guards';
import { REQUEST_TIMEOUT_MS } from '@/source/http';
import { fetchCatalog, fetchSearch } from '@/source/zonatmo';
import type { CatalogPage, MangaListItem } from '@/source/zonatmo';
import { catalogQuery } from '@/source/catalogFilter';
import type { CatalogFilter } from '@/source/catalogFilter';
import { discoverCacheKey } from '@/storage/cacheKeys';
import { CACHE_FRESH_MS } from '@/storage/queryCache';
import { appendPage } from './feedPages';

const FIRST_PAGE = 1;

/** Pages after the first one; `hasMore` null means page 1 decides. */
type ExtraPages = {
  key: string | undefined;
  items: MangaListItem[];
  nextPage: number;
  hasMore: boolean | null;
};

const NO_PAGES: ExtraPages = {
  key: undefined,
  items: [],
  nextPage: 2,
  hasMore: null,
};

export function useDiscoverFeed(term: string, filter: CatalogFilter) {
  const path = catalogQuery(filter, FIRST_PAGE);
  const key = discoverCacheKey(term, path);

  const fetcher = useCallback(
    async (signal: AbortSignal): Promise<CatalogPage> => {
      if (term) {
        return { items: await fetchSearch(term, signal), hasMore: false };
      }

      return fetchCatalog(filter, FIRST_PAGE, signal);
    },
    [term, filter],
  );
  const {
    data,
    hasError,
    loading,
    fetching,
    refreshing,
    reload: reloadFirst,
    refresh: refreshFirst,
  } = useRemoteData(fetcher, key, {
    freshMs: CACHE_FRESH_MS.catalog,
    validate: isCatalogPage,
  });

  const [extra, setExtra] = useState<ExtraPages>(NO_PAGES);
  const [loadingMore, setLoadingMore] = useState(false);
  const pageController = useRef<AbortController | null>(null);
  const pageTicket = useRef(0);
  const loadingMoreRef = useRef(false);
  const keyRef = useRef(key);

  // The key owns the extra pages: a new term or filter starts at page 1 again.
  // Reset during render so a key change never shows the previous pages.
  if (extra.key !== key) {
    setExtra({ ...NO_PAGES, key });
    setLoadingMore(false);
  }

  // The page still in flight must not land in the new listing
  useEffect(() => {
    keyRef.current = key;
    pageController.current?.abort();
    pageController.current = null;
    pageTicket.current += 1;
    loadingMoreRef.current = false;
  }, [key]);

  useEffect(
    () => () => {
      pageController.current?.abort();
      pageTicket.current += 1;
    },
    [],
  );

  const active = extra.key === key ? extra : { ...NO_PAGES, key };
  const items = useMemo(
    () => appendPage(data?.items ?? [], active.items).items,
    [data, active.items],
  );
  const hasMore = term
    ? false
    : active.hasMore !== null
      ? active.hasMore
      : (data?.hasMore ?? false);

  const resetPages = useCallback(() => {
    pageController.current?.abort();
    pageController.current = null;
    pageTicket.current += 1;
    loadingMoreRef.current = false;
    setExtra({ ...NO_PAGES, key });
    setLoadingMore(false);
  }, [key]);

  const reload = useCallback(() => {
    resetPages();
    reloadFirst();
  }, [resetPages, reloadFirst]);

  const refresh = useCallback(() => {
    resetPages();
    refreshFirst();
  }, [resetPages, refreshFirst]);

  const loadMore = useCallback(() => {
    if (term || !hasMore || loadingMoreRef.current || fetching) {
      return;
    }

    const controller = new AbortController();
    pageController.current = controller;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    const ticket = ++pageTicket.current;
    const nextPage = active.nextPage;
    const startedAt = performance.now();

    void withTimeout(controller, REQUEST_TIMEOUT_MS, () =>
      fetchCatalog(filter, nextPage, controller.signal),
    )
      .then((page) => {
        if (ticket !== pageTicket.current || keyRef.current !== key) {
          return;
        }

        setExtra((prev) => {
          const current = prev.key === key ? prev : { ...NO_PAGES, key };
          const merged = appendPage(current.items, page.items);

          log.debug('discover', 'page', {
            page: nextPage,
            added: merged.added,
            ms: ms(startedAt),
          });

          return {
            key,
            items: merged.items,
            nextPage: nextPage + 1,
            hasMore: page.hasMore,
          };
        });
      })
      .catch((error: unknown) => {
        // A filter change aborts the page: the new listing owns the flag now.
        if (!controller.signal.aborted) {
          log.warn('discover', `page ${nextPage} failed`, {
            ms: ms(startedAt),
            reason: reason(error),
          });
        }
      })
      .finally(() => {
        if (ticket === pageTicket.current) {
          loadingMoreRef.current = false;
          setLoadingMore(false);
        }
      });
  }, [term, hasMore, fetching, active.nextPage, filter, key]);

  return {
    items,
    loading,
    fetching,
    hasError,
    refreshing,
    reload,
    refresh,
    loadMore,
    hasMore,
    loadingMore,
  };
}
