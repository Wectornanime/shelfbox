import { useCallback, useEffect, useRef, useState } from "react";

export interface AlbumDraftItem {
  id: string;
  path?: string;
  alt?: string;
  file?: File;
  previewUrl: string;
}

export default function useAlbumDraft() {
  const [items, setItems] = useState<AlbumDraftItem[]>([]);
  const urlsRef = useRef<Set<string>>(new Set());

  const addFiles = useCallback((files: File[]) => {
    if (files.length === 0) return;

    const nextItems = files.map((file) => {
      const previewUrl = URL.createObjectURL(file);

      urlsRef.current.add(previewUrl);

      return {
        id: crypto.randomUUID(),
        file,
        previewUrl,
      };
    });

    setItems((current) => [...current, ...nextItems]);
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const setCover = useCallback((id: string) => {
    setItems((current) => {
      const index = current.findIndex((item) => item.id === id);

      if (index <= 0) return current;

      const next = [...current];
      const [cover] = next.splice(index, 1);

      next.unshift(cover);

      return next;
    });
  }, []);

  const replace = useCallback((nextItems: AlbumDraftItem[]) => {
    nextItems.forEach((item) => {
      if (item.previewUrl) {
        urlsRef.current.add(item.previewUrl);
      }
    });

    setItems(nextItems);
  }, []);

  const reset = useCallback(() => {
    setItems([]);
  }, []);

  useEffect(() => {
    const activeUrls = new Set(
      items.map((item) => item.previewUrl).filter(Boolean),
    );

    urlsRef.current.forEach((url) => {
      if (!activeUrls.has(url)) {
        URL.revokeObjectURL(url);
        urlsRef.current.delete(url);
      }
    });
  }, [items]);

  useEffect(() => {
    const urls = urlsRef.current;

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  return {
    items,
    addFiles,
    removeItem,
    setCover,
    replace,
    reset,
  };
}
