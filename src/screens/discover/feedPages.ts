import type { MangaListItem } from '@/source/zonatmo';

/**
 * Browse pages shift between requests: a new title pushes the previous page's
 * last card into the next one. Appending by path keeps a card from showing
 * twice, and `added` counts what actually landed.
 */
export function appendPage(
  current: MangaListItem[],
  incoming: MangaListItem[],
): { items: MangaListItem[]; added: number } {
  const seen = new Set(current.map((item) => item.path));
  const fresh: MangaListItem[] = [];

  for (const item of incoming) {
    if (seen.has(item.path)) {
      continue;
    }

    seen.add(item.path);
    fresh.push(item);
  }

  return { items: [...current, ...fresh], added: fresh.length };
}
