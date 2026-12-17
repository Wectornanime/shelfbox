import { GetMiniatureFilterOptionsCase } from "./";

import Collection from "@/domain/entities/Collection";
import { MiniatureFilterOptions } from "@/domain/models/list.model";
import CollectionRepository from "@/domain/repositories/collection.repository";
import MiniatureRepository from "@/domain/repositories/miniature.repository";

describe("GetMiniatureFilterOptionsCase", () => {
  let miniatureRepository: jest.Mocked<MiniatureRepository>;
  let collectionRepository: jest.Mocked<CollectionRepository>;
  let sut: GetMiniatureFilterOptionsCase;
  let validCollection: Collection;
  let options: MiniatureFilterOptions;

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

    sut = new GetMiniatureFilterOptionsCase(
      miniatureRepository,
      collectionRepository,
    );

    validCollection = {
      id: "collection-1",
      name: "Hot Wheels",
      tagIds: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    options = {
      brands: ["Hot Wheels", "Maisto"],
      scales: ["1:18", "1:64"],
      quantities: [1, 2],
      favorites: [true, false],
      acquired: [true, false],
    };
  });

  it("should reject when the collectionId is missing", async () => {
    const result = sut.execute("");

    await expect(result).rejects.toThrow(
      "The miniature collectionId is required.",
    );

    expect(collectionRepository.findById).not.toHaveBeenCalled();
    expect(miniatureRepository.findFilterOptions).not.toHaveBeenCalled();
  });

  it("should reject when the collectionId is only whitespace", async () => {
    const result = sut.execute(" ");

    await expect(result).rejects.toThrow(
      "The miniature collectionId is required.",
    );

    expect(collectionRepository.findById).not.toHaveBeenCalled();
    expect(miniatureRepository.findFilterOptions).not.toHaveBeenCalled();
  });

  it("should reject when the collection does not exist", async () => {
    collectionRepository.findById.mockResolvedValue(null);

    const result = sut.execute("invalid-value");

    await expect(result).rejects.toThrow("Collection not found.");

    expect(collectionRepository.findById).toHaveBeenCalledWith("invalid-value");
    expect(miniatureRepository.findFilterOptions).not.toHaveBeenCalled();
  });

  it("should return the filter options of the collection", async () => {
    collectionRepository.findById.mockResolvedValue(validCollection);
    miniatureRepository.findFilterOptions.mockResolvedValue(options);

    const result = await sut.execute("collection-1");

    expect(collectionRepository.findById).toHaveBeenCalledWith("collection-1");
    expect(miniatureRepository.findFilterOptions).toHaveBeenCalledWith(
      "collection-1",
    );
    expect(result).toEqual(options);
  });
});
