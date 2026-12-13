import { Button, Card, CardHeader, CardTitle } from "@heroui/react";
import clsx from "clsx";
import { Link } from "react-router-dom";

import ImageViewModel from "@/domain/value-objects/ImageViewModel";
import {
  AcquiredIcon,
  HeartFilledIcon,
  HeartOutlineIcon,
  NotAcquiredIcon,
} from "@/ui/icons";

interface MiniatureCardProps {
  id: string;
  title: string;
  image?: ImageViewModel;
  favorite: boolean;
  acquired: boolean;
  to?: string;
  subtitle?: string;
  onToggleFavorite: () => void;
  onToggleAcquired: () => void;
}

export default function MiniatureCard({
  id,
  image,
  title,
  favorite,
  acquired,
  to,
  subtitle,
  onToggleFavorite,
  onToggleAcquired,
}: MiniatureCardProps) {
  return (
    <Card className="relative flex w-24 gap-2 overflow-hidden rounded-md p-0">
      <Link
        className="flex w-full flex-col gap-2"
        to={to ?? `miniatures/${id}`}
      >
        <img
          alt={image?.alt ?? "Miniature preview"}
          className={clsx(
            "pointer-events-none aspect-square w-24 rounded-md object-cover select-none",
            !acquired && "grayscale",
          )}
          loading="lazy"
          src={image?.url ?? "/no-image-found-360x250.png"}
        />
        <CardHeader className="px-2 pb-1">
          <div className="flex w-full flex-col gap-0.5">
            <CardTitle>{title}</CardTitle>
            {subtitle ? (
              <p className="truncate text-[10px] font-normal text-muted">
                {subtitle}
              </p>
            ) : null}
          </div>
        </CardHeader>
      </Link>

      <div className="absolute inset-x-1 top-1 flex items-center justify-between">
        <Button
          isIconOnly
          aria-label={
            acquired ? "Marcar como não adquirida" : "Marcar como adquirida"
          }
          className={clsx(
            "h-7 w-7 min-w-7 rounded-full bg-black/60 backdrop-blur",
            acquired ? "text-success" : "text-white",
          )}
          size="sm"
          variant="ghost"
          onPress={onToggleAcquired}
        >
          {acquired ? (
            <AcquiredIcon size={16} />
          ) : (
            <NotAcquiredIcon size={16} />
          )}
        </Button>

        <Button
          isIconOnly
          aria-label={
            favorite ? "Remover dos favoritos" : "Adicionar aos favoritos"
          }
          className={clsx(
            "h-7 w-7 min-w-7 rounded-full bg-black/60 backdrop-blur",
            favorite ? "text-danger" : "text-white",
          )}
          size="sm"
          variant="ghost"
          onPress={onToggleFavorite}
        >
          {favorite ? (
            <HeartFilledIcon size={16} />
          ) : (
            <HeartOutlineIcon size={16} />
          )}
        </Button>
      </div>
    </Card>
  );
}
