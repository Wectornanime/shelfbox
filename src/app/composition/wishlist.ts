import { ListWishlistCase } from "@/domain/use-cases/wishlist";
import {
  DexieCollectionRepository,
  DexieMiniatureRepository,
} from "@/infrastructure/repositories/dexie";

const miniatureRepository = new DexieMiniatureRepository();
const collectionRepository = new DexieCollectionRepository();

export const listWishlistCase = new ListWishlistCase(
  miniatureRepository,
  collectionRepository,
);
