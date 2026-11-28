import type { MediaDetail } from "./tmdb.functions";
import { findLugandaStreams, type LugandaMovie } from "./luganda-movies";

export function translatorNames(streams: LugandaMovie[]) {
  return [...new Set(streams.map((s) => s.vj.split(" · Part ")[0] ?? s.vj))];
}

export function vjSlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function selectedStreamIndex(streams: LugandaMovie[], vj?: string) {
  return vj ? streams.findIndex((s) => vjSlug(s.vj) === vj || vjSlug(s.vj.split(" · Part ")[0] ?? s.vj) === vj) : -1;
}

export function movieSeo(d: MediaDetail) {
  const vjs = translatorNames(findLugandaStreams(d.title, d.year));
  const title = vjs.length ? `${d.title} (Luganda by ${vjs.join(" & ")}) — FRESHFLIX` : `${d.title} — FRESHFLIX`;
  const description = vjs.length
    ? `Watch ${d.title} translated into Luganda by ${vjs.join(" and ")} on FRESHFLIX. Explore the movie, trailer and cast.`
    : d.overview.slice(0, 155) || `Explore ${d.title}, cast and trailer on FRESHFLIX.`;
  const url = `/movie/${d.id}`;
  return {
    title, description, url,
    schema: {
      "@context": "https://schema.org", "@type": "Movie",
      name: d.title, url, description: d.overview,
      ...(d.backdrop ? { image: d.backdrop } : {}),
      ...(vjs.length ? { inLanguage: "lg", translator: vjs.map((name) => ({ "@type": "Person", name })) } : {}),
      actor: d.cast.map((c) => ({ "@type": "Person", name: c.name })),
      genre: d.genres,
    },
  };
}

export function jsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}