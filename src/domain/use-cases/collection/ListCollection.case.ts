import Collection from "@/domain/entities/Collection";
import { SearchParams } from "@/domain/models/search.model";
import CollectionRepository from "@/domain/repositories/collection.repository";

export default class ListCollectionCase {
  constructor(private readonly repository: CollectionRepository) {}

  async execute(params?: SearchParams): Promise<Collection[]> {
    return this.repository.findAll(params);
  }
}
