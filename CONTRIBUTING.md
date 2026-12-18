# Adding & Organizing Guides

This repository powers the static **XtendedGreg** technical guides hub built with **Astro 5**, **Pagefind**, and **GitHub Pages**.

## Quick Start: Create a New Guide

Use the built-in zero-dependency scaffolder:

```bash
npm run new-guide -- \
  --slug my-new-project \
  --title "My New Project Guide" \
  --topic alpine-linux \
  --youtube VIDEO_ID \
  --repo XtendedGreg/my-repo \
  --tags "alpine-linux,raspberry-pi,automation"
```

*(On Windows PowerShell where `.ps1` scripts are restricted, run `npm.cmd run new-guide -- ...`.)*

This creates `src/content/guides/my-new-project.md` with typed YAML frontmatter matching `src/content.config.ts`.

## Frontmatter Schema Reference

| Field | Required | Allowed Values / Notes |
| :--- | :--- | :--- |
| `title` | Yes | Guide headline |
| `description` | Yes | 1–2 sentence summary used on cards, search, RSS & SEO |
| `pubDate` | Yes | ISO date (`YYYY-MM-DD`) |
| `updatedDate` | No | Optional update date (`YYYY-MM-DD`) |
| `topic` | Yes | `ai-and-llms` · `alpine-linux` · `docker-and-homelab` · `raspberry-pi` · `broadcast-and-av` · `hardware-and-maker` |
| `tags` | No | Array of lowercase kebab-case tags |
| `type` | No | `project-guide` · `deep-dive` · `tutorial-series` · `reference` · `essay` |
| `difficulty` | No | `beginner` · `intermediate` · `advanced` |
| `sourceType` | No | `github-repo` · `video-guide` · `original` |
| `youtubeId` | No | 11-character YouTube video ID for the lite embed |
| `relatedVideos` | No | Array of `{ id, title }` objects |
| `githubRepo` | No | `XtendedGreg/<repo>` |
| `githubGist` | No | Full GitHub Gist URL |
| `hardware` | No | Array of hardware/stack badges shown in the guide header |
| `series` | No | `{ id, title, part, total }` to enroll in an ordered series track |
| `featured` | No | `true` to highlight on the homepage |
| `draft` | No | `true` to exclude from production builds |

## Linking Videos in the Archive

Add or update entries in `src/data/videos.json` and set `guideSlug` to match the Markdown filename (without `.md`). The Video Archive (`/videos/`) and Topic Hub pages automatically display **Read Guide →** buttons for linked entries.

## Verifying Locally Before Pushing

```bash
npm run check   # TypeScript + Astro content schema validation
npm run build   # Builds static HTML into dist/ and generates Pagefind index
npm run preview # Serves dist/ locally
```
