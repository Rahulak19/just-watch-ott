# Just Watch

A cinematic OTT-style streaming demo built with **Next.js 16 (App Router)**, **React 19** and **TypeScript**.
Browse trending movies, explore by genre, search instantly, open rich title pages and — after signing in — press **Play** to stream a hand-picked, verified **official Hollywood trailer** in a full-screen player.

> Just Watch is a portfolio/demo project. It is not affiliated with Netflix, Prime Video, TMDB or any studio. The catalogue is powered by [TMDB](https://www.themoviedb.org/); playback streams official trailers hosted on YouTube.

---

## Highlights

- **Netflix / Prime-style dark cinematic UI** — one ember accent, Poppins + Inter, fully responsive from 360 px to 1440 px+, no horizontal scroll.
- **Public dashboard** — the hero (featured title), *Trending Now* and *Popular on Just Watch* rows are rendered on the server; every row below them is fetched lazily from `/api/rows` as it approaches the viewport.
- **Instant search** (`/search`) — debounced title search, genre filters, suggestion chips, skeleton loaders and friendly empty/error states.
- **Title pages** (`/movie/[id]`) — backdrop, poster, synopsis, genres, runtime, rating, director/writers, top-billed cast and "More like this". Publicly browsable.
- **Real authentication** — Firebase Email/Password, loaded on demand, with `browserLocalPersistence` so sessions survive refreshes.
- **Auth-gated playback** — guests who press Play (or click a poster) are sent to `/login?redirect=/watch/[id]` and returned to the player right after signing in. Logged-in visitors go straight to playback.
- **Demo player** (`/watch/[id]`) — YouTube IFrame API on `youtube-nocookie.com`, random official trailer on every Play (never the same twice in a row), autoplay muted, unmute / new trailer / fullscreen controls, `playsinline` on iOS, automatic failover if an embed errors, and a friendly retry state.
- **Extras** — route-level skeletons, error boundaries, custom 404, `prefers-reduced-motion` support, skip link, semantic landmarks, ARIA-labelled icon buttons, 44 px touch targets, safe-area spacing, Open Graph image, `robots.txt`, `sitemap.xml`, security headers.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, React Compiler lint rules) |
| UI | React 19, TypeScript 5.9, CSS Modules + design tokens in `app/globals.css`, `lucide-react` icons |
| Fonts | `next/font/google` — Poppins (display) & Inter (body), self-hosted at build time |
| Data | TMDB API v3 (server-side only) |
| Auth | Firebase Authentication (Email/Password), dynamically imported on the client |
| Playback | YouTube IFrame Player API (`youtube-nocookie.com`) |
| Lint | ESLint 9 flat config (`eslint-config-next` core-web-vitals + TypeScript) |

---

## Quick start

Requirements: **Node.js ≥ 26** (LTS, developed on Node 26.15.1) and npm ≥ 11.

```bash
# 1. Install dependencies
npm install

# 2. Create your local env file and fill in the values
cp .env.example .env.local      # Windows PowerShell: Copy-Item .env.example .env.local

# 3. Start the dev server
npm run dev                     # http://localhost:3000
```

