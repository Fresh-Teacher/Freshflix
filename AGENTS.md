<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Repository import
- Preserve the imported TanStack routes and shared Freshflix modules; the repository already uses the supported framework.
- Keep destination-generated Cloud integration files and credentials, never copy environment files from imported source; each project has separate service bindings.
- Retain the existing Vidstack player and catalog logic when making import repairs; preserving the source avoids unintended playback changes.
- Use manifest-only home-screen support without a service worker unless offline use is explicitly requested; this prevents stale preview caches.

## Static hosting
- Keep GitHub Pages configuration separate from the normal Lovable build so static deployment cannot alter the preview or player.
- Pages replaces the catalog transport only and calls the published public movie-data endpoint; never bundle TMDB credentials into browser assets.
- Prepare the generated SPA shell as index.html and 404.html, and rewrite the install manifest for the repository base path so direct links and home-screen installation stay within the Pages site.
