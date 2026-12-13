import Dexie from "dexie";

import { DATABASE_NAME, DATABASE_SCHEMA_V2, DATABASE_VERSION } from "./schema";
import ShelfBoxDatabase from "./ShelfBoxDatabase";

describe("ShelfBoxDatabase", () => {
  let sut: ShelfBoxDatabase | undefined;

  beforeEach(async () => {
    await Dexie.delete(DATABASE_NAME);
  });

  afterEach(async () => {
    sut?.close();
    sut = undefined;

    await Dexie.delete(DATABASE_NAME);
  });

  it("should migrate existing collections and miniatures to version 3", async () => {
    const legacyDatabase = new Dexie(DATABASE_NAME);

    legacyDatabase.version(2).stores(DATABASE_SCHEMA_V2);

    await legacyDatabase.open();

    const createdAt = new Date("2026-01-01T00:00:00.000Z");

    await legacyDatabase.table("collections").add({
      id: "collection-1",
      name: "Hot Wheels",
      createdAt,
      updatedAt: createdAt,
    });

    await legacyDatabase.table("miniatures").add({
      id: "miniature-1",
      collectionId: "collection-1",
      name: "Nissan Skyline GT-R",
      brand: "Hot Wheels",
      scale: "1:64",
      images: [],
      quantity: 1,
      favorite: false,
      acquired: true,
      createdAt,
      updatedAt: createdAt,
    });

    legacyDatabase.close();

    sut = new ShelfBoxDatabase();

    await sut.open();

    const collection = await sut.collections.get("collection-1");
    const miniature = await sut.miniatures.get("miniature-1");

    expect(sut.verno).toBe(DATABASE_VERSION);
    expect(collection).toMatchObject({
      id: "collection-1",
      name: "Hot Wheels",
      tagIds: [],
    });
    expect(collection?.createdAt).toBeDefined();
    expect(collection?.updatedAt).toBeDefined();
    expect((miniature as { tagIds?: string[] })?.tagIds).toEqual([]);
    expect(miniature?.acquired).toBe(true);
  });

  it("should create the tags table at version 3", async () => {
    sut = new ShelfBoxDatabase();

    await sut.open();

    expect(sut.tags).toBeDefined();
    await expect(sut.tags.count()).resolves.toBe(0);
  });
});
