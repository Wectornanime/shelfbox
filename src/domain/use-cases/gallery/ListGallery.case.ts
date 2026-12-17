import Miniature from "@/domain/entities/Miniature";
import { GalleryEntry, ListGalleryParams } from "@/domain/models/gallery.model";
import CollectionRepository from "@/domain/repositories/collection.repository";
import MiniatureRepository from "@/domain/repositories/miniature.repository";

export default class ListGalleryCase {
  constructor(
    private readonly miniatureRepository: MiniatureRepository,
    private readonly collectionRepository: CollectionRepository,
  ) {}

  async execute(params?: ListGalleryParams): Promise<GalleryEntry[]> {
    const collectionId = params?.collectionId;
    let miniatures: Miniature[];

    if (collectionId === undefined) {
      miniatures = await this.miniatureRepository.findAll();
    } else {
      const trimmedCollectionId = collectionId.trim();

      if (!trimmedCollectionId) {
        throw new Error("The gallery collectionId is required.");
      }

      const collection =
        await this.collectionRepository.findById(trimmedCollectionId);

      if (!collection) throw new Error("Collection not found.");

      miniatures = await this.miniatureRepository.findByCollectionId(
        trimmedCollectionId,
        undefined,
      );
    }

    return miniatures.flatMap((miniature) =>
      miniature.images.map((image, index) => ({
        collectionId: miniature.collectionId,
        miniatureId: miniature.id,
        miniatureName: miniature.name,
        image,
        isCover: index === 0,
      })),
    );
  }
}
