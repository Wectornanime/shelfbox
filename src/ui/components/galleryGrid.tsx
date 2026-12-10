import ShelfBoxImage from "./shelfBoxImage";

import { GalleryEntry } from "@/domain/models/gallery.model";

interface GalleryGridProps {
  entries: GalleryEntry[];
  onSelect: (entry: GalleryEntry, index: number) => void;
}

export default function GalleryGrid({ entries, onSelect }: GalleryGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {entries.map((entry, index) => (
        <div
          key={`${entry.miniatureId}-${entry.image.id}`}
          className="relative aspect-square overflow-hidden rounded-2xl"
        >
          <ShelfBoxImage
            alt={entry.image.alt ?? entry.miniatureName}
            className="h-full w-full rounded-2xl"
            path={entry.image.path}
          />

          {entry.isCover ? (
            <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
              Capa
            </span>
          ) : null}

          <button
            aria-label={`Abrir imagem de ${entry.miniatureName}`}
            className="absolute inset-0 rounded-2xl outline-none ring-inset transition focus-visible:ring-2 focus-visible:ring-primary"
            type="button"
            onClick={() => onSelect(entry, index)}
          />
        </div>
      ))}
    </div>
  );
}
