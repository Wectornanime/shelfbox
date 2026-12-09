import { DexieCollectionRepository } from "./";

import Collection from "@/domain/entities/Collection";
import Tag from "@/domain/entities/Tag";
import { dexieDatabase } from "@/infrastructure/database";

function createCollection(overrides: Partial<Collection> = {}): Collection {
  return {
    id: "collection-1",
    name: "Hot Wheels",
    tagIds: [],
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

describe("DexieCollectionRepository", () => {
  let repository: DexieCollectionRepository;

  beforeEach(async () => {
    repository = new DexieCollectionRepository();

    await dexieDatabase.collections.clear();
    await dexieDatabase.tags.clear();
  });

  it("should create a collection", async () => {
    const collection = createCollection();

    await repository.create(collection);

    const result = await dexieDatabase.collections.get(collection.id);

    expect(result).toEqual(collection);
  });

  it("should return all collections sorted by createdAt desc", async () => {
    const oldest = createCollection({
      id: "collection-1",
      name: "Hot Wheels",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    });
    const newest = createCollection({
      id: "collection-2",
      name: "Maisto",
      createdAt: new Date("2026-01-02T00:00:00.000Z"),
    });

    await dexieDatabase.collections.bulkAdd([oldest, newest]);

    const result = await repository.findAll();

    expect(result).toEqual([newest, oldest]);
  });

  it("should return a collection by id", async () => {
    const collection = createCollection();

    await dexieDatabase.collections.add(collection);

    const result = await repository.findById("collection-1");

    expect(result).toEqual(collection);
  });

  it("should return null when collection is not found by id", async () => {
    const result = await repository.findById("non-existent-id");

    expect(result).toBeNull();
  });

  it("should update an existing collection", async () => {
    const collection = createCollection();

    await dexieDatabase.collections.add(collection);

    const updatedCollection: Collection = {
      ...collection,
      name: "Matchbox",
      updatedAt: new Date("2026-01-03T00:00:00.000Z"),
    };

    await repository.update(updatedCollection);

    const result = await dexieDatabase.collections.get("collection-1");

    expect(result).toEqual(updatedCollection);
  });

  it("should delete a collection by id", async () => {
    const collection = createCollection();

    await dexieDatabase.collections.add(collection);

    await repository.delete("collection-1");

    const result = await dexieDatabase.collections.get("collection-1");

    expect(result).toBeUndefined();
  });

  it("should filter collections by name ignoring case and accents", async () => {
    const collections = [
      createCollection({
        id: "collection-1",
        name: "Coleção Hot Wheels",
        description: "Miniaturas de carros",
      }),
      createCollection({
        id: "collection-2",
        name: "Maisto",
        description: "Carros em escala",
      }),
    ];

    await dexieDatabase.collections.bulkAdd(collections);

    const result = await repository.findAll({ term: "colecao" });

    expect(result).toEqual([collections[0]]);
  });

  it("should filter collections by description", async () => {
    const collections = [
      createCollection({
        id: "collection-1",
        name: "Hot Wheels",
        description: "Miniaturas de carros",
      }),
      createCollection({
        id: "collection-2",
        name: "Maisto",
        description: "Carros em escala",
      }),
    ];

    await dexieDatabase.collections.bulkAdd(collections);

    const result = await repository.findAll({ term: "ESCALA" });

    expect(result).toEqual([collections[1]]);
  });

  it("should filter collections by tag name ignoring case and accents", async () => {
    const jdmTag = createTag();
    const classicTag = createTag({
      id: "tag-2",
      name: "Clássicos",
      normalizedName: "classicos",
    });

    await dexieDatabase.tags.bulkAdd([jdmTag, classicTag]);

    const collections = [
      createCollection({
        id: "collection-1",
        name: "Hot Wheels",
        tagIds: [jdmTag.id],
      }),
      createCollection({
        id: "collection-2",
        name: "Maisto",
        tagIds: [classicTag.id],
      }),
    ];

    await dexieDatabase.collections.bulkAdd(collections);

    const result = await repository.findAll({ term: "CLASSICOS" });

    expect(result).toEqual([collections[1]]);
  });

  it("should return all collections when the term is empty", async () => {
    const collections = [
      createCollection({
        id: "collection-1",
        name: "Hot Wheels",
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      }),
      createCollection({
        id: "collection-2",
        name: "Maisto",
        createdAt: new Date("2026-01-02T00:00:00.000Z"),
      }),
    ];

    await dexieDatabase.collections.bulkAdd(collections);

    const result = await repository.findAll({ term: "   " });

    expect(result).toEqual([collections[1], collections[0]]);
  });

  it("should return an empty array when no collection matches the term", async () => {
    await dexieDatabase.collections.add(createCollection());

    const result = await repository.findAll({ term: "ferrari" });

    expect(result).toEqual([]);
  });

  it("should sort collections by name ascending ignoring case and accents", async () => {
    const collections = [
      createCollection({ id: "collection-1", name: "Beta" }),
      createCollection({ id: "collection-2", name: "Ágata" }),
      createCollection({ id: "collection-3", name: "coleção" }),
    ];

    await dexieDatabase.collections.bulkAdd(collections);

    const result = await repository.findAll({
      sortBy: "name",
      sortDirection: "asc",
    });

    expect(result).toEqual([collections[1], collections[0], collections[2]]);
  });

  it("should apply offset and limit after sorting", async () => {
    const collections = [
      createCollection({
        id: "collection-1",
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      }),
      createCollection({
        id: "collection-2",
        createdAt: new Date("2026-01-02T00:00:00.000Z"),
      }),
      createCollection({
        id: "collection-3",
        createdAt: new Date("2026-01-03T00:00:00.000Z"),
      }),
      createCollection({
        id: "collection-4",
        createdAt: new Date("2026-01-04T00:00:00.000Z"),
      }),
    ];

    await dexieDatabase.collections.bulkAdd(collections);

    const result = await repository.findAll({ offset: 1, limit: 2 });

    expect(result).toEqual([collections[2], collections[1]]);
  });
});
