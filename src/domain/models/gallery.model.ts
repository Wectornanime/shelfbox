import Image from "@/domain/value-objects/Image";

export interface GalleryEntry {
  collectionId: string;
  miniatureId: string;
  miniatureName: string;
  image: Image;
  isCover: boolean;
}

export interface ListGalleryParams {
  collectionId?: string;
}
