import Image from "@/domain/value-objects/Image";

export function hasImages(images: Image[]): boolean {
  return images.length > 0;
}

export function getCoverImage(images: Image[]): Image | undefined {
  return images[0];
}

export function setCoverImage(images: Image[], imageId: string): Image[] {
  const index = images.findIndex((image) => image.id === imageId);

  if (index <= 0) {
    return images;
  }

  const next = [...images];
  const [cover] = next.splice(index, 1);

  next.unshift(cover);

  return next;
}

export function removeImage(images: Image[], imageId: string): Image[] {
  return images.filter((image) => image.id !== imageId);
}
