import { Button, toast } from "@heroui/react";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { GalleryEntry } from "@/domain/models/gallery.model";
import GalleryGrid from "@/ui/components/galleryGrid";
import ImageLightbox, { LightboxImage } from "@/ui/components/imageLightbox";
import Loading from "@/ui/components/loading";
import PageHeader from "@/ui/components/pageHeader";
import useListGallery from "@/ui/hooks/gallery/useListGallery";
import { BackIcon } from "@/ui/icons";

type GalleryView = "all" | "grouped";

interface GalleryGroup {
  miniatureId: string;
  miniatureName: string;
  entries: GalleryEntry[];
}

interface LightboxState {
  entries: GalleryEntry[];
  index: number;
}

export default function GalleryPage() {
  const { collectionId } = useParams<{ collectionId: string }>();
  const { entries, loading, error } = useListGallery(collectionId);
  const [view, setView] = useState<GalleryView>("all");
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const groups = useMemo<GalleryGroup[]>(() => {
    const map = new Map<string, GalleryGroup>();

    for (const entry of entries) {
      const group = map.get(entry.miniatureId);

      if (group) {
        group.entries.push(entry);
      } else {
        map.set(entry.miniatureId, {
          miniatureId: entry.miniatureId,
          miniatureName: entry.miniatureName,
          entries: [entry],
        });
      }
    }

    return Array.from(map.values());
  }, [entries]);

  useEffect(() => {
    if (!error) return;

    toast.danger("Erro ao carregar galeria", {
      description: error,
    });
  }, [error]);

  function openLightbox(context: GalleryEntry[], entry: GalleryEntry) {
    const index = context.findIndex(
      (item) =>
        item.miniatureId === entry.miniatureId &&
        item.image.id === entry.image.id,
    );

    setLightbox({
      entries: context,
      index: index < 0 ? 0 : index,
    });
  }

  const lightboxImages: LightboxImage[] =
    lightbox?.entries.map((entry) => ({
      id: `${entry.miniatureId}-${entry.image.id}`,
      path: entry.image.path,
      alt: entry.image.alt ?? entry.miniatureName,
      detailHref: `/collections/${entry.collectionId}/miniatures/${entry.miniatureId}`,
    })) ?? [];

  return (
    <>
      <PageHeader
        left={
          collectionId ? (
            <Link
              aria-label="Voltar para a coleção"
              to={`/collections/${collectionId}`}
            >
              <BackIcon />
            </Link>
          ) : undefined
        }
        title="Galeria"
      />

      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted">
          {loading
            ? "Carregando..."
            : `${entries.length} ${
                entries.length === 1 ? "imagem" : "imagens"
              }`}
        </p>

        <div className="flex gap-2">
          <Button
            aria-pressed={view === "all"}
            size="sm"
            variant={view === "all" ? "primary" : "secondary"}
            onPress={() => setView("all")}
          >
            Todas
          </Button>
          <Button
            aria-pressed={view === "grouped"}
            size="sm"
            variant={view === "grouped" ? "primary" : "secondary"}
            onPress={() => setView("grouped")}
          >
            Agrupadas
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <Loading />
        </div>
      ) : error ? (
        <p className="text-center text-muted">Erro ao carregar galeria.</p>
      ) : entries.length === 0 ? (
        <p className="text-center text-muted">
          {collectionId
            ? "Nenhuma imagem nesta coleção."
            : "Nenhuma imagem cadastrada."}
        </p>
      ) : view === "all" ? (
        <GalleryGrid
          entries={entries}
          onSelect={(entry) => openLightbox(entries, entry)}
        />
      ) : (
        <div className="flex flex-col gap-6">
          {groups.map((group) => (
            <section key={group.miniatureId} className="flex flex-col gap-3">
              <h2 className="text-base font-semibold">{group.miniatureName}</h2>

              <GalleryGrid
                entries={group.entries}
                onSelect={(entry) => openLightbox(group.entries, entry)}
              />
            </section>
          ))}
        </div>
      )}

      {lightbox ? (
        <ImageLightbox
          images={lightboxImages}
          index={lightbox.index}
          onClose={() => setLightbox(null)}
          onIndexChange={(index) =>
            setLightbox((current) =>
              current ? { ...current, index } : current,
            )
          }
        />
      ) : null}
    </>
  );
}
