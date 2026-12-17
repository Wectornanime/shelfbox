import Dexie, { Table } from "dexie";

import {
  DATABASE_NAME,
  DATABASE_SCHEMA,
  DATABASE_SCHEMA_V1,
  DATABASE_SCHEMA_V2,
  DATABASE_VERSION,
} from "./schema";

import Collection from "@/domain/entities/Collection";
import Miniature from "@/domain/entities/Miniature";
import Tag from "@/domain/entities/Tag";

type LegacyTagIds = {
  tagIds?: string[];
};

export default class ShelfBoxDatabase extends Dexie {
  collections!: Table<Collection, string>;
  miniatures!: Table<Miniature, string>;
  tags!: Table<Tag, string>;
  images!: Table<
    {
      path: string;
      blob: Blob;
    },
    string
  >;

  constructor() {
    super(DATABASE_NAME);

    this.version(1).stores(DATABASE_SCHEMA_V1);

    this.version(2)
      .stores(DATABASE_SCHEMA_V2)
      .upgrade((transaction) =>
        transaction
          .table<Miniature, string>("miniatures")
          .toCollection()
          .modify((miniature) => {
            if (miniature.acquired === undefined) {
              miniature.acquired = true;
            }
          }),
      );

    this.version(DATABASE_VERSION)
      .stores(DATABASE_SCHEMA)
      .upgrade(async (transaction) => {
        await transaction
          .table<Collection & LegacyTagIds, string>("collections")
          .toCollection()
          .modify((collection) => {
            if (!Array.isArray(collection.tagIds)) {
              collection.tagIds = [];
            }
          });

        await transaction
          .table<Miniature & LegacyTagIds, string>("miniatures")
          .toCollection()
          .modify((miniature) => {
            if (!Array.isArray(miniature.tagIds)) {
              miniature.tagIds = [];
            }
          });
      });
  }
}
