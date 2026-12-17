import Collection from "@/domain/entities/Collection";
import { CollectionListParams } from "@/domain/models/list.model";
import CollectionRepository from "@/domain/repositories/collection.repository";

export default class ListCollectionCase {
  constructor(private readonly repository: CollectionRepository) {}

  async execute(params?: CollectionListParams): Promise<Collection[]> {
    return this.repository.findAll(params);
  }
}
