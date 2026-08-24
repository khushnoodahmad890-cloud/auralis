const express = require("express");
const fs = require("fs");
const path = require("path");
const pool = require("../config/postgres");
const auth = require("../middleware/auth");

const router = express.Router();

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function removeUploadedAsset(assetUrl) {
  if (!assetUrl) return;
  try {
    const pathname = new URL(assetUrl, "http://auralis.local").pathname;
    if (!pathname.startsWith("/uploads/")) return;
    const uploadsRoot = path.resolve(__dirname, "..", "uploads");
    const filePath = path.resolve(__dirname, "..", pathname.replace(/^\//, ""));
    if (filePath.startsWith(`${uploadsRoot}${path.sep}`)) fs.rm(filePath, { force: true }, () => {});
  } catch {
    // Ignore malformed or externally hosted asset URLs.
  }
}

function validateSong(body) {
  const required = ["title", "artist", "album", "cover", "audio"];
  const missing = required.filter((field) => !String(body[field] || "").trim());
  const duration = Number(body.duration);
  const energy = Number(body.energy ?? 50);
  const mood = String(body.mood || "focus").toLowerCase();
  if (missing.length) return { error: `Missing fields: ${missing.join(", ")}` };
  if (!Number.isFinite(duration) || duration <= 0) return { error: "Duration must be a positive number" };
  if (!Number.isFinite(energy) || energy < 0 || energy > 100) return { error: "Energy must be between 0 and 100" };
  if (!["focus", "float", "pulse", "unwind"].includes(mood)) return { error: "Choose a valid mood" };

  return {
    song: {
      title: body.title.trim(),
      artist: body.artist.trim(),
      album: body.album.trim(),
      duration,
      cover: body.cover.trim(),
      audio: body.audio.trim(),
      lyrics: body.lyrics?.trim() || null,
      mood,
      energy,
    },
  };
}

router.get("/", async (_req, res) => {
  try {
    const result = await pool.query("SELECT * FROM songs ORDER BY id ASC");
    res.json(result.rows);
  } catch (error) {
    console.error("Could not list songs:", error.message);
    res.status(500).json({ message: "Could not load songs" });
  }
});

router.get("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: "Invalid song id" });

  try {
    const result = await pool.query("SELECT * FROM songs WHERE id = $1", [id]);
    if (!result.rows[0]) return res.status(404).json({ message: "Song not found" });
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Could not load song:", error.message);
    res.status(500).json({ message: "Could not load song" });
  }
});

router.post("/", auth, async (req, res) => {
  const { song, error } = validateSong(req.body);
  if (error) return res.status(400).json({ message: error });

  try {
    const result = await pool.query(
      `INSERT INTO songs (title, artist, album, duration, cover, audio, lyrics, mood, energy, user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [song.title, song.artist, song.album, song.duration, song.cover, song.audio, song.lyrics, song.mood, song.energy, req.user.id]
    );
    res.status(201).json(result.rows[0]);
  } catch (databaseError) {
    console.error("Could not add song:", databaseError.message);
    res.status(500).json({ message: "Could not add song" });
  }
});

router.put("/:id", auth, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: "Invalid song id" });
  const { song, error } = validateSong(req.body);
  if (error) return res.status(400).json({ message: error });

  try {
    const result = await pool.query(
      `UPDATE songs
       SET title=$1, artist=$2, album=$3, duration=$4, cover=$5, audio=$6, lyrics=$7, mood=$8, energy=$9
       WHERE id=$10 AND user_id=$11
       RETURNING *`,
      [song.title, song.artist, song.album, song.duration, song.cover, song.audio, song.lyrics, song.mood, song.energy, id, req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: "Track not found or you do not own it" });
    res.json(result.rows[0]);
  } catch (databaseError) {
    console.error("Could not update song:", databaseError.message);
    res.status(500).json({ message: "Could not update song" });
  }
});

router.delete("/:id", auth, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: "Invalid song id" });

  try {
    const result = await pool.query(
      "DELETE FROM songs WHERE id = $1 AND user_id = $2 RETURNING id, audio, cover",
      [id, req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: "Track not found or you do not own it" });
    removeUploadedAsset(result.rows[0].audio);
    removeUploadedAsset(result.rows[0].cover);
    res.json({ message: "Song deleted" });
  } catch (error) {
    console.error("Could not delete song:", error.message);
    res.status(500).json({ message: "Could not delete song" });
  }
});

module.exports = router;
