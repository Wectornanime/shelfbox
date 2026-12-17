import Collection from "@/domain/entities/Collection";
import Miniature from "@/domain/entities/Miniature";
import {
  CollectionSortField,
  MiniatureFilterOptions,
  MiniatureFilters,
  MiniatureSortField,
  SortDirection,
} from "@/domain/models/list.model";
import { normalizeText } from "@/domain/utils/search";

const SCALE_PATTERN = /^\s*1[:/](\d+)\s*$/;

export function compareText(a: string, b: string): number {
  return a.localeCompare(b, "pt-BR", { sensitivity: "base" });
}

export function parseScaleDenominator(scale: string): number | null {
  const match = SCALE_PATTERN.exec(scale);

  if (!match) return null;

  return Number(match[1]);
}

export function compareScale(a: string, b: string): number {
  const denominatorA = parseScaleDenominator(a);
  const denominatorB = parseScaleDenominator(b);

  if (denominatorA !== null && denominatorB !== null) {
    return denominatorA - denominatorB;
  } else if (denominatorA !== null) {
    return -1;
  } else if (denominatorB !== null) {
    return 1;
  }

  return compareText(a, b);
}

function compareId(a: string, b: string): number {
  if (a === b) return 0;

  return a < b ? -1 : 1;
}

function createComparator<T extends { id: string; createdAt: Date }>(
  compareField: (a: T, b: T) => number,
  direction: SortDirection,
) {
  const factor = direction === "asc" ? 1 : -1;

  return (a: T, b: T): number => {
    const fieldResult = compareField(a, b) * factor;

    if (fieldResult !== 0) return fieldResult;

    const createdAtResult = b.createdAt.getTime() - a.createdAt.getTime();

    if (createdAtResult !== 0) return createdAtResult;

    return compareId(a.id, b.id);
  };
}

export function sortCollections(
  collections: Collection[],
  sortBy: CollectionSortField = "createdAt",
  direction: SortDirection = "desc",
): Collection[] {
  const comparator = createComparator<Collection>((a, b) => {
    if (sortBy === "name") return compareText(a.name, b.name);

    return a.createdAt.getTime() - b.createdAt.getTime();
  }, direction);

  return [...collections].sort(comparator);
}

export function sortMiniatures(
  miniatures: Miniature[],
  sortBy: MiniatureSortField = "createdAt",
  direction: SortDirection = "desc",
): Miniature[] {
  const comparator = createComparator<Miniature>((a, b) => {
    switch (sortBy) {
      case "name":
        return compareText(a.name, b.name);
      case "brand":
        return compareText(a.brand, b.brand);
      case "scale":
        return compareScale(a.scale, b.scale);
      case "favorite":
        return Number(a.favorite) - Number(b.favorite);
      case "acquired":
        return Number(a.acquired) - Number(b.acquired);
      default:
        return a.createdAt.getTime() - b.createdAt.getTime();
    }
  }, direction);

  return [...miniatures].sort(comparator);
}

function matchesAnyText(value: string, selected: string[]): boolean {
  const normalizedValue = normalizeText(value.trim());

  return selected.some(
    (item) => normalizeText(item.trim()) === normalizedValue,
  );
}

function matchesScale(value: string, selected: string[]): boolean {
  const denominator = parseScaleDenominator(value);

  return selected.some((item) => {
    const selectedDenominator = parseScaleDenominator(item);

    if (denominator !== null && selectedDenominator !== null) {
      return denominator === selectedDenominator;
    }

    return matchesAnyText(value, [item]);
  });
}

export function matchesMiniatureFilters(
  miniature: Miniature,
  filters?: MiniatureFilters,
): boolean {
  if (!filters) return true;

  const { brands, scales, quantities, favorite, acquired } = filters;

  if (brands && brands.length > 0) {
    if (!matchesAnyText(miniature.brand, brands)) return false;
  }

  if (scales && scales.length > 0) {
    if (!matchesScale(miniature.scale, scales)) return false;
  }

  if (quantities && quantities.length > 0) {
    if (!quantities.includes(miniature.quantity)) return false;
  }

  if (favorite && favorite.length > 0) {
    if (!favorite.includes(miniature.favorite)) return false;
  }

  if (acquired && acquired.length > 0) {
    if (!acquired.includes(miniature.acquired)) return false;
  }

  return true;
}

export function hasActiveMiniatureFilters(filters?: MiniatureFilters): boolean {
  if (!filters) return false;

  return Boolean(
    filters.brands?.length ||
      filters.scales?.length ||
      filters.quantities?.length ||
      filters.favorite?.length ||
      filters.acquired?.length,
  );
}

export function countActiveMiniatureFilters(
  filters?: MiniatureFilters,
): number {
  if (!filters) return 0;

  return (
    (filters.brands?.length ?? 0) +
    (filters.scales?.length ?? 0) +
    (filters.quantities?.length ?? 0) +
    (filters.favorite?.length ?? 0) +
    (filters.acquired?.length ?? 0)
  );
}

function distinctTextValues(values: string[]): string[] {
  const valuesByKey = new Map<string, string>();

  for (const value of values) {
    const trimmed = value.trim();

    if (!trimmed) continue;

    const key = normalizeText(trimmed);

    if (!valuesByKey.has(key)) {
      valuesByKey.set(key, trimmed);
    }
  }

  return [...valuesByKey.values()];
}

export function buildMiniatureFilterOptions(
  miniatures: Miniature[],
): MiniatureFilterOptions {
  const quantities = new Set<number>();
  const favorites = new Set<boolean>();
  const acquired = new Set<boolean>();

  for (const miniature of miniatures) {
    quantities.add(miniature.quantity);
    favorites.add(miniature.favorite);
    acquired.add(miniature.acquired);
  }

  return {
    brands: distinctTextValues(miniatures.map((item) => item.brand)).sort(
      compareText,
    ),
    scales: distinctTextValues(miniatures.map((item) => item.scale)).sort(
      compareScale,
    ),
    quantities: [...quantities].sort((a, b) => a - b),
    favorites: [...favorites].sort((a, b) => Number(b) - Number(a)),
    acquired: [...acquired].sort((a, b) => Number(b) - Number(a)),
  };
}
