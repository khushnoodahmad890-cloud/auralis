import { Router } from "itty-router";
import { getDb } from "../db.js";
import { withAuth, json } from "../auth.js";

export const songsRouter = Router({ base: "/api/songs" });

const VALID_MOODS = ["focus", "float", "pulse", "unwind"];

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validateSong(body) {
  const required = ["title", "artist", "album", "cover", "audio"];
  const missing  = required.filter((f) => !String(body[f] || "").trim());
  if (missing.length) return { error: `Missing fields: ${missing.join(", ")}` };

  const duration = Number(body.duration);
  const energy   = Number(body.energy ?? 50);
  const mood     = String(body.mood || "focus").toLowerCase();

  if (!Number.isFinite(duration) || duration <= 0)    return { error: "Duration must be a positive number" };
  if (!Number.isFinite(energy)   || energy < 0 || energy > 100) return { error: "Energy must be between 0 and 100" };
  if (!VALID_MOODS.includes(mood)) return { error: "Choose a valid mood: focus, float, pulse, or unwind" };

  return {
    song: {
      title:    body.title.trim(),
      artist:   body.artist.trim(),
      album:    body.album.trim(),
      duration,
      cover:    body.cover.trim(),
      audio:    body.audio.trim(),
      lyrics:   body.lyrics?.trim() || null,
      mood,
      energy,
    },
  };
}

// ── List all songs ────────────────────────────────────────────────────────────
songsRouter.get("/", async (_request, env) => {
  try {
    const sql  = getDb(env);
    const rows = await sql`SELECT * FROM songs ORDER BY id ASC`;
    return json(rows);
  } catch (err) {
    console.error("Could not list songs:", err.message);
    return json({ message: "Could not load songs" }, 500);
  }
});

// ── Get single song ───────────────────────────────────────────────────────────
songsRouter.get("/:id", async (request, env) => {
  const id = parseId(request.params.id);
  if (!id) return json({ message: "Invalid song id" }, 400);

  try {
    const sql  = getDb(env);
    const rows = await sql`SELECT * FROM songs WHERE id = ${id}`;
    if (!rows[0]) return json({ message: "Song not found" }, 404);
    return json(rows[0]);
  } catch (err) {
    console.error("Could not load song:", err.message);
    return json({ message: "Could not load song" }, 500);
  }
});

// ── Create song ───────────────────────────────────────────────────────────────
songsRouter.post("/", withAuth(async (request, env) => {
  let body;
  try { body = await request.json(); } catch { return json({ message: "Invalid JSON" }, 400); }

  const { song, error } = validateSong(body);
  if (error) return json({ message: error }, 400);

  try {
    const sql  = getDb(env);
    const rows = await sql`
      INSERT INTO songs (title, artist, album, duration, cover, audio, lyrics, mood, energy, user_id)
      VALUES (${song.title}, ${song.artist}, ${song.album}, ${song.duration},
              ${song.cover}, ${song.audio}, ${song.lyrics}, ${song.mood}, ${song.energy}, ${request.user.id})
      RETURNING *
    `;
    return json(rows[0], 201);
  } catch (err) {
    console.error("Could not add song:", err.message);
    return json({ message: "Could not add song" }, 500);
  }
}));

// ── Update song ───────────────────────────────────────────────────────────────
songsRouter.put("/:id", withAuth(async (request, env) => {
  const id = parseId(request.params.id);
  if (!id) return json({ message: "Invalid song id" }, 400);

  let body;
  try { body = await request.json(); } catch { return json({ message: "Invalid JSON" }, 400); }

  const { song, error } = validateSong(body);
  if (error) return json({ message: error }, 400);

  try {
    const sql  = getDb(env);
    const rows = await sql`
      UPDATE songs
      SET title=${song.title}, artist=${song.artist}, album=${song.album},
          duration=${song.duration}, cover=${song.cover}, audio=${song.audio},
          lyrics=${song.lyrics}, mood=${song.mood}, energy=${song.energy}
      WHERE id=${id} AND user_id=${request.user.id}
      RETURNING *
    `;
    if (!rows[0]) return json({ message: "Track not found or you do not own it" }, 404);
    return json(rows[0]);
  } catch (err) {
    console.error("Could not update song:", err.message);
    return json({ message: "Could not update song" }, 500);
  }
}));

// ── Delete song ───────────────────────────────────────────────────────────────
songsRouter.delete("/:id", withAuth(async (request, env) => {
  const id = parseId(request.params.id);
  if (!id) return json({ message: "Invalid song id" }, 400);

  try {
    const sql  = getDb(env);
    const rows = await sql`
      DELETE FROM songs WHERE id=${id} AND user_id=${request.user.id}
      RETURNING id
    `;
    if (!rows[0]) return json({ message: "Track not found or you do not own it" }, 404);
    return json({ message: "Song deleted" });
  } catch (err) {
    console.error("Could not delete song:", err.message);
    return json({ message: "Could not delete song" }, 500);
  }
}));
