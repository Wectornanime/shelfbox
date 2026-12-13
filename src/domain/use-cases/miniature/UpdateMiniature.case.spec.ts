import { UpdateMiniatureCase } from "./";

import MiniatureRepository from "@/domain/repositories/miniature.repository";
import CollectionRepository from "@/domain/repositories/collection.repository";
import ImageService from "@/domain/services/image.service";
import Miniature from "@/domain/entities/Miniature";
import Collection from "@/domain/entities/Collection";
import { TagResolver } from "@/domain/models/tag.model";

describe("UpdateMiniatureCase", () => {
  let miniatureRepository: jest.Mocked<MiniatureRepository>;
  let collectionRepository: jest.Mocked<CollectionRepository>;
  let imageService: jest.Mocked<ImageService>;
  let resolveTagsCase: jest.Mocked<TagResolver>;
  let sut: UpdateMiniatureCase;
  let validMiniature: Miniature;
  let validCollection: Collection;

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

    imageService = {
      save: jest.fn(),
      get: jest.fn(),
      delete: jest.fn(),
    };

    resolveTagsCase = {
      execute: jest.fn(),
    };

    sut = new UpdateMiniatureCase(
      miniatureRepository,
      collectionRepository,
      imageService,
      resolveTagsCase,
    );

    validMiniature = {
      id: "miniature-1",
      collectionId: "collection-1",
      name: "Batmobile",
      brand: "Hot Wheels",
      scale: "1:64",
      favorite: false,
      acquired: true,
      images: [],
      tagIds: [],
      quantity: 1,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    };

    validCollection = {
      id: "collection-1",
      name: "Hot Wheels",
      tagIds: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  });

  it("should reject when id is missing", async () => {
    const result = sut.execute({
      id: "",
      data: {},
    });

    await expect(result).rejects.toThrow("The miniature id is required.");

    expect(miniatureRepository.findById).not.toHaveBeenCalled();
    expect(collectionRepository.findById).not.toHaveBeenCalled();
    expect(miniatureRepository.update).not.toHaveBeenCalled();
  });

  it("should reject when the id contains only whitespace", async () => {
    const result = sut.execute({
      id: " ",
      data: {},
    });

    await expect(result).rejects.toThrow("The miniature id is required.");

    expect(miniatureRepository.findById).not.toHaveBeenCalled();
    expect(collectionRepository.findById).not.toHaveBeenCalled();
    expect(miniatureRepository.update).not.toHaveBeenCalled();
  });

  it("should reject when does not exist the id", async () => {
    miniatureRepository.findById.mockResolvedValue(null);

    const result = sut.execute({
      id: "invalid-id",
      data: {},
    });

    await expect(result).rejects.toThrow("Miniature not found.");

    expect(miniatureRepository.findById).toHaveBeenCalledWith("invalid-id");
    expect(collectionRepository.findById).not.toHaveBeenCalled();
    expect(miniatureRepository.update).not.toHaveBeenCalled();
  });

  it("should reject when the scale is declared empty", async () => {
    miniatureRepository.findById.mockResolvedValue(validMiniature);

    const result = sut.execute({
      id: "valid-id",
      data: { scale: "" },
    });

    await expect(result).rejects.toThrow("The miniature scale is required.");

    expect(miniatureRepository.findById).toHaveBeenCalledWith("valid-id");
    expect(collectionRepository.findById).not.toHaveBeenCalled();
    expect(miniatureRepository.update).not.toHaveBeenCalled();
  });

  it("should reject when the scale is declared with only whitespace", async () => {
    miniatureRepository.findById.mockResolvedValue(validMiniature);

    const result = sut.execute({
      id: "valid-id",
      data: { scale: " " },
    });

    await expect(result).rejects.toThrow("The miniature scale is required.");

    expect(miniatureRepository.findById).toHaveBeenCalledWith("valid-id");
    expect(collectionRepository.findById).not.toHaveBeenCalled();
    expect(miniatureRepository.update).not.toHaveBeenCalled();
  });

  it("should reject when the scale is declared with an invalid value", async () => {
    miniatureRepository.findById.mockResolvedValue(validMiniature);

    const result = sut.execute({
      id: "valid-id",
      data: { scale: "invalid-value" },
    });

    await expect(result).rejects.toThrow("The miniature scale is invalid.");

    expect(miniatureRepository.findById).toHaveBeenCalledWith("valid-id");
    expect(collectionRepository.findById).not.toHaveBeenCalled();
    expect(miniatureRepository.update).not.toHaveBeenCalled();
  });

  it("should reject when the quantity is lower than 1", async () => {
    miniatureRepository.findById.mockResolvedValue(validMiniature);

    const result = sut.execute({
      id: "valid-id",
      data: { quantity: 0 },
    });

    await expect(result).rejects.toThrow(
      "The miniature quantity must be an integer greater than or equal to 1.",
    );

    expect(miniatureRepository.findById).toHaveBeenCalledWith("valid-id");
    expect(collectionRepository.findById).not.toHaveBeenCalled();
    expect(miniatureRepository.update).not.toHaveBeenCalled();
  });

  it("should reject when the quantity is not an integer", async () => {
    miniatureRepository.findById.mockResolvedValue(validMiniature);

    const result = sut.execute({
      id: "valid-id",
      data: { quantity: 2.5 },
    });

    await expect(result).rejects.toThrow(
      "The miniature quantity must be an integer greater than or equal to 1.",
    );

    expect(miniatureRepository.findById).toHaveBeenCalledWith("valid-id");
    expect(collectionRepository.findById).not.toHaveBeenCalled();
    expect(miniatureRepository.update).not.toHaveBeenCalled();
  });

  it("should reject when the collectionId is declared empty", async () => {
    miniatureRepository.findById.mockResolvedValue(validMiniature);

    const result = sut.execute({
      id: "valid-id",
      data: { collectionId: "" },
    });

    await expect(result).rejects.toThrow(
      "The miniature collectionId is required.",
    );

    expect(miniatureRepository.findById).toHaveBeenCalledWith("valid-id");
    expect(collectionRepository.findById).not.toHaveBeenCalled();
    expect(miniatureRepository.update).not.toHaveBeenCalled();
  });

  it("should reject when the collectionId is declared with only whitespace", async () => {
    miniatureRepository.findById.mockResolvedValue(validMiniature);

    const result = sut.execute({
      id: "valid-id",
      data: { collectionId: " " },
    });

    await expect(result).rejects.toThrow(
      "The miniature collectionId is required.",
    );

    expect(miniatureRepository.findById).toHaveBeenCalledWith("valid-id");
    expect(collectionRepository.findById).not.toHaveBeenCalled();
    expect(miniatureRepository.update).not.toHaveBeenCalled();
  });

  it("should reject when the collectionId is declared with an invalid value", async () => {
    miniatureRepository.findById.mockResolvedValue(validMiniature);
    collectionRepository.findById.mockResolvedValue(null);

    const result = sut.execute({
      id: "valid-id",
      data: { collectionId: "invalid-value" },
    });

    await expect(result).rejects.toThrow("Collection not found.");

    expect(miniatureRepository.findById).toHaveBeenCalledWith("valid-id");
    expect(collectionRepository.findById).toHaveBeenCalledWith("invalid-value");
    expect(miniatureRepository.update).not.toHaveBeenCalled();
  });

  it("should update a miniature without changing its data", async () => {
    miniatureRepository.findById.mockResolvedValue(validMiniature);

    const result = await sut.execute({
      id: "valid-id",
      data: {},
    });

    expect(result).toEqual({
      ...validMiniature,
      updatedAt: expect.any(Date),
    });

    expect(miniatureRepository.update).toHaveBeenCalledWith(result);
  });

  it("should update a miniature", async () => {
    const newData = {
      scale: "1/64",
      collectionId: "valid-value",
      quantity: 4,
      favorite: true,
    };

    miniatureRepository.findById.mockResolvedValue(validMiniature);
    collectionRepository.findById.mockResolvedValue(validCollection);

    const result = await sut.execute({
      id: "valid-id",
      data: newData,
    });

    expect(result).toEqual({ ...validMiniature, ...newData });

    expect(miniatureRepository.findById).toHaveBeenCalledWith("valid-id");
    expect(collectionRepository.findById).toHaveBeenCalledWith("valid-value");
    expect(miniatureRepository.update).toHaveBeenCalledWith(result);
    expect(resolveTagsCase.execute).not.toHaveBeenCalled();
  });

  it("should replace the tags when they are provided", async () => {
    resolveTagsCase.execute.mockResolvedValue(["tag-1", "tag-2"]);
    miniatureRepository.findById.mockResolvedValue(validMiniature);

    const result = await sut.execute({
      id: "valid-id",
      data: { tags: ["Hot Wheels", "1:64"] },
    });

    expect(resolveTagsCase.execute).toHaveBeenCalledWith([
      "Hot Wheels",
      "1:64",
    ]);
    expect(result.tagIds).toEqual(["tag-1", "tag-2"]);
    expect(result).not.toHaveProperty("tags");
    expect(miniatureRepository.update).toHaveBeenCalledWith(result);
  });

  it("should preserve the current tags when tags are omitted", async () => {
    miniatureRepository.findById.mockResolvedValue({
      ...validMiniature,
      tagIds: ["tag-existing"],
    });

    const result = await sut.execute({
      id: "valid-id",
      data: { name: "Updated" },
    });

    expect(result.tagIds).toEqual(["tag-existing"]);
    expect(resolveTagsCase.execute).not.toHaveBeenCalled();
  });

  it("should clear the tags when an empty list is provided", async () => {
    resolveTagsCase.execute.mockResolvedValue([]);
    miniatureRepository.findById.mockResolvedValue({
      ...validMiniature,
      tagIds: ["tag-existing"],
    });

    const result = await sut.execute({
      id: "valid-id",
      data: { tags: [] },
    });

    expect(resolveTagsCase.execute).toHaveBeenCalledWith([]);
    expect(result.tagIds).toEqual([]);
  });

  it("should clear the acquisition date when the miniature is not acquired", async () => {
    miniatureRepository.findById.mockResolvedValue({
      ...validMiniature,
      acquiredAt: new Date("2026-01-01T00:00:00.000Z"),
    });

    const result = await sut.execute({
      id: "valid-id",
      data: { acquired: false },
    });

    expect(result.acquired).toBe(false);
    expect(result.acquiredAt).toBeUndefined();
    expect(miniatureRepository.update).toHaveBeenCalledWith(result);
  });

  it("should update the acquisition date when the miniature is acquired", async () => {
    const acquiredAt = new Date("2026-02-01T00:00:00.000Z");

    miniatureRepository.findById.mockResolvedValue({
      ...validMiniature,
      acquiredAt: new Date("2026-01-01T00:00:00.000Z"),
    });

    const result = await sut.execute({
      id: "valid-id",
      data: { acquiredAt },
    });

    expect(result.acquired).toBe(true);
    expect(result.acquiredAt).toEqual(acquiredAt);
  });

  it("should reject an invalid acquisition date", async () => {
    miniatureRepository.findById.mockResolvedValue(validMiniature);

    await expect(
      sut.execute({
        id: "valid-id",
        data: { acquiredAt: new Date("invalid") },
      }),
    ).rejects.toThrow("The miniature acquisition date is invalid.");

    expect(miniatureRepository.update).not.toHaveBeenCalled();
  });

  it("should delete only the image blobs removed from the album", async () => {
    const removedImage = { id: "image-1", path: "images/removed.png" };
    const keptImage = { id: "image-2", path: "images/kept.png" };

    miniatureRepository.findById.mockResolvedValue({
      ...validMiniature,
      images: [removedImage, keptImage],
    });

    await sut.execute({
      id: "valid-id",
      data: { images: [keptImage] },
    });

    expect(miniatureRepository.update).toHaveBeenCalled();
    expect(imageService.delete).toHaveBeenCalledTimes(1);
    expect(imageService.delete).toHaveBeenCalledWith("images/removed.png");
  });

  it("should not delete image blobs when images are not provided", async () => {
    miniatureRepository.findById.mockResolvedValue({
      ...validMiniature,
      images: [{ id: "image-1", path: "images/kept.png" }],
    });

    await sut.execute({
      id: "valid-id",
      data: { favorite: true },
    });

    expect(miniatureRepository.update).toHaveBeenCalled();
    expect(imageService.delete).not.toHaveBeenCalled();
  });

  it("should not delete image blobs when the album keeps the same images", async () => {
    const image = { id: "image-1", path: "images/kept.png" };

    miniatureRepository.findById.mockResolvedValue({
      ...validMiniature,
      images: [image],
    });

    await sut.execute({
      id: "valid-id",
      data: { images: [image] },
    });

    expect(miniatureRepository.update).toHaveBeenCalled();
    expect(imageService.delete).not.toHaveBeenCalled();
  });

  it("should keep the update successful when a blob cleanup fails", async () => {
    miniatureRepository.findById.mockResolvedValue({
      ...validMiniature,
      images: [{ id: "image-1", path: "images/removed.png" }],
    });
    imageService.delete.mockRejectedValue(new Error("storage failure"));

    await expect(
      sut.execute({
        id: "valid-id",
        data: { images: [] },
      }),
    ).resolves.toBeDefined();

    expect(miniatureRepository.update).toHaveBeenCalled();
  });
});
