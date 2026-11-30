# FilmKu 🎬

A Netflix-like streaming website powered by ValoraFilm providers, built with Next.js 14 (App Router) + Tailwind CSS.

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
filmku/
├── providers-dist/     ← Provider modules (pre-built)
├── manifest.json       ← Provider registry
├── src/
│   ├── app/
│   │   ├── page.tsx           ← Home (Netflix-style rows)
│   │   ├── film/page.tsx      ← Film detail + episodes
│   │   ├── player/page.tsx    ← Video player
│   │   ├── search/page.tsx    ← Search with debounce
│   │   └── api/
│   │       ├── providers/     ← GET /api/providers
│   │       ├── catalog/       ← GET /api/catalog?provider=xxx
│   │       ├── posts/         ← GET /api/posts?provider=xxx&filter=xxx
│   │       ├── meta/          ← GET /api/meta?provider=xxx&link=xxx
│   │       ├── stream/        ← GET /api/stream?provider=xxx&link=xxx
│   │       └── episodes/      ← GET /api/episodes?provider=xxx&url=xxx
│   ├── components/
│   │   ├── Navbar.tsx         ← Sticky nav with search + provider switcher
│   │   ├── HeroBanner.tsx     ← Full-width hero with first film
│   │   ├── MovieRow.tsx       ← Lazy-loaded horizontal scroll row
│   │   ├── MovieCard.tsx      ← Card with hover effect + skeleton
│   │   ├── VideoPlayer.tsx    ← HLS.js + iframe embed support
│   │   ├── EpisodeList.tsx    ← Season/episode selector
│   │   └── LoadingSpinner.tsx
│   ├── lib/
│   │   └── providerLoader.ts  ← Server-side provider wrapper
│   └── store/
│       └── providerStore.ts   ← Zustand store (persisted to localStorage)
└── package.json
```

## Features

- 🎥 **Netflix-style UI** — dark theme, horizontal scroll rows, hero banner
- 🔍 **Debounced search** — real-time results as you type
- 📺 **HLS + MP4 + Embed** — VideoPlayer handles all stream types
- 📋 **Series support** — season selector + episode list
- 🔄 **Provider switcher** — persistent provider selection via Zustand + localStorage
- ⚡ **Lazy loading** — rows load only when scrolled into view
- 💀 **Skeleton loading** — smooth placeholder UI
- 📱 **Responsive** — works on mobile and desktop

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **axios** + **cheerio** (server-side scraping context)
- **hls.js** (HLS video playback)
- **Zustand** (state management + localStorage persistence)

## Adding Providers

Providers in `manifest.json` with `"disabled": false` are automatically loaded.
To disable a provider, set `"disabled": true` in `manifest.json`.
