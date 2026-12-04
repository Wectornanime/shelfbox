import Collection from "@/domain/entities/Collection";
import { SearchParams } from "@/domain/models/search.model";
import CollectionRepository from "@/domain/repositories/collection.repository";
import { matchesSearch } from "@/domain/utils/search";
import { dexieDatabase } from "@/infrastructure/database";

export default class DexieCollectionRepository implements CollectionRepository {
  async create(collection: Collection): Promise<void> {
    await dexieDatabase.collections.add(collection);
  }

  async findAll(params?: SearchParams): Promise<Collection[]> {
    let query = dexieDatabase.collections.toCollection();

    const term = params?.term?.trim();

    if (term) {
      query = query.filter((collection) =>
        matchesSearch(term, [collection.name, collection.description]),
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
