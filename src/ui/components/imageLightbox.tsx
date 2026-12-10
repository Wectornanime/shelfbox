import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

import ShelfBoxImage from "./shelfBoxImage";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  OpenIcon,
} from "@/ui/icons";

export interface LightboxImage {
  id: string;
  path: string;
  alt?: string;
  detailHref?: string;
}

interface ImageLightboxProps {
  images: LightboxImage[];
  index: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
}

function wrapIndex(index: number, length: number): number {
  return (index + length) % length;
}

export default function ImageLightbox({
  images,
  index,
  onClose,
  onIndexChange,
}: ImageLightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const currentImage = images[index];
  const total = images.length;

  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();

        return;
      }

      if (total <= 1) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        onIndexChange(wrapIndex(index - 1, total));
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        onIndexChange(wrapIndex(index + 1, total));
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [index, onClose, onIndexChange, total]);

  if (!currentImage) return null;

  return (
    <div
      aria-label="Visualizador de imagens"
      aria-modal="true"
      className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-sm"
      role="dialog"
    >
      <header className="flex items-center justify-between gap-2 p-4 text-white">
        <span aria-live="polite" className="text-sm font-medium">
          {index + 1} / {total}
        </span>

        <div className="flex items-center gap-2">
          {currentImage.detailHref ? (
            <Link
              className="flex items-center gap-1 rounded-lg bg-white/10 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20"
              to={currentImage.detailHref}
            >
              <OpenIcon size={16} />
              Ver miniatura
            </Link>
          ) : null}

          <button
            ref={closeButtonRef}
            aria-label="Fechar visualizador"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            type="button"
            onClick={onClose}
          >
            <CloseIcon size={20} />
          </button>
        </div>
      </header>

      <div className="relative flex flex-1 items-center justify-center px-4 pb-6">
        {total > 1 ? (
          <button
            aria-label="Imagem anterior"
            className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            type="button"
            onClick={() => onIndexChange(wrapIndex(index - 1, total))}
          >
            <ChevronLeftIcon size={24} />
          </button>
        ) : null}

        <ShelfBoxImage
          alt={currentImage.alt}
          className="h-[70vh] w-full max-w-4xl rounded-2xl bg-transparent"
          imageClassName="object-contain"
          path={currentImage.path}
        />

        {total > 1 ? (
          <button
            aria-label="Próxima imagem"
            className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            type="button"
            onClick={() => onIndexChange(wrapIndex(index + 1, total))}
          >
            <ChevronRightIcon size={24} />
          </button>
        ) : null}
      </div>
    </div>
  );
}
