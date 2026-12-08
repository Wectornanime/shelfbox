import MiniatureRepository from "@/domain/repositories/miniature.repository";
import ImageService from "@/domain/services/image.service";

export default class DeleteMiniatureCase {
  constructor(
    private readonly repository: MiniatureRepository,
    private readonly imageService: ImageService,
  ) {}

  async execute(id: string): Promise<void> {
    if (!id.trim()) throw new Error("The miniature id is required.");

    const miniature = await this.repository.findById(id.trim());

    if (!miniature) throw new Error("Miniature not found.");

    await this.repository.delete(id.trim());

    if (miniature.images.length > 0) {
      await Promise.allSettled(
        miniature.images.map((image) => this.imageService.delete(image.path)),
      );
    }

    return;
  }
}
