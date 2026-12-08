import Tag from "@/domain/entities/Tag";
import TagRepository from "@/domain/repositories/tag.repository";

export default class ListTagsCase {
  constructor(private readonly repository: TagRepository) {}

  async execute(): Promise<Tag[]> {
    return this.repository.findAll();
  }
}
