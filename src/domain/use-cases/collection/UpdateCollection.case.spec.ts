import { UpdateCollectionCase } from "./";

import Collection from "@/domain/entities/Collection";
import { TagResolver } from "@/domain/models/tag.model";
import CollectionRepository from "@/domain/repositories/collection.repository";

describe("UpdateCollectionCase", () => {
  let collectionRepository: jest.Mocked<CollectionRepository>;
  let resolveTagsCase: jest.Mocked<TagResolver>;
  let useCase: UpdateCollectionCase;
  let validCollection: Collection;

  beforeEach(() => {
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

    useCase = new UpdateCollectionCase(collectionRepository, resolveTagsCase);

    validCollection = {
      id: "collection-1",
      name: "Hot Wheels",
      tagIds: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  });

  it("should reject when id is missing", async () => {
    const sut = useCase.execute({
      id: "",
      data: {},
    });

    await expect(sut).rejects.toThrow("The collection id is required.");

    expect(collectionRepository.findById).not.toHaveBeenCalled();
    expect(collectionRepository.update).not.toHaveBeenCalled();
  });

  it("should reject when the id contains only whitespace", async () => {
    const sut = useCase.execute({
      id: " ",
      data: {},
    });

    await expect(sut).rejects.toThrow("The collection id is required.");

    expect(collectionRepository.findById).not.toHaveBeenCalled();
    expect(collectionRepository.update).not.toHaveBeenCalled();
  });

  it("should reject when does not exist the id", async () => {
    collectionRepository.findById.mockResolvedValue(null);

    const sut = useCase.execute({
      id: "invalid-id",
      data: {},
    });

    await expect(sut).rejects.toThrow("Collection not found.");

    expect(collectionRepository.findById).toHaveBeenCalledWith("invalid-id");
    expect(collectionRepository.update).not.toHaveBeenCalled();
  });

  it("should reject when the name is declared empty", async () => {
    collectionRepository.findById.mockResolvedValue(validCollection);

    const sut = useCase.execute({
      id: "valid-id",
      data: { name: "" },
    });

    await expect(sut).rejects.toThrow("The collection name is required.");

    expect(collectionRepository.findById).toHaveBeenCalledWith("valid-id");
    expect(collectionRepository.update).not.toHaveBeenCalled();
    expect(resolveTagsCase.execute).not.toHaveBeenCalled();
  });

  it("should reject when the name is declared with only whitespace", async () => {
    collectionRepository.findById.mockResolvedValue(validCollection);

    const sut = useCase.execute({
      id: "valid-id",
      data: { name: " " },
    });

    await expect(sut).rejects.toThrow("The collection name is required.");

    expect(collectionRepository.findById).toHaveBeenCalledWith("valid-id");
    expect(collectionRepository.update).not.toHaveBeenCalled();
  });

  it("should reject when the description is declared empty", async () => {
    collectionRepository.findById.mockResolvedValue(validCollection);

    const sut = useCase.execute({
      id: "valid-id",
      data: { description: "" },
    });

    await expect(sut).rejects.toThrow("The collection description is invalid.");

    expect(collectionRepository.findById).toHaveBeenCalledWith("valid-id");
    expect(collectionRepository.update).not.toHaveBeenCalled();
  });

  it("should reject when the description contains only whitespace", async () => {
    collectionRepository.findById.mockResolvedValue(validCollection);

    const sut = useCase.execute({
      id: "valid-id",
      data: { description: " " },
    });

    await expect(sut).rejects.toThrow("The collection description is invalid.");

    expect(collectionRepository.update).not.toHaveBeenCalled();
  });

  it("should reject when the icon is declared empty", async () => {
    collectionRepository.findById.mockResolvedValue(validCollection);

    const sut = useCase.execute({
      id: "valid-id",
      data: { icon: "" },
    });

    await expect(sut).rejects.toThrow("The collection icon is invalid.");

    expect(collectionRepository.findById).toHaveBeenCalledWith("valid-id");
    expect(collectionRepository.update).not.toHaveBeenCalled();
  });

  it("should reject when the icon contains only whitespace", async () => {
    collectionRepository.findById.mockResolvedValue(validCollection);

    const sut = useCase.execute({
      id: "valid-id",
      data: { icon: " " },
    });

    await expect(sut).rejects.toThrow("The collection icon is invalid.");

    expect(collectionRepository.update).not.toHaveBeenCalled();
  });

  it("should update a collection", async () => {
    const newData = {
      name: "valid-name",
    };

    collectionRepository.findById.mockResolvedValue(validCollection);

    const sut = await useCase.execute({
      id: "valid-id",
      data: newData,
    });

    expect(sut).toEqual({
      ...validCollection,
      ...newData,
      updatedAt: expect.any(Date),
    });

    expect(resolveTagsCase.execute).not.toHaveBeenCalled();
    expect(collectionRepository.findById).toHaveBeenCalledWith("valid-id");
    expect(collectionRepository.update).toHaveBeenCalledWith(sut);
  });

  it("should replace the tags when they are provided", async () => {
    resolveTagsCase.execute.mockResolvedValue(["tag-1", "tag-2"]);
    collectionRepository.findById.mockResolvedValue(validCollection);

    const sut = await useCase.execute({
      id: "valid-id",
      data: { tags: ["Hot Wheels", "1:64"] },
    });

    expect(resolveTagsCase.execute).toHaveBeenCalledWith([
      "Hot Wheels",
      "1:64",
    ]);
    expect(sut.tagIds).toEqual(["tag-1", "tag-2"]);
    expect(sut).not.toHaveProperty("tags");
    expect(collectionRepository.update).toHaveBeenCalledWith(sut);
  });

  it("should preserve the current tags when tags are omitted", async () => {
    collectionRepository.findById.mockResolvedValue({
      ...validCollection,
      tagIds: ["tag-existing"],
    });

    const sut = await useCase.execute({
      id: "valid-id",
      data: { name: "Updated" },
    });

    expect(sut.tagIds).toEqual(["tag-existing"]);
    expect(resolveTagsCase.execute).not.toHaveBeenCalled();
  });

  it("should clear the tags when an empty list is provided", async () => {
    resolveTagsCase.execute.mockResolvedValue([]);
    collectionRepository.findById.mockResolvedValue({
      ...validCollection,
      tagIds: ["tag-existing"],
    });

    const sut = await useCase.execute({
      id: "valid-id",
      data: { tags: [] },
    });

    expect(resolveTagsCase.execute).toHaveBeenCalledWith([]);
    expect(sut.tagIds).toEqual([]);
  });
});
