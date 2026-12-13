import clsx from "clsx";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Link } from "react-router-dom";

import ShelfBoxImage from "./shelfBoxImage";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  OpenIcon,
  ResetZoomIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "@/ui/icons";
import {
  applyZoom,
  clampZoom,
  clampZoomOffset,
  INITIAL_ZOOM,
  MAX_ZOOM,
  MIN_ZOOM,
  panZoom,
  ZOOM_FACTOR,
  type Point,
  type Size,
  type ZoomView,
} from "@/ui/utils/imageZoom";

const DOUBLE_CLICK_ZOOM = 2.5;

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

interface DragState {
  pointerId: number;
  start: Point;
  offset: Point;
}

interface PinchState {
  distance: number;
  scale: number;
  offset: Point;
  midpoint: Point;
}

function wrapIndex(index: number, length: number): number {
  return (index + length) % length;
}

function getElementSize(element: HTMLElement | null): Size {
  return {
    width: element?.clientWidth ?? 0,
    height: element?.clientHeight ?? 0,
  };
}

function getAnchor(element: HTMLElement | null, point?: Point): Point {
  if (!element || !point) return { x: 0, y: 0 };

  const rect = element.getBoundingClientRect();

  return {
    x: point.x - (rect.left + rect.width / 2),
    y: point.y - (rect.top + rect.height / 2),
  };
}

