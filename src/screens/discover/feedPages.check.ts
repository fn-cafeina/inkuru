import type { MangaListItem } from '@/source/zonatmo';
import { appendPage } from './feedPages';

function assertEqual<T>(actual: T, expected: T, label: string): void {
  if (actual !== expected) {
    throw new Error(
      `${label}: expected ${String(expected)}, received ${String(actual)}`,
    );
  }
}

function item(path: string): MangaListItem {
  return { title: path, cover: `https://x/${path}.jpg`, path };
}

const first = [item('/library/a'), item('/library/b')];

const extra = appendPage(first, [item('/library/b'), item('/library/c')]);
assertEqual(extra.items.length, 3, 'a repeated card is not appended twice');
assertEqual(extra.added, 1, 'only the new card counts');
assertEqual(
  extra.items.map((entry) => entry.path).join(','),
  '/library/a,/library/b,/library/c',
  'the new card keeps order',
);

const empty = appendPage(first, []);
assertEqual(empty.items.length, 2, 'an empty page keeps the list');
assertEqual(empty.added, 0, 'an empty page adds nothing');

const repeated = appendPage(first, [item('/library/a'), item('/library/b')]);
assertEqual(repeated.added, 0, 'a fully repeated page adds nothing');

console.log('feedPages ok');
