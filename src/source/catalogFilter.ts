// One route carries every filter: `/biblioteca` reads `type`, `demography`,
// `status` and `genders[]` server-side and they combine. Page 1 of a filter
// combination is cached; later pages are re-requested.
const CATALOG_PATH = '/biblioteca';

/** The site caps the genre checkboxes at five. */
export const MAX_GENRES = 5;

export interface CatalogFilter {
  type: string | null;
  demography: string | null;
  status: string | null;
  genres: string[];
}

export const EMPTY_FILTER: CatalogFilter = {
  type: null,
  demography: null,
  status: null,
  genres: [],
};

export interface FilterOption {
  value: string;
  label: string;
}

/** `type` values, from the site's own select. */
export const CATALOG_TYPES: FilterOption[] = [
  { value: 'manga', label: 'Manga' },
  { value: 'manhua', label: 'Manhua' },
  { value: 'manhwa', label: 'Manhwa' },
  { value: 'webtoon', label: 'Webtoon' },
  { value: 'novel', label: 'Novela' },
  { value: 'comic', label: 'Comic' },
  { value: 'one_shot', label: 'One shot' },
  { value: 'doujinshi', label: 'Doujinshi' },
  { value: 'oel', label: 'OEL' },
];

/** `demography` values, from the site's own select. */
export const CATALOG_DEMOGRAPHIES: FilterOption[] = [
  { value: 'seinen', label: 'Seinen' },
  { value: 'shoujo', label: 'Shoujo' },
  { value: 'shounen', label: 'Shounen' },
  { value: 'josei', label: 'Josei' },
  { value: 'kodomo', label: 'Kodomo' },
];

/** `status` values, from the site's own select. */
export const CATALOG_STATUSES: FilterOption[] = [
  { value: 'ongoing', label: 'En emisión' },
  { value: 'completed', label: 'Completado' },
  { value: 'ended', label: 'Finalizado' },
  { value: 'hiatus', label: 'En pausa' },
  { value: 'cancelled', label: 'Cancelado' },
];

