import Dexie, { Table } from "dexie";

import { DATABASE_NAME, DATABASE_SCHEMA, DATABASE_VERSION } from "./schema";

import Collection from "@/domain/entities/Collection";
import Miniature from "@/domain/entities/Miniature";

export default class ShelfBoxDatabase extends Dexie {
  collections!: Table<Collection, string>;
  miniatures!: Table<Miniature, string>;
  images!: Table<
    {
      path: string;
      blob: Blob;
    },
    string
  >;

  constructor() {
    super(DATABASE_NAME);

    this.version(1).stores(DATABASE_SCHEMA);

    this.version(DATABASE_VERSION)
      .stores(DATABASE_SCHEMA)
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
  }
}
