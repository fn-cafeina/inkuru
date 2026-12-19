import {
  EMPTY_FILTER,
  catalogQuery,
  filterSummary,
} from './catalogFilter';

function assertEqual<T>(actual: T, expected: T, label: string): void {
  if (actual !== expected) {
    throw new Error(
      `${label}: expected ${String(expected)}, received ${String(actual)}`,
    );
  }
}

const base = catalogQuery(EMPTY_FILTER, 1);
assertEqual(
  base.includes('type='),
  false,
  'an empty filter carries no type',
);
assertEqual(
  base.includes('demography='),
  false,
  'an empty filter carries no demography',
);
assertEqual(
  base.includes('genders'),
  false,
  'an empty filter carries no genres',
);
assertEqual(base.includes('page='), false, 'page 1 is the bare route');
assertEqual(
  base,
  '/biblioteca?order_item=likes_count&order_dir=desc&title=&filter_by=title&author_filter=',
  'the base route keeps the site sorting',
);

const full = catalogQuery(
  {
    type: 'manhwa',
    demography: 'seinen',
    status: 'completed',
    genre: '1',
  },
  3,
);
assertEqual(full.includes('type=manhwa'), true, 'type is set');
assertEqual(full.includes('demography=seinen'), true, 'demography is set');
assertEqual(full.includes('status=completed'), true, 'status is set');
assertEqual(
  full.includes('genders%5B%5D=1'),
  true,
  'the genre id travels',
);
assertEqual(full.includes('genders%5B%5D=8'), false, 'only one genre travels');
assertEqual(full.endsWith('&page=3'), true, 'later pages carry page');

assertEqual(filterSummary(EMPTY_FILTER), null, 'no filter has no summary');
assertEqual(
  filterSummary({ ...EMPTY_FILTER, status: 'completed' }),
  'Completado',
  'one filter shows its label',
);
assertEqual(
  filterSummary({
    ...EMPTY_FILTER,
    type: 'manhwa',
    genre: '1',
  }),
  '2 filtros',
  'several filters count',
);

console.log('catalogFilter ok');
