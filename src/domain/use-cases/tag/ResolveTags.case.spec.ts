import ResolveTagsCase from "./ResolveTags.case";

import Tag from "@/domain/entities/Tag";
import TagRepository from "@/domain/repositories/tag.repository";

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

describe("ResolveTagsCase", () => {
  let tagRepository: jest.Mocked<TagRepository>;
  let useCase: ResolveTagsCase;

  beforeEach(() => {
    tagRepository = {
      create: jest.fn(),
      findAll: jest.fn(),
      findByNormalizedName: jest.fn(),
    };

    tagRepository.findByNormalizedName.mockResolvedValue(null);

    useCase = new ResolveTagsCase(tagRepository);
  });

  it("should return an empty list and not persist anything for blank names", async () => {
    await expect(useCase.execute(["", "   "])).resolves.toEqual([]);

    expect(tagRepository.findByNormalizedName).not.toHaveBeenCalled();
    expect(tagRepository.create).not.toHaveBeenCalled();
  });

  it("should reuse existing tags", async () => {
    const tag = createTag();

    tagRepository.findByNormalizedName.mockResolvedValue(tag);

    await expect(useCase.execute(["Hot Wheels"])).resolves.toEqual([tag.id]);

    expect(tagRepository.findByNormalizedName).toHaveBeenCalledWith(
      "hot wheels",
    );
    expect(tagRepository.create).not.toHaveBeenCalled();
  });

  it("should create missing tags with a sanitized name and normalized name", async () => {
    const result = await useCase.execute(["  Hot   Wheels "]);

    expect(result).toEqual([expect.any(String)]);
    expect(tagRepository.create).toHaveBeenCalledWith({
      id: result[0],
      name: "Hot Wheels",
      normalizedName: "hot wheels",
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });
  });

  it("should create each missing tag and return the ids in order", async () => {
    const result = await useCase.execute(["Hot Wheels", "1:64"]);

    expect(result).toHaveLength(2);
    expect(tagRepository.create).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        name: "Hot Wheels",
        normalizedName: "hot wheels",
      }),
    );
    expect(tagRepository.create).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ name: "1:64", normalizedName: "1:64" }),
    );
  });

  it("should resolve duplicated names only once", async () => {
    const result = await useCase.execute([
      "Coleção",
      "colecao",
      "COLECAO",
      "  Coleção ",
    ]);

    expect(result).toHaveLength(1);
    expect(tagRepository.findByNormalizedName).toHaveBeenCalledTimes(1);
    expect(tagRepository.create).toHaveBeenCalledTimes(1);
    expect(tagRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Coleção", normalizedName: "colecao" }),
    );
  });

  it("should reuse a tag created concurrently when a unique constraint error occurs", async () => {
    const existingTag = createTag({ id: "tag-concurrent" });
    const constraintError = Object.assign(new Error("duplicate"), {
      name: "ConstraintError",
    });

    tagRepository.findByNormalizedName
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(existingTag);
    tagRepository.create.mockRejectedValueOnce(constraintError);

    await expect(useCase.execute(["Hot Wheels"])).resolves.toEqual([
      existingTag.id,
    ]);

    expect(tagRepository.create).toHaveBeenCalledTimes(1);
    expect(tagRepository.findByNormalizedName).toHaveBeenCalledTimes(2);
  });

  it("should rethrow the constraint error when the concurrent tag is not found", async () => {
    const constraintError = Object.assign(new Error("duplicate"), {
      name: "ConstraintError",
    });

    tagRepository.create.mockRejectedValueOnce(constraintError);

    await expect(useCase.execute(["Hot Wheels"])).rejects.toBe(constraintError);
  });

  it("should rethrow unexpected persistence errors", async () => {
    const error = new Error("database offline");

    tagRepository.create.mockRejectedValueOnce(error);

    await expect(useCase.execute(["Hot Wheels"])).rejects.toBe(error);
  });
});
