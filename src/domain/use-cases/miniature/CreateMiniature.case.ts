import Miniature from "@/domain/entities/Miniature";
import { CreateMiniature } from "@/domain/models/miniature.model";
import { TagResolver } from "@/domain/models/tag.model";
import CollectionRepository from "@/domain/repositories/collection.repository";
import MiniatureRepository from "@/domain/repositories/miniature.repository";

export default class CreateMiniatureCase {
  constructor(
    private readonly miniatureRepository: MiniatureRepository,
    private readonly collectionRepository: CollectionRepository,
    private readonly resolveTagsCase: TagResolver,
  ) {}

  async execute(data: CreateMiniature): Promise<Miniature> {
    // validation
    if (!data.name.trim()) throw new Error("The miniature name is required.");

    if (!data.brand.trim()) throw new Error("The miniature brand is required.");

    if (!data.scale.trim()) throw new Error("The miniature scale is required.");

    if (!/^\s*1[:/]\d+\s*$/.test(data.scale))
      throw new Error("The miniature scale is invalid.");

    if (data.quantity !== undefined) {
      if (!Number.isInteger(data.quantity) || data.quantity < 1) {
        throw new Error(
          "The miniature quantity must be an integer greater than or equal to 1.",
        );
      }
    }

    if (data.acquiredAt !== undefined) {
      if (
        !(data.acquiredAt instanceof Date) ||
        Number.isNaN(data.acquiredAt.getTime())
      ) {
        throw new Error("The miniature acquisition date is invalid.");
      }
    }

    if (!data.collectionId.trim())
      throw new Error("The miniature collection is required.");

    const collection = await this.collectionRepository.findById(
      data.collectionId,
    );

    if (!collection) throw new Error("Collection not found.");

    // resolve tags
    const tagIds =
      data.tags !== undefined
        ? await this.resolveTagsCase.execute(data.tags)
        : [];

    // create entity
    const acquired = data.acquired ?? true;
    const miniature: Miniature = {
      id: crypto.randomUUID(),
      collectionId: data.collectionId,
      name: data.name,
      description: data.description,
      brand: data.brand,
      scale: data.scale,
      favorite: data.favorite ?? false,
      acquired,
      acquiredAt: acquired ? data.acquiredAt : undefined,
      images: data.images ?? [],
      tagIds,
      quantity: data.quantity ?? 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // save
    await this.miniatureRepository.create(miniature);

    // return
    return miniature;
  }
}
