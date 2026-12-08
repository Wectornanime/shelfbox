import Miniature from "@/domain/entities/Miniature";
import { UpdateMiniature } from "@/domain/models/miniature.model";
import { TagResolver } from "@/domain/models/tag.model";
import CollectionRepository from "@/domain/repositories/collection.repository";
import MiniatureRepository from "@/domain/repositories/miniature.repository";
import ImageService from "@/domain/services/image.service";

export default class UpdateMiniatureCase {
  constructor(
    private readonly miniatureRepository: MiniatureRepository,
    private readonly collectionRepository: CollectionRepository,
    private readonly imageService: ImageService,
    private readonly resolveTagsCase: TagResolver,
  ) {}

  async execute({ id, data }: UpdateMiniature): Promise<Miniature> {
    // validation
    if (!id.trim()) throw new Error("The miniature id is required.");

    const miniature = await this.miniatureRepository.findById(id.trim());

    if (!miniature) throw new Error("Miniature not found.");

    if (data.scale !== undefined) {
      if (!data.scale.trim()) {
        throw new Error("The miniature scale is required.");
      }

      if (!/^\s*1[:/]\d+\s*$/.test(data.scale)) {
        throw new Error("The miniature scale is invalid.");
      }
    }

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

    if (data.collectionId !== undefined) {
      if (!data.collectionId.trim()) {
        throw new Error("The miniature collectionId is required.");
      }

      const collection = await this.collectionRepository.findById(
        data.collectionId,
      );

      if (!collection) throw new Error("Collection not found.");
    }

    // resolve tags
    const { tags, ...miniatureData } = data;
    const tagIds =
      tags !== undefined
        ? await this.resolveTagsCase.execute(tags)
        : (miniature.tagIds ?? []);

    // create entity
    const acquired = data.acquired ?? miniature.acquired;
    const hasAcquiredAt = Object.prototype.hasOwnProperty.call(
      data,
      "acquiredAt",
    );
    let acquiredAt = hasAcquiredAt ? data.acquiredAt : miniature.acquiredAt;

    if (!acquired) acquiredAt = undefined;

    const updatedMiniature: Miniature = {
      ...miniature,
      ...miniatureData,
      tagIds,
      acquired,
      acquiredAt,
      updatedAt: new Date(),
    };

    // save
    await this.miniatureRepository.update(updatedMiniature);

    if (data.images !== undefined) {
      const nextPaths = new Set(data.images.map((image) => image.path));
      const removedPaths = miniature.images
        .map((image) => image.path)
        .filter((path) => !nextPaths.has(path));

      if (removedPaths.length > 0) {
        await Promise.allSettled(
          removedPaths.map((path) => this.imageService.delete(path)),
        );
      }
    }

    // return
    return updatedMiniature;
  }
}
