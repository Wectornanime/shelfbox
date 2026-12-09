import DeleteMiniatureCase from "./DeleteMiniature.case";

import MiniatureRepository from "@/domain/repositories/miniature.repository";
import ImageService from "@/domain/services/image.service";

describe("DeleteMiniatureCase", () => {
  let miniatureRepository: jest.Mocked<MiniatureRepository>;
  let imageService: jest.Mocked<ImageService>;
  let useCase: DeleteMiniatureCase;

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

    imageService = {
      save: jest.fn(),
      get: jest.fn(),
      delete: jest.fn(),
    };

    useCase = new DeleteMiniatureCase(miniatureRepository, imageService);
  });

  it("should reject when the id is missing", async () => {
    const sut = useCase.execute("");

    await expect(sut).rejects.toThrow("The miniature id is required.");

    expect(miniatureRepository.delete).not.toHaveBeenCalled();
  });

  it("should reject when the id contains only whitespace", async () => {
    const sut = useCase.execute(" ");

    await expect(sut).rejects.toThrow("The miniature id is required.");

    expect(miniatureRepository.delete).not.toHaveBeenCalled();
  });

  it("should reject when does not exist the id", async () => {
    miniatureRepository.findById.mockResolvedValue(null);

    const sut = useCase.execute("invalid-id");

    await expect(sut).rejects.toThrow("Miniature not found.");

    expect(miniatureRepository.delete).not.toHaveBeenCalled();
  });

  it("should delete a miniature", async () => {
    const miniatureId = "valid-id";

    miniatureRepository.findById.mockResolvedValue({
      id: miniatureId,
      collectionId: "collection-1",
      name: "Batmobile",
      brand: "Hot Wheels",
      scale: "1:64",
      favorite: false,
      acquired: true,
      tagIds: [],
      images: [],
      quantity: 1,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });

    await useCase.execute(miniatureId);

    expect(miniatureRepository.delete).toHaveBeenCalledWith(miniatureId);
    expect(imageService.delete).not.toHaveBeenCalled();
  });

  it("should delete every image blob of the album", async () => {
    const miniatureId = "valid-id";

    miniatureRepository.findById.mockResolvedValue({
      id: miniatureId,
      collectionId: "collection-1",
      name: "Batmobile",
      brand: "Hot Wheels",
      scale: "1:64",
      favorite: false,
      acquired: true,
      tagIds: [],
      images: [
        { id: "image-1", path: "images/1.png" },
        { id: "image-2", path: "images/2.png" },
      ],
      quantity: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await useCase.execute(miniatureId);

    expect(imageService.delete).toHaveBeenCalledTimes(2);
    expect(imageService.delete).toHaveBeenCalledWith("images/1.png");
    expect(imageService.delete).toHaveBeenCalledWith("images/2.png");
  });

  it("should keep the deletion successful when a blob cleanup fails", async () => {
    miniatureRepository.findById.mockResolvedValue({
      id: "valid-id",
      collectionId: "collection-1",
      name: "Batmobile",
      brand: "Hot Wheels",
      scale: "1:64",
      favorite: false,
      acquired: true,
      tagIds: [],
      images: [{ id: "image-1", path: "images/1.png" }],
      quantity: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    imageService.delete.mockRejectedValue(new Error("storage failure"));

    await expect(useCase.execute("valid-id")).resolves.toBeUndefined();

    expect(miniatureRepository.delete).toHaveBeenCalledWith("valid-id");
  });
});
