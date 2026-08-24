import { useEffect } from "react";
import {
  Heart,
  ListMusic,
  Pause,
  Play,
  Repeat2,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { usePlayer } from "../../context/PlayerContext";

function formatTime(time: number) {
  if (!Number.isFinite(time) || time < 0) return "0:00";
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function IconButton({
  label,
  active = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`rounded-lg p-2 transition hover:bg-white/[0.07] hover:text-white ${active ? "text-[#d9ff55]" : "text-[#88808c]"}`}
    >
      {children}
    </button>
  );
}

export default function Player() {
  const navigate = useNavigate();
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    queue,
    queueIndex,
    isMuted,
    likedSongs,
    shuffle,
    repeat,
    togglePlay,
    nextSong,
    previousSong,
    seekTo,
    setVolume,
    toggleMute,
    toggleLike,
    toggleShuffle,
    toggleRepeat,
  } = usePlayer();

  useEffect(() => {
    function isTyping(target: EventTarget | null) {
      const element = target as HTMLElement | null;
      return Boolean(element && (element.tagName === "INPUT" || element.tagName === "TEXTAREA" || element.isContentEditable));
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (!currentSong || isTyping(event.target)) return;
      const key = event.key.toLowerCase();
      if (event.key === " ") {
        event.preventDefault();
        void togglePlay();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        seekTo(Math.min(duration, currentTime + 5));
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        seekTo(Math.max(0, currentTime - 5));
      } else if (key === "m") toggleMute();
      else if (key === "n") nextSong();
      else if (key === "p") previousSong();
      else if (key === "l") toggleLike(currentSong.id);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentSong, currentTime, duration, nextSong, previousSong, seekTo, toggleLike, toggleMute, togglePlay]);

  if (!currentSong) return null;

  const liked = likedSongs.includes(currentSong.id);
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <footer className="fixed inset-x-0 bottom-[68px] z-50 border-t border-white/[0.09] bg-[#100d12]/95 px-3 pb-2 pt-3 backdrop-blur-2xl md:bottom-0 md:h-[92px] md:px-5 md:py-3">
      <div className="absolute inset-x-0 top-0 h-[2px] bg-white/[0.07]" aria-hidden="true">
        <div className="h-full bg-[#d9ff55]" style={{ width: `${progress}%` }} />
      </div>

      <div className="mx-auto flex h-full max-w-[1800px] items-center justify-between gap-3">
        <button onClick={() => navigate("/now-playing")} className="flex min-w-0 flex-1 items-center gap-3 text-left md:w-[30%] md:flex-none">
          <div className="relative shrink-0">
            <img src={currentSong.cover} alt="" className="h-12 w-12 rounded-lg object-cover md:h-14 md:w-14" />
            {isPlaying && (
              <span className="absolute inset-x-1 bottom-1 flex h-4 items-end justify-center gap-0.5 rounded bg-black/75 px-1 py-0.5" aria-label="Playing">
                {[0, 1, 2, 3].map((bar) => (
                  <span key={bar} className="equalizer-bar h-3 w-0.5 bg-[#d9ff55]" style={{ animationDelay: `${bar * 0.12}s` }} />
                ))}
              </span>
            )}
          </div>
          <span className="min-w-0">
            <span className="block truncate text-sm font-extrabold text-[#f5f1e8]">{currentSong.title}</span>
            <span className="mt-0.5 block truncate text-xs text-[#8f8794]">{currentSong.artist}</span>
          </span>
        </button>

        <button onClick={() => toggleLike(currentSong.id)} className={`hidden rounded-lg p-2 transition hover:bg-white/[0.06] sm:block ${liked ? "text-[#ff6b87]" : "text-[#736c77] hover:text-white"}`} aria-label={liked ? "Unlike song" : "Like song"} title={liked ? "Unlike" : "Like"}>
          <Heart size={18} fill={liked ? "currentColor" : "none"} />
        </button>

        <div className="flex items-center justify-center gap-0.5 md:w-[40%] md:flex-col">
          <div className="flex items-center gap-0.5 md:gap-2">
            <span className="hidden md:block"><IconButton label="Shuffle" active={shuffle} onClick={toggleShuffle}><Shuffle size={17} /></IconButton></span>
            <IconButton label="Previous" onClick={previousSong}><SkipBack size={19} fill="currentColor" /></IconButton>
            <button onClick={() => void togglePlay()} className="mx-1 grid h-10 w-10 place-items-center rounded-full bg-[#f5f1e8] text-[#111014] transition hover:scale-105 hover:bg-[#d9ff55]" aria-label={isPlaying ? "Pause" : "Play"} title={isPlaying ? "Pause (Space)" : "Play (Space)"}>
              {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="translate-x-px" />}
            </button>
            <IconButton label="Next" onClick={nextSong}><SkipForward size={19} fill="currentColor" /></IconButton>
            <span className="hidden md:block"><IconButton label="Repeat track" active={repeat} onClick={toggleRepeat}><Repeat2 size={17} /></IconButton></span>
          </div>

          <div className="hidden w-full max-w-xl items-center gap-3 md:flex">
            <span className="w-9 text-right text-[10px] tabular-nums text-[#77707b]">{formatTime(currentTime)}</span>
            <input type="range" min={0} max={duration || 0} value={currentTime} onChange={(event) => seekTo(Number(event.target.value))} className="h-1 flex-1 cursor-pointer" aria-label="Song progress" />
            <span className="w-9 text-[10px] tabular-nums text-[#77707b]">{formatTime(duration)}</span>
          </div>
        </div>

        <div className="hidden w-[30%] items-center justify-end gap-1 md:flex">
          <span className="mr-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#625b67]">{queueIndex + 1} / {queue.length}</span>
          <IconButton label="Open queue" onClick={() => navigate("/queue")}><ListMusic size={18} /></IconButton>
          <IconButton label={isMuted ? "Unmute" : "Mute"} onClick={toggleMute}>
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </IconButton>
          <input type="range" min={0} max={1} step={0.01} value={isMuted ? 0 : volume} onChange={(event) => setVolume(Number(event.target.value))} className="ml-1 h-1 w-24 cursor-pointer" aria-label="Volume" />
        </div>
      </div>
    </footer>
  );
}
