import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { getDetail } from "@/lib/tmdb.functions";
import { DetailPage } from "@/components/DetailPage";
import { homeQuery } from "@/lib/home-query";
import { jsonLd, movieSeo } from "@/lib/seo";

const q = (id: string) =>
  queryOptions({
    queryKey: ["movie", id],
    queryFn: () => getDetail({ data: { kind: "movie", id: Number(id) } }),
  });

export const Route = createFileRoute("/movie/$id")({
  validateSearch: (s: Record<string, unknown>): { vj?: string } => typeof s["vj"] === "string" ? { vj: s["vj"] } : {},
  loader: ({ context, params }) => context.queryClient.ensureQueryData(q(params.id)),
  head: ({ loaderData, params }) => {
    const seo = loaderData ? movieSeo(loaderData) : null;
    const t = seo?.title ?? "Movie — FRESHFLIX";
    const desc = seo?.description ?? "Details, cast and trailer on FRESHFLIX.";
    const url = `/movie/${params.id}`;
    const meta = [
      { title: t },
      { name: "description", content: desc },
      { property: "og:title", content: t },
      { property: "og:description", content: desc },
      { property: "og:type", content: "video.movie" },
      { property: "og:url", content: url },
      { name: "twitter:card", content: "summary_large_image" },
    ];
    if (loaderData?.backdrop)
      meta.push(
        { property: "og:image", content: loaderData.backdrop },
        { name: "twitter:image", content: loaderData.backdrop },
      );
    return { meta, links: [{ rel: "canonical", href: url }], scripts: seo ? [{ type: "application/ld+json", children: jsonLd(seo.schema) }] : [] };
  },
  component: Page,
  errorComponent: () => (
    <div className="p-24 text-center text-muted-foreground">
      It's not yet available. Try again later.
    </div>
  ),
  notFoundComponent: () => (
    <div className="p-24 text-center text-muted-foreground">
      It's not yet available. Try again later.
    </div>
  ),
});

function Page() {
  const { id } = Route.useParams();
  const { vj } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(q(id));
  const { data: home } = useQuery(homeQuery);
  return <DetailPage d={data} rows={home?.rows ?? []} {...(vj ? { selectedVj: vj } : {})}
    onVjChange={(next) => { void navigate({ search: (prev) => ({ ...prev, vj: next }), replace: true, resetScroll: false }); }} />;
}
