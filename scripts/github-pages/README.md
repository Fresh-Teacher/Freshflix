# Freshflix on GitHub Pages

Lovable already syncs directly to Fresh-Teacher/Freshflix; no second-repository sync is needed.
The deployment workflow runs on pushes to main and can also be run manually from Actions.

## One-time setup

1. Publish Freshflix in Lovable. The published app hosts the public movie-data service and retains TMDB_API_KEY privately.
2. In GitHub Settings → Secrets and variables → Actions → Variables, add `FRESHFLIX_API_ORIGIN` containing the published HTTPS origin (no path). This is a public URL, not a secret.
3. In Settings → Pages, choose GitHub Actions as the source.
4. Run **Deploy Freshflix to GitHub Pages** in Actions.

The Pages site is https://fresh-teacher.github.io/Freshflix/.
Keep the Lovable data service published. After changing its endpoint code or secret, publish the Lovable changes too.
Do not add TMDB_API_KEY with a VITE_ prefix: those values are visible to every visitor.

Only `dist/client` is uploaded. The generated SPA shell is copied to index.html and 404.html for direct movie/category links.
GitHub Pages may return HTTP 404 for a dynamic deep link even though the fallback correctly renders the app.
The manifest is adjusted during deployment only; the Lovable preview retains its original installation behavior.