import { normalizeText } from "@/domain/utils/search";

export function sanitizeTagName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function normalizeTagName(value: string): string {
  return normalizeText(sanitizeTagName(value));
}

export function uniqueTagNames(names: string[]): string[] {
  const seen = new Set<string>();
  const uniqueNames: string[] = [];

  for (const value of names) {
    const name = sanitizeTagName(value);

    if (!name) continue;

    const normalizedName = normalizeTagName(name);

    if (!normalizedName || seen.has(normalizedName)) continue;

    seen.add(normalizedName);
    uniqueNames.push(name);
  }

  return uniqueNames;
}
