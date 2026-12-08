import CreateMiniatureCase from "./CreateMiniature.case";

import MiniatureRepository from "@/domain/repositories/miniature.repository";
import CollectionRepository from "@/domain/repositories/collection.repository";
import { TagResolver } from "@/domain/models/tag.model";

describe("CreateMiniatureCase", () => {
  let miniatureRepository: jest.Mocked<MiniatureRepository>;
  let collectionRepository: jest.Mocked<CollectionRepository>;
  let resolveTagsCase: jest.Mocked<TagResolver>;
  let useCase: CreateMiniatureCase;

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

    resolveTagsCase = {
      execute: jest.fn(),
    };

    useCase = new CreateMiniatureCase(
      miniatureRepository,
      collectionRepository,
      resolveTagsCase,
    );
  });

  it("should reject a miniature without a name", async () => {
    const miniature = useCase.execute({
      collectionId: "collection-1",
      name: "",
      brand: "Hot Wheels",
      scale: "1:64",
    });

    await expect(miniature).rejects.toThrow("The miniature name is required.");

    expect(miniatureRepository.create).not.toHaveBeenCalled();
  });

  it("should reject a miniature when the name is an empty string", async () => {
    const miniature = useCase.execute({
      collectionId: "collection-1",
      name: " ",
      brand: "Hot Wheels",
      scale: "1:64",
    });

    await expect(miniature).rejects.toThrow("The miniature name is required.");

    expect(miniatureRepository.create).not.toHaveBeenCalled();
  });

  it("should reject a miniature without a brand", async () => {
    const miniature = useCase.execute({
      collectionId: "collection-1",
      name: "Hot Wheels",
      brand: "",
      scale: "1:64",
    });

    await expect(miniature).rejects.toThrow("The miniature brand is required.");

    expect(miniatureRepository.create).not.toHaveBeenCalled();
  });

  it("should reject a miniature when the brand is an empty string", async () => {
    const miniature = useCase.execute({
      collectionId: "collection-1",
      name: "Hot Wheels",
      brand: " ",
      scale: "1:64",
    });

    await expect(miniature).rejects.toThrow("The miniature brand is required.");

    expect(miniatureRepository.create).not.toHaveBeenCalled();
  });

  it("should reject a miniature without a scale", async () => {
    const miniature = useCase.execute({
      collectionId: "collection-1",
      name: "Hot Wheels",
      brand: "Hot Wheels",
      scale: "",
    });

    await expect(miniature).rejects.toThrow("The miniature scale is required.");

    expect(miniatureRepository.create).not.toHaveBeenCalled();
  });

  it("should reject a miniature when the scale is an empty string", async () => {
    const miniature = useCase.execute({
      collectionId: "collection-1",
      name: "Hot Wheels",
      brand: "Hot Wheels",
      scale: " ",
    });

    await expect(miniature).rejects.toThrow("The miniature scale is required.");

    expect(miniatureRepository.create).not.toHaveBeenCalled();
  });

  it("should reject a miniature when the scale is not valid", async () => {
    const miniature = useCase.execute({
      collectionId: "collection-1",
      name: "Hot Wheels",
      brand: "Hot Wheels",
      scale: "00",
    });

    await expect(miniature).rejects.toThrow("The miniature scale is invalid.");

    expect(miniatureRepository.create).not.toHaveBeenCalled();
  });

  it("should reject a quantity lower than 1", async () => {
    const miniature = useCase.execute({
      collectionId: "collection-1",
      name: "Hot Wheels",
      brand: "Hot Wheels",
      scale: "1:64",
      quantity: 0,
    });

    await expect(miniature).rejects.toThrow(
      "The miniature quantity must be an integer greater than or equal to 1.",
    );

    expect(miniatureRepository.create).not.toHaveBeenCalled();
  });

  it("should reject a non-integer quantity", async () => {
    const miniature = useCase.execute({
      collectionId: "collection-1",
      name: "Hot Wheels",
      brand: "Hot Wheels",
      scale: "1:64",
      quantity: 1.5,
    });

    await expect(miniature).rejects.toThrow(
      "The miniature quantity must be an integer greater than or equal to 1.",
    );

    expect(miniatureRepository.create).not.toHaveBeenCalled();
  });

  it("should reject a miniature without a collectionId", async () => {
    const miniature = useCase.execute({
      collectionId: "",
      name: "Hot Wheels",
      brand: "Hot Wheels",
      scale: "1/64",
    });

    await expect(miniature).rejects.toThrow(
      "The miniature collection is required.",
    );

    expect(miniatureRepository.create).not.toHaveBeenCalled();
  });

  it("should reject a miniature when the collectionId is an empty string", async () => {
    const miniature = useCase.execute({
      collectionId: " ",
      name: "Hot Wheels",
      brand: "Hot Wheels",
      scale: "1/64",
    });

    await expect(miniature).rejects.toThrow(
      "The miniature collection is required.",
    );

    expect(miniatureRepository.create).not.toHaveBeenCalled();
  });

  it("should reject a miniature when the collection does not exist", async () => {
    collectionRepository.findById.mockResolvedValue(null);

    const miniature = useCase.execute({
      collectionId: "collection-1",
      name: "Batmobile",
      brand: "Hot Wheels",
      scale: "1:64",
    });

    await expect(miniature).rejects.toThrow("Collection not found.");

    expect(collectionRepository.findById).toHaveBeenCalledWith("collection-1");

    expect(miniatureRepository.create).not.toHaveBeenCalled();
  });

  it("should create a miniature", async () => {
    collectionRepository.findById.mockResolvedValue({
      id: "collection-1",
      name: "Hot Wheels",
      tagIds: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const miniature = await useCase.execute({
      collectionId: "collection-1",
      name: "Batmobile",
      brand: "Hot Wheels",
      scale: "1:64",
    });

    expect(miniature).toEqual({
      id: expect.any(String),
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
    });

    expect(collectionRepository.findById).toHaveBeenCalledWith("collection-1");
    expect(miniatureRepository.create).toHaveBeenCalledWith(miniature);
    expect(resolveTagsCase.execute).not.toHaveBeenCalled();
  });

  it("should resolve and persist the provided tags", async () => {
    resolveTagsCase.execute.mockResolvedValue(["tag-1", "tag-2"]);
    collectionRepository.findById.mockResolvedValue({
      id: "collection-1",
      name: "Hot Wheels",
      tagIds: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const miniature = await useCase.execute({
      collectionId: "collection-1",
      name: "Batmobile",
      brand: "Hot Wheels",
      scale: "1:64",
      tags: ["Hot Wheels", "1:64"],
    });

    expect(resolveTagsCase.execute).toHaveBeenCalledWith([
      "Hot Wheels",
      "1:64",
    ]);
    expect(miniature.tagIds).toEqual(["tag-1", "tag-2"]);
    expect(miniature).not.toHaveProperty("tags");
    expect(miniatureRepository.create).toHaveBeenCalledWith(miniature);
  });

  it("should create a miniature with quantity and favorite", async () => {
    collectionRepository.findById.mockResolvedValue({
      id: "collection-1",
      name: "Hot Wheels",
      tagIds: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const miniature = await useCase.execute({
      collectionId: "collection-1",
      name: "Batmobile",
      brand: "Hot Wheels",
      scale: "1:64",
      quantity: 3,
      favorite: true,
    });

    expect(miniature).toEqual({
      id: expect.any(String),
      collectionId: "collection-1",
      name: "Batmobile",
      brand: "Hot Wheels",
      scale: "1:64",
      favorite: true,
      acquired: true,
      images: [],
      tagIds: [],
      quantity: 3,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });

    expect(miniatureRepository.create).toHaveBeenCalledWith(miniature);
  });

  it("should create an unacquired miniature without acquisition date", async () => {
    collectionRepository.findById.mockResolvedValue({
      id: "collection-1",
      name: "Hot Wheels",
      tagIds: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const miniature = await useCase.execute({
      collectionId: "collection-1",
      name: "Batmobile",
      brand: "Hot Wheels",
      scale: "1:64",
      acquired: false,
      acquiredAt: new Date("2026-01-01T00:00:00.000Z"),
    });

    expect(miniature.acquired).toBe(false);
    expect(miniature.acquiredAt).toBeUndefined();
  });

  it("should create an acquired miniature with acquisition date", async () => {
    collectionRepository.findById.mockResolvedValue({
      id: "collection-1",
      name: "Hot Wheels",
      tagIds: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const acquiredAt = new Date("2026-01-01T00:00:00.000Z");

    const miniature = await useCase.execute({
      collectionId: "collection-1",
      name: "Batmobile",
      brand: "Hot Wheels",
      scale: "1:64",
      acquired: true,
      acquiredAt,
    });

    expect(miniature.acquired).toBe(true);
    expect(miniature.acquiredAt).toEqual(acquiredAt);
  });

  it("should reject an invalid acquisition date", async () => {
    collectionRepository.findById.mockResolvedValue({
      id: "collection-1",
      name: "Hot Wheels",
      tagIds: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await expect(
      useCase.execute({
        collectionId: "collection-1",
        name: "Batmobile",
        brand: "Hot Wheels",
        scale: "1:64",
        acquired: true,
        acquiredAt: new Date("invalid"),
      }),
    ).rejects.toThrow("The miniature acquisition date is invalid.");

    expect(miniatureRepository.create).not.toHaveBeenCalled();
  });
});
