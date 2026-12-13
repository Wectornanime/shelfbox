import Image from "@/domain/value-objects/Image";

export interface WishlistEntry {
  collectionId: string;
  collectionName?: string;
  miniatureId: string;
  name: string;
  brand: string;
  scale: string;
  image?: Image;
  favorite: boolean;
  quantity: number;
}
