import Miniature from "@/domain/entities/Miniature";
import Image from "@/domain/value-objects/Image";

export interface CreateMiniature {
  collectionId: string;
  name: string;
  description?: string;
  brand: string;
  scale: string;
  images?: Image[];
  tags?: string[];
  quantity?: number;
  favorite?: boolean;
  acquired?: boolean;
  acquiredAt?: Date;
}

export interface UpdateMiniature {
  id: string;
  data: Partial<
    Omit<Miniature, "id" | "createdAt" | "updatedAt" | "tagIds">
  > & {
    tags?: string[];
  };
}
