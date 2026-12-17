import { toast } from "@heroui/react";
import { useEffect, useMemo, useState } from "react";

import {
  filterWishlistByCollection,
  listWishlistCollections,
} from "@/domain/utils/wishlist";
import CollectionFilter from "@/ui/components/collectionFilter";
import Loading from "@/ui/components/loading";
import MiniatureCard from "@/ui/components/miniatureCard";
import PageHeader from "@/ui/components/pageHeader";
import useUpdateMiniature from "@/ui/hooks/miniatures/useUpdateMiniature";
import useListWishlist from "@/ui/hooks/wishlist/useListWishlist";

export default function WishlistPage() {
  const { items, loading, error, reload } = useListWishlist();
  const { updateMiniature } = useUpdateMiniature();
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>();

  const collections = useMemo(() => listWishlistCollections(items), [items]);
  const filteredItems = useMemo(
    () => filterWishlistByCollection(items, selectedCollectionId),
    [items, selectedCollectionId],
  );

  const itemLabel = items.length === 1 ? "item" : "itens";
  const countLabel = selectedCollectionId
    ? `${filteredItems.length} de ${items.length} ${itemLabel}`
    : `${items.length} ${itemLabel}`;

  async function updateMiniatureFields(
    id: string,
    data: { favorite?: boolean; acquired?: boolean },
  ) {
    try {
      await updateMiniature({ id, data });
      await reload();
    } catch (error) {
      toast.danger("Erro ao atualizar miniatura", {
        description:
          error instanceof Error
            ? error.message
            : "Não foi possível atualizar a miniatura.",
      });
    }
  }

  useEffect(() => {
    if (!error) return;

    toast.danger("Erro ao carregar lista de desejos", {
      description: error,
    });
  }, [error]);

  useEffect(() => {
    if (!selectedCollectionId) return;

    const collectionStillAvailable = collections.some(
      (collection) => collection.id === selectedCollectionId,
    );

    if (!collectionStillAvailable) {
      setSelectedCollectionId(undefined);
    }
  }, [collections, selectedCollectionId]);

  return (
    <>
      <PageHeader title="Lista de desejos" />

      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted">
          {loading ? "Carregando..." : countLabel}
        </p>

        {!loading && collections.length > 0 ? (
          <CollectionFilter
            collections={collections}
            selectedId={selectedCollectionId}
            onSelect={setSelectedCollectionId}
          />
        ) : null}
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <Loading />
        </div>
      ) : error ? (
        <p className="text-center text-muted">
          Erro ao carregar lista de desejos.
        </p>
      ) : items.length === 0 ? (
        <p className="text-center text-muted">
          Nenhuma miniatura não adquirida.
        </p>
      ) : filteredItems.length === 0 ? (
        <p className="text-center text-muted">
          Nenhuma miniatura não adquirida nesta coleção.
        </p>
      ) : (
        <section className="flex justify-center gap-3 flex-wrap">
          {filteredItems.map((item) => (
            <MiniatureCard
              key={item.miniatureId}
              acquired={false}
              favorite={item.favorite}
              id={item.miniatureId}
              image={item.image}
              subtitle={item.collectionName}
              title={item.name}
              to={`/collections/${item.collectionId}/miniatures/${item.miniatureId}`}
              onToggleAcquired={() =>
                updateMiniatureFields(item.miniatureId, { acquired: true })
              }
              onToggleFavorite={() =>
                updateMiniatureFields(item.miniatureId, {
                  favorite: !item.favorite,
                })
              }
            />
          ))}
        </section>
      )}
    </>
  );
}
