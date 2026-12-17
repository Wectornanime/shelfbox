import { loadTagNamesById, resolveTagNames } from "./tagNames";

import Miniature from "@/domain/entities/Miniature";
import {
  MiniatureFilterOptions,
  MiniatureListParams,
} from "@/domain/models/list.model";
import MiniatureRepository from "@/domain/repositories/miniature.repository";
import {
  buildMiniatureFilterOptions,
  matchesMiniatureFilters,
  sortMiniatures,
} from "@/domain/utils/list";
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
    params?: MiniatureListParams,
  ): Promise<Miniature[]> {
    let query = dexieDatabase.miniatures
      .where("collectionId")
      .equals(collectionId);

    const term = params?.term?.trim();
    const tagNamesById = term ? await loadTagNamesById() : undefined;

    if (term && tagNamesById) {
      query = query.filter((miniature) =>
        matchesSearch(term, [
          miniature.name,
          miniature.brand,
          ...resolveTagNames(miniature.tagIds, tagNamesById),
        ]),
      );
    }

    const filters = params?.filters;

    if (filters) {
      query = query.filter((miniature) =>
        matchesMiniatureFilters(miniature, filters),
      );
    }

    const sorted = sortMiniatures(
      await query.toArray(),
      params?.sortBy,
      params?.sortDirection,
    );

    const offset = params?.offset ?? 0;
    const limit = params?.limit;

    if (limit !== undefined) {
      return sorted.slice(offset, offset + limit);
    }

    return offset > 0 ? sorted.slice(offset) : sorted;
  }

  async findFilterOptions(
    collectionId: string,
  ): Promise<MiniatureFilterOptions> {
    const miniatures = await dexieDatabase.miniatures
      .where("collectionId")
      .equals(collectionId)
      .toArray();

    return buildMiniatureFilterOptions(miniatures);
  }
}
