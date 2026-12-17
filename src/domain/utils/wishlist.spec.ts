import {
  filterWishlistByCollection,
  listWishlistCollections,
} from "./wishlist";

import { WishlistEntry } from "@/domain/models/wishlist.model";

function createEntry(overrides: Partial<WishlistEntry> = {}): WishlistEntry {
  return {
    collectionId: "collection-1",
    collectionName: "Hot Wheels",
    miniatureId: "miniature-1",
    name: "Batmobile",
    brand: "Hot Wheels",
    scale: "1:64",
    favorite: false,
    quantity: 1,
    ...overrides,
  };
}

describe("wishlist utils", () => {
  describe("listWishlistCollections", () => {
    it("should return unique collections sorted by name", () => {
      const collections = listWishlistCollections([
        createEntry({ collectionId: "2", collectionName: "Maisto" }),
        createEntry({ collectionId: "1", collectionName: "Hot Wheels" }),
        createEntry({ collectionId: "2", collectionName: "Maisto" }),
      ]);

      expect(collections).toEqual([
        { id: "1", name: "Hot Wheels" },
        { id: "2", name: "Maisto" },
      ]);
    });

    it("should fall back to a label when the collection name is missing", () => {
      const collections = listWishlistCollections([
        createEntry({ collectionId: "missing", collectionName: undefined }),
      ]);

      expect(collections).toEqual([
        { id: "missing", name: "Coleção removida" },
      ]);
    });

    it("should return an empty list when there are no entries", () => {
      expect(listWishlistCollections([])).toEqual([]);
    });
  });

  describe("filterWishlistByCollection", () => {
    const entries = [
      createEntry({ collectionId: "1", miniatureId: "miniature-1" }),
      createEntry({ collectionId: "2", miniatureId: "miniature-2" }),
    ];

    it("should return every entry when no collection is selected", () => {
      expect(filterWishlistByCollection(entries)).toBe(entries);
    });

    it("should return only entries from the selected collection", () => {
      const result = filterWishlistByCollection(entries, "2");

      expect(result.map((entry) => entry.miniatureId)).toEqual(["miniature-2"]);
    });
  });
});
