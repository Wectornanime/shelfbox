import { imageService } from "@/app/composition/imageService";
import Image from "@/domain/value-objects/Image";
import ImageViewModel from "@/domain/value-objects/ImageViewModel";

export async function resolveImageViewModel(
  image: Image,
): Promise<ImageViewModel> {
  return {
    ...image,
    url: await imageService.get(image.path),
  };
}

export async function resolveOptionalImageViewModel(
  image?: Image,
): Promise<ImageViewModel | undefined> {
  return image ? resolveImageViewModel(image) : undefined;
}

export async function resolveImagesViewModels(
  images: Image[],
): Promise<ImageViewModel[]> {
  return Promise.all(images.map(resolveImageViewModel));
}
