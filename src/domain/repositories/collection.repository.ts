import Collection from "@/domain/entities/Collection";
import { SearchParams } from "@/domain/models/search.model";

export default interface CollectionRepository {
  create(collection: Collection): Promise<void>;
  findAll(params?: SearchParams): Promise<Collection[]>;
  findById(id: string): Promise<Collection | null>;
  update(collection: Collection): Promise<void>;
  delete(id: string): Promise<void>;
}
