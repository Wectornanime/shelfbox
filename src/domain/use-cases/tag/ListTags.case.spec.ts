import ListTagsCase from "./ListTags.case";

import Tag from "@/domain/entities/Tag";
import TagRepository from "@/domain/repositories/tag.repository";

describe("ListTagsCase", () => {
  let tagRepository: jest.Mocked<TagRepository>;
  let useCase: ListTagsCase;

  beforeEach(() => {
    tagRepository = {
      create: jest.fn(),
      findAll: jest.fn(),
      findByNormalizedName: jest.fn(),
    };

    useCase = new ListTagsCase(tagRepository);
  });

  it("should return all tags from the repository", async () => {
    const tags: Tag[] = [
      {
        id: "tag-1",
        name: "Hot Wheels",
        normalizedName: "hot wheels",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    tagRepository.findAll.mockResolvedValue(tags);

    await expect(useCase.execute()).resolves.toBe(tags);
    expect(tagRepository.findAll).toHaveBeenCalledTimes(1);
  });
});