> Port 3000 busy? `npm run dev -- -p 3100` (and open http://localhost:3100).

### Environment variables

Everything lives in `.env.local` (git-ignored). See `.env.example` for the template.

| Variable | Required | Scope | Notes |
| --- | --- | --- | --- |
| `TMDB_ACCESS_TOKEN` | Yes | server only | TMDB **v4 Read Access Token** (sent as `Authorization: Bearer …`). Never exposed to the browser. |
| `TMDB_API_KEY` | No | server only | TMDB v3 API key, used only when `TMDB_ACCESS_TOKEN` is empty. |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Yes (for login) | public | Firebase Web App config. Public by design; lock down with Firebase rules & Authorized domains. |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Yes (for login) | public | `<project-id>.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Yes (for login) | public | |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Yes (for login) | public | |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | No | public | |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | No | public | |
| `NEXT_PUBLIC_SITE_URL` | No | public | Canonical origin used for metadata, Open Graph, `robots.txt`, `sitemap.xml`. Defaults to `http://localhost:3000`. |
| `NEXT_PUBLIC_DEMO_EMAIL` / `NEXT_PUBLIC_DEMO_PASSWORD` | No | public | Throwaway demo account. When both are set, `/login` shows a one-click "Sign in with demo account" box. Leave empty to hide it — never put a real account here. |

Where to get them:

- **TMDB** → [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api) → request an API key → copy the *API Read Access Token (v4 auth)*.
- **Firebase** → Firebase console → Project settings → Your apps → Web app → SDK setup and configuration → Config. Enable **Authentication → Sign-in method → Email/Password**, and make sure your domain (`localhost` is there by default) is listed under **Authentication → Settings → Authorized domains**.

`NEXT_PUBLIC_*` values are inlined at build time — restart `next dev` or rebuild after changing them.

If TMDB is missing, the dashboard shows a friendly "Connect a movie catalogue" card instead of crashing; if Firebase is missing, browsing still works and `/login` explains what to configure.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server (Turbopack). |
| `npm run build` | Production build. |
| `npm run start` | Serve the production build. |
| `npm run lint` | ESLint (flat config, Next core-web-vitals + TS). |
| `npm run typecheck` | `tsc --noEmit`. |

---

## Project structure

```text
app/
  layout.tsx                 Root layout: fonts, metadata, viewport, <AuthProvider>, skip link
  template.tsx               Opacity-only page transition (disabled with reduced motion)
  globals.css                Design tokens, reset, shared utilities, skeleton shimmer
  error.tsx / not-found.tsx  Global error boundary and 404
  robots.ts / sitemap.ts     SEO routes
  opengraph-image.tsx        Social share card (next/og)
  icon.svg                   Favicon
  (site)/                    Public site chrome (Navbar + Footer)
    layout.tsx
    page.tsx                 Dashboard (server component, ISR 1h): hero + 2 SSR rows + lazy rows
    loading.tsx              Dashboard skeleton
    search/page.tsx          Search page (reads q & genre from the URL)
    movie/[id]/page.tsx      Public title details (server component, dynamic metadata)
  (auth)/login/page.tsx      Login / sign-up page with editorial showcase panel
  (player)/watch/[id]/page.tsx  Player route (client-side auth guard, noindex)
  api/rows/route.ts          GET /api/rows?key=…      allow-listed lazy row data
  api/search/route.ts        GET /api/search?q=&genre= instant search
components/
  auth/                      AuthProvider (Firebase context) + LoginForm
  layout/                    Navbar (sticky glass, search, profile menu, mobile drawer), Footer, Logo
  home/                      Hero, HomeSkeleton
  content/                   MovieCard, ContentRow (carousel), LazyRow, RowSkeleton
  search/                    SearchExperience, SearchSkeleton
  movie/                     MovieSkeleton
  watch/                     WatchExperience, VideoPlayer
  ui/                        PlayButton, StatusScreen, CatalogError
hooks/useAuthGate.ts         Single "Play" entry point: routes guests via /login?redirect=…
lib/
  tmdb.ts                    Server-only TMDB client (fetch caching, normalisation, errors)
  demoVideos.ts              The 15 verified official trailers + random picker
  youtube.ts                 Lazy loader for the YouTube IFrame API
  rows.ts / genres.ts        Row definitions & genre maps shared by server and API
  utils.ts                   Formatters, `sanitizeRedirect`, `loginHref`, `prefersReducedMotion`
  images.ts / site.ts        TMDB image URL helper, site origin helper
  authErrors.ts              Firebase error codes → friendly messages
types/                       TMDB and YouTube typings
```

---

## How it works

### Data loading

- `lib/tmdb.ts` imports `server-only`, so TMDB credentials can never leak into a client bundle. Fetches use Next's data cache (`revalidate: 3600` for lists, 300 s for search).
- `/` is a server component. It awaits TMDB **trending** + **popular** in parallel and renders the hero and two rows immediately. The remaining rows (top rated, action, sci-fi, comedy, horror, romance, animation) are placeholders (`LazyRow`) that use an `IntersectionObserver` and fetch `/api/rows?key=…` only when they are ~500 px from entering the viewport.
- `/api/rows` validates `key` against a strict allow-list (`lib/rows.ts`); `/api/search` validates the genre against `FILTER_GENRES`, caps the query length and returns `400` for anything unknown.
- The catalogue is **movies only** (`/trending/movie/week`, `/movie/popular`, `/discover/movie`) to avoid TMDB TV/movie id collisions.

### Auth flow

1. `/` is public — no login wall.
2. Guests see **Login** in the navbar. Clicking a poster (or Play / "Play" in the hero) is a *play intent*: `useAuthGate` sends guests to `/login?redirect=/watch/<id>`.
3. The `redirect` parameter is validated by `sanitizeRedirect()`: only same-origin relative paths are accepted; absolute URLs, `//host`, backslashes, control characters and redirects back to `/login` fall back to `/`.
4. On `/login`, Firebase Email/Password signs the visitor in (or creates an account) with `browserLocalPersistence`. Once authenticated, the page replaces itself with the validated target.
5. `/watch/<id>` checks auth on the client and renders the player only for authenticated visitors; guests are bounced back to `/login?redirect=…`. Logged-in visitors go straight from Play to playback.
6. Refreshing keeps the session: Firebase restores it from local persistence, while a tiny `localStorage` hint (`justwatch:session-hint`) lets the navbar paint the avatar instantly. Logout clears both.
7. Firebase is loaded with dynamic `import()` so it stays out of the initial dashboard bundle.

**Card click = Play, ⓘ = details.** Clicking a poster is treated as "play this", which is why it is gated. The always-visible ⓘ button on each card and "More info" in the hero open the public `/movie/<id>` page, so guests can still browse everything.

### Demo playback

Clicking Play opens the immersive `/watch/[id]` player (no site navbar). `components/watch/VideoPlayer.tsx`:

- picks a random trailer from `lib/demoVideos.ts`, remembers it in `localStorage`, and never repeats the same trailer twice in a row (including across refreshes);
- loads the YouTube IFrame Player API on demand (`lib/youtube.ts`), creates the player on the **`https://www.youtube-nocookie.com`** host with `autoplay=1`, `mute=1`, `playsinline=1`, `rel=0`, `controls=1`;
- starts muted (so browsers allow autoplay) and offers **Unmute**, **New trailer** and **Fullscreen** controls; if autoplay is blocked anyway, a **Tap to play** overlay appears;
- on an embed error (`onError`), an unplayable video, or a playback timeout, automatically switches to another trailer (up to 3 attempts) and then shows a friendly error with a **Try another trailer** button;
- ends with **Play again / Next trailer** actions;
- **Back** returns to the previous page, **Close (X)** or **Esc** leaves to `/movie/[id]`; Esc inside browser fullscreen only exits fullscreen;
- keeps a responsive 16:9 stage on phones (portrait and landscape) and desktop, `playsinline` for iOS Safari, and hides the custom fullscreen button on browsers that don't support element fullscreen (YouTube's own control remains).

