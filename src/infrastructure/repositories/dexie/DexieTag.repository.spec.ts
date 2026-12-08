import { DexieTagRepository } from "./";

import Tag from "@/domain/entities/Tag";
import { dexieDatabase } from "@/infrastructure/database";

function createTag(overrides: Partial<Tag> = {}): Tag {
  return {
    id: "tag-1",
    name: "Hot Wheels",
    normalizedName: "hot wheels",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    ...overrides,
  };
}

describe("DexieTagRepository", () => {
  let repository: DexieTagRepository;

  beforeEach(async () => {
    repository = new DexieTagRepository();

    await dexieDatabase.tags.clear();
  });

  it("should create a tag", async () => {
    const tag = createTag();

    await repository.create(tag);

    const result = await dexieDatabase.tags.get(tag.id);

    expect(result).toEqual(tag);
  });

  it("should return all tags sorted by name ignoring case and accents", async () => {
    const tags = [
      createTag({ id: "tag-1", name: "Beta", normalizedName: "beta" }),
      createTag({ id: "tag-2", name: "Ágata", normalizedName: "agata" }),
      createTag({ id: "tag-3", name: "coleção", normalizedName: "colecao" }),
    ];

    await dexieDatabase.tags.bulkAdd(tags);

    const result = await repository.findAll();

    expect(result).toEqual([tags[1], tags[0], tags[2]]);
  });

  it("should return a tag by normalized name", async () => {
    const tag = createTag();

    await dexieDatabase.tags.add(tag);

    const result = await repository.findByNormalizedName("hot wheels");

    expect(result).toEqual(tag);
  });

  it("should return null when the normalized name is not found", async () => {
    const result = await repository.findByNormalizedName("non-existent");

    expect(result).toBeNull();
  });

  it("should enforce a unique normalized name", async () => {
    await dexieDatabase.tags.add(createTag());

    await expect(
      repository.create(createTag({ id: "tag-2", name: "hot wheels" })),
    ).rejects.toMatchObject({ name: "ConstraintError" });
  });
});
