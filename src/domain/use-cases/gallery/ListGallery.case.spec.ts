import { ListGalleryCase } from "./";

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
    acquired: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

describe("ListGalleryCase", () => {
  let miniatureRepository: jest.Mocked<MiniatureRepository>;
  let collectionRepository: jest.Mocked<CollectionRepository>;
  let useCase: ListGalleryCase;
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

    useCase = new ListGalleryCase(miniatureRepository, collectionRepository);

    validCollection = {
      id: "collection-1",
      name: "Hot Wheels",
      tagIds: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  });

  it("should return a flat list of every image without filtering", async () => {
    const firstImage = createImage("image-1");
    const secondImage = createImage("image-2");
    const thirdImage = createImage("image-3");

    miniatureRepository.findAll.mockResolvedValue([
      createMiniature({
        id: "miniature-1",
        name: "Batmobile",
        images: [firstImage, secondImage],
      }),
      createMiniature({
        id: "miniature-2",
        collectionId: "collection-2",
        name: "Porsche 911",
        images: [thirdImage],
      }),
    ]);

    const result = await useCase.execute();

    expect(miniatureRepository.findAll).toHaveBeenCalled();
    expect(collectionRepository.findById).not.toHaveBeenCalled();

    expect(result).toEqual([
      {
        collectionId: "collection-1",
        miniatureId: "miniature-1",
        miniatureName: "Batmobile",
        image: firstImage,
        isCover: true,
      },
      {
        collectionId: "collection-1",
        miniatureId: "miniature-1",
        miniatureName: "Batmobile",
        image: secondImage,
        isCover: false,
      },
      {
        collectionId: "collection-2",
        miniatureId: "miniature-2",
        miniatureName: "Porsche 911",
        image: thirdImage,
        isCover: true,
      },
    ]);
  });

  it("should filter the gallery by collection", async () => {
    const image = createImage("image-1");

    collectionRepository.findById.mockResolvedValue(validCollection);
    miniatureRepository.findByCollectionId.mockResolvedValue([
      createMiniature({ images: [image] }),
    ]);

    const result = await useCase.execute({ collectionId: " collection-1 " });

    expect(collectionRepository.findById).toHaveBeenCalledWith("collection-1");
    expect(miniatureRepository.findByCollectionId).toHaveBeenCalledWith(
      "collection-1",
      undefined,
    );
    expect(miniatureRepository.findAll).not.toHaveBeenCalled();

    expect(result).toEqual([
      {
        collectionId: "collection-1",
        miniatureId: "miniature-1",
        miniatureName: "Batmobile",
        image,
        isCover: true,
      },
    ]);
  });

  it("should reject when the collectionId is blank", async () => {
    const sut = useCase.execute({ collectionId: "   " });

    await expect(sut).rejects.toThrow("The gallery collectionId is required.");

    expect(collectionRepository.findById).not.toHaveBeenCalled();
    expect(miniatureRepository.findAll).not.toHaveBeenCalled();
    expect(miniatureRepository.findByCollectionId).not.toHaveBeenCalled();
  });

  it("should reject when the collection does not exist", async () => {
    collectionRepository.findById.mockResolvedValue(null);

    const sut = useCase.execute({ collectionId: "invalid-value" });

    await expect(sut).rejects.toThrow("Collection not found.");

    expect(collectionRepository.findById).toHaveBeenCalledWith("invalid-value");
    expect(miniatureRepository.findAll).not.toHaveBeenCalled();
    expect(miniatureRepository.findByCollectionId).not.toHaveBeenCalled();
  });

  it("should skip miniatures without images", async () => {
    const image = createImage("image-1");

    miniatureRepository.findAll.mockResolvedValue([
      createMiniature({ id: "miniature-1", images: [] }),
      createMiniature({ id: "miniature-2", images: [image] }),
    ]);

    const result = await useCase.execute();

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      miniatureId: "miniature-2",
      image,
    });
  });
});
