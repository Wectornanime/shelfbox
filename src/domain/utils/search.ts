export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function matchesSearch(
  term: string,
  fields: Array<string | undefined>,
): boolean {
  const normalizedTerm = normalizeText(term).trim();

  if (!normalizedTerm) {
    return true;
  }

  return fields.some(
    (field) =>
      field !== undefined && normalizeText(field).includes(normalizedTerm),
  );
}
