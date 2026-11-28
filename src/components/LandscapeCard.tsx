import { memo } from "react";
import { useMovieImage } from "@/hooks/use-movie-image";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Film } from "lucide-react";
import type { MediaCardData } from "@/lib/tmdb.functions";
import { getLugandaCardInfo } from "@/lib/luganda-movies";
import { getCategorySlugByTitle } from "@/lib/categories";
import { TranslatedLabel, VjThumbnailPill } from "@/components/TranslatedLabel";

export const LandscapeCard = memo(function LandscapeCard({ m, grid = false }: { m: MediaCardData; grid?: boolean }) {
  const { src, loaded, imgRef, onLoad, onError } = useMovieImage(m, true);
  const luganda =
    m.kind === "movie"
      ? getLugandaCardInfo(m.title, m.year, m.lugandaVj)
      : { translated: false, vj: null };
  const inner = (
    <>
      <div className={`poster-frame aspect-video ${src && !loaded ? "img-shimmer" : ""}`}>
        {src ? (
          <img key={src} ref={imgRef} src={src} alt={m.title} loading="lazy" decoding="async" onLoad={onLoad} onError={onError} className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-105 ${loaded ? "opacity-100" : "opacity-0"}`} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-3 text-center">
            <Film className="h-6 w-6 text-muted-foreground" />
            <span className="line-clamp-2 text-sm font-semibold text-foreground">{m.title}</span>
          </div>
        )}
        <VjThumbnailPill vj={luganda.vj} />
      </div>
      <p className={`mt-2 px-0.5 text-sm font-semibold text-foreground ${grid ? "line-clamp-2" : "truncate"}`}>{m.title}</p>
      <TranslatedLabel translated={luganda.translated} />
    </>
  );
  const cls = grid ? "group block min-w-0 w-full" : "landscape-card group block shrink-0 sm:w-72";
  return m.kind === "tv" ? (
    <Link to="/tv/$id" params={{ id: String(m.id) }} className={cls}>{inner}</Link>
  ) : (
    <Link to="/movie/$id" params={{ id: String(m.id) }} className={cls}>{inner}</Link>
  );
});

export const LandscapeRow = memo(function LandscapeRow({ title, items }: { title: string; items: MediaCardData[] }) {
  if (!items.length) return null;
  const slug = getCategorySlugByTitle(title);
  return (
    <section className="mt-8">
      <h2 className="mb-3 px-4 font-display text-xl text-foreground sm:px-10">
        {slug ? (
          <Link
            to="/category/$slug"
            params={{ slug }}
            className="group/row inline-flex items-center gap-1 transition-colors hover:text-primary"
          >
            {title}
            <ChevronRight className="h-5 w-5 text-primary transition-transform group-hover/row:translate-x-0.5" />
          </Link>
        ) : (
          <span className="inline-flex items-center gap-1">{title}</span>
        )}
      </h2>
      <div className="landscape-row no-scrollbar flex gap-4 overflow-x-auto px-4 pb-2 sm:gap-3 sm:px-10">
        {items.map((m) => <LandscapeCard key={`${m.kind}-${m.id}`} m={m} />)}
      </div>
    </section>
  );
});