function getDistance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function getMidpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export default function ImageLightbox({
  images,
  index,
  onClose,
  onIndexChange,
}: ImageLightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const pointersRef = useRef<Map<number, Point>>(new Map());
  const dragRef = useRef<DragState | null>(null);
  const pinchRef = useRef<PinchState | null>(null);
  const [view, setView] = useState<ZoomView>(INITIAL_ZOOM);
  const viewRef = useRef(view);
  const currentImage = images[index];
  const total = images.length;

  viewRef.current = view;

  const zoomTo = useCallback((nextScale: number, point?: Point) => {
    setView((current) =>
      applyZoom(
        current,
        nextScale,
        getElementSize(imageRef.current),
        getAnchor(containerRef.current, point),
      ),
    );
  }, []);

  const zoomBy = useCallback((factor: number, point?: Point) => {
    setView((current) =>
      applyZoom(
        current,
        current.scale * factor,
        getElementSize(imageRef.current),
        getAnchor(containerRef.current, point),
      ),
    );
  }, []);

  const resetZoom = useCallback(() => {
    setView(INITIAL_ZOOM);
  }, []);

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
    setView(INITIAL_ZOOM);
    pointersRef.current.clear();
    dragRef.current = null;
    pinchRef.current = null;
  }, [currentImage?.path]);

  useEffect(() => {
    const element = containerRef.current;

    if (!element) return;

    function handleWheel(event: WheelEvent) {
      event.preventDefault();

      zoomBy(event.deltaY < 0 ? ZOOM_FACTOR : 1 / ZOOM_FACTOR, {
        x: event.clientX,
        y: event.clientY,
      });
    }

    element.addEventListener("wheel", handleWheel, { passive: false });

    return () => element.removeEventListener("wheel", handleWheel);
  }, [zoomBy]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();

        return;
      }

      if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        zoomBy(ZOOM_FACTOR);

        return;
      }

      if (event.key === "-") {
        event.preventDefault();
        zoomBy(1 / ZOOM_FACTOR);

        return;
      }

      if (event.key === "0") {
        event.preventDefault();
        resetZoom();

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
  }, [index, onClose, onIndexChange, resetZoom, total, zoomBy]);

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button")) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });

    if (pointersRef.current.size >= 2) {
      dragRef.current = null;

      const [first, second] = Array.from(pointersRef.current.values());

      if (!first || !second) return;

      pinchRef.current = {
        distance: Math.max(getDistance(first, second), 1),
        scale: viewRef.current.scale,
        offset: { x: viewRef.current.x, y: viewRef.current.y },
        midpoint: getMidpoint(first, second),
      };

      return;
    }

    if (viewRef.current.scale > MIN_ZOOM) {
      dragRef.current = {
        pointerId: event.pointerId,
        start: { x: event.clientX, y: event.clientY },
        offset: { x: viewRef.current.x, y: viewRef.current.y },
      };
    }
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!pointersRef.current.has(event.pointerId)) return;

    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });

    const pinch = pinchRef.current;
    const points = Array.from(pointersRef.current.values());

    if (pinch && points.length >= 2) {
      const [first, second] = points;

      if (!first || !second) return;

      const rect = containerRef.current?.getBoundingClientRect();

      if (!rect) return;

      const nextScale = clampZoom(
        pinch.scale * (getDistance(first, second) / pinch.distance),
      );
      const ratio = nextScale / pinch.scale;
      const center = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
      const startAnchor = {
        x: pinch.midpoint.x - center.x,
        y: pinch.midpoint.y - center.y,
      };
      const currentMidpoint = getMidpoint(first, second);
      const currentAnchor = {
        x: currentMidpoint.x - center.x,
        y: currentMidpoint.y - center.y,
      };
      const offset = clampZoomOffset(
        currentAnchor.x - (startAnchor.x - pinch.offset.x) * ratio,
        currentAnchor.y - (startAnchor.y - pinch.offset.y) * ratio,
        nextScale,
        getElementSize(imageRef.current),
      );

      setView({ scale: nextScale, x: offset.x, y: offset.y });

      return;
    }

    const drag = dragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) return;

    setView(
      panZoom(
        { ...viewRef.current, x: drag.offset.x, y: drag.offset.y },
        {
          x: event.clientX - drag.start.x,
          y: event.clientY - drag.start.y,
        },
        getElementSize(imageRef.current),
      ),
    );
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    pointersRef.current.delete(event.pointerId);

    if (pointersRef.current.size < 2) {
      pinchRef.current = null;
    }

    if (pointersRef.current.size === 0) {
      dragRef.current = null;
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handleDoubleClick(event: ReactMouseEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button")) return;

    if (viewRef.current.scale > MIN_ZOOM) {
      resetZoom();

      return;
    }

    zoomTo(DOUBLE_CLICK_ZOOM, { x: event.clientX, y: event.clientY });
  }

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

      <div
        ref={containerRef}
        className={clsx(
          "relative flex flex-1 touch-none select-none items-center justify-center overflow-hidden px-4 pb-6",
          view.scale > MIN_ZOOM && "cursor-grab active:cursor-grabbing",
        )}
        onDoubleClick={handleDoubleClick}
        onPointerCancel={handlePointerEnd}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
      >
        {total > 1 ? (
          <button
            aria-label="Imagem anterior"
            className="absolute left-3 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            type="button"
            onClick={() => onIndexChange(wrapIndex(index - 1, total))}
          >
            <ChevronLeftIcon size={24} />
          </button>
        ) : null}

        <div
          ref={imageRef}
          className="flex h-[70vh] w-full max-w-4xl items-center justify-center will-change-transform"
          style={{
            transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})`,
          }}
        >
          <ShelfBoxImage
            alt={currentImage.alt}
            className="h-full w-full rounded-2xl bg-transparent"
            imageClassName="object-contain"
            path={currentImage.path}
          />
        </div>

        {total > 1 ? (
          <button
            aria-label="Próxima imagem"
            className="absolute right-3 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            type="button"
            onClick={() => onIndexChange(wrapIndex(index + 1, total))}
          >
            <ChevronRightIcon size={24} />
          </button>
        ) : null}

        <p className="pointer-events-none absolute inset-x-0 bottom-16 z-10 text-center text-[11px] text-white/60">
          {view.scale > MIN_ZOOM
            ? "Arraste para mover"
            : "Role, use pinça ou toque duas vezes para ampliar"}
        </p>

        <div className="absolute inset-x-0 bottom-4 z-20 flex justify-center px-4">
          <div className="flex items-center gap-1 rounded-full bg-black/70 p-1 text-white shadow-lg backdrop-blur">
            <button
              aria-label="Diminuir zoom"
              className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={view.scale <= MIN_ZOOM}
              type="button"
              onClick={() => zoomBy(1 / ZOOM_FACTOR)}
            >
              <ZoomOutIcon size={18} />
            </button>

            <button
              aria-label="Redefinir zoom"
              className="flex min-w-16 items-center justify-center gap-1 rounded-full px-2 py-1 text-xs font-semibold tabular-nums transition-colors hover:bg-white/20"
              type="button"
              onClick={resetZoom}
            >
              <ResetZoomIcon size={14} />
              {Math.round(view.scale * 100)}%
            </button>

            <button
              aria-label="Aumentar zoom"
              className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={view.scale >= MAX_ZOOM}
              type="button"
              onClick={() => zoomBy(ZOOM_FACTOR)}
            >
              <ZoomInIcon size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
