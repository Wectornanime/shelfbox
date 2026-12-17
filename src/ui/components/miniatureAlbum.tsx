import { Button, Card } from "@heroui/react";
import { useRef } from "react";

import { AlbumDraftItem } from "@/ui/hooks/miniatures/useAlbumDraft";
import {
  CheckCircleIcon,
  PlusCircleIcon,
  StarIcon,
  TrashIcon,
} from "@/ui/icons";

interface MiniatureAlbumProps {
  items: AlbumDraftItem[];
  isDisabled?: boolean;
  onAdd: (files: File[]) => void;
  onRemove: (id: string) => void;
  onSetCover: (id: string) => void;
}

export default function MiniatureAlbum({
  items,
  isDisabled = false,
  onAdd,
  onRemove,
  onSetCover,
}: MiniatureAlbumProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const cover = items[0];

  function openFilePicker() {
    if (isDisabled) return;

    fileInputRef.current?.click();
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);

    if (files.length > 0) {
      onAdd(files);
    }

    event.target.value = "";
  }

  return (
    <div className="flex flex-col gap-3">
      <input
        ref={fileInputRef}
        multiple
        accept="image/*"
        className="hidden"
        type="file"
        onChange={handleFileChange}
      />

      <Card className="relative aspect-square w-full overflow-hidden rounded-2xl">
        <img
          alt={cover?.alt ?? "Capa do álbum da miniatura"}
          className="absolute inset-0 h-full w-full object-cover"
          src={cover?.previewUrl || "/no-image-found-360x250.png"}
        />

        {cover ? (
          <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-xs font-semibold text-white backdrop-blur">
            <CheckCircleIcon size={14} />
            Capa
          </span>
        ) : (
          <button
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted transition hover:text-primary"
            disabled={isDisabled}
            type="button"
            onClick={openFilePicker}
          >
            <PlusCircleIcon size={40} />
            <span className="text-sm font-medium">Adicionar imagens</span>
          </button>
        )}
      </Card>

      {items.length > 0 ? (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {items.map((item, index) => (
            <div
              key={item.id}
              className="relative aspect-square overflow-hidden rounded-xl bg-surface"
            >
              <img
                alt={item.alt ?? "Imagem do álbum da miniatura"}
                className="absolute inset-0 h-full w-full object-cover"
                src={item.previewUrl || "/no-image-found-360x250.png"}
              />

              {index === 0 ? (
                <span className="absolute left-1 top-1 flex items-center gap-0.5 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  <CheckCircleIcon size={12} />
                  Capa
                </span>
              ) : (
                <Button
                  isIconOnly
                  aria-label="Definir como capa"
                  className="absolute left-1 top-1 h-6 w-6 min-w-6 rounded-full bg-black/60 text-white backdrop-blur"
                  isDisabled={isDisabled}
                  size="sm"
                  variant="ghost"
                  onPress={() => onSetCover(item.id)}
                >
                  <StarIcon size={13} />
                </Button>
              )}

              <Button
                isIconOnly
                aria-label="Remover imagem"
                className="absolute right-1 top-1 h-6 w-6 min-w-6 rounded-full bg-black/60 text-white backdrop-blur"
                isDisabled={isDisabled}
                size="sm"
                variant="ghost"
                onPress={() => onRemove(item.id)}
              >
                <TrashIcon size={13} />
              </Button>
            </div>
          ))}

          <button
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-default-300 text-muted transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isDisabled}
            type="button"
            onClick={openFilePicker}
          >
            <PlusCircleIcon size={22} />
            <span className="text-[11px] font-medium">Adicionar</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
