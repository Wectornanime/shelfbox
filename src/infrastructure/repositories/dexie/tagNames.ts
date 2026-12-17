import { dexieDatabase } from "@/infrastructure/database";

export type TagNamesById = Map<string, string>;

export async function loadTagNamesById(): Promise<TagNamesById> {
  const tags = await dexieDatabase.tags.toArray();

  return new Map(tags.map((tag) => [tag.id, tag.name]));
}

export function resolveTagNames(
  tagIds: string[],
  tagNamesById: TagNamesById,
): string[] {
  return tagIds.flatMap((tagId) => {
    const name = tagNamesById.get(tagId);

    return name ? [name] : [];
  });
}
