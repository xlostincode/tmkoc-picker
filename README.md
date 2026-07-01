# 🎬 TMKOC Episode Picker

A fun, playful web app for fans of **Taarak Mehta Ka Ooltah Chashmah (TMKOC)** who can never decide which episode to watch. Pick a random episode - or let YouTube stats guide you to the best (or worst) one.

Currently tracks **episodes 1 – 4633** with more being added over time.

---

## What is this?

TMKOC Episode Picker lets you discover episodes using a range of selection modes:

| Mode | Description |
|---|---|
| **Random** | Pick a truly random episode within a custom episode range |
| **Most Liked** | Pick randomly from the top N most-liked episodes |
| **Least Liked** | Pick randomly from the top N least-liked episodes |
| **Most Viewed** | Pick randomly from the top N most-viewed episodes |
| **Least Viewed** | Pick randomly from the top N least-viewed episodes |
| **Most Commented** | Pick randomly from the top N most-commented episodes |
| **Least Commented** | Pick randomly from the top N least-commented episodes |

The episode catalog is a pre-built JSON file (`public/data/catalog.json`) containing episode metadata (title, URL, YouTube stats) scraped from the official TMKOC YouTube playlists.

---

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** (build tool)
- **Tailwind CSS v4**
- **shadcn/ui** (Radix-based component library)
- **Node.js scripts** for catalog scraping and maintenance

---

## Running the Project

### Prerequisites

- Node.js 18+
- pnpm

### Install dependencies

```bash
pnpm install
```

### Start the dev server

```bash
pnpm run dev
```

### Build for production

```bash
pnpm run build
```

---

## Scripts

The `scripts/` directory contains Node.js utilities for building and maintaining the episode catalog. Shared constants (playlist IDs, regex matchers) live in `scripts/const.mjs`.

### `scripts/scrape.mjs` - Scrape YouTube playlists

Fetches all videos from one or more YouTube playlists using the **YouTube Data API v3**, extracts episode numbers from video titles/descriptions using regex matchers, fetches per-video statistics (views, likes, comments), and writes everything to a flat `catalog.json`.

**Requires** a YouTube Data API v3 key set as the `YOUTUBE_API_KEY` environment variable.

```bash
# Scrape a single playlist
YOUTUBE_API_KEY=<key> node scripts/scrape.mjs --playlist <PLAYLIST_ID>

# Scrape all known TMKOC playlists (IDs are in scripts/const.mjs)
YOUTUBE_API_KEY=<key> node scripts/scrape.mjs \
  --playlist PLyBAqOWU1mfUGnBl8IMAcutxMeeHw1--p,PLyidjftviL2UKaKDxmfCPQF4taRL48qCA,...

# Write to a custom output file
YOUTUBE_API_KEY=<key> node scripts/scrape.mjs --playlist <ID> --out path/to/catalog.json

# Help
node scripts/scrape.mjs --help
```

**Options:**

| Flag | Description |
|---|---|
| `-p, --playlist` | Comma-separated YouTube playlist ID(s) - **required** |
| `-o, --out` | Output JSON file (default: `public/data/catalog.json`) |
| `-h, --help` | Show help |

---

### `scripts/remap-episode-numbers.mjs` - Re-run episode number extraction

Reads an existing `catalog.json`, re-runs all regex matchers from `scripts/const.mjs` against each episode's `title` and `description`, and updates the `episode_number` field in place. **No API calls, no API key needed.**

This is useful when new regex patterns are added to `MATCHERS` in `const.mjs` and you want to retroactively fix episode numbers that were previously `null` - without having to re-scrape everything from YouTube.

```bash
# Re-map the default catalog in place
node scripts/remap-episode-numbers.mjs

# Use a custom input file, write to a different output
node scripts/remap-episode-numbers.mjs --in path/to/catalog.json --out path/to/remapped.json

# Help
node scripts/remap-episode-numbers.mjs --help
```

**Options:**

| Flag | Description |
|---|---|
| `-i, --in` | Input JSON file (default: `public/data/catalog.json`) |
| `-o, --out` | Output JSON file (default: same as `--in`) |
| `-h, --help` | Show help |

---

## Data Pipeline

```
YouTube Playlists
      │
      ▼
scripts/scrape.mjs          ← requires YOUTUBE_API_KEY
      │  writes
      ▼
public/data/catalog.json
      │
      ▼ (optional, after adding new MATCHERS)
scripts/remap-episode-numbers.mjs
      │  rewrites in place
      ▼
public/data/catalog.json    ← consumed by the web app
```