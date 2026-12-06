import type { ReactNode } from "react";

import { Button, Popover } from "@heroui/react";

import {
  MiniatureFilterOptions,
  MiniatureFilters,
} from "@/domain/models/list.model";
import { hasActiveMiniatureFilters } from "@/domain/utils/list";
import { ChevronDownIcon } from "@/ui/icons";

interface MiniatureFilterPanelProps {
  filters: MiniatureFilters;
  loading?: boolean;
  options: MiniatureFilterOptions;
  onChange: (filters: MiniatureFilters) => void;
  onClear: () => void;
}

interface FilterDropdownProps<T extends string | number | boolean> {
  label: string;
  options: T[];
  selected?: T;
  formatOption: (value: T) => ReactNode;
  onSelect: (value: T | undefined) => void;
}

function FilterDropdown<T extends string | number | boolean>({
  label,
  options,
  selected,
  formatOption,
  onSelect,
}: FilterDropdownProps<T>) {
  const isActive = selected !== undefined;
  const buttonLabel = isActive ? (
    <span className="flex items-center gap-2">
      {label}: {formatOption(selected)}
    </span>
  ) : (
    label
  );

  return (
    <Popover>
      <Button
        className="rounded-xl"
        variant={isActive ? "primary" : "secondary"}
      >
        {buttonLabel} <ChevronDownIcon />
      </Button>

      <Popover.Content className="w-56 max-w-[calc(100vw-2rem)]">
        <Popover.Dialog>
          <Popover.Heading>{label}</Popover.Heading>
          <div className="flex max-h-60 flex-col gap-1 overflow-y-auto">
            {options.length === 0 ? (
              <p className="text-sm text-muted">Sem valores disponíveis.</p>
            ) : (
              options.map((option) => {
                const optionLabel = formatOption(option);
                const isSelected = option === selected;

                return (
                  <Button
                    key={String(option)}
                    aria-label={
                      typeof option === "boolean"
                        ? `${label}: ${option ? "Sim" : "Não"}`
                        : undefined
                    }
                    className="justify-start rounded-xl w-full"
                    variant={isSelected ? "primary" : "ghost"}
                    onPress={() => onSelect(isSelected ? undefined : option)}
                  >
                    {optionLabel}
                  </Button>
                );
              })
            )}
          </div>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}

export default function MiniatureFilterPanel({
  filters,
  loading = false,
  options,
  onChange,
  onClear,
}: MiniatureFilterPanelProps) {
  const active = hasActiveMiniatureFilters(filters);

  function update(partial: Partial<MiniatureFilters>) {
    onChange({ ...filters, ...partial });
  }

  const selectedBrand = filters.brands?.[0];
  const selectedScale = filters.scales?.[0];
  const selectedQuantity = filters.quantities?.[0];
  const selectedFavorite = filters.favorite?.[0];
  const selectedAcquired = filters.acquired?.[0];

  const filterItems = [
    {
      key: "brand",
      active: selectedBrand !== undefined,
      node: (
        <FilterDropdown
          formatOption={(value: string) => value}
          label="Marca"
          options={loading ? [] : options.brands}
          selected={selectedBrand}
          onSelect={(value) => update({ brands: value ? [value] : [] })}
        />
      ),
    },
    {
      key: "scale",
      active: selectedScale !== undefined,
      node: (
        <FilterDropdown
          formatOption={(value: string) => value}
          label="Escala"
          options={loading ? [] : options.scales}
          selected={selectedScale}
          onSelect={(value) => update({ scales: value ? [value] : [] })}
        />
      ),
    },
    {
      key: "quantity",
      active: selectedQuantity !== undefined,
      node: (
        <FilterDropdown
          formatOption={(value: number) => String(value)}
          label="Quantidade"
          options={loading ? [] : options.quantities}
          selected={selectedQuantity}
          onSelect={(value) =>
            update({ quantities: value === undefined ? [] : [value] })
          }
        />
      ),
    },
    {
      key: "acquired",
      active: selectedAcquired !== undefined,
      node: (
        <FilterDropdown
          formatOption={(value: boolean) => String(value ? "Sim" : "Não")}
          label="Adquirido"
          options={loading ? [] : options.acquired}
          selected={selectedAcquired}
          onSelect={(value) =>
            update({ acquired: value === undefined ? [] : [value] })
          }
        />
      ),
    },
    {
      key: "favorite",
      active: selectedFavorite !== undefined,
      node: (
        <FilterDropdown
          formatOption={(value: boolean) => String(value ? "Sim" : "Não")}
          label="Favorito"
          options={loading ? [] : options.favorites}
          selected={selectedFavorite}
          onSelect={(value) =>
            update({ favorite: value === undefined ? [] : [value] })
          }
        />
      ),
    },
  ];

  const orderedFilters = [...filterItems].sort(
    (a, b) => Number(b.active) - Number(a.active),
  );

  return (
    <div className="w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex w-max min-w-full items-center gap-2 px-1">
        {orderedFilters.map((item) => (
          <div key={item.key} className="shrink-0">
            {item.node}
          </div>
        ))}
        {active ? (
          <Button
            className="shrink-0 rounded-xl"
            size="sm"
            variant="ghost"
            onPress={onClear}
          >
            Limpar
          </Button>
        ) : null}
      </div>
    </div>
  );
}
