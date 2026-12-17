import CreateCollectionCase from "./CreateCollection.case";

import { TagResolver } from "@/domain/models/tag.model";
import CollectionRepository from "@/domain/repositories/collection.repository";

describe("CreateCollectionCase", () => {
  let collectionRepository: jest.Mocked<CollectionRepository>;
  let resolveTagsCase: jest.Mocked<TagResolver>;
  let sut: CreateCollectionCase;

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

    sut = new CreateCollectionCase(collectionRepository, resolveTagsCase);
  });

  it("should reject a collection without a name", async () => {
    const result = sut.execute({
      name: "",
    });

    await expect(result).rejects.toThrow("The collection name is required.");

    expect(collectionRepository.create).not.toHaveBeenCalled();
    expect(resolveTagsCase.execute).not.toHaveBeenCalled();
  });

  it("should reject a collection when the name is an empty string", async () => {
    const result = sut.execute({
      name: " ",
    });

    await expect(result).rejects.toThrow("The collection name is required.");

    expect(collectionRepository.create).not.toHaveBeenCalled();
  });

  it("should reject a collection when the description is an empty string", async () => {
    const result = sut.execute({
      name: "Collection 1",
      description: "",
    });

    await expect(result).rejects.toThrow(
      "The collection description is invalid.",
    );

    expect(collectionRepository.create).not.toHaveBeenCalled();
  });

  it("should reject a collection when the description contains only whitespace", async () => {
    const result = sut.execute({
      name: "Collection 1",
      description: " ",
    });

    await expect(result).rejects.toThrow(
      "The collection description is invalid.",
    );

    expect(collectionRepository.create).not.toHaveBeenCalled();
  });

  it("should reject a collection when the icon is an empty string", async () => {
    const result = sut.execute({
      name: "Collection 1",
      icon: "",
    });

    await expect(result).rejects.toThrow("The collection icon is invalid.");

    expect(collectionRepository.create).not.toHaveBeenCalled();
  });

  it("should reject a collection when the icon contains only whitespace", async () => {
    const result = sut.execute({
      name: "Collection 1",
      icon: " ",
    });

    await expect(result).rejects.toThrow("The collection icon is invalid.");

    expect(collectionRepository.create).not.toHaveBeenCalled();
  });

  it("should create a collection without tags", async () => {
    const result = await sut.execute({
      name: "Collection 1",
    });

    expect(result).toEqual({
      id: expect.any(String),
      name: "Collection 1",
      icon: undefined,
      description: undefined,
      tagIds: [],
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });

    expect(resolveTagsCase.execute).not.toHaveBeenCalled();
    expect(collectionRepository.create).toHaveBeenCalledWith(result);
  });

  it("should resolve and persist the provided tags", async () => {
    resolveTagsCase.execute.mockResolvedValue(["tag-1", "tag-2"]);

    const result = await sut.execute({
      name: "Collection 1",
      tags: ["Hot Wheels", "1:64"],
    });

    expect(resolveTagsCase.execute).toHaveBeenCalledWith([
      "Hot Wheels",
      "1:64",
    ]);
    expect(result.tagIds).toEqual(["tag-1", "tag-2"]);
    expect(result).not.toHaveProperty("tags");
    expect(collectionRepository.create).toHaveBeenCalledWith(result);
  });
});
