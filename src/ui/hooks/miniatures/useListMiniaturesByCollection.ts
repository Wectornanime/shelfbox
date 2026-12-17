import { useCallback, useEffect, useRef, useState } from "react";

import { listMiniaturesByCollectionCase } from "@/app/composition/miniature";
import Miniature from "@/domain/entities/Miniature";
import { MiniatureListParams } from "@/domain/models/list.model";
import ImageViewModel from "@/domain/value-objects/ImageViewModel";
import { resolveImagesViewModels } from "@/ui/utils/imageViewModel";

interface MiniatureViewModel extends Omit<Miniature, "images"> {
  images: ImageViewModel[];
}

export default function useListMiniaturesByCollection(
  collectionId: string | undefined,
  params?: MiniatureListParams,
) {
  const [miniatures, setMiniatures] = useState<MiniatureViewModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef(0);

  const term = params?.term;
  const limit = params?.limit;
  const offset = params?.offset;
  const sortBy = params?.sortBy;
  const sortDirection = params?.sortDirection;
  const brands = params?.filters?.brands;
  const scales = params?.filters?.scales;
  const quantities = params?.filters?.quantities;
  const favorite = params?.filters?.favorite;
  const acquired = params?.filters?.acquired;

  const loadMiniatures = useCallback(async () => {
    if (!collectionId) {
      requestRef.current += 1;
      setMiniatures([]);
      setLoading(false);

      return;
    }

    const requestId = ++requestRef.current;

    try {
      setLoading(true);
      setError(null);

      const result = await listMiniaturesByCollectionCase.execute(
        collectionId,
        {
          term,
          limit,
          offset,
          sortBy,
          sortDirection,
          filters: {
            brands,
            scales,
            quantities,
            favorite,
            acquired,
          },
        },
      );

      if (requestId !== requestRef.current) return;

      const miniaturesWithUrls = await Promise.all(
        result.map(async (miniature) => ({
          ...miniature,
          images: await resolveImagesViewModels(miniature.images),
        })),
      );

      if (requestId !== requestRef.current) return;

      setMiniatures(miniaturesWithUrls);
    } catch (error) {
      if (requestId !== requestRef.current) return;

      setError(
        error instanceof Error ? error.message : "Failed to load miniatures.",
      );
    } finally {
      if (requestId === requestRef.current) {
        setLoading(false);
      }
    }
  }, [
    collectionId,
    term,
    limit,
    offset,
    sortBy,
    sortDirection,
    brands,
    scales,
    quantities,
    favorite,
    acquired,
  ]);

  useEffect(() => {
    loadMiniatures();
  }, [loadMiniatures]);

  return {
    miniatures,
    loading,
    error,
    reload: loadMiniatures,
  };
}
