import { loadTagNamesById, resolveTagNames } from "./tagNames";

import Collection from "@/domain/entities/Collection";
import { CollectionListParams } from "@/domain/models/list.model";
import CollectionRepository from "@/domain/repositories/collection.repository";
import { sortCollections } from "@/domain/utils/list";
import { matchesSearch } from "@/domain/utils/search";
import { dexieDatabase } from "@/infrastructure/database";

export default class DexieCollectionRepository implements CollectionRepository {
  async create(collection: Collection): Promise<void> {
    await dexieDatabase.collections.add(collection);
  }

  async findAll(params?: CollectionListParams): Promise<Collection[]> {
    let query = dexieDatabase.collections.toCollection();

    const term = params?.term?.trim();
    const tagNamesById = term ? await loadTagNamesById() : undefined;

    if (term && tagNamesById) {
      query = query.filter((collection) =>
        matchesSearch(term, [
          collection.name,
          collection.description,
          ...resolveTagNames(collection.tagIds, tagNamesById),
        ]),
      );
    }

    const sorted = sortCollections(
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

  async findById(id: string): Promise<Collection | null> {
    const collection = await dexieDatabase.collections.get(id);

    return collection ?? null;
  }

  async update(collection: Collection): Promise<void> {
    await dexieDatabase.collections.put(collection);
  }

  async delete(id: string): Promise<void> {
    await dexieDatabase.collections.delete(id);
  }
}
