import { useCallback, useEffect, useRef, useState } from "react";

import {
  createCollectionCase,
  listCollectionCase,
} from "@/app/composition/collection";
import Collection from "@/domain/entities/Collection";
import { CreateCollection } from "@/domain/models/collection.model";
import { CollectionListParams } from "@/domain/models/list.model";
import { imageService } from "@/app/composition/imageService";

export default function useCollections(params?: CollectionListParams) {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const requestRef = useRef(0);

  const term = params?.term;
  const limit = params?.limit;
  const offset = params?.offset;
  const sortBy = params?.sortBy;
  const sortDirection = params?.sortDirection;

  const loadCollections = useCallback(async () => {
    const requestId = ++requestRef.current;

    try {
      setLoading(true);
      setError(null);

      const result = await listCollectionCase.execute({
        term,
        limit,
        offset,
        sortBy,
        sortDirection,
      });

      if (requestId !== requestRef.current) return;

      setCollections(result);
    } catch (error) {
      if (requestId !== requestRef.current) return;

      setError(
        error instanceof Error
          ? error
          : new Error("Failed to load collections."),
      );
    } finally {
      if (requestId === requestRef.current) {
        setLoading(false);
      }
    }
  }, [term, limit, offset, sortBy, sortDirection]);

  const createCollection = useCallback(
    async (
      data: CreateCollection & {
        image?: File;
      },
    ) => {
      try {
        setError(null);

        if (data.image) {
          const path = await imageService.save(data.image);

          data.icon = path;
        }

        const collection = await createCollectionCase.execute({
          name: data.name,
          description: data.description,
          icon: data.icon,
          tags: data.tags,
        });

        setCollections((current) => [...current, collection]);

        return collection;
      } catch (error) {
        const normalizedError =
          error instanceof Error
            ? error
            : new Error("Failed to create collection.");

        setError(normalizedError);

        throw normalizedError;
      }
    },
    [],
  );

  useEffect(() => {
    loadCollections();
  }, [loadCollections]);

  return {
    collections,
    loading,
    error,
    reload: loadCollections,
    createCollection,
  };
}
