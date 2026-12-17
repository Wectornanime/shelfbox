import { useState } from "react";

import { createCollectionCase } from "@/app/composition/collection";
import { imageService } from "@/app/composition/imageService";
import { CreateCollection } from "@/domain/models/collection.model";

export default function useCreateCollection() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  async function createCollection(
    data: CreateCollection & {
      image?: File;
    },
  ) {
    try {
      setLoading(true);
      setError(null);

      const icon = data.image ? await imageService.save(data.image) : data.icon;

      return await createCollectionCase.execute({
        name: data.name,
        description: data.description,
        icon,
        tags: data.tags,
      });
    } catch (error) {
      const normalizedError =
        error instanceof Error
          ? error
          : new Error("Failed to create collection.");

      setError(normalizedError);

      throw normalizedError;
    } finally {
      setLoading(false);
    }
  }

  return {
    createCollection,
    loading,
    error,
  };
}
