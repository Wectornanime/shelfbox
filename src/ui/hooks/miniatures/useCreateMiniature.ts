import { useState } from "react";

import { createMiniatureCase } from "@/app/composition/miniature";
import { imageService } from "@/app/composition/imageService";
import Image from "@/domain/value-objects/Image";

export default function useCreateMiniature() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function createMiniature(data: {
    collectionId: string;
    name: string;
    description?: string;
    brand: string;
    scale: string;
    quantity?: number;
    favorite?: boolean;
    acquired?: boolean;
    acquiredAt?: Date;
    images?: File[];
    tags?: string[];
  }) {
    try {
      setLoading(true);
      setError(null);

      const images: Image[] = [];

      try {
        for (const file of data.images ?? []) {
          const path = await imageService.save(file);

          images.push({
            id: crypto.randomUUID(),
            path,
          });
        }

        return await createMiniatureCase.execute({
          collectionId: data.collectionId,
          name: data.name,
          description: data.description,
          brand: data.brand,
          scale: data.scale,
          quantity: data.quantity,
          favorite: data.favorite,
          acquired: data.acquired,
          acquiredAt: data.acquiredAt,
          images,
          tags: data.tags,
        });
      } catch (error) {
        await Promise.allSettled(
          images.map((image) => imageService.delete(image.path)),
        );

        throw error;
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to create miniature.";

      setError(message);

      throw error;
    } finally {
      setLoading(false);
    }
  }

  return {
    createMiniature,
    loading,
    error,
  };
}
