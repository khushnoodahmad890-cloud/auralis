import axios from "axios";
import { demoSongs, withSonicMetadata } from "../data/catalog";
import { readStorage, writeStorage } from "../lib/storage";
import type { Song } from "../types/song";

const apiRoot = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const LOCAL_SONGS_KEY = "auralis:local-songs";
let sessionSongs: Song[] = [];

const songApi = axios.create({
  baseURL: `${apiRoot}/api/songs`,
  timeout: 4500,
});

songApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

function resolveAssetUrl(value: string) {
  return apiRoot && value.startsWith("/uploads/") ? `${apiRoot}${value}` : value;
}

function normalizeSong(song: Song, index = 0) {
  return withSonicMetadata(
    {
      ...song,
      cover: resolveAssetUrl(song.cover),
      audio: resolveAssetUrl(song.audio),
    },
    index
  );
}

function localSongs() {
  return [...readStorage<Song[]>(LOCAL_SONGS_KEY, []), ...sessionSongs].map(normalizeSong);
}

export async function getSongs(): Promise<Song[]> {
  const local = localSongs();
  if (!localStorage.getItem("token")) return [...local, ...demoSongs];

  try {
    const response = await songApi.get<Song[]>("/");
    const remote = Array.isArray(response.data) && response.data.length
      ? response.data.map(normalizeSong)
      : demoSongs;
    return [...local, ...remote];
  } catch {
    return [...local, ...demoSongs];
  }
}

export async function getSong(id: number): Promise<Song> {
  const local = localSongs().find((song) => song.id === id);
  if (local) return local;
  if (!localStorage.getItem("token")) {
    const demo = demoSongs.find((song) => song.id === id);
    if (!demo) throw new Error("Song not found");
    return demo;
  }

  try {
    const response = await songApi.get<Song>(`/${id}`);
    return normalizeSong(response.data);
  } catch {
    const fallback = demoSongs.find((song) => song.id === id);
    if (!fallback) throw new Error("Song not found");
    return fallback;
  }
}

export async function addSong(
  song: Omit<Song, "id" | "created_at">
): Promise<Song> {
  const response = await songApi.post<Song>("/", song);
  return normalizeSong(response.data);
}

export function addLocalSong(song: Omit<Song, "id" | "created_at">, sessionOnly = false): Song {
  const created: Song = {
    ...song,
    id: Date.now(),
    created_at: new Date().toISOString(),
  };

  if (sessionOnly || song.audio.startsWith("blob:")) {
    sessionSongs = [created, ...sessionSongs];
  } else {
    const stored = readStorage<Song[]>(LOCAL_SONGS_KEY, []);
    writeStorage(LOCAL_SONGS_KEY, [created, ...stored]);
  }

  window.dispatchEvent(new CustomEvent("auralis:catalog-updated", { detail: created }));
  return created;
}

export async function uploadMusicFiles(audio: File, cover?: File) {
  const formData = new FormData();
  formData.append("audio", audio);
  if (cover) formData.append("cover", cover);

  const response = await axios.post<{ audio: string; cover: string | null }>(
    `${apiRoot}/api/uploads/music`,
    formData,
    {
      timeout: 120_000,
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
      },
    }
  );

  return {
    audio: resolveAssetUrl(response.data.audio),
    cover: response.data.cover ? resolveAssetUrl(response.data.cover) : null,
  };
}

export function isLocalSong(id: number) {
  return localSongs().some((song) => song.id === id);
}

export async function updateSong(
  id: number,
  song: Omit<Song, "id" | "created_at">
): Promise<Song> {
  if (isLocalSong(id)) {
    const updated: Song = { ...song, id, created_at: new Date().toISOString() };
    const stored = readStorage<Song[]>(LOCAL_SONGS_KEY, []);
    if (stored.some((item) => item.id === id)) {
      writeStorage(LOCAL_SONGS_KEY, stored.map((item) => (item.id === id ? updated : item)));
    } else {
      sessionSongs = sessionSongs.map((item) => (item.id === id ? updated : item));
    }
    window.dispatchEvent(new CustomEvent("auralis:catalog-updated", { detail: updated }));
    return updated;
  }

  const response = await songApi.put<Song>(`/${id}`, song);
  return normalizeSong(response.data);
}

export async function deleteSong(id: number) {
  if (isLocalSong(id)) {
    const stored = readStorage<Song[]>(LOCAL_SONGS_KEY, []);
    writeStorage(LOCAL_SONGS_KEY, stored.filter((song) => song.id !== id));
    const removed = sessionSongs.find((song) => song.id === id);
    if (removed?.audio.startsWith("blob:")) URL.revokeObjectURL(removed.audio);
    if (removed?.cover.startsWith("blob:")) URL.revokeObjectURL(removed.cover);
    sessionSongs = sessionSongs.filter((song) => song.id !== id);
    window.dispatchEvent(new CustomEvent("auralis:catalog-updated"));
    return { message: "Song deleted" };
  }

  const response = await songApi.delete(`/${id}`);
  return response.data;
}
