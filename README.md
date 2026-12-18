# xtendedgreg.github.io

Static technical guides, project write-ups, and companion documentation hub for the **[XtendedGreg YouTube channel](https://www.youtube.com/@xtendedgreg)** — *"Always technical, sometimes Xceptional!"*

Built with **[Astro 5](https://astro.build/)**, **[Pagefind](https://pagefind.app/)** static full-text search, and deployed automatically to **GitHub Pages** via GitHub Actions.

## What's Inside

- **35 written guides** under `src/content/guides/`:
  - **17 companion repo guides** synthesized from `github.com/XtendedGreg/*` repositories.
  - **18 guides & series** written for major non-repo technical videos and playlists.
- **6 Topic Hubs** (`/topics/`): AI & Local LLMs, Alpine Linux, Docker & Homelab, Raspberry Pi & Edge, Broadcast/Audio/Video, and Hardware & Maker.
- **Multi-part Series Tracks** (`/series/`) with ordered navigation and Previous/Next paging.
- **Searchable Video Archive** (`/videos/`) cataloging 77 long-form videos and livestreams cross-linked to guides and GitHub repos.
- **Instant Search** (`Ctrl+K` / `/`) powered by Pagefind in production (with `/search-index.json` fallback during `astro dev`).
- **Dark-first Editorial Theme** inspired by the `xG` branding with a standards-compliant light/dark toggle.
- **RSS Feed** (`/rss.xml`) and **Sitemap** (`/sitemap-index.xml`).

## Local Development

```bash
npm install
npm run dev      # Local dev server
npm run check    # Type & content collection schema check
npm run build    # Static build + Pagefind search indexing into dist/
npm run preview  # Preview dist/ locally
```

*(On Windows PowerShell with restricted `.ps1` execution policy, use `npm.cmd` and `npx.cmd`.)*

## Adding a New Guide

```bash
npm run new-guide -- --slug my-guide --title "My Guide" --topic alpine-linux --youtube VIDEO_ID --repo XtendedGreg/repo
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full frontmatter schema and conventions.

## One-Time GitHub Pages Setup

After pushing to `main`, open your repository on GitHub and go to:

**Settings → Pages → Build and deployment → Source → `GitHub Actions`**

Every subsequent push to `main` automatically triggers `.github/workflows/deploy.yml`, builds `dist/` with Pagefind, and publishes to `https://xtendedgreg.github.io/`.
