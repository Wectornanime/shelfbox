import { ListWishlistCase } from "./";

import Collection from "@/domain/entities/Collection";
import Miniature from "@/domain/entities/Miniature";
import CollectionRepository from "@/domain/repositories/collection.repository";
import MiniatureRepository from "@/domain/repositories/miniature.repository";
import Image from "@/domain/value-objects/Image";

function createImage(id: string): Image {
  return {
    id,
    path: `images/${id}.png`,
    alt: id,
  };
}

function createCollection(id: string, name: string): Collection {
  return {
    id,
    name,
    tagIds: [],
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z"),
  };
}

function createMiniature(overrides: Partial<Miniature> = {}): Miniature {
  return {
    id: "miniature-1",
    collectionId: "collection-1",
    name: "Batmobile",
    brand: "Hot Wheels",
    scale: "1:64",
    images: [],
    tagIds: [],
    quantity: 1,
    favorite: false,
    acquired: false,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z"),
    ...overrides,
  };
}

describe("ListWishlistCase", () => {
  let miniatureRepository: jest.Mocked<MiniatureRepository>;
  let collectionRepository: jest.Mocked<CollectionRepository>;
  let useCase: ListWishlistCase;

  beforeEach(() => {
    miniatureRepository = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findByCollectionId: jest.fn(),
      findFilterOptions: jest.fn(),
    };

    collectionRepository = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    useCase = new ListWishlistCase(miniatureRepository, collectionRepository);
  });

  it("should return only non-acquired miniatures ordered by newest first", async () => {
    const cover = createImage("image-1");

    collectionRepository.findAll.mockResolvedValue([
      createCollection("collection-1", "Hot Wheels"),
      createCollection("collection-2", "Maisto"),
    ]);

    miniatureRepository.findAll.mockResolvedValue([
      createMiniature({
        id: "miniature-1",
        collectionId: "collection-1",
        name: "Batmobile",
        images: [cover],
        favorite: true,
        quantity: 2,
        createdAt: new Date("2026-01-01T00:00:00Z"),
      }),
      createMiniature({
        id: "miniature-2",
        collectionId: "collection-2",
        name: "Porsche 911",
        acquired: true,
        createdAt: new Date("2026-01-04T00:00:00Z"),
      }),
      createMiniature({
        id: "miniature-3",
        collectionId: "collection-2",
        name: "Ferrari F40",
        createdAt: new Date("2026-01-03T00:00:00Z"),
      }),
      createMiniature({
        id: "miniature-4",
        collectionId: "collection-1",
        name: "Skyline",
        createdAt: new Date("2026-01-02T00:00:00Z"),
      }),
    ]);

    const result = await useCase.execute();

    expect(miniatureRepository.findAll).toHaveBeenCalledTimes(1);
    expect(collectionRepository.findAll).toHaveBeenCalledTimes(1);

    expect(result.map((item) => item.miniatureId)).toEqual([
      "miniature-3",
      "miniature-4",
      "miniature-1",
    ]);

    expect(result).toEqual([
      {
        collectionId: "collection-2",
        collectionName: "Maisto",
        miniatureId: "miniature-3",
        name: "Ferrari F40",
        brand: "Hot Wheels",
        scale: "1:64",
        image: undefined,
        favorite: false,
        quantity: 1,
      },
      {
        collectionId: "collection-1",
        collectionName: "Hot Wheels",
        miniatureId: "miniature-4",
        name: "Skyline",
        brand: "Hot Wheels",
        scale: "1:64",
        image: undefined,
        favorite: false,
        quantity: 1,
      },
      {
        collectionId: "collection-1",
        collectionName: "Hot Wheels",
        miniatureId: "miniature-1",
        name: "Batmobile",
        brand: "Hot Wheels",
        scale: "1:64",
        image: cover,
        favorite: true,
        quantity: 2,
      },
    ]);
  });

  it("should return an empty list when every miniature is acquired", async () => {
    collectionRepository.findAll.mockResolvedValue([
      createCollection("collection-1", "Hot Wheels"),
    ]);
    miniatureRepository.findAll.mockResolvedValue([
      createMiniature({ id: "miniature-1", acquired: true }),
      createMiniature({ id: "miniature-2", acquired: true }),
    ]);

    const result = await useCase.execute();

    expect(result).toEqual([]);
  });

  it("should keep items whose collection cannot be resolved", async () => {
    collectionRepository.findAll.mockResolvedValue([]);
    miniatureRepository.findAll.mockResolvedValue([
      createMiniature({
        id: "miniature-1",
        collectionId: "missing-collection",
      }),
    ]);

    const result = await useCase.execute();

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      collectionId: "missing-collection",
      collectionName: undefined,
      miniatureId: "miniature-1",
    });
  });
});
