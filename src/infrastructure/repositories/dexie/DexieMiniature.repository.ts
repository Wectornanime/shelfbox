import Miniature from "@/domain/entities/Miniature";
import { SearchParams } from "@/domain/models/search.model";
import MiniatureRepository from "@/domain/repositories/miniature.repository";
import { matchesSearch } from "@/domain/utils/search";
import { dexieDatabase } from "@/infrastructure/database";

export default class DexieMiniatureRepository implements MiniatureRepository {
  async create(miniature: Miniature): Promise<void> {
    await dexieDatabase.miniatures.add(miniature);
  }

  async findAll(): Promise<Miniature[]> {
    return dexieDatabase.miniatures.toArray();
  }

  async findById(id: string): Promise<Miniature | null> {
    const miniature = await dexieDatabase.miniatures.get(id);

    return miniature ?? null;
  }

  async update(miniature: Miniature): Promise<void> {
    await dexieDatabase.miniatures.put(miniature);
  }

  async delete(id: string): Promise<void> {
    await dexieDatabase.miniatures.delete(id);
  }

  async findByCollectionId(
    collectionId: string,
    params?: SearchParams,
  ): Promise<Miniature[]> {
    let query = dexieDatabase.miniatures
      .where("collectionId")
      .equals(collectionId);

    const term = params?.term?.trim();

    if (term) {
      query = query.filter((miniature) =>
        matchesSearch(term, [
          miniature.name,
          miniature.description,
          miniature.brand,
          miniature.scale,
        ]),
      );
    }

    if (params?.offset !== undefined) {
      query = query.offset(params.offset);
    }

    if (params?.limit !== undefined) {
      query = query.limit(params.limit);
    }

    return query.toArray();
  }
}
