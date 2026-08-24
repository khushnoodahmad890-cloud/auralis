const pool = require("../config/postgres");

function positiveId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

async function userOwnsPlaylist(playlistId, userId) {
  const result = await pool.query("SELECT id FROM playlists WHERE id=$1 AND user_id=$2", [playlistId, userId]);
  return Boolean(result.rows[0]);
}

exports.getPlaylists = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, created_at FROM playlists WHERE user_id=$1 ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Could not list playlists:", error.message);
    res.status(500).json({ message: "Could not load playlists" });
  }
};

exports.createPlaylist = async (req, res) => {
  const name = String(req.body.name || "").trim();
  if (!name || name.length > 80) return res.status(400).json({ message: "Playlist name must be between 1 and 80 characters" });

  try {
    const result = await pool.query(
      "INSERT INTO playlists(name, user_id) VALUES($1, $2) RETURNING id, name, created_at",
      [name, req.user.id]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Could not create playlist:", error.message);
    res.status(500).json({ message: "Could not create playlist" });
  }
};

exports.deletePlaylist = async (req, res) => {
  const playlistId = positiveId(req.params.id);
  if (!playlistId) return res.status(400).json({ message: "Invalid playlist id" });

  try {
    const result = await pool.query("DELETE FROM playlists WHERE id=$1 AND user_id=$2 RETURNING id", [playlistId, req.user.id]);
    if (!result.rows[0]) return res.status(404).json({ message: "Playlist not found" });
    res.json({ message: "Playlist deleted" });
  } catch (error) {
    console.error("Could not delete playlist:", error.message);
    res.status(500).json({ message: "Could not delete playlist" });
  }
};

exports.addSongToPlaylist = async (req, res) => {
  const playlistId = positiveId(req.params.id);
  const songId = positiveId(req.body.songId);
  if (!playlistId || !songId) return res.status(400).json({ message: "Valid playlist and song ids are required" });

  try {
    if (!(await userOwnsPlaylist(playlistId, req.user.id))) return res.status(404).json({ message: "Playlist not found" });
    await pool.query(
      "INSERT INTO playlist_songs(playlist_id, song_id) VALUES($1, $2) ON CONFLICT DO NOTHING",
      [playlistId, songId]
    );
    res.json({ message: "Song added to playlist" });
  } catch (error) {
    console.error("Could not add song to playlist:", error.message);
    res.status(500).json({ message: "Could not add song to playlist" });
  }
};

exports.removeSongFromPlaylist = async (req, res) => {
  const playlistId = positiveId(req.params.id);
  const songId = positiveId(req.body.songId);
  if (!playlistId || !songId) return res.status(400).json({ message: "Valid playlist and song ids are required" });

  try {
    if (!(await userOwnsPlaylist(playlistId, req.user.id))) return res.status(404).json({ message: "Playlist not found" });
    await pool.query("DELETE FROM playlist_songs WHERE playlist_id=$1 AND song_id=$2", [playlistId, songId]);
    res.json({ message: "Song removed from playlist" });
  } catch (error) {
    console.error("Could not remove song from playlist:", error.message);
    res.status(500).json({ message: "Could not remove song from playlist" });
  }
};

exports.getPlaylistSongs = async (req, res) => {
  const playlistId = positiveId(req.params.id);
  if (!playlistId) return res.status(400).json({ message: "Invalid playlist id" });

  try {
    const result = await pool.query(
      `SELECT songs.*
       FROM songs
       JOIN playlist_songs ON songs.id = playlist_songs.song_id
       JOIN playlists ON playlists.id = playlist_songs.playlist_id
       WHERE playlists.id=$1 AND playlists.user_id=$2
       ORDER BY playlist_songs.song_id ASC`,
      [playlistId, req.user.id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Could not load playlist songs:", error.message);
    res.status(500).json({ message: "Could not load playlist songs" });
  }
};
