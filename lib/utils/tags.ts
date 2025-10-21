export function extractUniqueTags<T extends { tags?: string[] }>(
  entities: T[]
): string[] {
  return Array.from(new Set(entities.flatMap(e => e.tags || []))).sort();
}

export function filterByTags<T extends { tags?: string[] }>(
  entities: T[],
  selectedTag: string
): T[] {
  if (selectedTag === 'all') return entities;
  return entities.filter(e => (e.tags || []).includes(selectedTag));
}
