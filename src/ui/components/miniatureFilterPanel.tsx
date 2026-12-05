import type { ReactNode } from "react";

import { Button, Checkbox, CheckboxGroup, Chip, Popover } from "@heroui/react";

import {
  MiniatureFilterOptions,
  MiniatureFilters,
} from "@/domain/models/list.model";
import { countActiveMiniatureFilters } from "@/domain/utils/list";

interface MiniatureFilterPanelProps {
  filters: MiniatureFilters;
  loading?: boolean;
  options: MiniatureFilterOptions;
  onChange: (filters: MiniatureFilters) => void;
  onClear: () => void;
}

interface FilterSectionProps {
  children: ReactNode;
  label: string;
}

function FilterSection({ children, label }: FilterSectionProps) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm font-semibold text-foreground">{label}</legend>
      {children}
    </fieldset>
  );
}

function EmptyOptions() {
  return <p className="text-xs text-muted">Sem valores disponíveis.</p>;
}

export default function MiniatureFilterPanel({
  filters,
  loading = false,
  options,
  onChange,
  onClear,
}: MiniatureFilterPanelProps) {
  const activeCount = countActiveMiniatureFilters(filters);

  function update(partial: Partial<MiniatureFilters>) {
    onChange({ ...filters, ...partial });
  }

  function removeValue<T>(
    values: T[] | undefined,
    value: T,
    field: keyof MiniatureFilters,
  ) {
    update({
      [field]: (values ?? []).filter((item) => item !== value),
    } as Partial<MiniatureFilters>);
  }

  const chips: Array<{
    key: string;
    label: string;
    onRemove: () => void;
  }> = [];

  for (const brand of filters.brands ?? []) {
    chips.push({
      key: `brand:${brand}`,
      label: `Marca: ${brand}`,
      onRemove: () => removeValue(filters.brands, brand, "brands"),
    });
  }

  for (const scale of filters.scales ?? []) {
    chips.push({
      key: `scale:${scale}`,
      label: `Escala: ${scale}`,
      onRemove: () => removeValue(filters.scales, scale, "scales"),
    });
  }

  for (const quantity of filters.quantities ?? []) {
    chips.push({
      key: `quantity:${quantity}`,
      label: `Qtd.: ${quantity}`,
      onRemove: () => removeValue(filters.quantities, quantity, "quantities"),
    });
  }

  for (const favorite of filters.favorite ?? []) {
    chips.push({
      key: `favorite:${favorite}`,
      label: `Favorito: ${favorite ? "Sim" : "Não"}`,
      onRemove: () => removeValue(filters.favorite, favorite, "favorite"),
    });
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Popover>
          <Button variant="secondary">
            Filtros
            {activeCount > 0 ? <Chip size="sm">{activeCount}</Chip> : null}
          </Button>

          <Popover.Content className="w-80 max-w-[calc(100vw-2rem)]">
            <Popover.Dialog>
              <Popover.Heading>Filtros</Popover.Heading>

              {loading ? (
                <p className="text-sm text-muted">Carregando opções...</p>
              ) : (
                <div className="flex max-h-[60vh] flex-col gap-5 overflow-y-auto pr-1">
                  <FilterSection label="Marca">
                    {options.brands.length === 0 ? (
                      <EmptyOptions />
                    ) : (
                      <CheckboxGroup
                        aria-label="Marca"
                        className="flex flex-col gap-2"
                        value={filters.brands ?? []}
                        onChange={(values) => update({ brands: values })}
                      >
                        {options.brands.map((brand) => (
                          <Checkbox key={brand} value={brand}>
                            <Checkbox.Content>
                              <Checkbox.Control>
                                <Checkbox.Indicator />
                              </Checkbox.Control>
                              {brand}
                            </Checkbox.Content>
                          </Checkbox>
                        ))}
                      </CheckboxGroup>
                    )}
                  </FilterSection>

                  <FilterSection label="Escala">
                    {options.scales.length === 0 ? (
                      <EmptyOptions />
                    ) : (
                      <CheckboxGroup
                        aria-label="Escala"
                        className="flex flex-col gap-2"
                        value={filters.scales ?? []}
                        onChange={(values) => update({ scales: values })}
                      >
                        {options.scales.map((scale) => (
                          <Checkbox key={scale} value={scale}>
                            <Checkbox.Content>
                              <Checkbox.Control>
                                <Checkbox.Indicator />
                              </Checkbox.Control>
                              {scale}
                            </Checkbox.Content>
                          </Checkbox>
                        ))}
                      </CheckboxGroup>
                    )}
                  </FilterSection>

                  <FilterSection label="Quantidade">
                    {options.quantities.length === 0 ? (
                      <EmptyOptions />
                    ) : (
                      <CheckboxGroup
                        aria-label="Quantidade"
                        className="flex flex-col gap-2"
                        value={(filters.quantities ?? []).map(String)}
                        onChange={(values) =>
                          update({
                            quantities: values.map(Number),
                          })
                        }
                      >
                        {options.quantities.map((quantity) => (
                          <Checkbox key={quantity} value={String(quantity)}>
                            <Checkbox.Content>
                              <Checkbox.Control>
                                <Checkbox.Indicator />
                              </Checkbox.Control>
                              {quantity}
                            </Checkbox.Content>
                          </Checkbox>
                        ))}
                      </CheckboxGroup>
                    )}
                  </FilterSection>

                  <FilterSection label="Favorito">
                    {options.favorites.length === 0 ? (
                      <EmptyOptions />
                    ) : (
                      <CheckboxGroup
                        aria-label="Favorito"
                        className="flex flex-col gap-2"
                        value={(filters.favorite ?? []).map(String)}
                        onChange={(values) =>
                          update({
                            favorite: values.map((value) => value === "true"),
                          })
                        }
                      >
                        {options.favorites.map((favorite) => (
                          <Checkbox
                            key={String(favorite)}
                            value={String(favorite)}
                          >
                            <Checkbox.Content>
                              <Checkbox.Control>
                                <Checkbox.Indicator />
                              </Checkbox.Control>
                              {favorite ? "Sim" : "Não"}
                            </Checkbox.Content>
                          </Checkbox>
                        ))}
                      </CheckboxGroup>
                    )}
                  </FilterSection>
                </div>
              )}

              <div className="mt-4 flex items-center justify-between gap-2">
                <span className="text-xs text-muted">
                  {activeCount} selecionado(s)
                </span>
                <Button
                  isDisabled={activeCount === 0}
                  size="sm"
                  variant="ghost"
                  onPress={onClear}
                >
                  Limpar filtros
                </Button>
              </div>
            </Popover.Dialog>
          </Popover.Content>
        </Popover>
      </div>

      {chips.length > 0 ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {chips.map((chip) => (
            <button
              key={chip.key}
              aria-label={`Remover filtro ${chip.label}`}
              className="inline-flex items-center gap-1 rounded-full bg-surface-secondary px-3 py-1 text-xs text-foreground transition-colors hover:bg-surface-tertiary"
              type="button"
              onClick={chip.onRemove}
            >
              {chip.label}
              <span aria-hidden="true">×</span>
            </button>
          ))}

          <Button size="sm" variant="ghost" onPress={onClear}>
            Limpar filtros
          </Button>
        </div>
      ) : null}
    </div>
  );
}
