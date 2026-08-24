import { useState } from "react";
import { AudioLines, MoreHorizontal, Pause, Play } from "lucide-react";
import { Link } from "react-router-dom";
import type { Song } from "../types/song";
import { usePlayer } from "../context/PlayerContext";
import SongMenu from "./ui/SongMenu";

function formatDuration(seconds = 0) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

export default function SongRow({ song }: { song: Song }) {
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayer();
  const [showMenu, setShowMenu] = useState(false);
  const isCurrent = currentSong?.id === song.id;

  function handlePlayback() {
    if (isCurrent) void togglePlay();
    else playSong(song);
  }

  return (
    <>
      <div className={`group grid grid-cols-[36px_48px_minmax(0,1fr)_48px] items-center gap-2 px-1 py-2.5 transition sm:grid-cols-[40px_54px_minmax(0,1fr)_minmax(100px,0.55fr)_56px_40px] sm:gap-3 sm:px-3 ${isCurrent ? "bg-white/[0.045]" : "hover:bg-white/[0.03]"}`}>
        <button onClick={handlePlayback} className={`grid h-9 w-9 place-items-center rounded-lg transition hover:bg-white/[0.08] ${isCurrent ? "text-[#d9ff55]" : "text-[#77707c] group-hover:text-white"}`} aria-label={`${isCurrent && isPlaying ? "Pause" : "Play"} ${song.title}`}>
          {isCurrent && isPlaying ? <Pause size={16} fill="currentColor" /> : isCurrent ? <AudioLines size={17} /> : <Play size={16} fill="currentColor" />}
        </button>

        <button onClick={handlePlayback} className="relative overflow-hidden rounded-lg">
          <img src={song.cover} alt="" className="h-12 w-12 object-cover sm:h-[54px] sm:w-[54px]" />
        </button>

        <button onClick={handlePlayback} className="min-w-0 text-left">
          <span className={`block truncate text-sm font-extrabold transition ${isCurrent ? "text-[#d9ff55]" : "text-[#eee9e1] group-hover:text-white"}`}>{song.title}</span>
          <span className="mt-1 block truncate text-xs text-[#817986] sm:hidden">{song.artist}</span>
        </button>

        <span className="hidden min-w-0 sm:block">
          <Link to={`/artist/${encodeURIComponent(song.artist)}`} className="block truncate text-xs font-semibold text-[#817986] transition hover:text-white">{song.artist}</Link>
          <Link to={`/album/${encodeURIComponent(song.album)}`} className="mt-1 block truncate text-[11px] text-[#655e69] transition hover:text-[#a9a1ad]">{song.album}</Link>
        </span>

        <span className="hidden font-mono text-xs tabular-nums text-[#6f6873] sm:block">{formatDuration(song.duration)}</span>

        <button onClick={() => setShowMenu(true)} className="grid h-9 w-9 place-items-center rounded-lg text-[#6f6873] opacity-80 transition hover:bg-white/[0.07] hover:text-white sm:opacity-0 sm:group-hover:opacity-100" aria-label={`More options for ${song.title}`}>
          <MoreHorizontal size={18} />
        </button>
      </div>

      {showMenu && <SongMenu song={song} onClose={() => setShowMenu(false)} />}
    </>
  );
}
