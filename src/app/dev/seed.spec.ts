import {
  clearDevDatabase,
  getDevDatabaseStats,
  resetDevDatabase,
  seedDevDatabase,
} from "./seed";

import { dexieDatabase } from "@/infrastructure/database";

describe("dev seed", () => {
  beforeEach(async () => {
    await clearDevDatabase();
  });

  afterAll(async () => {
    await clearDevDatabase();
    dexieDatabase.close();
  });

  it("should fill the database only when it is empty", async () => {
    await expect(seedDevDatabase()).resolves.toBe(true);

    const stats = await getDevDatabaseStats();

    expect(stats.collections).toBeGreaterThan(0);
    expect(stats.miniatures).toBeGreaterThan(0);
    expect(stats.tags).toBeGreaterThan(0);
    expect(stats.images).toBeGreaterThan(stats.collections + stats.miniatures);

    await expect(seedDevDatabase()).resolves.toBe(false);
    await expect(getDevDatabaseStats()).resolves.toEqual(stats);
  });

  it("should clear every seeded table", async () => {
    await seedDevDatabase();

    await clearDevDatabase();

    await expect(getDevDatabaseStats()).resolves.toEqual({
      collections: 0,
      miniatures: 0,
      images: 0,
      tags: 0,
    });
  });

  it("should recreate the seed data", async () => {
    await seedDevDatabase();

    const stats = await getDevDatabaseStats();

    await resetDevDatabase();

    await expect(getDevDatabaseStats()).resolves.toEqual(stats);
  });
});
