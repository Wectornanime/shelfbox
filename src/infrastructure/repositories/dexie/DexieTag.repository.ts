import Tag from "@/domain/entities/Tag";
import TagRepository from "@/domain/repositories/tag.repository";
import { compareText } from "@/domain/utils/list";
import { dexieDatabase } from "@/infrastructure/database";

export default class DexieTagRepository implements TagRepository {
  async create(tag: Tag): Promise<void> {
    await dexieDatabase.tags.add(tag);
  }

  async findAll(): Promise<Tag[]> {
    const tags = await dexieDatabase.tags.toArray();

    return tags.sort((a, b) => compareText(a.name, b.name));
  }

  async findByNormalizedName(normalizedName: string): Promise<Tag | null> {
    const tag = await dexieDatabase.tags
      .where("normalizedName")
      .equals(normalizedName)
      .first();

    return tag ?? null;
  }
}
