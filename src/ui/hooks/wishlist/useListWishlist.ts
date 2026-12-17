import { useCallback, useEffect, useRef, useState } from "react";

import { listWishlistCase } from "@/app/composition/wishlist";
import { WishlistEntry } from "@/domain/models/wishlist.model";
import ImageViewModel from "@/domain/value-objects/ImageViewModel";
import { resolveOptionalImageViewModel } from "@/ui/utils/imageViewModel";

export interface WishlistItemViewModel extends Omit<WishlistEntry, "image"> {
  image?: ImageViewModel;
}

export default function useListWishlist() {
  const [items, setItems] = useState<WishlistItemViewModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef(0);

  const loadWishlist = useCallback(async () => {
    const requestId = ++requestRef.current;

    try {
      setLoading(true);
      setError(null);

      const result = await listWishlistCase.execute();

      if (requestId !== requestRef.current) return;

      const itemsWithUrls = await Promise.all(
        result.map(async (item) => ({
          ...item,
          image: await resolveOptionalImageViewModel(item.image),
        })),
      );

      if (requestId !== requestRef.current) return;

      setItems(itemsWithUrls);
    } catch (error) {
      if (requestId !== requestRef.current) return;

      setError(
        error instanceof Error ? error.message : "Failed to load wishlist.",
      );
    } finally {
      if (requestId === requestRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  return {
    items,
    loading,
    error,
    reload: loadWishlist,
  };
}
