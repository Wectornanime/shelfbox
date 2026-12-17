import Tag from "@/domain/entities/Tag";
import TagRepository from "@/domain/repositories/tag.repository";
import { normalizeTagName, uniqueTagNames } from "@/domain/utils/tag";

function isUniqueConstraintError(error: unknown): boolean {
  return error instanceof Error && error.name === "ConstraintError";
}

export default class ResolveTagsCase {
  constructor(private readonly repository: TagRepository) {}

  async execute(names: string[]): Promise<string[]> {
    const tagIds: string[] = [];

    for (const name of uniqueTagNames(names)) {
      const normalizedName = normalizeTagName(name);

      let tag = await this.repository.findByNormalizedName(normalizedName);

      if (!tag) {
        const now = new Date();

        const newTag: Tag = {
          id: crypto.randomUUID(),
          name,
          normalizedName,
          createdAt: now,
          updatedAt: now,
        };

        try {
          await this.repository.create(newTag);
          tag = newTag;
        } catch (error) {
          if (!isUniqueConstraintError(error)) throw error;

          tag = await this.repository.findByNormalizedName(normalizedName);

          if (!tag) throw error;
        }
      }

      tagIds.push(tag.id);
    }

    return tagIds;
  }
}
