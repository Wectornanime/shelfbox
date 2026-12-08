import Collection from "@/domain/entities/Collection";
import { CreateCollection } from "@/domain/models/collection.model";
import { TagResolver } from "@/domain/models/tag.model";
import CollectionRepository from "@/domain/repositories/collection.repository";

export default class CreateCollectionCase {
  constructor(
    private readonly repository: CollectionRepository,
    private readonly resolveTagsCase: TagResolver,
  ) {}

  async execute(data: CreateCollection): Promise<Collection> {
    // validation
    if (!data.name.trim()) throw new Error("The collection name is required.");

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
      tags !== undefined ? await this.resolveTagsCase.execute(tags) : [];

    // create entity
    const collection: Collection = {
      id: crypto.randomUUID(),
      ...collectionData,
      tagIds,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // save
    await this.repository.create(collection);

    // return
    return collection;
  }
}
