import Image from "@/domain/value-objects/Image";

export default interface Miniature {
  id: string; // uuid
  collectionId: string;
  name: string;
  description?: string;
  brand: string;
  scale: string;
  images: Image[];
  tagIds: string[];
  quantity: number;
  favorite: boolean;
  acquired: boolean;
  acquiredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
