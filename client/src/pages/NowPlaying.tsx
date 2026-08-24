import { useState } from "react";
import {
  AudioLines,
  Heart,
  ListMusic,
  Mic2,
  Pause,
  Play,
  Repeat2,
  Shuffle,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { Link } from "react-router-dom";
import { usePlayer } from "../context/PlayerContext";

function formatTime(time: number) {
  if (!Number.isFinite(time)) return "0:00";
  return `${Math.floor(time / 60)}:${Math.floor(time % 60).toString().padStart(2, "0")}`;
}

export default function NowPlaying() {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    queue,
    queueIndex,
    likedSongs,
    shuffle,
    repeat,
    togglePlay,
    nextSong,
    previousSong,
    seekTo,
    toggleLike,
    toggleShuffle,
    toggleRepeat,
    playQueue,
  } = usePlayer();
  const [showLyrics, setShowLyrics] = useState(false);

  if (!currentSong) {
    return (
      <div className="grid min-h-[65vh] place-items-center text-center">
        <div>
          <AudioLines size={42} className="mx-auto text-[#d9ff55]" />
          <h1 className="mt-5 text-3xl font-extrabold tracking-[-0.04em]">Nothing is playing yet.</h1>
          <p className="mt-2 text-sm text-[#8d8592]">Choose a track or start a Flow Session.</p>
          <Link to="/search" className="mt-6 inline-block text-sm font-extrabold text-[#d9ff55]">Discover music →</Link>
        </div>
      </div>
    );
  }

  const liked = likedSongs.includes(currentSong.id);
  const upcoming = queue.slice(queueIndex + 1);

  return (
    <div className="mx-auto max-w-[1450px] space-y-10 pb-4">
      <header className="flex items-center justify-between border-b border-white/[0.08] pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d9ff55]">Now playing</p>
          <p className="mt-1 text-xs text-[#746d78]">Signal {queueIndex + 1} of {queue.length}</p>
        </div>
        <Link to="/queue" className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-bold text-[#948c99] transition hover:border-white/25 hover:text-white"><ListMusic size={16} /> View queue</Link>
      </header>

      <section className="grid items-center gap-8 lg:grid-cols-[minmax(300px,480px)_minmax(0,1fr)] lg:gap-16">
        <div className="relative mx-auto w-full max-w-[480px]">
          <span className="absolute -bottom-4 -right-4 h-full w-full rounded-2xl border border-[#d9ff55]/25 bg-[#d9ff55]/5" />
          <img src={currentSong.cover} alt={`${currentSong.title} cover`} className="relative aspect-square w-full rounded-2xl border border-white/10 object-cover shadow-2xl shadow-black/40" />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: currentSong.color || "#d9ff55" }} />
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#807885]">{currentSong.mood || "Auralis signal"} · {currentSong.energy || 50}% energy</span>
          </div>
          <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.02] tracking-[-0.05em] sm:text-6xl xl:text-7xl">{currentSong.title}</h1>
          <p className="mt-4 text-lg font-bold text-[#b1a9b5]">{currentSong.artist}</p>
          <p className="mt-1 text-sm text-[#77707c]">{currentSong.album}</p>

          <div className="mt-9">
            {showLyrics ? (
              <div className="h-32 overflow-y-auto border-y border-white/[0.08] py-4 text-base leading-8 text-[#c9c2cd] whitespace-pre-line">
                {currentSong.lyrics || "Lyrics are taking a quiet moment."}
              </div>
            ) : (
              <div className="flex h-32 items-center gap-1.5 border-y border-white/[0.08] px-1" aria-label="Audio visualization">
                {Array.from({ length: 34 }, (_, index) => {
                  const height = 18 + ((index * 37) % 78);
                  return <span key={index} className={`w-full rounded-full ${isPlaying ? "equalizer-bar" : ""}`} style={{ height: `${height}%`, backgroundColor: index < 11 ? currentSong.color || "#d9ff55" : "rgba(255,255,255,.16)", animationDelay: `${(index % 9) * 0.07}s` }} />;
                })}
              </div>
            )}
          </div>

          <button onClick={() => setShowLyrics((current) => !current)} className="mt-3 flex items-center gap-2 text-xs font-bold text-[#8e8693] transition hover:text-white">
            {showLyrics ? <AudioLines size={15} /> : <Mic2 size={15} />} {showLyrics ? "Show signal" : "Show lyrics"}
          </button>

          <div className="mt-8 flex items-center gap-2">
            <button onClick={toggleShuffle} className={`rounded-lg p-2.5 transition hover:bg-white/[0.06] ${shuffle ? "text-[#d9ff55]" : "text-[#716a75] hover:text-white"}`} aria-label="Shuffle"><Shuffle size={19} /></button>
            <button onClick={previousSong} className="rounded-lg p-2.5 text-[#aaa2af] transition hover:bg-white/[0.06] hover:text-white" aria-label="Previous"><SkipBack size={24} fill="currentColor" /></button>
            <button onClick={() => void togglePlay()} className="mx-2 grid h-16 w-16 place-items-center rounded-full bg-[#f5f1e8] text-[#111014] transition hover:scale-105 hover:bg-[#d9ff55]" aria-label={isPlaying ? "Pause" : "Play"}>
              {isPlaying ? <Pause size={25} fill="currentColor" /> : <Play size={25} fill="currentColor" className="translate-x-0.5" />}
            </button>
            <button onClick={nextSong} className="rounded-lg p-2.5 text-[#aaa2af] transition hover:bg-white/[0.06] hover:text-white" aria-label="Next"><SkipForward size={24} fill="currentColor" /></button>
            <button onClick={toggleRepeat} className={`rounded-lg p-2.5 transition hover:bg-white/[0.06] ${repeat ? "text-[#d9ff55]" : "text-[#716a75] hover:text-white"}`} aria-label="Repeat"><Repeat2 size={19} /></button>
            <button onClick={() => toggleLike(currentSong.id)} className={`ml-auto rounded-lg p-2.5 transition hover:bg-white/[0.06] ${liked ? "text-[#ff6b87]" : "text-[#716a75] hover:text-white"}`} aria-label={liked ? "Unlike" : "Like"}><Heart size={21} fill={liked ? "currentColor" : "none"} /></button>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <span className="w-10 text-right font-mono text-[10px] text-[#77707c]">{formatTime(currentTime)}</span>
            <input type="range" min={0} max={duration || 0} value={currentTime} onChange={(event) => seekTo(Number(event.target.value))} className="h-1 flex-1" aria-label="Song progress" />
            <span className="w-10 font-mono text-[10px] text-[#77707c]">{formatTime(duration)}</span>
          </div>
        </div>
      </section>

      <section className="border-t border-white/[0.08] pt-8">
        <div className="mb-5 flex items-end justify-between">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#716a75]">Coming through</p><h2 className="mt-1 text-2xl font-extrabold tracking-[-0.03em]">Up next</h2></div>
          <span className="text-xs text-[#716a75]">{upcoming.length} tracks</span>
        </div>
        {upcoming.length ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {upcoming.slice(0, 6).map((song, index) => (
              <button key={`${song.id}-${index}`} onClick={() => playQueue(queue, queueIndex + index + 1)} className="group flex items-center gap-4 rounded-xl border border-white/[0.07] bg-[#151217] p-3 text-left transition hover:border-white/20">
                <img src={song.cover} alt="" className="h-14 w-14 rounded-lg object-cover" />
                <span className="min-w-0"><span className="block truncate text-sm font-extrabold">{song.title}</span><span className="mt-1 block truncate text-xs text-[#817986]">{song.artist}</span></span>
                <Play size={16} className="ml-auto text-[#625b67] group-hover:text-[#d9ff55]" fill="currentColor" />
              </button>
            ))}
          </div>
        ) : <div className="border-y border-dashed border-white/10 py-8 text-center text-sm text-[#77707c]">You reached the end of this signal.</div>}
      </section>
    </div>
  );
}
