import { DexieMiniatureRepository } from "./";

import Miniature from "@/domain/entities/Miniature";
import Tag from "@/domain/entities/Tag";
import { dexieDatabase } from "@/infrastructure/database";

function createMiniature(overrides: Partial<Miniature> = {}): Miniature {
  return {
    id: "miniature-1",
    collectionId: "collection-1",
    name: "Nissan Skyline GT-R",
    brand: "Hot Wheels",
    scale: "1:64",
    images: [],
    tagIds: [],
    quantity: 1,
    favorite: false,
    acquired: true,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    ...overrides,
  };
}

function createTag(overrides: Partial<Tag> = {}): Tag {
  return {
    id: "tag-1",
    name: "JDM",
    normalizedName: "jdm",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    ...overrides,
  };
}

describe("DexieMiniatureRepository", () => {
  let repository: DexieMiniatureRepository;

  beforeEach(async () => {
    repository = new DexieMiniatureRepository();

    await dexieDatabase.miniatures.clear();
    await dexieDatabase.tags.clear();
  });

  it("should create a miniature", async () => {
    const miniature = createMiniature();

    await repository.create(miniature);

    const result = await dexieDatabase.miniatures.get(miniature.id);

    expect(result).toEqual(miniature);
  });

  it("should return all miniatures", async () => {
    const miniatures = [
      createMiniature({ id: "miniature-1" }),
      createMiniature({
        id: "miniature-2",
        name: "Toyota Supra MK4",
        brand: "Matchbox",
        favorite: true,
      }),
    ];

    await dexieDatabase.miniatures.bulkAdd(miniatures);

    const result = await repository.findAll();

    expect(result).toEqual(miniatures);
  });

  it("should return a miniature by id", async () => {
    const miniature = createMiniature();

    await dexieDatabase.miniatures.add(miniature);

    const result = await repository.findById("miniature-1");

    expect(result).toEqual(miniature);
  });

  it("should return null when miniature is not found by id", async () => {
    const result = await repository.findById("non-existent-id");

    expect(result).toBeNull();
  });

  it("should update an existing miniature", async () => {
    const miniature = createMiniature();

    await dexieDatabase.miniatures.add(miniature);

    const updatedMiniature: Miniature = {
      ...miniature,
      name: "Nissan Skyline GT-R R34",
      favorite: true,
      updatedAt: new Date("2026-01-02T00:00:00.000Z"),
    };

    await repository.update(updatedMiniature);

    const result = await dexieDatabase.miniatures.get("miniature-1");

    expect(result).toEqual(updatedMiniature);
  });

  it("should delete a miniature by id", async () => {
    const miniature = createMiniature();

    await dexieDatabase.miniatures.add(miniature);

    await repository.delete("miniature-1");

    const result = await dexieDatabase.miniatures.get("miniature-1");

    expect(result).toBeUndefined();
  });

  it("should return all miniatures by collection id sorted by createdAt desc", async () => {
    const miniatures = [
      createMiniature({
        id: "miniature-1",
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      }),
      createMiniature({
        id: "miniature-2",
        name: "Toyota Supra MK4",
        createdAt: new Date("2026-01-02T00:00:00.000Z"),
      }),
      createMiniature({
        id: "miniature-3",
        collectionId: "collection-2",
        name: "Porsche 911 GT3",
        brand: "Mini GT",
        createdAt: new Date("2026-01-03T00:00:00.000Z"),
      }),
    ];

    await dexieDatabase.miniatures.bulkAdd(miniatures);

    const result = await repository.findByCollectionId("collection-1");

    expect(result).toEqual([miniatures[1], miniatures[0]]);
  });

  it("should return an empty array when no miniatures match collection id", async () => {
    await dexieDatabase.miniatures.add(createMiniature());

    const result = await repository.findByCollectionId(
      "non-existent-collection",
    );

    expect(result).toEqual([]);
  });

  it("should filter miniatures by name ignoring case and accents", async () => {
    const citroen = createMiniature({
      id: "miniature-1",
      name: "Citroën DS",
      brand: "Norev",
    });
    const porsche = createMiniature({
      id: "miniature-2",
      name: "Porsche 911 GT3",
      brand: "Maisto",
    });

    await dexieDatabase.miniatures.bulkAdd([citroen, porsche]);

    const result = await repository.findByCollectionId("collection-1", {
      term: "CITROEN",
    });

    expect(result).toEqual([citroen]);
  });

  it("should filter miniatures by brand", async () => {
    const hotWheels = createMiniature({
      id: "miniature-1",
      brand: "Hot Wheels",
    });
    const maisto = createMiniature({
      id: "miniature-2",
      brand: "Maisto",
    });

    await dexieDatabase.miniatures.bulkAdd([hotWheels, maisto]);

    const result = await repository.findByCollectionId("collection-1", {
      term: "MAISTO",
    });

    expect(result).toEqual([maisto]);
  });

  it("should filter miniatures by tag name ignoring case and accents", async () => {
    const jdmTag = createTag();
    const classicTag = createTag({
      id: "tag-2",
      name: "Clássicos",
      normalizedName: "classicos",
    });

    await dexieDatabase.tags.bulkAdd([jdmTag, classicTag]);

    const skyline = createMiniature({
      id: "miniature-1",
      name: "Nissan Skyline GT-R",
      brand: "Hot Wheels",
      tagIds: [jdmTag.id],
    });
    const supra = createMiniature({
      id: "miniature-2",
      name: "Toyota Supra MK4",
      brand: "Maisto",
      tagIds: [classicTag.id],
    });

    await dexieDatabase.miniatures.bulkAdd([skyline, supra]);

    const result = await repository.findByCollectionId("collection-1", {
      term: "CLASSICOS",
    });

    expect(result).toEqual([supra]);
  });

  it("should not filter miniatures by description or scale", async () => {
    await dexieDatabase.miniatures.add(
      createMiniature({
        name: "Nissan Skyline GT-R",
        description: "Carro japonês",
        brand: "Hot Wheels",
        scale: "1:64",
      }),
    );

    const byDescription = await repository.findByCollectionId("collection-1", {
      term: "japones",
    });
    const byScale = await repository.findByCollectionId("collection-1", {
      term: "1:64",
    });

    expect(byDescription).toEqual([]);
    expect(byScale).toEqual([]);
  });

  it("should return all miniatures from the collection when the term is empty", async () => {
    const oldest = createMiniature({
      id: "miniature-1",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    });
    const newest = createMiniature({
      id: "miniature-2",
      createdAt: new Date("2026-01-02T00:00:00.000Z"),
    });

    await dexieDatabase.miniatures.bulkAdd([oldest, newest]);

    const result = await repository.findByCollectionId("collection-1", {
      term: "  ",
    });

    expect(result).toEqual([newest, oldest]);
  });

  it("should return an empty array when no miniature matches the term", async () => {
    await dexieDatabase.miniatures.add(createMiniature());

    const result = await repository.findByCollectionId("collection-1", {
      term: "ferrari",
    });

    expect(result).toEqual([]);
  });

  it("should filter by multiple brands using OR within the field", async () => {
    const hotWheels = createMiniature({
      id: "miniature-1",
      brand: "Hot Wheels",
    });
    const lowercaseHotWheels = createMiniature({
      id: "miniature-2",
      brand: "hot wheels",
    });
    const maisto = createMiniature({ id: "miniature-3", brand: "Maisto" });
    const miniGt = createMiniature({ id: "miniature-4", brand: "Mini GT" });

    await dexieDatabase.miniatures.bulkAdd([
      hotWheels,
      lowercaseHotWheels,
      maisto,
      miniGt,
    ]);

    const result = await repository.findByCollectionId("collection-1", {
      filters: { brands: ["Hot Wheels", "Maisto"] },
    });

    expect(result).toEqual([hotWheels, lowercaseHotWheels, maisto]);
  });

  it("should combine filters from different fields using AND", async () => {
    const first = createMiniature({
      id: "miniature-1",
      scale: "1:64",
      quantity: 1,
      favorite: false,
      acquired: true,
    });
    const second = createMiniature({
      id: "miniature-2",
      scale: "1:18",
      quantity: 2,
      favorite: true,
      acquired: false,
    });
    const third = createMiniature({
      id: "miniature-3",
      brand: "Maisto",
      scale: "1:64",
      quantity: 2,
      favorite: true,
      acquired: true,
    });

    await dexieDatabase.miniatures.bulkAdd([first, second, third]);

    const byScaleQuantityAndFavorite = await repository.findByCollectionId(
      "collection-1",
      {
        filters: {
          scales: ["1:64"],
          quantities: [2],
          favorite: [true],
          acquired: [true],
        },
      },
    );
    const byBrandAndQuantity = await repository.findByCollectionId(
      "collection-1",
      {
        filters: {
          brands: ["Hot Wheels"],
          quantities: [1],
        },
      },
    );

    expect(byScaleQuantityAndFavorite).toEqual([third]);
    expect(byBrandAndQuantity).toEqual([first]);
  });

  it("should filter miniatures by acquired state", async () => {
    const acquired = createMiniature({
      id: "miniature-1",
      acquired: true,
    });
    const pending = createMiniature({
      id: "miniature-2",
      acquired: false,
    });

    await dexieDatabase.miniatures.bulkAdd([acquired, pending]);

    const result = await repository.findByCollectionId("collection-1", {
      filters: { acquired: [false] },
    });

    expect(result).toEqual([pending]);
  });

  it("should combine the search term and filters using AND", async () => {
    const hotWheels = createMiniature({
      id: "miniature-1",
      name: "Nissan Skyline GT-R",
      brand: "Hot Wheels",
    });
    const maisto = createMiniature({
      id: "miniature-2",
      name: "Toyota Supra MK4",
      brand: "Maisto",
    });

    await dexieDatabase.miniatures.bulkAdd([hotWheels, maisto]);

    const result = await repository.findByCollectionId("collection-1", {
      term: "nissan",
      filters: { brands: ["Maisto"] },
    });

    expect(result).toEqual([]);
  });

  it("should apply filters before offset and limit", async () => {
    const miniatures = [
      createMiniature({
        id: "miniature-1",
        brand: "Hot Wheels",
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      }),
      createMiniature({
        id: "miniature-2",
        brand: "Hot Wheels",
        createdAt: new Date("2026-01-02T00:00:00.000Z"),
      }),
      createMiniature({
        id: "miniature-3",
        brand: "Maisto",
        createdAt: new Date("2026-01-03T00:00:00.000Z"),
      }),
      createMiniature({
        id: "miniature-4",
        brand: "Hot Wheels",
        createdAt: new Date("2026-01-04T00:00:00.000Z"),
      }),
    ];

    await dexieDatabase.miniatures.bulkAdd(miniatures);

    const result = await repository.findByCollectionId("collection-1", {
      filters: { brands: ["Hot Wheels"] },
      offset: 1,
      limit: 2,
    });

    expect(result).toEqual([miniatures[1], miniatures[0]]);
  });

  it("should derive filter options from collection miniatures", async () => {
    const miniatures = [
      createMiniature({
        id: "miniature-1",
        brand: "Hot Wheels",
        scale: "1:64",
        quantity: 3,
        favorite: false,
        acquired: false,
      }),
      createMiniature({
        id: "miniature-2",
        brand: "hot wheels",
        scale: "1:18",
        quantity: 1,
        favorite: true,
        acquired: true,
      }),
      createMiniature({
        id: "miniature-3",
        brand: "Maisto",
        scale: "1:64",
        quantity: 2,
        favorite: true,
        acquired: false,
      }),
      createMiniature({
        id: "miniature-4",
        collectionId: "collection-2",
        brand: "Mini GT",
        scale: "1:6",
        quantity: 5,
        favorite: true,
        acquired: true,
      }),
    ];

    await dexieDatabase.miniatures.bulkAdd(miniatures);

    const result = await repository.findFilterOptions("collection-1");

    expect(result).toEqual({
      brands: ["Hot Wheels", "Maisto"],
      scales: ["1:18", "1:64"],
      quantities: [1, 2, 3],
      favorites: [true, false],
      acquired: [true, false],
    });
  });

  it("should return empty filter options when the collection has no miniatures", async () => {
    const result = await repository.findFilterOptions("empty-collection");

    expect(result).toEqual({
      brands: [],
      scales: [],
      quantities: [],
      favorites: [],
      acquired: [],
    });
  });
});
