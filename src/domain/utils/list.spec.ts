import {
  buildMiniatureFilterOptions,
  compareScale,
  compareText,
  countActiveMiniatureFilters,
  hasActiveMiniatureFilters,
  matchesMiniatureFilters,
  parseScaleDenominator,
  sortCollections,
  sortMiniatures,
} from "./list";

import Collection from "@/domain/entities/Collection";
import Miniature from "@/domain/entities/Miniature";

function createCollection(overrides: Partial<Collection> = {}): Collection {
  return {
    id: "collection-1",
    name: "Hot Wheels",
    tagIds: [],
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    ...overrides,
  };
}

function createMiniature(overrides: Partial<Miniature> = {}): Miniature {
  return {
    id: "miniature-1",
    collectionId: "collection-1",
    name: "Nissan Skyline GT-R",
    brand: "Hot Wheels",
    scale: "1:64",
    images: [],
    tagIds: [],
    quantity: 1,
    favorite: false,
    acquired: true,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    ...overrides,
  };
}

describe("compareText", () => {
  it("should compare ignoring case and accents", () => {
    expect(compareText("colecao", "Coleção")).toBe(0);
    expect(compareText("alfa", "Beta")).toBeLessThan(0);
  });
});

describe("parseScaleDenominator", () => {
  it("should parse colon and slash scales", () => {
    expect(parseScaleDenominator("1:64")).toBe(64);
    expect(parseScaleDenominator("1/18")).toBe(18);
    expect(parseScaleDenominator(" 1:6 ")).toBe(6);
  });

  it("should return null for invalid scales", () => {
    expect(parseScaleDenominator("64")).toBeNull();
    expect(parseScaleDenominator("1:abc")).toBeNull();
    expect(parseScaleDenominator("")).toBeNull();
  });
});

describe("compareScale", () => {
  it("should compare scales numerically by denominator", () => {
    expect(compareScale("1:6", "1:18")).toBeLessThan(0);
    expect(compareScale("1:18", "1:64")).toBeLessThan(0);
    expect(compareScale("1/64", "1:64")).toBe(0);
  });

  it("should place invalid scales after valid ones", () => {
    expect(compareScale("1:64", "escala")).toBeLessThan(0);
    expect(compareScale("escala", "1:64")).toBeGreaterThan(0);
  });
});

describe("sortCollections", () => {
  it("should sort by createdAt descending by default", () => {
    const oldest = createCollection({
      id: "collection-1",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    });
    const newest = createCollection({
      id: "collection-2",
      createdAt: new Date("2026-01-02T00:00:00.000Z"),
    });

    expect(sortCollections([oldest, newest])).toEqual([newest, oldest]);
  });

  it("should sort by createdAt ascending when requested", () => {
    const oldest = createCollection({
      id: "collection-1",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    });
    const newest = createCollection({
      id: "collection-2",
      createdAt: new Date("2026-01-02T00:00:00.000Z"),
    });

    expect(sortCollections([newest, oldest], "createdAt", "asc")).toEqual([
      oldest,
      newest,
    ]);
  });

  it("should sort by name ignoring case and accents", () => {
    const beta = createCollection({ id: "collection-1", name: "Beta" });
    const accent = createCollection({ id: "collection-2", name: "Ágata" });
    const colecao = createCollection({ id: "collection-3", name: "coleção" });

    expect(sortCollections([beta, colecao, accent], "name", "asc")).toEqual([
      accent,
      beta,
      colecao,
    ]);
  });

  it("should break ties by createdAt desc and then id", () => {
    const first = createCollection({
      id: "collection-b",
      name: "Same",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    });
    const second = createCollection({
      id: "collection-a",
      name: "Same",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    });
    const newest = createCollection({
      id: "collection-c",
      name: "Same",
      createdAt: new Date("2026-01-02T00:00:00.000Z"),
    });

    expect(sortCollections([first, second, newest], "name", "asc")).toEqual([
      newest,
      second,
      first,
    ]);
  });
});

