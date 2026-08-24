import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  addSongToPlaylist as apiAddSongToPlaylist,
  createPlaylist as apiCreatePlaylist,
  deletePlaylist as apiDeletePlaylist,
  getPlaylists as apiGetPlaylists,
  getPlaylistSongs as apiGetPlaylistSongs,
  removeSongFromPlaylist as apiRemoveSongFromPlaylist,
} from "../services/playlistService";
import { readStorage, writeStorage } from "../lib/storage";

type Playlist = { id: number; name: string };
type PlaylistSongs = Record<number, number[]>;

type PlaylistContextType = {
  playlists: Playlist[];
  createPlaylist: (name: string) => Promise<void>;
  deletePlaylist: (id: number) => Promise<void>;
  addSongToPlaylist: (playlistId: number, songId: number) => Promise<void>;
  getPlaylistSongs: (playlistId: number) => Promise<number[]>;
  removeSongFromPlaylist: (playlistId: number, songId: number) => Promise<void>;
};

const PlaylistContext = createContext<PlaylistContextType | null>(null);
const PLAYLISTS_KEY = "auralis:playlists";
const PLAYLIST_SONGS_KEY = "auralis:playlist-songs";
const starterPlaylists: Playlist[] = [
  { id: 9001, name: "Night drive" },
  { id: 9002, name: "Deep work" },
];

function isRemoteSession() {
  return Boolean(localStorage.getItem("token"));
}

export function PlaylistProvider({ children }: { children: ReactNode }) {
  const [playlists, setPlaylists] = useState<Playlist[]>(() => readStorage(PLAYLISTS_KEY, starterPlaylists));

  useEffect(() => {
    if (!isRemoteSession()) return;
    void apiGetPlaylists()
      .then((data) => setPlaylists(data))
      .catch(() => setPlaylists(readStorage(PLAYLISTS_KEY, starterPlaylists)));
  }, []);

  async function createPlaylist(name: string) {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    if (isRemoteSession()) {
      try {
        const created = await apiCreatePlaylist(trimmedName);
        setPlaylists((current) => [created, ...current]);
        return;
      } catch {
        // Fall through to local mode when the API is unavailable.
      }
    }
    setPlaylists((current) => {
      const updated = [{ id: Date.now(), name: trimmedName }, ...current];
      writeStorage(PLAYLISTS_KEY, updated);
      return updated;
    });
  }

  async function deletePlaylist(id: number) {
    if (isRemoteSession()) {
      try {
        await apiDeletePlaylist(id);
      } catch {
        // Keep the local experience responsive if the backend is offline.
      }
    }
    setPlaylists((current) => {
      const updated = current.filter((playlist) => playlist.id !== id);
      writeStorage(PLAYLISTS_KEY, updated);
      return updated;
    });
    const songMap = readStorage<PlaylistSongs>(PLAYLIST_SONGS_KEY, {});
    delete songMap[id];
    writeStorage(PLAYLIST_SONGS_KEY, songMap);
  }

  async function addSongToPlaylist(playlistId: number, songId: number) {
    if (isRemoteSession()) {
      try {
        await apiAddSongToPlaylist(playlistId, songId);
        return;
      } catch {
        // Save locally as an offline fallback.
      }
    }
    const songMap = readStorage<PlaylistSongs>(PLAYLIST_SONGS_KEY, {});
    songMap[playlistId] = Array.from(new Set([...(songMap[playlistId] || []), songId]));
    writeStorage(PLAYLIST_SONGS_KEY, songMap);
  }

  async function getPlaylistSongs(playlistId: number) {
    if (isRemoteSession()) {
      try {
        const songs = await apiGetPlaylistSongs(playlistId);
        return songs.map((song: { id: number }) => song.id);
      } catch {
        // Read the local cache below.
      }
    }
    return readStorage<PlaylistSongs>(PLAYLIST_SONGS_KEY, {})[playlistId] || [];
  }

  async function removeSongFromPlaylist(playlistId: number, songId: number) {
    if (isRemoteSession()) {
      try {
        await apiRemoveSongFromPlaylist(playlistId, songId);
        return;
      } catch {
        // Apply the removal locally below.
      }
    }
    const songMap = readStorage<PlaylistSongs>(PLAYLIST_SONGS_KEY, {});
    songMap[playlistId] = (songMap[playlistId] || []).filter((id) => id !== songId);
    writeStorage(PLAYLIST_SONGS_KEY, songMap);
  }

  return (
    <PlaylistContext.Provider value={{ playlists, createPlaylist, deletePlaylist, addSongToPlaylist, getPlaylistSongs, removeSongFromPlaylist }}>
      {children}
    </PlaylistContext.Provider>
  );
}

export function usePlaylists() {
  const context = useContext(PlaylistContext);
  if (!context) throw new Error("usePlaylists must be used inside PlaylistProvider");
  return context;
}
