import { Button, Input, Label, Tag, TagGroup, TextField } from "@heroui/react";
import { useState } from "react";

import TagModel from "@/domain/entities/Tag";
import { normalizeTagName, sanitizeTagName } from "@/domain/utils/tag";

interface TagInputProps {
  isDisabled?: boolean;
  label?: string;
  options: TagModel[];
  placeholder?: string;
  value: string[];
  onChange: (tags: string[]) => void;
}

export default function TagInput({
  isDisabled,
  label = "Tags",
  options,
  placeholder = "Adicionar tag...",
  value,
  onChange,
}: TagInputProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const selectedNormalized = new Set(value.map(normalizeTagName));

  const selectedItems = value.map((name, index) => ({
    id: `${index}-${name}`,
    name,
  }));

  const availableOptions = options.filter(
    (option) => !selectedNormalized.has(option.normalizedName),
  );

  const normalizedQuery = normalizeTagName(query);

  const suggestions = availableOptions.filter((option) =>
    normalizedQuery ? option.normalizedName.includes(normalizedQuery) : true,
  );

  function addTag(rawValue: string) {
    const name = sanitizeTagName(rawValue);
    const normalizedName = normalizeTagName(name);

    if (!normalizedName || selectedNormalized.has(normalizedName)) {
      setQuery("");

      return;
    }

    const existing = availableOptions.find(
      (option) => option.normalizedName === normalizedName,
    );

    onChange([...value, existing?.name ?? name]);
    setQuery("");
    setOpen(false);
  }

  function removeTags(keys: Set<React.Key>) {
    const removedIds = new Set(Array.from(keys, String));
    const removedNames = new Set(
      selectedItems
        .filter((item) => removedIds.has(item.id))
        .map((item) => item.name),
    );

    onChange(value.filter((name) => !removedNames.has(name)));
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();

      const exactMatch = availableOptions.find(
        (option) => option.normalizedName === normalizedQuery,
      );

      addTag(exactMatch?.name ?? query);

      return;
    }

    if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="flex w-full flex-col gap-2">
      {selectedItems.length > 0 ? (
        <TagGroup
          aria-label={`${label} selecionadas`}
          className="flex flex-wrap gap-2"
          onRemove={removeTags}
        >
          <TagGroup.List items={selectedItems}>
            {(item: { id: string; name: string }) => (
              <Tag id={item.id}>{item.name}</Tag>
            )}
          </TagGroup.List>
        </TagGroup>
      ) : null}

      <div className="flex items-start gap-2">
        <div className="relative min-w-0 flex-1">
          <TextField
            className="w-full"
            isDisabled={isDisabled}
            name="tag-search"
            value={query}
            onChange={(nextValue) => {
              setQuery(nextValue);
              setOpen(true);
            }}
          >
            <Label>{label}</Label>
            <Input
              placeholder={placeholder}
              onBlur={() => setOpen(false)}
              onFocus={() => setOpen(true)}
              onKeyDown={handleKeyDown}
            />
          </TextField>

          {open && !isDisabled && suggestions.length > 0 ? (
            <div className="absolute z-20 mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-foreground/10 bg-surface p-1 shadow-lg">
              {suggestions.map((option) => (
                <button
                  key={option.id}
                  className="w-full rounded-lg px-3 py-2 text-left text-sm transition hover:bg-surface-secondary"
                  type="button"
                  onClick={() => addTag(option.name)}
                  onMouseDown={(event) => event.preventDefault()}
                >
                  {option.name}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <Button
          className="mt-6 shrink-0 rounded-xl"
          isDisabled={isDisabled || !query.trim()}
          type="button"
          variant="secondary"
          onPress={() => addTag(query)}
        >
          Adicionar
        </Button>
      </div>
    </div>
  );
}
