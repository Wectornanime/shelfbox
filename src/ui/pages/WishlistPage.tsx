import { toast } from "@heroui/react";
import { useEffect } from "react";

import Loading from "@/ui/components/loading";
import MiniatureCard from "@/ui/components/miniatureCard";
import PageHeader from "@/ui/components/pageHeader";
import useUpdateMiniature from "@/ui/hooks/miniatures/useUpdateMiniature";
import useWishlist from "@/ui/hooks/wishlist/useWishlist";

export default function WishlistPage() {
  const { items, loading, error, reload } = useWishlist();
  const { updateMiniature } = useUpdateMiniature();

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

  return (
    <>
      <PageHeader title="Lista de desejos" />

      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted">
          {loading
            ? "Carregando..."
            : `${items.length} ${items.length === 1 ? "item" : "itens"}`}
        </p>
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
      ) : (
        <section className="flex justify-center gap-3 flex-wrap">
          {items.map((item) => (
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
