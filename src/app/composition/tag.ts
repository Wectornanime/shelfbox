import { ListTagsCase, ResolveTagsCase } from "@/domain/use-cases/tag";
import { DexieTagRepository } from "@/infrastructure/repositories/dexie";

const repository = new DexieTagRepository();

export const listTagsCase = new ListTagsCase(repository);

export const resolveTagsCase = new ResolveTagsCase(repository);
