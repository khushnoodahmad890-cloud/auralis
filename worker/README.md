# Auralis API — Cloudflare Worker

A complete rewrite of the Express backend that runs on
**Cloudflare Workers** (V8 isolate runtime, no Node.js).

## Tech changes from the Express server

| Express server        | Cloudflare Worker             | Why                                      |
|-----------------------|-------------------------------|------------------------------------------|
| `pg` (TCP pool)       | `@neondatabase/serverless`    | Workers have no raw TCP sockets          |
| `bcrypt` (native)     | `bcryptjs` (pure JS)          | Native addons not supported in Workers   |
| `jsonwebtoken`        | `jose` (Web Crypto)           | Web Crypto API only, no Node crypto      |
| `express` + `multer`  | `itty-router` + FormData      | No Node.js http module                   |
| `fs` local uploads    | Cloudflare R2 (opt-in)        | No filesystem in Workers                 |

## Quick deploy

### 1 — Install Wrangler

```bash
npm install -g wrangler
wrangler login
```

### 2 — Set secrets (never committed)

```bash
cd worker
wrangler secret put DATABASE_URL
# paste: postgresql://neondb_owner:...@.../neondb?sslmode=require&channel_binding=require

wrangler secret put JWT_SECRET
# paste any random 32+ char string
```

### 3 — Set your frontend origin

Edit `wrangler.toml` and update `CLIENT_ORIGIN` to your Cloudflare Pages URL:

```toml
[vars]
CLIENT_ORIGIN = "https://auralis.pages.dev"
```

### 4 — Deploy

```bash
npm run deploy
```

Your Worker will be live at:
`https://auralis-api.<your-subdomain>.workers.dev`

### 5 — Update the client

In `client/.env` (or Cloudflare Pages env vars) set:

```
VITE_API_BASE=https://auralis-api.<your-subdomain>.workers.dev
```

Then update `client/vite.config.ts` proxy target to that URL for local dev,
or update the client's `authService.ts` / `songService.ts` base URL.

## Local development

```bash
cp .dev.vars.example .dev.vars
# fill in DATABASE_URL and JWT_SECRET
npm run dev
# Worker runs at http://localhost:8787
```

## File uploads

Cloudflare Workers have **no local filesystem**. Two options:

### Option A — URL mode (works today)
The Auralis client already supports "URL mode" when adding a song.
Paste a public audio URL (e.g. from Cloudflare R2, S3, or any CDN).

### Option B — Cloudflare R2 (recommended for production)
1. Create an R2 bucket in your Cloudflare dashboard named `auralis-media`.
2. Add to `wrangler.toml`:
   ```toml
   [[r2_buckets]]
   binding    = "MEDIA"
   bucket_name = "auralis-media"
   ```
3. Uncomment the R2 upload code in `src/routes/uploads.js`.

## API endpoints

| Method | Path                          | Auth | Description             |
|--------|-------------------------------|------|-------------------------|
| GET    | /                             | —    | Status                  |
| GET    | /api/health                   | —    | DB health               |
| POST   | /api/users/register           | —    | Create account          |
| POST   | /api/users/login              | —    | Login → JWT             |
| GET    | /api/users/profile            | ✓    | Get profile             |
| PUT    | /api/users/profile            | ✓    | Update profile          |
| PUT    | /api/users/profile/password   | ✓    | Change password         |
| GET    | /api/songs                    | —    | All songs               |
| GET    | /api/songs/:id                | —    | Single song             |
| POST   | /api/songs                    | ✓    | Create song             |
| PUT    | /api/songs/:id                | ✓    | Update song             |
| DELETE | /api/songs/:id                | ✓    | Delete song             |
| GET    | /api/playlists                | ✓    | User's playlists        |
| POST   | /api/playlists                | ✓    | Create playlist         |
| DELETE | /api/playlists/:id            | ✓    | Delete playlist         |
| GET    | /api/playlists/:id/songs      | ✓    | Playlist tracks         |
| POST   | /api/playlists/:id/songs      | ✓    | Add track to playlist   |
| DELETE | /api/playlists/:id/songs      | ✓    | Remove from playlist    |
| POST   | /api/uploads/music            | ✓    | Upload audio (R2 only)  |
