import { useRef, useState } from "react";
import { movieImageSources } from "@/lib/movie-images";

export function useMovieImage(movie: Parameters<typeof movieImageSources>[0], landscape = false) {
  const sources = movieImageSources(movie, landscape);
  const sourceKey = JSON.stringify(sources);
  const [failures, setFailures] = useState<{ key: string; urls: string[] }>({ key: "", urls: [] });
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const failedUrls = failures.key === sourceKey ? failures.urls : [];
  const src = sources.find((url) => !failedUrls.includes(url)) ?? null;
  const loaded = src !== null && loadedSrc === src;

  return {
    src,
    loaded,
    imgRef,
    onLoad: () => setLoadedSrc(src),
    onError: () => {
      if (!src) return;
      setFailures((previous) => ({
        key: sourceKey,
        urls: [...(previous.key === sourceKey ? previous.urls : []), src],
      }));
    },
  };
}