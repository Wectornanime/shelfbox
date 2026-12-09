export const DATABASE_NAME = "ShelfBox";

export const DATABASE_VERSION = 3;

export const DATABASE_SCHEMA_V1 = {
  collections: "id, name",

  miniatures: "id, collectionId, name, brand, favorite",

  images: "path",
} as const;

export const DATABASE_SCHEMA_V2 = DATABASE_SCHEMA_V1;

export const DATABASE_SCHEMA = {
  collections: "id, name, *tagIds",

  miniatures: "id, collectionId, name, brand, favorite, *tagIds",

  images: "path",

  tags: "id, &normalizedName",
} as const;
