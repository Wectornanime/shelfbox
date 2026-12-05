import { MiniatureFilterOptions } from "@/domain/models/list.model";
import CollectionRepository from "@/domain/repositories/collection.repository";
import MiniatureRepository from "@/domain/repositories/miniature.repository";

export default class GetMiniatureFilterOptionsCase {
  constructor(
    private readonly miniatureRepository: MiniatureRepository,
    private readonly collectionRepository: CollectionRepository,
  ) {}

  async execute(collectionId: string): Promise<MiniatureFilterOptions> {
    if (!collectionId.trim()) {
      throw new Error("The miniature collectionId is required.");
    }

    const collection = await this.collectionRepository.findById(collectionId);

    if (!collection) throw new Error("Collection not found.");

    return this.miniatureRepository.findFilterOptions(collectionId);
  }
}
