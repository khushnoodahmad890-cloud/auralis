import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useHistory } from "./HistoryContext";
import { readStorage, writeStorage } from "../lib/storage";
import type { Song } from "../types/song";

type PlayerContextType = {
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  queue: Song[];
  queueIndex: number;
  playSong: (song: Song) => void;
  playQueue: (songs: Song[], startIndex?: number) => void;
  togglePlay: () => void;
  nextSong: () => void;
  previousSong: () => void;
  seekTo: (time: number) => void;
  setVolume: (volume: number) => void;
  likedSongs: number[];
  toggleLike: (songId: number) => void;
  shuffle: boolean;
  toggleShuffle: () => void;
  repeat: boolean;
  toggleRepeat: () => void;
  addToQueue: (song: Song) => void;
  playNext: (song: Song) => void;
  clearQueue: () => void;
  recentlyPlayed: Song[];
  clearRecentlyPlayed: () => void;
  reorderQueue: (fromIndex: number, toIndex: number) => void;
  removeFromQueue: (index: number) => void;
  isMuted: boolean;
  toggleMute: () => void;
};

const PlayerContext = createContext<PlayerContextType | null>(null);
const LIKED_KEY = "auralis:liked-songs";

export function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const previousVolumeRef = useRef(0.8);
  const { history, addToHistory, clearHistory } = useHistory();

  const [queue, setQueue] = useState<Song[]>([]);
  const [queueIndex, setQueueIndex] = useState(0);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [likedSongs, setLikedSongs] = useState<number[]>(() =>
    readStorage<number[]>(LIKED_KEY, readStorage<number[]>("likedSongs", []))
  );

  function getAudio() {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.volume = volume;
    }
    return audioRef.current;
  }

