import { WishlistEntry } from "@/domain/models/wishlist.model";
import CollectionRepository from "@/domain/repositories/collection.repository";
import MiniatureRepository from "@/domain/repositories/miniature.repository";
import { sortMiniatures } from "@/domain/utils/list";

export default class ListWishlistCase {
  constructor(
    private readonly miniatureRepository: MiniatureRepository,
    private readonly collectionRepository: CollectionRepository,
  ) {}

  async execute(): Promise<WishlistEntry[]> {
    const [miniatures, collections] = await Promise.all([
      this.miniatureRepository.findAll(),
      this.collectionRepository.findAll(),
    ]);

    const collectionNames = new Map(
      collections.map((collection) => [collection.id, collection.name]),
    );

    const notAcquired = sortMiniatures(
      miniatures.filter((miniature) => !miniature.acquired),
      "createdAt",
      "desc",
    );

    return notAcquired.map((miniature) => ({
      collectionId: miniature.collectionId,
      collectionName: collectionNames.get(miniature.collectionId),
      miniatureId: miniature.id,
      name: miniature.name,
      brand: miniature.brand,
      scale: miniature.scale,
      image: miniature.images[0],
      favorite: miniature.favorite,
      quantity: miniature.quantity,
    }));
  }
}
