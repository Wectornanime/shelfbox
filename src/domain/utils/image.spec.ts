import {
  getCoverImage,
  hasImages,
  removeImage,
  setCoverImage,
} from "@/domain/utils/image";
import Image from "@/domain/value-objects/Image";

function buildImages(): Image[] {
  return [
    { id: "image-1", path: "images/1.png" },
    { id: "image-2", path: "images/2.png" },
    { id: "image-3", path: "images/3.png" },
  ];
}

describe("image utils", () => {
  describe("hasImages", () => {
    it("should return false for an empty album", () => {
      expect(hasImages([])).toBe(false);
    });

    it("should return true when the album has images", () => {
      expect(hasImages(buildImages())).toBe(true);
    });
  });

  describe("getCoverImage", () => {
    it("should return undefined for an empty album", () => {
      expect(getCoverImage([])).toBeUndefined();
    });

    it("should return the first image as the cover", () => {
      expect(getCoverImage(buildImages())).toEqual({
        id: "image-1",
        path: "images/1.png",
      });
    });
  });

  describe("setCoverImage", () => {
    it("should move the selected image to the first position", () => {
      expect(setCoverImage(buildImages(), "image-3")).toEqual([
        { id: "image-3", path: "images/3.png" },
        { id: "image-1", path: "images/1.png" },
        { id: "image-2", path: "images/2.png" },
      ]);
    });

    it("should keep the album unchanged when the image is already the cover", () => {
      const images = buildImages();

      expect(setCoverImage(images, "image-1")).toBe(images);
    });

    it("should keep the album unchanged when the image does not exist", () => {
      const images = buildImages();

      expect(setCoverImage(images, "missing")).toBe(images);
    });

    it("should not mutate the original album", () => {
      const images = buildImages();

      setCoverImage(images, "image-3");

      expect(images).toEqual(buildImages());
    });
  });

  describe("removeImage", () => {
    it("should remove the image by id", () => {
      expect(removeImage(buildImages(), "image-2")).toEqual([
        { id: "image-1", path: "images/1.png" },
        { id: "image-3", path: "images/3.png" },
      ]);
    });

    it("should keep the album unchanged when the image does not exist", () => {
      expect(removeImage(buildImages(), "missing")).toEqual(buildImages());
    });

    it("should promote the next image to cover when the cover is removed", () => {
      const images = removeImage(buildImages(), "image-1");

      expect(getCoverImage(images)).toEqual({
        id: "image-2",
        path: "images/2.png",
      });
    });
  });
});
