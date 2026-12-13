import { DeleteCollectionCase } from "./";

import CollectionRepository from "@/domain/repositories/collection.repository";

describe("DeleteCollectionCase", () => {
  let collectionRepository: jest.Mocked<CollectionRepository>;
  let sut: DeleteCollectionCase;

  beforeEach(() => {
    collectionRepository = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    sut = new DeleteCollectionCase(collectionRepository);
  });

  it("should reject when the id is missing", async () => {
    const result = sut.execute("");

    await expect(result).rejects.toThrow("The collection id is required.");

    expect(collectionRepository.delete).not.toHaveBeenCalled();
  });

  it("should reject when the id contains only whitespace", async () => {
    const result = sut.execute(" ");

    await expect(result).rejects.toThrow("The collection id is required.");

    expect(collectionRepository.delete).not.toHaveBeenCalled();
  });

  it("should reject when does not exist the id", async () => {
    collectionRepository.findById.mockResolvedValue(null);

    const result = sut.execute("invalid-id");

    await expect(result).rejects.toThrow("Collection not found.");

    expect(collectionRepository.delete).not.toHaveBeenCalled();
  });

  it("should delete a collection", async () => {
    const collectionId = "valid-id";

    collectionRepository.findById.mockResolvedValue({
      id: collectionId,
      name: "Hot Wheels",
      tagIds: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await sut.execute(collectionId);

    expect(collectionRepository.delete).toHaveBeenCalledWith(collectionId);
  });
});
