export const readerCacheKey = (chapterPath: string) =>
  `reader:${chapterPath}`;

export const discoverCacheKey = (term: string, catalogPath: string) =>
  term ? `discover:search:${term}` : `discover:catalog:${catalogPath}`;
