import Collection from "@/domain/entities/Collection";
import { CollectionListParams } from "@/domain/models/list.model";

export default interface CollectionRepository {
  create(collection: Collection): Promise<void>;
  findAll(params?: CollectionListParams): Promise<Collection[]>;
  findById(id: string): Promise<Collection | null>;
  update(collection: Collection): Promise<void>;
  delete(id: string): Promise<void>;
}