const startSong = useCallback(
  (song: Song) => {
    const audio = getAudio();

    audio.pause();
    audio.removeAttribute("src");
    audio.load();

    setCurrentTime(0);
    setDuration(0);
    setCurrentSong(song);
    setIsPlaying(false);

    addToHistory(song);

    audio.src = song.audio;
    audio.load();

    const handleCanPlay = () => {
      audio.removeEventListener("canplay", handleCanPlay);

      void audio.play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch((error) => {
          console.error("Auralis playback failed:", {
            song: song.title,
            url: song.audio,
            error,
          });
          setIsPlaying(false);
        });
    };

    const handleError = () => {
      audio.removeEventListener("canplay", handleCanPlay);

      console.error("Auralis audio error:", {
        song: song.title,
        url: song.audio,
        errorCode: audio.error?.code,
        errorMessage: audio.error?.message,
        networkState: audio.networkState,
        readyState: audio.readyState,
      });

      setIsPlaying(false);
    };

    audio.addEventListener("canplay", handleCanPlay, { once: true });
    audio.addEventListener("error", handleError, { once: true });
  },
  [addToHistory]
);
  const playSong = useCallback(
    (song: Song) => {
      const existingIndex = queue.findIndex((item) => item.id === song.id);
      if (existingIndex >= 0) {
        setQueueIndex(existingIndex);
      } else {
        setQueue([song]);
        setQueueIndex(0);
      }
      startSong(song);
    },
    [queue, startSong]
  );

  const playQueue = useCallback(
    (songs: Song[], startIndex = 0) => {
      if (songs.length === 0) return;
      const safeIndex = Math.min(Math.max(startIndex, 0), songs.length - 1);
      setQueue(songs);
      setQueueIndex(safeIndex);
      startSong(songs[safeIndex]);
    },
    [startSong]
  );

  const nextSong = useCallback(() => {
    if (queue.length === 0) return;
    if (repeat && currentSong) {
      startSong(currentSong);
      return;
    }

    let nextIndex = (queueIndex + 1) % queue.length;
    if (shuffle && queue.length > 1) {
      do {
        nextIndex = Math.floor(Math.random() * queue.length);
      } while (nextIndex === queueIndex);
    }

    setQueueIndex(nextIndex);
    startSong(queue[nextIndex]);
  }, [currentSong, queue, queueIndex, repeat, shuffle, startSong]);

  const previousSong = useCallback(() => {
    if (queue.length === 0) return;
    const audio = getAudio();
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    const previousIndex = queueIndex === 0 ? queue.length - 1 : queueIndex - 1;
    setQueueIndex(previousIndex);
    startSong(queue[previousIndex]);
  }, [queue, queueIndex, startSong]);

  const togglePlay = useCallback(async () => {
    if (!currentSong) return;
    const audio = getAudio();
    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [currentSong]);

 const seekTo = useCallback((time: number) => {
  const audio = getAudio();

  if (!audio.src || !Number.isFinite(audio.duration) || audio.duration <= 0) {
    return;
  }

  const safeTime = Math.max(0, Math.min(time, audio.duration));

  try {
    audio.currentTime = safeTime;
    setCurrentTime(safeTime);
  } catch {
    // Ignore seek errors from the browser while media is loading.
  }
}, []);

  const setVolume = useCallback((nextVolume: number) => {
    const safeVolume = Math.max(0, Math.min(nextVolume, 1));
    getAudio().volume = safeVolume;
    setVolumeState(safeVolume);
    setIsMuted(safeVolume === 0);
    if (safeVolume > 0) previousVolumeRef.current = safeVolume;
  }, []);

  const toggleMute = useCallback(() => {
    if (isMuted) {
      setVolume(previousVolumeRef.current || 0.8);
    } else {
      previousVolumeRef.current = volume || 0.8;
      setVolume(0);
    }
  }, [isMuted, setVolume, volume]);

  const toggleLike = useCallback((songId: number) => {
    setLikedSongs((current) => {
      const updated = current.includes(songId)
        ? current.filter((id) => id !== songId)
        : [...current, songId];
      writeStorage(LIKED_KEY, updated);
      return updated;
    });
  }, []);

  const addToQueue = useCallback((song: Song) => {
    setQueue((current) => [...current, song]);
  }, []);

  const playNext = useCallback(
    (song: Song) => {
      setQueue((current) => {
        const updated = [...current];
        updated.splice(queueIndex + 1, 0, song);
        return updated;
      });
    },
    [queueIndex]
  );

  const clearQueue = useCallback(() => {
    setQueue(currentSong ? [currentSong] : []);
    setQueueIndex(0);
  }, [currentSong]);

  const reorderQueue = useCallback((fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    setQueue((current) => {
      const updated = [...current];
      const [moved] = updated.splice(fromIndex, 1);
      if (!moved) return current;
      updated.splice(toIndex, 0, moved);
      return updated;
    });
    setQueueIndex((currentIndex) => {
      if (fromIndex === currentIndex) return toIndex;
      if (fromIndex < currentIndex && toIndex >= currentIndex) return currentIndex - 1;
      if (fromIndex > currentIndex && toIndex <= currentIndex) return currentIndex + 1;
      return currentIndex;
    });
  }, []);

  const removeFromQueue = useCallback(
    (index: number) => {
      if (queue.length <= 1) {
        setQueue([]);
        setQueueIndex(0);
        return;
      }
      setQueue((current) => current.filter((_, itemIndex) => itemIndex !== index));
      setQueueIndex((currentIndex) => (index < currentIndex ? currentIndex - 1 : Math.min(currentIndex, queue.length - 2)));
    },
    [queue.length]
  );

  useEffect(() => {
    const audio = getAudio();
    const updateTime = () => {
      setCurrentTime(audio.currentTime);
      if (Number.isFinite(audio.duration)) setDuration(audio.duration);
    };
    const handleEnded = () => nextSong();

const handlePause = () => setIsPlaying(false);

const handlePlay = () => setIsPlaying(true);

const handleError = () => {
  console.error("Auralis player media error:", {
    src: audio.src,
    code: audio.error?.code,
    message: audio.error?.message,
    networkState: audio.networkState,
    readyState: audio.readyState,
  });

  setIsPlaying(false);
};

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", updateTime);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("error", handleError);
audio.removeEventListener("error", handleError);


    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", updateTime);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("play", handlePlay);
    };
  }, [nextSong]);

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        isPlaying,
        currentTime,
        duration,
        volume,
        queue,
        queueIndex,
        playSong,
        playQueue,
        togglePlay,
        nextSong,
        previousSong,
        seekTo,
        setVolume,
        likedSongs,
        toggleLike,
        shuffle,
        toggleShuffle: () => setShuffle((current) => !current),
        repeat,
        toggleRepeat: () => setRepeat((current) => !current),
        addToQueue,
        playNext,
        clearQueue,
        recentlyPlayed: history,
        clearRecentlyPlayed: clearHistory,
        reorderQueue,
        removeFromQueue,
        isMuted,
        toggleMute,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) throw new Error("usePlayer must be used inside PlayerProvider");
  return context;
}
