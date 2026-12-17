import { SearchParams } from "@/domain/models/search.model";

export type SortDirection = "asc" | "desc";

export type CollectionSortField = "createdAt" | "name";

export type MiniatureSortField =
  | "createdAt"
  | "name"
  | "brand"
  | "scale"
  | "favorite"
  | "acquired";

export interface MiniatureFilters {
  brands?: string[];
  scales?: string[];
  quantities?: number[];
  favorite?: boolean[];
  acquired?: boolean[];
}

export interface CollectionListParams extends SearchParams {
  sortBy?: CollectionSortField;
  sortDirection?: SortDirection;
}

export interface MiniatureListParams extends SearchParams {
  filters?: MiniatureFilters;
  sortBy?: MiniatureSortField;
  sortDirection?: SortDirection;
}

export interface MiniatureFilterOptions {
  brands: string[];
  scales: string[];
  quantities: number[];
  favorites: boolean[];
  acquired: boolean[];
}
