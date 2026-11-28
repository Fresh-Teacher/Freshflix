import { lazy, Suspense, useEffect, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { AlertTriangle, Film, Play, RotateCcw, Star } from "lucide-react";
import type { MediaDetail } from "@/lib/tmdb.functions";
import { Button } from "@/components/ui/button";
import { LandscapeCard, LandscapeRow } from "./LandscapeCard";
import { detailRows, type MediaRow } from "@/lib/media-browsing";
import { findLugandaStreams } from "@/lib/luganda-movies";
import { mediaRequestUrl } from "@/lib/config";
import { useMovieImage } from "@/hooks/use-movie-image";
import { selectedStreamIndex, translatorNames, vjSlug } from "@/lib/seo";
import { AdSenseBanner } from "./AdSenseBanner";

const MoviePlayer = lazy(() => import("./MoviePlayer"));
const playerFallback = <div className="absolute inset-0 flex items-center justify-center text-media-foreground" role="status">Loading player…</div>;

type VjSelection = { selectedVj?: string; onVjChange?: (vj: string) => void };
export function DetailPage({ d, rows, selectedVj, onVjChange }: { d: MediaDetail; rows: MediaRow[] } & VjSelection) {
  const vjs = d.kind === "movie" ? translatorNames(findLugandaStreams(d.title, d.year)) : [];
  const ownVj = d.kind === "movie" ? (findLugandaStreams(d.title, d.year)[0]?.vj ?? null) : null;
  const recommendations = detailRows(d, rows, ownVj && ownVj !== "Luganda Translated" ? ownVj : ownVj ? "Luganda Translated" : null);
  const [similar, ...others] = recommendations;
  return (
    <div className="pb-20 pt-16">
      <div className="mx-auto max-w-6xl sm:px-10 sm:pt-6">
        <Player key={`${d.kind}-${d.id}`} d={d} {...(selectedVj ? { selectedVj } : {})} {...(onVjChange ? { onVjChange } : {})} />
      </div>
      <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-10">
        <p className="text-xs font-semibold uppercase text-primary">
          {d.kind === "tv" ? "Series" : "Film"}
        </p>
        <h1 className="mt-2 break-words font-display text-3xl leading-tight text-foreground sm:text-5xl">
          {d.title}
        </h1>
        {vjs.length > 0 && <p className="mt-3 text-sm text-muted-foreground">Luganda translations by <span className="text-foreground">{vjs.join(" & ")}</span></p>}
        <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1 text-foreground">
            <Star className="h-4 w-4 fill-primary text-primary" />
            {d.rating} / 10
          </span>
          {d.year && <span>{d.year}</span>}
          {d.runtime && <span>{d.runtime}</span>}
        </div>
        {d.tagline && <p className="mt-4 italic text-muted-foreground">{d.tagline}</p>}
        <p className="mt-4 max-w-3xl leading-relaxed text-foreground/85">{d.overview}</p>
        {d.genres.length > 0 && (
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Genres: <span className="text-foreground/85">{d.genres.join(", ")}</span>
          </p>
        )}
      </section>
      <div className="mx-auto max-w-6xl px-4 sm:px-10"><AdSenseBanner key={`${d.kind}-${d.id}`} unit="content" /></div>
      {d.cast.length > 0 && (
        <section className="mx-auto mt-10 max-w-6xl px-4 sm:px-10">
          <h2 className="mb-4 font-display text-xl text-foreground">Cast</h2>
          <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
            {d.cast.map((c) => (
              <div key={c.name + c.character} className="w-24 shrink-0 text-center">
                <div className="mx-auto h-24 w-24 overflow-hidden rounded-full bg-muted">
                  {c.photo && (
                    <img
                      src={c.photo}
                      alt={c.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <p className="mt-2 truncate text-xs font-semibold text-foreground">{c.name}</p>
                <p className="truncate text-[11px] text-muted-foreground">{c.character}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      {similar && (
        <section className="mx-auto mt-10 max-w-6xl px-4 sm:px-10">
          <h2 className="mb-4 font-display text-xl text-foreground">{similar.title}</h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3">
            {similar.items.map((m) => (
              <LandscapeCard key={`${m.kind}-${m.id}`} m={m} grid />
            ))}
          </div>
        </section>
      )}
      {others.map((r) => (
          <LandscapeRow key={r.title} title={r.title} items={r.items} />
        ))}
    </div>
  );
}

function Player({ d, selectedVj, onVjChange }: { d: MediaDetail } & VjSelection) {
  const streams = d.kind === "movie" ? findLugandaStreams(d.title, d.year) : [];
  const selectedIndex = selectedStreamIndex(streams, selectedVj);
  const [mode, setMode] = useState<"idle" | "trailer" | "movie">("idle");
  const [streamIndex, setStreamIndex] = useState(selectedIndex >= 0 ? selectedIndex : 0);
  const [failed, setFailed] = useState(false);
  const selectMode = (next: "movie" | "trailer") => {
    setFailed(false);
    setMode(next);
  };
  const { src: img, loaded, imgRef, onLoad, onError } = useMovieImage(d, true);
  useEffect(() => {
    if (selectedIndex < 0) return;
    setStreamIndex(selectedIndex);
    setFailed(false);
  }, [selectedIndex]);
  const activeStream = streams[streamIndex] ?? streams[0] ?? null;
  const showMovie = mode === "movie" && Boolean(activeStream) && !failed;
  const showTrailer = mode === "trailer" && Boolean(d.trailerKey) && !failed;
  return (
    <div>
      <div
        className={`relative aspect-video w-full overflow-hidden bg-muted sm:rounded-lg ${img && !loaded && !showMovie && !showTrailer ? "img-shimmer" : ""}`}
      >
        {img && (
          <img
            key={img}
            ref={imgRef}
            src={img}
            alt={d.title}
            decoding="async"
            onLoad={onLoad}
            onError={onError}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
          />
        )}
        {showMovie && activeStream ? (
          <ClientOnly fallback={playerFallback}>
            <Suspense fallback={playerFallback}>
              <MoviePlayer key={activeStream.href} src={activeStream.href} title={`${d.title} (${activeStream.vj})`} onError={() => setFailed(true)} />
            </Suspense>
          </ClientOnly>
        ) : showTrailer ? (
          <ClientOnly fallback={playerFallback}>
            <Suspense fallback={playerFallback}>
              <MoviePlayer key={`trailer-${d.trailerKey}`} src={`https://www.youtube.com/watch?v=${d.trailerKey}`} title={`${d.title} trailer`} youtube onError={() => setFailed(true)} />
            </Suspense>
          </ClientOnly>
        ) : (
          <>
            <div className="absolute inset-0 flex flex-col items-center justify-end gap-3 bg-gradient-to-t from-background/90 via-background/25 to-transparent p-4 text-center">
              {activeStream && (
                <span className="rounded-full bg-background/85 px-3 py-1 text-xs font-medium text-foreground">
                  Luganda • {activeStream.vj}
                </span>
              )}
              <div className="flex flex-wrap justify-center gap-3">
                <Button className="min-h-11" onClick={() => selectMode("movie")}>
                  <Play className="fill-current" />
                  Play Movie
                </Button>
                <Button className="min-h-11" variant="secondary" onClick={() => selectMode("trailer")}>
                  <Film />
                  Watch Trailer
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
      {mode !== "idle" && !showMovie && !showTrailer && (
        <div role="alert" className="mt-3 flex flex-col items-center gap-2 px-4 text-center text-sm text-foreground">
          <p className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-primary" />
            {failed ? "Playback failed. Please try again." : mode === "movie" ? "The movie is not yet available." : "The trailer is not yet available."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {failed && (
              <Button size="sm" variant="secondary" className="min-h-11" onClick={() => selectMode(mode === "trailer" ? "trailer" : "movie")}>
                <RotateCcw />
                Retry Playback
              </Button>
            )}
            <Button asChild variant="link" className="min-h-11 whitespace-normal">
              <a href={mediaRequestUrl(mode, d.title)} target="_blank" rel="noopener noreferrer">
                {mode === "movie" ? "Request Movie" : "Request Trailer"}
              </a>
            </Button>
          </div>
        </div>
      )}
      {(showMovie || showTrailer) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-0">
          <div className="flex flex-wrap items-center gap-2">
            {streams.length > 1 &&
              streams.map((s, idx) => (
                <Button
                  key={s.href}
                  size="sm"
                  className="min-h-11"
                  variant={showMovie && idx === streamIndex ? "default" : "secondary"}
                  aria-pressed={showMovie && idx === streamIndex}
                  onClick={() => {
                    setStreamIndex(idx);
                    selectMode("movie");
                    onVjChange?.(vjSlug(s.vj));
                  }}
                >
                  {s.vj}
                </Button>
              ))}
            {streams.length === 1 && activeStream && (
              <span className="text-xs font-medium text-muted-foreground">
                Luganda • {activeStream.vj}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {showTrailer && (
              <Button size="sm" className="min-h-11" onClick={() => selectMode("movie")}>
                <Play className="fill-current" />
                Play Movie
              </Button>
            )}
            {showMovie && d.trailerKey && (
              <Button size="sm" className="min-h-11" variant="secondary" onClick={() => selectMode("trailer")}>
                <Film />
                Watch Trailer
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
