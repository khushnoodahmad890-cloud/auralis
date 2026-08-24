# Auralis

**Auralis — Adaptive Music & Listening Platform**

A full-stack music platform that creates personalized listening sessions based on mood, energy, and available time, with offline-first demo capabilities, creator uploads, playlists, profiles, and a persistent audio player.

![Auralis abstract sound artwork](client/src/assets/auralis-hero.jpg)

## What makes it different

### Flow Sessions

Flow is an interactive listening engine built around three inputs:

- **State** — Focus, Float, Pulse, or Unwind
- **Energy** — a continuous intensity target
- **Time** — 12, 25, or 45-minute listening rituals

Auralis scores the catalog against those inputs, creates an adaptive queue, starts playback, and runs a session timer. The generated sequence can be reshaped at any time.

### Offline-first demo experience

The frontend no longer becomes unusable when PostgreSQL or the API is not running.

- “Explore the demo” provides instant guest access.
- Six local tracks and original album artworks ship with the app.
- Search, playback, likes, history, playlists, profile edits, and Flow work locally.
- API-backed accounts and data automatically take over when the backend is configured.

### Creator studio and profiles

- Upload MP3, WAV, OGG, or M4A audio directly from a device
- Upload custom JPG, PNG, or WebP cover artwork
- Automatic duration detection and in-form audio preview
- Mood and energy metadata for Flow recommendations
- URL-based publishing for externally hosted tracks
- Guest uploads work locally for the current browser session
- Account uploads are stored by the API and added to PostgreSQL
- Editable profile photo, display name, bio, password, and listening snapshot

### Refined player experience

- Persistent responsive player
- Play, pause, previous, next, seek, volume, mute, shuffle, and repeat
- Keyboard controls (`Space`, arrow keys, `M`, `N`, `P`, `L`)
- Drag-and-drop queue reordering
- Lyrics and animated signal visualizer
- Listening history and liked-track library
- Search by track, artist, album, or mood

## Design system

Auralis uses an original dark editorial interface with a chartreuse signal color, violet and coral mood accents, local Manrope typography, custom cover artwork, and no external image or font dependencies.

## Tech stack

### Client

- React 19 + TypeScript
- Vite 8
- React Router
- Tailwind CSS 4
- Axios
- Lucide icons
- Local HTML audio playback

### Server

- Node.js + Express
- PostgreSQL
- JWT authentication
- bcrypt password hashing

## Run locally

### 1. Install the client

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` and choose **Explore the demo** to use the full frontend without any database setup.

### 2. Optional: configure the API

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

Create a PostgreSQL database and import the schema:

```bash
psql -U <user> -d <database> -f spotify_clone.sql
```

For an existing database, apply the profile and sonic-metadata migrations:

```bash
psql -U <user> -d <database> -f server/migrations/001_add_profile_fields.sql
psql -U <user> -d <database> -f server/migrations/002_add_sonic_metadata.sql
```

Uploaded audio and artwork are stored under `server/uploads/` and served from `/uploads`. Production deployments should replace local disk storage with an object-storage provider.

The Vite development server proxies `/api` and `/uploads` to `http://localhost:5000`. For a separately hosted API, set:

```env
VITE_API_URL=https://your-api.example.com
```

## Environment variables

The server expects:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=auralis
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_ORIGIN=http://localhost:5173
```

## Quality checks

```bash
cd client
npm run lint
npm run build
```

## Project structure

```text
spotify-clone-react/
├── client/
│   ├── public/
│   │   ├── covers/          # Original local cover artwork
│   │   └── music/           # Demo audio
│   └── src/
│       ├── components/
│       ├── context/
│       ├── data/            # Typed fallback catalog + mood model
│       ├── lib/             # Safe storage helpers
│       ├── pages/
│       ├── services/
│       └── types/
├── server/
├── spotify_clone.sql
└── README.md
```

## Key implementation improvements

- Fixed queue replacement when starting a playlist.
- Removed duplicate recently-played state.
- Stabilized player actions and audio event handling.
- Added safe, typed local-storage utilities.
- Added API timeouts and catalog fallback behavior.
- Added guest-aware local playlists and profile updates.
- Removed unused template components and remote placeholder assets.
- Added accessible labels, visible keyboard focus, responsive navigation, and reduced-motion support.

---

Built by **Khushnood Ahmad** and evolved into Auralis.
