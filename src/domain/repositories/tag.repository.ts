import Tag from "@/domain/entities/Tag";

export default interface TagRepository {
  create(tag: Tag): Promise<void>;
  findAll(): Promise<Tag[]>;
  findByNormalizedName(normalizedName: string): Promise<Tag | null>;
}
