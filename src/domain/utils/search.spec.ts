import { matchesSearch, normalizeText } from "./search";

describe("normalizeText", () => {
  it("should lowercase the text", () => {
    expect(normalizeText("Hot Wheels")).toBe("hot wheels");
  });

  it("should remove diacritics", () => {
    expect(normalizeText("Coleção")).toBe("colecao");
    expect(normalizeText("Porsche 911 GT3")).toBe("porsche 911 gt3");
  });
});

describe("matchesSearch", () => {
  it("should return true when the term is empty", () => {
    expect(matchesSearch("", ["Hot Wheels"])).toBe(true);
    expect(matchesSearch("   ", ["Hot Wheels"])).toBe(true);
  });

  it("should match ignoring case and accents", () => {
    expect(matchesSearch("colecao", ["Coleção de miniaturas"])).toBe(true);
    expect(matchesSearch("HOT", ["Hot Wheels"])).toBe(true);
  });

  it("should match any of the provided fields", () => {
    expect(
      matchesSearch("1:64", ["Nissan Skyline", "Hot Wheels", "1:64"]),
    ).toBe(true);
  });

  it("should ignore undefined fields", () => {
    expect(matchesSearch("teste", [undefined, "um teste"])).toBe(true);
    expect(matchesSearch("teste", [undefined])).toBe(false);
  });

  it("should return false when nothing matches", () => {
    expect(matchesSearch("ferrari", ["Nissan Skyline", "Hot Wheels"])).toBe(
      false,
    );
  });
});