// The site's genre list has 159 ids: duplicates in two languages, scan groups
// and typos. Only the ones a reader picks are kept, ids kept as the site's.
export const CATALOG_GENRES: FilterOption[] = [
  { value: '27', label: '+18' },
  { value: '111', label: 'Academia' },
  { value: '1', label: 'Acción' },
  { value: '32', label: 'Adulto' },
  { value: '71', label: 'Animación' },
  { value: '47', label: 'Apocalíptico' },
  { value: '41', label: 'Artes Marciales' },
  { value: '2', label: 'Aventura' },
  { value: '30', label: 'Boys Love' },
  { value: '62', label: 'Ciberpunk' },
  { value: '9', label: 'Ciencia Ficción' },
  { value: '3', label: 'Comedia' },
  { value: '66', label: 'Crimen' },
  { value: '46', label: 'Deporte' },
  { value: '50', label: 'Demonios' },
  { value: '147', label: 'Detective' },
  { value: '4', label: 'Drama' },
  { value: '19', label: 'Ecchi' },
  { value: '18', label: 'Escolar' },
  { value: '151', label: 'Evolución' },
  { value: '25', label: 'Familia' },
  { value: '5', label: 'Fantasía' },
  { value: '121', label: 'Fantasía oscura' },
  { value: '98', label: 'Fantasía urbana' },
  { value: '109', label: 'Gag Humor' },
  { value: '54', label: 'Género Bender' },
  { value: '35', label: 'Girls Love' },
  { value: '44', label: 'Gore' },
  { value: '91', label: 'Gourmet' },
  { value: '64', label: 'Guerra' },
  { value: '20', label: 'Harem' },
  { value: '40', label: 'Harem Inverso' },
  { value: '55', label: 'Historia' },
  { value: '14', label: 'Histórico' },
  { value: '6', label: 'Horror' },
  { value: '16', label: 'Isekai' },
  { value: '51', label: 'Josei' },
  { value: '126', label: 'Love Polygon' },
  { value: '33', label: 'Maduro' },
  { value: '164', label: 'Mafia' },
  { value: '26', label: 'Magia' },
  { value: '17', label: 'Mecha' },
  { value: '43', label: 'Militar' },
  { value: '7', label: 'Misterio' },
  { value: '138', label: 'Murim' },
  { value: '63', label: 'Música' },
  { value: '60', label: 'Niños' },
  { value: '139', label: 'Odio-Amor' },
  { value: '69', label: 'Oeste' },
  { value: '158', label: 'Oficina' },
  { value: '132', label: 'Omegaverse' },
  { value: '56', label: 'Parodia' },
  { value: '65', label: 'Policiaco' },
  { value: '15', label: 'Psicológico' },
  { value: '120', label: 'Primer amor' },
  { value: '61', label: 'Realidad' },
  { value: '49', label: 'Realidad Virtual' },
  { value: '22', label: 'Recuentos de la vida' },
  { value: '36', label: 'Reencarnación' },
  { value: '24', label: 'Regresión' },
  { value: '8', label: 'Romance' },
  { value: '59', label: 'Samurái' },
  { value: '53', label: 'Seinen' },
  { value: '23', label: 'Shoujo' },
  { value: '73', label: 'Shounen' },
  { value: '39', label: 'Sistema' },
  { value: '118', label: 'Sistema de Niveles' },
  { value: '29', label: 'Smut' },
  { value: '12', label: 'Sobrenatural' },
  { value: '48', label: 'Supervivencia' },
  { value: '58', label: 'Superpoderes' },
  { value: '122', label: 'Suspense' },
  { value: '67', label: 'Telenovela' },
  { value: '13', label: 'Thriller' },
  { value: '140', label: 'Toxicidad' },
  { value: '130', label: 'Trabajo' },
  { value: '37', label: 'Tragedia' },
  { value: '38', label: 'Transmigración' },
  { value: '68', label: 'Traps' },
  { value: '57', label: 'Vampiros' },
  { value: '128', label: 'Venganza' },
  { value: '124', label: 'Viaje en el tiempo' },
  { value: '10', label: 'Vida Cotidiana' },
  { value: '28', label: 'Vida Escolar' },
  { value: '116', label: 'Video Game' },
  { value: '72', label: 'Webcomic' },
  { value: '31', label: 'Yaoi' },
  { value: '52', label: 'Yuri' },
];

function optionLabel(
  options: FilterOption[],
  value: string | null,
): string | null {
  return options.find((option) => option.value === value)?.label ?? null;
}

/** Full browse URL; absent values stay out so the route ignores them. */
export function catalogQuery(filter: CatalogFilter, page: number): string {
  const params = new URLSearchParams({
    order_item: 'likes_count',
    order_dir: 'desc',
    title: '',
    filter_by: 'title',
    author_filter: '',
  });

  if (filter.type !== null) {
    params.set('type', filter.type);
  }
  if (filter.demography !== null) {
    params.set('demography', filter.demography);
  }
  if (filter.status !== null) {
    params.set('status', filter.status);
  }
  for (const genre of filter.genres) {
    params.append('genders[]', genre);
  }
  if (page > 1) {
    params.set('page', String(page));
  }

  return `${CATALOG_PATH}?${params.toString()}`;
}

/** What the filter button says: the picked values, or how many. */
export function filterSummary(filter: CatalogFilter): string | null {
  const labels: string[] = [];
  const type = optionLabel(CATALOG_TYPES, filter.type);
  const demography = optionLabel(CATALOG_DEMOGRAPHIES, filter.demography);
  const status = optionLabel(CATALOG_STATUSES, filter.status);
  const genreLabels = filter.genres
    .map((genre) => optionLabel(CATALOG_GENRES, genre))
    .filter((label): label is string => label !== null);

  if (type !== null) labels.push(type);
  if (demography !== null) labels.push(demography);
  if (status !== null) labels.push(status);
  labels.push(...genreLabels);

  if (labels.length === 0) return null;
  if (labels.length === 1) return labels[0] ?? null;
  return `${labels.length} filtros`;
}
