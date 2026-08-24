import { useEffect, useMemo, useState } from "react";
import { Clock3, Heart, Library as LibraryIcon, Play, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import SongRow from "../components/SongRow";
import { useHistory } from "../context/HistoryContext";
import { usePlayer } from "../context/PlayerContext";
import { demoSongs } from "../data/catalog";
import { getSongs } from "../services/songService";
import type { Song } from "../types/song";

export default function Library() {
  const { likedSongs, playQueue } = usePlayer();
  const { history } = useHistory();
  const [songs, setSongs] = useState<Song[]>(demoSongs);
  const [view, setView] = useState<"liked" | "recent">("liked");

  useEffect(() => {
    void getSongs().then(setSongs);
  }, []);

  const liked = useMemo(() => songs.filter((song) => likedSongs.includes(song.id)), [likedSongs, songs]);
  const visibleSongs = view === "liked" ? liked : history;

  return (
    <div className="mx-auto max-w-[1300px] space-y-9 pb-4">
      <header className="grid overflow-hidden rounded-2xl border border-white/[0.08] bg-[#17131a] md:grid-cols-[260px_1fr]">
        <div className="relative grid min-h-56 place-items-center overflow-hidden bg-[#8373ff]">
          <span className="absolute -left-10 top-12 h-40 w-40 rounded-full border-[28px] border-[#d9ff55]" />
          <span className="absolute -bottom-14 -right-9 h-48 w-48 rounded-full bg-[#ff6b87]" />
          <Heart size={64} fill="#f5f1e8" className="relative z-10 text-[#f5f1e8]" />
        </div>
        <div className="flex flex-col justify-end p-7 sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9d91ff]">Your collection</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.045em] sm:text-5xl">Saved for later. Ready right now.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#978f9c]">The tracks you loved and the signals you recently followed, all in one quiet place.</p>
          <div className="mt-6 flex items-center gap-4">
            <button disabled={visibleSongs.length === 0} onClick={() => playQueue(visibleSongs)} className="flex items-center gap-2 rounded-xl bg-[#d9ff55] px-5 py-3 text-sm font-extrabold text-[#111014] transition hover:bg-[#e6ff8b] disabled:opacity-40"><Play size={16} fill="currentColor" /> Play collection</button>
            <span className="text-xs font-bold text-[#77707c]">{visibleSongs.length} tracks</span>
          </div>
        </div>
      </header>

      <section>
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#716a75]">Library</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.03em]">Your music</h2>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setView("liked")} className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold transition ${view === "liked" ? "border-[#f5f1e8] bg-[#f5f1e8] text-[#111014]" : "border-white/10 text-[#8d8592] hover:text-white"}`}><Heart size={14} fill={view === "liked" ? "currentColor" : "none"} /> Liked</button>
            <button onClick={() => setView("recent")} className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold transition ${view === "recent" ? "border-[#f5f1e8] bg-[#f5f1e8] text-[#111014]" : "border-white/10 text-[#8d8592] hover:text-white"}`}><Clock3 size={14} /> Recent</button>
          </div>
        </div>

        {visibleSongs.length ? (
          <div className="divide-y divide-white/[0.06] border-y border-white/[0.07]">
            {visibleSongs.map((song) => <SongRow key={song.id} song={song} />)}
          </div>
        ) : (
          <div className="border-y border-dashed border-white/10 py-16 text-center">
            {view === "liked" ? <Heart size={36} className="mx-auto text-[#5f5863]" /> : <LibraryIcon size={36} className="mx-auto text-[#5f5863]" />}
            <h3 className="mt-4 text-xl font-extrabold">{view === "liked" ? "No saved signals yet" : "Your trail is still quiet"}</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#817986]">{view === "liked" ? "Tap the heart on a track and it will stay close." : "Play something and it will appear here automatically."}</p>
            <Link to="/search" className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-[#d9ff55]"><Sparkles size={15} /> Discover music</Link>
          </div>
        )}
      </section>
    </div>
  );
}
