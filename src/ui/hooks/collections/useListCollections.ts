import { useCallback, useEffect, useRef, useState } from "react";

import { listCollectionCase } from "@/app/composition/collection";
import Collection from "@/domain/entities/Collection";
import { CollectionListParams } from "@/domain/models/list.model";

export default function useListCollections(params?: CollectionListParams) {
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

  useEffect(() => {
    loadCollections();
  }, [loadCollections]);

  return {
    collections,
    loading,
    error,
    reload: loadCollections,
  };
}
