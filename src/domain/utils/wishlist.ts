import { WishlistEntry } from "@/domain/models/wishlist.model";

export interface WishlistCollectionOption {
  id: string;
  name: string;
}

export function listWishlistCollections(
  entries: Array<Pick<WishlistEntry, "collectionId" | "collectionName">>,
): WishlistCollectionOption[] {
  const names = new Map<string, string>();

  for (const entry of entries) {
    if (!names.has(entry.collectionId)) {
      names.set(entry.collectionId, entry.collectionName ?? "Coleção removida");
    }
  }

  return Array.from(names, ([id, name]) => ({ id, name })).sort((a, b) =>
    a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" }),
  );
}

export function filterWishlistByCollection<
  T extends Pick<WishlistEntry, "collectionId">,
>(entries: T[], collectionId?: string): T[] {
  if (!collectionId) return entries;

  return entries.filter((entry) => entry.collectionId === collectionId);
}
