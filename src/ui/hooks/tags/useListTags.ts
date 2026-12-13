import { useCallback, useEffect, useState } from "react";

import { listTagsCase } from "@/app/composition/tag";
import Tag from "@/domain/entities/Tag";

export default function useListTags() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await listTagsCase.execute();

      setTags(result);
    } catch (error) {
      setError(
        error instanceof Error ? error : new Error("Failed to load tags."),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return {
    tags,
    loading,
    error,
    reload,
  };
}