describe("sortMiniatures", () => {
  it("should sort by createdAt descending by default", () => {
    const oldest = createMiniature({
      id: "miniature-1",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    });
    const newest = createMiniature({
      id: "miniature-2",
      createdAt: new Date("2026-01-02T00:00:00.000Z"),
    });

    expect(sortMiniatures([oldest, newest])).toEqual([newest, oldest]);
  });

  it("should sort by name and brand ignoring case", () => {
    const nissan = createMiniature({
      id: "miniature-1",
      name: "Nissan Skyline",
      brand: "Hot Wheels",
    });
    const audi = createMiniature({
      id: "miniature-2",
      name: "audi Quattro",
      brand: "maisto",
    });

    expect(sortMiniatures([nissan, audi], "name", "asc")).toEqual([
      audi,
      nissan,
    ]);
    expect(sortMiniatures([nissan, audi], "brand", "asc")).toEqual([
      nissan,
      audi,
    ]);
  });

  it("should sort by scale numerically", () => {
    const small = createMiniature({ id: "miniature-1", scale: "1:64" });
    const large = createMiniature({ id: "miniature-2", scale: "1:18" });
    const tiny = createMiniature({ id: "miniature-3", scale: "1/6" });

    expect(sortMiniatures([small, large, tiny], "scale", "asc")).toEqual([
      tiny,
      large,
      small,
    ]);
  });

  it("should sort by favorite and acquired", () => {
    const notFavorite = createMiniature({
      id: "miniature-1",
      favorite: false,
      acquired: false,
    });
    const favorite = createMiniature({
      id: "miniature-2",
      favorite: true,
      acquired: true,
    });

    expect(sortMiniatures([favorite, notFavorite], "favorite", "asc")).toEqual([
      notFavorite,
      favorite,
    ]);
    expect(sortMiniatures([notFavorite, favorite], "favorite", "desc")).toEqual(
      [favorite, notFavorite],
    );
    expect(sortMiniatures([favorite, notFavorite], "acquired", "asc")).toEqual([
      notFavorite,
      favorite,
    ]);
    expect(sortMiniatures([notFavorite, favorite], "acquired", "desc")).toEqual(
      [favorite, notFavorite],
    );
  });

  it("should reverse the direction while keeping a deterministic tie-break", () => {
    const first = createMiniature({
      id: "miniature-b",
      name: "Same",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    });
    const second = createMiniature({
      id: "miniature-a",
      name: "Same",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    });

    expect(sortMiniatures([first, second], "name", "desc")).toEqual([
      second,
      first,
    ]);
  });
});

describe("matchesMiniatureFilters", () => {
  const miniature = createMiniature({
    brand: "Hot Wheels",
    scale: "1:64",
    quantity: 2,
    favorite: true,
  });

  it("should match when there are no filters", () => {
    expect(matchesMiniatureFilters(miniature)).toBe(true);
    expect(matchesMiniatureFilters(miniature, {})).toBe(true);
  });

  it("should use OR within the same field", () => {
    expect(
      matchesMiniatureFilters(miniature, {
        brands: ["Matchbox", "hot wheels"],
      }),
    ).toBe(true);
    expect(
      matchesMiniatureFilters(miniature, { brands: ["Matchbox", "Maisto"] }),
    ).toBe(false);
  });

  it("should use AND across fields", () => {
    expect(
      matchesMiniatureFilters(miniature, {
        brands: ["Hot Wheels"],
        scales: ["1:64"],
        quantities: [2],
        favorite: [true],
        acquired: [true],
      }),
    ).toBe(true);

    expect(
      matchesMiniatureFilters(miniature, {
        brands: ["Hot Wheels"],
        quantities: [1],
      }),
    ).toBe(false);
  });

  it("should compare brand and scale ignoring case and accents", () => {
    expect(matchesMiniatureFilters(miniature, { brands: ["HOT WHEELS"] })).toBe(
      true,
    );
    expect(matchesMiniatureFilters(miniature, { scales: ["1/64"] })).toBe(true);
  });

  it("should match the acquired filter", () => {
    expect(matchesMiniatureFilters(miniature, { acquired: [true] })).toBe(true);
    expect(matchesMiniatureFilters(miniature, { acquired: [false] })).toBe(
      false,
    );
  });
});

describe("hasActiveMiniatureFilters", () => {
  it("should detect active filters", () => {
    expect(hasActiveMiniatureFilters()).toBe(false);
    expect(hasActiveMiniatureFilters({ brands: [] })).toBe(false);
    expect(hasActiveMiniatureFilters({ favorite: [false] })).toBe(true);
    expect(hasActiveMiniatureFilters({ acquired: [false] })).toBe(true);
  });
});

describe("countActiveMiniatureFilters", () => {
  it("should count the selected values", () => {
    expect(countActiveMiniatureFilters()).toBe(0);
    expect(
      countActiveMiniatureFilters({
        brands: ["Hot Wheels", "Maisto"],
        scales: ["1:64"],
        quantities: [1],
        favorite: [true, false],
        acquired: [true],
      }),
    ).toBe(7);
  });
});

describe("buildMiniatureFilterOptions", () => {
  it("should build distinct and sorted options", () => {
    const miniatures = [
      createMiniature({
        id: "miniature-1",
        brand: "Hot Wheels",
        scale: "1:64",
        quantity: 3,
        favorite: false,
        acquired: false,
      }),
      createMiniature({
        id: "miniature-2",
        brand: "hot wheels",
        scale: "1:18",
        quantity: 1,
        favorite: true,
        acquired: true,
      }),
      createMiniature({
        id: "miniature-3",
        brand: "Maisto",
        scale: "1:6",
        quantity: 2,
        favorite: true,
        acquired: false,
      }),
    ];

    expect(buildMiniatureFilterOptions(miniatures)).toEqual({
      brands: ["Hot Wheels", "Maisto"],
      scales: ["1:6", "1:18", "1:64"],
      quantities: [1, 2, 3],
      favorites: [true, false],
      acquired: [true, false],
    });
  });

  it("should return empty options when there are no miniatures", () => {
    expect(buildMiniatureFilterOptions([])).toEqual({
      brands: [],
      scales: [],
      quantities: [],
      favorites: [],
      acquired: [],
    });
  });
});