#### Verified trailer playlist (`lib/demoVideos.ts`)

Every entry is an official trailer uploaded by the studio / rights holder on its own channel. Each ID was checked for (1) `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<ID>&format=json` returning HTTP 200 from the expected channel, and (2) the embed page reporting a playable, embeddable video.

| # | Trailer | Studio / channel |
| --- | --- | --- |
| 1 | Marvel Studios' Avengers: Endgame – Official Trailer | Marvel Entertainment |
| 2 | Deadpool & Wolverine – Official Trailer | Marvel Entertainment |
| 3 | Marvel Studios' Guardians of the Galaxy Vol. 3 – Official Trailer | Marvel Entertainment |
| 4 | Marvel Studios' Avengers: Infinity War – Official Trailer | Marvel Entertainment |
| 5 | Dune: Part Two – Official Trailer | Warner Bros. |
| 6 | The Batman – Main Trailer | Warner Bros. |
| 7 | Barbie – Main Trailer | Warner Bros. |
| 8 | Dune – Official Main Trailer | Warner Bros. |
| 9 | Oppenheimer – New Trailer | Universal Pictures |
| 10 | Jurassic World Dominion – Official Trailer | Universal Pictures |
| 11 | Top Gun: Maverick – Official Trailer | Paramount Pictures |
| 12 | Spider-Man: Across the Spider-Verse – Official Trailer | Sony Pictures Entertainment |
| 13 | Spider-Man: No Way Home – Official Trailer | Sony Pictures Entertainment |
| 14 | John Wick: Chapter 4 – Official Trailer | Lionsgate Movies |
| 15 | Stranger Things 4 – Official Final Trailer | Netflix |

YouTube can still change availability per region or embed permissions at any time, which is why the player fails over to another trailer automatically. To add a trailer, re-verify it with the two checks above and keep the list at 12–15 entries. No pirated or re-uploaded content belongs in the playlist.

---

## Design system

Tokens are defined once in `app/globals.css` and consumed by every CSS Module:

- **Surfaces:** `--bg #07080b`, `--surface #11141b`, `--surface-2 #181c25`, glass overlays.
- **Accent:** a single ember `--accent #ff5c35` (hover `#ff7a59`) used for Play, focus and active states only.
- **Type:** Poppins for display headings (`--font-display`), Inter for body (`--font-body`).
- **Shape & motion:** radii 6–24 px + pill, `--ease-out` curves, 140–320 ms transitions; everything collapses under `prefers-reduced-motion`.

Accessibility & responsiveness notes: semantic landmarks (`header`/`nav`/`main`/`footer`), a skip link, visible `:focus-visible` rings, labelled icon buttons, `aria-pressed` filter chips, dialog semantics on the mobile drawer, 44 px minimum touch targets, safe-area padding, and CSS Grid `auto-fill` layouts that hold from 360 px up.

---

## Quality checks

```bash
npm run lint
npm run typecheck
npm run build
npm run start        # then smoke-test the production build
```

---

## Deploying

Any Node host that supports Next.js works (e.g. Vercel). Set the variables from the table above in the host's dashboard, with `NEXT_PUBLIC_SITE_URL` pointing at your production origin, and add that domain to Firebase **Authorized domains**. Trailers are served by YouTube and images by TMDB's CDN, so no other keys or buckets are needed.

## Notes & limitations

- Demo only: Play streams a random official trailer, not the feature film shown on the card.
- Search is TMDB's page-1 result set (up to 40 titles), narrowed client-side by genre when a query is present.
- This repository's earlier history contains real credentials from the original CRA version (`.env` was committed). Rotate the TMDB token and Firebase web API key if this repo is ever made public.
