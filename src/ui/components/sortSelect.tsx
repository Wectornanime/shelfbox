import { Button, Popover } from "@heroui/react";

import { SortDirection } from "@/domain/models/list.model";
import { ListSortAscendingIcon, ListSortDescendingIcon } from "@/ui/icons";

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
  const directionLabel = direction === "asc" ? "Crescente" : "Decrescente";
  const DirectionIcon =
    direction === "asc" ? ListSortAscendingIcon : ListSortDescendingIcon;

  return (
    <Popover>
      <Button
        isIconOnly
        aria-label={ariaLabel}
        className="shrink-0 rounded-xl"
        variant="secondary"
      >
        <DirectionIcon />
      </Button>

      <Popover.Content className="w-72 max-w-[calc(100vw-2rem)]">
        <Popover.Dialog>
          <Popover.Heading>{ariaLabel}</Popover.Heading>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <p className="text-sm font-semibold text-foreground mt-2">
                Campo
              </p>
              <div className="flex flex-col gap-2">
                {options.map((option) => {
                  const selected = option.value === sortBy;

                  return (
                    <Button
                      key={option.value}
                      className="justify-start rounded-xl w-full"
                      variant={selected ? "primary" : "ghost"}
                      onPress={() => onSortChange(option.value)}
                    >
                      {option.label}
                    </Button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-sm font-semibold text-foreground">Direção</p>
              <Button
                aria-label={`Ordenar em ordem ${
                  nextDirection === "asc" ? "crescente" : "decrescente"
                }`}
                className="rounded-xl w-full"
                variant="secondary"
                onPress={() => onDirectionChange(nextDirection)}
              >
                <DirectionIcon size={16} />
                {directionLabel}
              </Button>
            </div>
          </div>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}
