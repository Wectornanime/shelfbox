import { ListGalleryCase } from "@/domain/use-cases/gallery";
import {
  DexieCollectionRepository,
  DexieMiniatureRepository,
} from "@/infrastructure/repositories/dexie";

const miniatureRepository = new DexieMiniatureRepository();
const collectionRepository = new DexieCollectionRepository();

export const listGalleryCase = new ListGalleryCase(
  miniatureRepository,
  collectionRepository,
);
