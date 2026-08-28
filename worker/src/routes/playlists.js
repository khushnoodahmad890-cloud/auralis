import { Router } from "itty-router";
import { getDb } from "../db.js";
import { withAuth, json } from "../auth.js";

export const playlistsRouter = Router({ base: "/api/playlists" });

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

async function userOwnsPlaylist(sql, playlistId, userId) {
  const rows = await sql`SELECT id FROM playlists WHERE id=${playlistId} AND user_id=${userId}`;
  return rows.length > 0;
}

// ── List user's playlists ─────────────────────────────────────────────────────
playlistsRouter.get("/", withAuth(async (request, env) => {
  try {
    const sql  = getDb(env);
    const rows = await sql`
      SELECT id, name, created_at FROM playlists
      WHERE user_id=${request.user.id}
      ORDER BY created_at DESC
    `;
    return json(rows);
  } catch (err) {
    console.error("Could not list playlists:", err.message);
    return json({ message: "Could not load playlists" }, 500);
  }
}));

// ── Create playlist ───────────────────────────────────────────────────────────
playlistsRouter.post("/", withAuth(async (request, env) => {
  let body;
  try { body = await request.json(); } catch { return json({ message: "Invalid JSON" }, 400); }

  const name = String(body.name || "").trim();
  if (!name || name.length > 80) return json({ message: "Playlist name must be 1–80 characters" }, 400);

  try {
    const sql  = getDb(env);
    const rows = await sql`
      INSERT INTO playlists(name, user_id)
      VALUES (${name}, ${request.user.id})
      RETURNING id, name, created_at
    `;
    return json(rows[0], 201);
  } catch (err) {
    console.error("Could not create playlist:", err.message);
    return json({ message: "Could not create playlist" }, 500);
  }
}));

// ── Delete playlist ───────────────────────────────────────────────────────────
playlistsRouter.delete("/:id", withAuth(async (request, env) => {
  const playlistId = parseId(request.params.id);
  if (!playlistId) return json({ message: "Invalid playlist id" }, 400);

  try {
    const sql  = getDb(env);
    const rows = await sql`
      DELETE FROM playlists WHERE id=${playlistId} AND user_id=${request.user.id}
      RETURNING id
    `;
    if (!rows[0]) return json({ message: "Playlist not found" }, 404);
    return json({ message: "Playlist deleted" });
  } catch (err) {
    console.error("Could not delete playlist:", err.message);
    return json({ message: "Could not delete playlist" }, 500);
  }
}));

// ── Get playlist songs ────────────────────────────────────────────────────────
playlistsRouter.get("/:id/songs", withAuth(async (request, env) => {
  const playlistId = parseId(request.params.id);
  if (!playlistId) return json({ message: "Invalid playlist id" }, 400);

  try {
    const sql = getDb(env);
    const rows = await sql`
      SELECT songs.*
      FROM songs
      JOIN playlist_songs ON songs.id = playlist_songs.song_id
      JOIN playlists      ON playlists.id = playlist_songs.playlist_id
      WHERE playlists.id=${playlistId} AND playlists.user_id=${request.user.id}
      ORDER BY playlist_songs.song_id ASC
    `;
    return json(rows);
  } catch (err) {
    console.error("Could not load playlist songs:", err.message);
    return json({ message: "Could not load playlist songs" }, 500);
  }
}));

// ── Add song to playlist ──────────────────────────────────────────────────────
playlistsRouter.post("/:id/songs", withAuth(async (request, env) => {
  const playlistId = parseId(request.params.id);
  let body;
  try { body = await request.json(); } catch { return json({ message: "Invalid JSON" }, 400); }

  const songId = parseId(body.songId);
  if (!playlistId || !songId) return json({ message: "Valid playlist and song ids are required" }, 400);

  try {
    const sql = getDb(env);
    if (!(await userOwnsPlaylist(sql, playlistId, request.user.id))) {
      return json({ message: "Playlist not found" }, 404);
    }
    await sql`
      INSERT INTO playlist_songs(playlist_id, song_id)
      VALUES (${playlistId}, ${songId})
      ON CONFLICT DO NOTHING
    `;
    return json({ message: "Song added to playlist" });
  } catch (err) {
    console.error("Could not add song to playlist:", err.message);
    return json({ message: "Could not add song to playlist" }, 500);
  }
}));

// ── Remove song from playlist ─────────────────────────────────────────────────
playlistsRouter.delete("/:id/songs", withAuth(async (request, env) => {
  const playlistId = parseId(request.params.id);
  let body;
  try { body = await request.json(); } catch { return json({ message: "Invalid JSON" }, 400); }

  const songId = parseId(body.songId);
  if (!playlistId || !songId) return json({ message: "Valid playlist and song ids are required" }, 400);

  try {
    const sql = getDb(env);
    if (!(await userOwnsPlaylist(sql, playlistId, request.user.id))) {
      return json({ message: "Playlist not found" }, 404);
    }
    await sql`DELETE FROM playlist_songs WHERE playlist_id=${playlistId} AND song_id=${songId}`;
    return json({ message: "Song removed from playlist" });
  } catch (err) {
    console.error("Could not remove song from playlist:", err.message);
    return json({ message: "Could not remove song from playlist" }, 500);
  }
}));
