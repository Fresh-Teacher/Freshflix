/** Browser-safe transport for the Pages copy. No credential is shipped here. */
export async function fetchPagesMovieData(path: string, params: Record<string, string>) {
  const origin = import.meta.env["VITE_FRESHFLIX_API_ORIGIN"];
  if (!origin) throw new Error("Freshflix movie data service is not configured");
  const url = new URL("/api/public/movie-data", origin);
  url.searchParams.set("path", path);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
  return fetch(url);
}