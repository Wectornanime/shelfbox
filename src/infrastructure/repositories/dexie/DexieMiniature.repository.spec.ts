import { DexieMiniatureRepository } from "./";

import { dexieDatabase } from "@/infrastructure/database";
import Miniature from "@/domain/entities/Miniature";

describe("DexieMiniatureRepository", () => {
  let repository: DexieMiniatureRepository;

  beforeEach(async () => {
    repository = new DexieMiniatureRepository();

    await dexieDatabase.miniatures.clear();
  });

  it("should create a miniature", async () => {
    const miniature: Miniature = {
      id: "miniature-1",
      collectionId: "collection-1",
      name: "Nissan Skyline GT-R",
      brand: "Hot Wheels",
      scale: "1:64",
      images: [],
      quantity: 1,
      favorite: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await repository.create(miniature);

    const result = await dexieDatabase.miniatures.get(miniature.id);

    expect(result).toEqual(miniature);
  });

  it("should return all miniatures", async () => {
    const miniatures: Miniature[] = [
      {
        id: "miniature-1",
        collectionId: "collection-1",
        name: "Nissan Skyline GT-R",
        brand: "Hot Wheels",
        scale: "1:64",
        images: [],
        quantity: 1,
        favorite: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "miniature-2",
        collectionId: "collection-1",
        name: "Toyota Supra MK4",
        brand: "Matchbox",
        scale: "1:64",
        images: [],
        quantity: 1,
        favorite: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    await dexieDatabase.miniatures.bulkAdd(miniatures);

    const result = await repository.findAll();

    expect(result).toEqual(miniatures);
  });

  it("should return a miniature by id", async () => {
    const miniature: Miniature = {
      id: "miniature-1",
      collectionId: "collection-1",
      name: "Nissan Skyline GT-R",
      brand: "Hot Wheels",
      scale: "1:64",
      images: [],
      quantity: 1,
      favorite: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await dexieDatabase.miniatures.add(miniature);

    const result = await repository.findById("miniature-1");

    expect(result).toEqual(miniature);
  });

  it("should return null when miniature is not found by id", async () => {
    const result = await repository.findById("non-existent-id");

    expect(result).toBeNull();
  });

  it("should update an existing miniature", async () => {
    const miniature: Miniature = {
      id: "miniature-1",
      collectionId: "collection-1",
      name: "Nissan Skyline GT-R",
      brand: "Hot Wheels",
      scale: "1:64",
      images: [],
      quantity: 1,
      favorite: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await dexieDatabase.miniatures.add(miniature);

    const updatedMiniature: Miniature = {
      ...miniature,
      name: "Nissan Skyline GT-R R34",
      favorite: true,
      updatedAt: new Date(),
    };

    await repository.update(updatedMiniature);

    const result = await dexieDatabase.miniatures.get("miniature-1");

    expect(result).toEqual(updatedMiniature);
  });

  it("should delete a miniature by id", async () => {
    const miniature: Miniature = {
      id: "miniature-1",
      collectionId: "collection-1",
      name: "Nissan Skyline GT-R",
      brand: "Hot Wheels",
      scale: "1:64",
      images: [],
      quantity: 1,
      favorite: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await dexieDatabase.miniatures.add(miniature);

    await repository.delete("miniature-1");

    const result = await dexieDatabase.miniatures.get("miniature-1");

    expect(result).toBeUndefined();
  });

  it("should return all miniatures by collection id", async () => {
    const miniatures: Miniature[] = [
      {
        id: "miniature-1",
        collectionId: "collection-1",
        name: "Nissan Skyline GT-R",
        brand: "Hot Wheels",
        scale: "1:64",
        images: [],
        quantity: 1,
        favorite: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "miniature-2",
        collectionId: "collection-1",
        name: "Toyota Supra MK4",
        brand: "Matchbox",
        scale: "1:64",
        images: [],
        quantity: 1,
        favorite: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "miniature-3",
        collectionId: "collection-2",
        name: "Porsche 911 GT3",
        brand: "Mini GT",
        scale: "1:64",
        images: [],
        quantity: 1,
        favorite: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    await dexieDatabase.miniatures.bulkAdd(miniatures);

    const result = await repository.findByCollectionId("collection-1");

    expect(result).toEqual([miniatures[0], miniatures[1]]);
  });

  it("should return an empty array when no miniatures match collection id", async () => {
    const miniature: Miniature = {
      id: "miniature-1",
      collectionId: "collection-1",
      name: "Nissan Skyline GT-R",
      brand: "Hot Wheels",
      scale: "1:64",
      images: [],
      quantity: 1,
      favorite: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await dexieDatabase.miniatures.add(miniature);

    const result = await repository.findByCollectionId(
      "non-existent-collection",
    );

    expect(result).toEqual([]);
  });

  it("should filter miniatures by name ignoring case and accents", async () => {
    const miniatures: Miniature[] = [
      {
        id: "miniature-1",
        collectionId: "collection-1",
        name: "Nissan Skyline GT-R",
        description: "Carro japonês",
        brand: "Hot Wheels",
        scale: "1:64",
        images: [],
        quantity: 1,
        favorite: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "miniature-2",
        collectionId: "collection-1",
        name: "Porsche 911 GT3",
        description: "Carro alemão",
        brand: "Maisto",
        scale: "1:18",
        images: [],
        quantity: 1,
        favorite: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    await dexieDatabase.miniatures.bulkAdd(miniatures);

    const result = await repository.findByCollectionId("collection-1", {
      term: "JAPONES",
    });

    expect(result).toEqual([miniatures[0]]);
  });

  it("should filter miniatures by brand and scale", async () => {
    const miniatures: Miniature[] = [
      {
        id: "miniature-1",
        collectionId: "collection-1",
        name: "Nissan Skyline GT-R",
        brand: "Hot Wheels",
        scale: "1:64",
        images: [],
        quantity: 1,
        favorite: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "miniature-2",
        collectionId: "collection-1",
        name: "Porsche 911 GT3",
        brand: "Maisto",
        scale: "1:18",
        images: [],
        quantity: 1,
        favorite: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    await dexieDatabase.miniatures.bulkAdd(miniatures);

    const byBrand = await repository.findByCollectionId("collection-1", {
      term: "maisto",
    });
    const byScale = await repository.findByCollectionId("collection-1", {
      term: "1:64",
    });

    expect(byBrand).toEqual([miniatures[1]]);
    expect(byScale).toEqual([miniatures[0]]);
  });

  it("should return all miniatures from the collection when the term is empty", async () => {
    const miniatures: Miniature[] = [
      {
        id: "miniature-1",
        collectionId: "collection-1",
        name: "Nissan Skyline GT-R",
        brand: "Hot Wheels",
        scale: "1:64",
        images: [],
        quantity: 1,
        favorite: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "miniature-2",
        collectionId: "collection-1",
        name: "Porsche 911 GT3",
        brand: "Maisto",
        scale: "1:18",
        images: [],
        quantity: 1,
        favorite: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    await dexieDatabase.miniatures.bulkAdd(miniatures);

    const result = await repository.findByCollectionId("collection-1", {
      term: "  ",
    });

    expect(result).toEqual(miniatures);
  });

  it("should return an empty array when no miniature matches the term", async () => {
    await dexieDatabase.miniatures.add({
      id: "miniature-1",
      collectionId: "collection-1",
      name: "Nissan Skyline GT-R",
      brand: "Hot Wheels",
      scale: "1:64",
      images: [],
      quantity: 1,
      favorite: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await repository.findByCollectionId("collection-1", {
      term: "ferrari",
    });

    expect(result).toEqual([]);
  });

  it("should apply offset and limit within the collection", async () => {
    const miniatures: Miniature[] = [
      {
        id: "miniature-1",
        collectionId: "collection-1",
        name: "Nissan Skyline GT-R",
        brand: "Hot Wheels",
        scale: "1:64",
        images: [],
        quantity: 1,
        favorite: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "miniature-2",
        collectionId: "collection-1",
        name: "Toyota Supra MK4",
        brand: "Hot Wheels",
        scale: "1:64",
        images: [],
        quantity: 1,
        favorite: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "miniature-3",
        collectionId: "collection-1",
        name: "Porsche 911 GT3",
        brand: "Maisto",
        scale: "1:18",
        images: [],
        quantity: 1,
        favorite: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "miniature-4",
        collectionId: "collection-2",
        name: "Mazda RX-7",
        brand: "Hot Wheels",
        scale: "1:64",
        images: [],
        quantity: 1,
        favorite: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    await dexieDatabase.miniatures.bulkAdd(miniatures);

    const result = await repository.findByCollectionId("collection-1", {
      offset: 1,
      limit: 2,
    });

    expect(result).toEqual([miniatures[1], miniatures[2]]);
  });
});
