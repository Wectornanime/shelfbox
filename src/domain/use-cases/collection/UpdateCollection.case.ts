import Collection from "@/domain/entities/Collection";
import { UpdateCollection } from "@/domain/models/collection.model";
import { TagResolver } from "@/domain/models/tag.model";
import CollectionRepository from "@/domain/repositories/collection.repository";

export default class UpdateCollectionCase {
  constructor(
    private readonly repository: CollectionRepository,
    private readonly resolveTagsCase: TagResolver,
  ) {}

  async execute({ id, data }: UpdateCollection): Promise<Collection> {
    // validation
    if (!id.trim()) throw new Error("The collection id is required.");

    const collection = await this.repository.findById(id.trim());

    if (!collection) throw new Error("Collection not found.");

    if (data.name !== undefined) {
      const name = data.name.trim();

      if (!name) {
        throw new Error("The collection name is required.");
      }
    }

    if (data.description !== undefined) {
      if (!data.description.trim()) {
        throw new Error("The collection description is invalid.");
      }
    }

    if (data.icon !== undefined) {
      if (!data.icon.trim()) {
        throw new Error("The collection icon is invalid.");
      }
    }

    // resolve tags
    const { tags, ...collectionData } = data;
    const tagIds =
      tags !== undefined
        ? await this.resolveTagsCase.execute(tags)
        : (collection.tagIds ?? []);

    // create entity
    const updatedCollection: Collection = {
      ...collection,
      ...collectionData,
      tagIds,
      updatedAt: new Date(),
    };

    // save
    await this.repository.update(updatedCollection);

    // return
    return updatedCollection;
  }
}
