import { Button, Popover } from "@heroui/react";

import { WishlistCollectionOption } from "@/domain/utils/wishlist";
import { ChevronDownIcon } from "@/ui/icons";

interface CollectionFilterProps {
  collections: WishlistCollectionOption[];
  selectedId?: string;
  onSelect: (collectionId?: string) => void;
}

export default function CollectionFilter({
  collections,
  selectedId,
  onSelect,
}: CollectionFilterProps) {
  const selected = collections.find(
    (collection) => collection.id === selectedId,
  );

  return (
    <Popover>
      <Button
        aria-label="Filtrar por coleção"
        className="rounded-xl"
        variant={selected ? "primary" : "secondary"}
      >
        <span className="max-w-36 truncate">
          {selected ? `Coleção: ${selected.name}` : "Coleção"}
        </span>
        <ChevronDownIcon />
      </Button>

      <Popover.Content className="w-56 max-w-[calc(100vw-2rem)]">
        <Popover.Dialog>
          <Popover.Heading>Filtrar por coleção</Popover.Heading>

          <div className="flex max-h-60 flex-col gap-1 overflow-y-auto">
            <Button
              className="justify-start rounded-xl w-full"
              variant={selected ? "ghost" : "primary"}
              onPress={() => onSelect(undefined)}
            >
              Todas as coleções
            </Button>

            {collections.map((collection) => {
              const isSelected = collection.id === selectedId;

              return (
                <Button
                  key={collection.id}
                  className="justify-start rounded-xl w-full"
                  variant={isSelected ? "primary" : "ghost"}
                  onPress={() => onSelect(collection.id)}
                >
                  {collection.name}
                </Button>
              );
            })}
          </div>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}
