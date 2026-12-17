import { useCallback, useEffect, useRef, useState } from "react";

import { listGalleryCase } from "@/app/composition/gallery";
import { GalleryEntry } from "@/domain/models/gallery.model";

export default function useListGallery(collectionId?: string) {
  const [entries, setEntries] = useState<GalleryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef(0);

  const loadGallery = useCallback(async () => {
    const requestId = ++requestRef.current;

    try {
      setLoading(true);
      setError(null);

      const result = await listGalleryCase.execute(
        collectionId ? { collectionId } : undefined,
      );

      if (requestId !== requestRef.current) return;

      setEntries(result);
    } catch (error) {
      if (requestId !== requestRef.current) return;

      setError(
        error instanceof Error ? error.message : "Failed to load gallery.",
      );
    } finally {
      if (requestId === requestRef.current) {
        setLoading(false);
      }
    }
  }, [collectionId]);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  return {
    entries,
    loading,
    error,
    reload: loadGallery,
  };
}
