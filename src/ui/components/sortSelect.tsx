import { Button, ListBox, Select } from "@heroui/react";

import { SortDirection } from "@/domain/models/list.model";

export interface SortOption<T extends string> {
  value: T;
  label: string;
}

interface SortSelectProps<T extends string> {
  ariaLabel: string;
  direction: SortDirection;
  options: SortOption<T>[];
  sortBy: T;
  onDirectionChange: (direction: SortDirection) => void;
  onSortChange: (sortBy: T) => void;
}

export default function SortSelect<T extends string>({
  ariaLabel,
  direction,
  options,
  sortBy,
  onDirectionChange,
  onSortChange,
}: SortSelectProps<T>) {
  const nextDirection = direction === "asc" ? "desc" : "asc";

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Select
        aria-label={ariaLabel}
        className="min-w-40"
        selectedKey={sortBy}
        onSelectionChange={(key) => {
          if (key === null) return;

          onSortChange(String(key) as T);
        }}
      >
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox aria-label={ariaLabel}>
            {options.map((option) => (
              <ListBox.Item
                key={option.value}
                id={option.value}
                textValue={option.label}
              >
                {option.label}
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>

      <Button
        aria-label={`Ordenar em ordem ${
          nextDirection === "asc" ? "crescente" : "decrescente"
        }`}
        variant="secondary"
        onPress={() => onDirectionChange(nextDirection)}
      >
        {direction === "asc" ? "Crescente" : "Decrescente"}
      </Button>
    </div>
  );
}
