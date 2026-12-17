import { useCallback, useEffect, useRef, useState } from "react";

import { getMiniatureFilterOptionsCase } from "@/app/composition/miniature";
import { MiniatureFilterOptions } from "@/domain/models/list.model";

function createEmptyOptions(): MiniatureFilterOptions {
  return {
    brands: [],
    scales: [],
    quantities: [],
    favorites: [],
    acquired: [],
  };
}

export default function useGetMiniatureFilterOptions(
  collectionId: string | undefined,
) {
  const [options, setOptions] =
    useState<MiniatureFilterOptions>(createEmptyOptions);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef(0);

  const loadOptions = useCallback(async () => {
    if (!collectionId) {
      requestRef.current += 1;
      setOptions(createEmptyOptions());
      setLoading(false);

      return;
    }

    const requestId = ++requestRef.current;

    try {
      setLoading(true);
      setError(null);

      const result = await getMiniatureFilterOptionsCase.execute(collectionId);

      if (requestId !== requestRef.current) return;

      setOptions(result);
    } catch (error) {
      if (requestId !== requestRef.current) return;

      setError(
        error instanceof Error
          ? error.message
          : "Failed to load filter options.",
      );
    } finally {
      if (requestId === requestRef.current) {
        setLoading(false);
      }
    }
  }, [collectionId]);

  useEffect(() => {
    loadOptions();
  }, [loadOptions]);

  return {
    options,
    loading,
    error,
    reload: loadOptions,
  };
}
