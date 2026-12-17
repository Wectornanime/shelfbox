import {
  resolveImageViewModel,
  resolveImagesViewModels,
  resolveOptionalImageViewModel,
} from "./imageViewModel";

import { imageService } from "@/app/composition/imageService";

jest.mock("@/app/composition/imageService", () => ({
  imageService: {
    get: jest.fn(),
  },
}));

const getImageUrl = imageService.get as jest.MockedFunction<
  typeof imageService.get
>;

describe("imageViewModel", () => {
  beforeEach(() => {
    getImageUrl.mockReset();
  });

  describe("resolveImageViewModel", () => {
    const sut = resolveImageViewModel;

    it("should resolve the image url and keep its metadata", async () => {
      const image = {
        id: "image-1",
        path: "images/1.png",
        alt: "Cover",
      };

      getImageUrl.mockResolvedValue("blob:shelfbox-image-1");

      const result = await sut(image);

      expect(result).toEqual({
        ...image,
        url: "blob:shelfbox-image-1",
      });
      expect(getImageUrl).toHaveBeenCalledWith("images/1.png");
    });

    it("should keep a null url when the image is not available", async () => {
      getImageUrl.mockResolvedValue(null);

      const result = await sut({ id: "image-1", path: "images/1.png" });

      expect(result.url).toBeNull();
    });
  });

  describe("resolveOptionalImageViewModel", () => {
    const sut = resolveOptionalImageViewModel;

    it("should return undefined when there is no image", async () => {
      await expect(sut()).resolves.toBeUndefined();

      expect(getImageUrl).not.toHaveBeenCalled();
    });

    it("should resolve the image when it is provided", async () => {
      getImageUrl.mockResolvedValue("blob:shelfbox-image-1");

      await expect(
        sut({ id: "image-1", path: "images/1.png" }),
      ).resolves.toEqual({
        id: "image-1",
        path: "images/1.png",
        url: "blob:shelfbox-image-1",
      });
    });
  });

  describe("resolveImagesViewModels", () => {
    const sut = resolveImagesViewModels;

    it("should resolve every image preserving the original order", async () => {
      getImageUrl
        .mockResolvedValueOnce("blob:shelfbox-image-1")
        .mockResolvedValueOnce("blob:shelfbox-image-2");

      const result = await sut([
        { id: "image-1", path: "images/1.png" },
        { id: "image-2", path: "images/2.png" },
      ]);

      expect(result).toEqual([
        { id: "image-1", path: "images/1.png", url: "blob:shelfbox-image-1" },
        { id: "image-2", path: "images/2.png", url: "blob:shelfbox-image-2" },
      ]);
      expect(getImageUrl).toHaveBeenNthCalledWith(1, "images/1.png");
      expect(getImageUrl).toHaveBeenNthCalledWith(2, "images/2.png");
    });

    it("should return an empty list when there are no images", async () => {
      await expect(sut([])).resolves.toEqual([]);

      expect(getImageUrl).not.toHaveBeenCalled();
    });
  });
});
