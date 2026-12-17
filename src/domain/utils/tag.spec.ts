import { normalizeTagName, sanitizeTagName, uniqueTagNames } from "./tag";

describe("sanitizeTagName", () => {
  it("should trim and collapse whitespace", () => {
    expect(sanitizeTagName("  Hot   Wheels  ")).toBe("Hot Wheels");
  });
});

describe("normalizeTagName", () => {
  it("should ignore case, diacritics and extra whitespace", () => {
    expect(normalizeTagName("  Coleção   Especial ")).toBe("colecao especial");
  });

  it("should return an empty string for a blank name", () => {
    expect(normalizeTagName("   ")).toBe("");
  });
});

describe("uniqueTagNames", () => {
  it("should remove blank names", () => {
    expect(uniqueTagNames(["", "  ", "Hot Wheels"])).toEqual(["Hot Wheels"]);
  });

  it("should remove duplicates ignoring case and accents", () => {
    expect(
      uniqueTagNames(["Coleção", "colecao", "COLECAO", "Hot Wheels"]),
    ).toEqual(["Coleção", "Hot Wheels"]);
  });

  it("should keep the first spelling and the original order", () => {
    expect(uniqueTagNames(["  Hot   Wheels ", "hot wheels", "1:64"])).toEqual([
      "Hot Wheels",
      "1:64",
    ]);
  });
});
