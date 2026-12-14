# d4rkc0de — club website

Dark, ASCII-themed website for **d4rkc0de**, the cybersecurity club at IIIT Delhi.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**. The site is configured for **static export** (`output: "export"` in `next.config.ts`), so it runs on Netlify without a Node server.

## Requirements

- Node.js 20+ and npm
- A modern browser with canvas support

## Run locally

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. Hot reload is enabled — edit any file under `src/` and the page updates automatically.

## Commands

```bash
npm run dev     # dev server at http://localhost:3000
npm run build   # production build into out/ (static export)
npm run lint    # ESLint
```

The only expected lint warning is `@next/next/no-img-element` in `AboutScene.tsx`.

## Deploy to Netlify (testing build repo)

The repo `https://github.com/Loloopsmybad/DARK-CODE-WEBSITE.git` is connected to Netlify for testing builds. Netlify settings:

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Publish directory | `out` |
| Node version | 20 or newer |

Every push to the connected branch triggers a deploy. To verify locally before pushing:

```bash
npm run build
node temp/serve-out.cjs        # serves out/ at http://localhost:8080
```

To create a deployable zip manually (Windows tar, not `Compress-Archive`):

```bash
tar -a -c -f d4rkc0de-netlify.zip -C out .
```

## Pages

| Route | Description |
| --- | --- |
| `/` | Landing page — hero canvas, past events, research logs, join, fresco about |
| `/team` | The swarm — operative roster |
| `/contact` | Contact terminal and ping radar |
| `/blog` | Research logs index |
| `/blog/[slug]` | Individual write-up with sticky, scroll-tracked table of contents |

The hexdump lab section is kept in `src/components/sections/HexdumpSection.tsx` but is currently disabled on the landing page.

## On-page controls

- **mode: dark / light** in the site header — shared theme across every page; the animated ASCII backdrop switches to dark glyphs on a light background.
- **backdrop: on / off** in the blog header — removes the blog's opaque background and reveals the animated backdrop behind it.
- **ascii** and **cursor** toggles in the hero's effect bar.
- The blog table of contents stays pinned while you read a post and bolds the heading you are currently under.

Settings persist in `localStorage` (`d4rk-site-theme`, `d4rk-blog-backdrop`, `d4rk-ascii`, `d4rk-cursor`).

## Repositories

- **Main club repo:** `https://github.com/d4rkc0de-club/website-2026.git` — the `nigger` branch is the primary development branch.
- **Testing repo:** `https://github.com/Loloopsmybad/DARK-CODE-WEBSITE.git` — connected to Netlify for preview/testing builds.

## Project structure

```
src/
  app/                 # routes (page.tsx) and global CSS
  components/
    blog/              # BlogShell, BlogToc
    sections/          # hero, about, events, swarm, logs, join, contact, hexdump
    AsciiBackdrop.tsx  # animated ASCII canvas behind the site
    SiteThemeProvider.tsx, CursorProvider.tsx, WaspCursor.tsx
  content/             # research log data
temp/                  # local probes and static preview server (not deployed)
out/                   # generated static site (build output)
```

## Troubleshooting

- **Hero looks blank?** Hard refresh with `Ctrl+Shift+R` (a cached canvas can persist). Restart `npm run dev` if needed.
- **Port 3000 in use?** `npm run dev -- -p 3001`.
- **Netlify 404s?** Confirm the publish directory is `out`, not `.next`.
- **RSC prefetch 404s on the hand-rolled `temp/serve-out.cjs` server?** Harmless — navigation still works; use `npm start` or Netlify for a faithful server.
