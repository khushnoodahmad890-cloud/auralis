import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowRight, Clock3, Play, Search as SearchIcon, Sparkles, X } from "lucide-react";
import SongRow from "../components/SongRow";
import { usePlayer } from "../context/PlayerContext";
import { useSearchHistory } from "../context/SearchContext";
import { demoSongs, moodCopy } from "../data/catalog";
import { getSongs } from "../services/songService";
import type { Mood, Song } from "../types/song";

export default function Search() {
  const [songs, setSongs] = useState<Song[]>(demoSongs);
  const [query, setQuery] = useState("");
  const [mood, setMood] = useState<Mood | "all">("all");
  const { history, addSearch, clearHistory } = useSearchHistory();
  const { playSong } = usePlayer();

  useEffect(() => {
    void getSongs().then(setSongs);
  }, []);

  const filteredSongs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return songs.filter((song) => {
      const matchesText = !normalizedQuery || [song.title, song.artist, song.album].some((value) => value.toLowerCase().includes(normalizedQuery));
      const matchesMood = mood === "all" || song.mood === mood;
      return matchesText && matchesMood;
    });
  }, [mood, query, songs]);

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    if (query.trim()) addSearch(query.trim());
  }

  const topResult = filteredSongs[0];

  return (
    <div className="mx-auto max-w-[1450px] space-y-9 pb-3">
      <header className="border-b border-white/[0.08] pb-8">
        <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#d9ff55]"><Sparkles size={14} /> Discover</p>
        <h1 className="text-4xl font-extrabold tracking-[-0.045em] sm:text-5xl">Find your next frequency.</h1>
        <p className="mt-3 text-[#958d9a]">Search by track, artist, album—or simply start with how you want to feel.</p>

        <form onSubmit={submitSearch} className="relative mt-7 max-w-3xl">
          <SearchIcon size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6f6873]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tracks, artists, albums…"
            autoFocus
            className="w-full rounded-xl border border-white/10 bg-[#18151b] py-4 pl-12 pr-12 text-base outline-none transition placeholder:text-[#6d6671] focus:border-[#d9ff55] focus:ring-2 focus:ring-[#d9ff55]/10"
          />
          {query && <button type="button" onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-[#79717e] hover:bg-white/[0.06] hover:text-white" aria-label="Clear search"><X size={17} /></button>}
        </form>
      </header>

      {!query && history.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#77707c]"><Clock3 size={14} /> Recent searches</p>
            <button onClick={clearHistory} className="text-xs font-bold text-[#706974] transition hover:text-[#ff8fa5]">Clear</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {history.slice(0, 8).map((item) => (
              <button key={item} onClick={() => setQuery(item)} className="rounded-lg border border-white/[0.08] bg-[#151217] px-3 py-2 text-xs font-semibold text-[#9b93a0] transition hover:border-white/20 hover:text-white">{item}</button>
            ))}
          </div>
        </section>
      )}

      <section>
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#77707c]">Browse by state</p>
        <div className="grid gap-2 sm:grid-cols-5">
          <button onClick={() => setMood("all")} className={`rounded-lg border px-4 py-3 text-left text-sm font-extrabold transition ${mood === "all" ? "border-[#f5f1e8] bg-[#f5f1e8] text-[#111014]" : "border-white/[0.08] bg-[#151217] hover:border-white/20"}`}>All sounds</button>
          {(Object.keys(moodCopy) as Mood[]).map((item) => (
            <button key={item} onClick={() => setMood(item)} className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm font-extrabold transition ${mood === item ? "border-white/30 bg-white/[0.08]" : "border-white/[0.08] bg-[#151217] hover:border-white/20"}`}>
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: moodCopy[item].color }} /> {moodCopy[item].label}
            </button>
          ))}
        </div>
      </section>

      {topResult ? (
        <>
          {(query || mood !== "all") && (
            <section className="grid gap-4 md:grid-cols-[minmax(0,420px)_1fr]">
              <button onClick={() => playSong(topResult)} className="group flex items-center gap-5 rounded-xl border border-white/[0.08] bg-[#17131a] p-5 text-left transition hover:border-white/20">
                <img src={topResult.cover} alt="" className="h-24 w-24 rounded-xl object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#77707c]">Top result</span>
                  <span className="mt-2 block truncate text-2xl font-extrabold">{topResult.title}</span>
                  <span className="mt-1 block truncate text-sm text-[#958d9a]">{topResult.artist} · {topResult.album}</span>
                </span>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#d9ff55] text-[#111014] transition group-hover:scale-105"><Play size={18} fill="currentColor" /></span>
              </button>

              <div className="hidden items-center justify-between rounded-xl border border-white/[0.08] bg-[#121014] px-7 md:flex">
                <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#716a75]">Signal match</p><p className="mt-2 text-3xl font-extrabold">{Math.max(72, 100 - Math.abs((topResult.energy ?? 50) - 60))}%</p></div>
                <div className="text-right"><p className="text-sm font-extrabold capitalize">{topResult.mood} energy</p><p className="mt-1 text-xs text-[#817986]">Based on your current filter</p></div>
              </div>
            </section>
          )}

          <section>
            <div className="mb-4 flex items-end justify-between">
              <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#716a75]">Catalog</p><h2 className="mt-1 text-2xl font-extrabold">{query ? `Results for “${query}”` : mood === "all" ? "All tracks" : `${moodCopy[mood].label} tracks`}</h2></div>
              <span className="text-xs text-[#716a75]">{filteredSongs.length} tracks</span>
            </div>
            <div className="divide-y divide-white/[0.06] border-y border-white/[0.07]">
              {filteredSongs.map((song) => <SongRow key={song.id} song={song} />)}
            </div>
          </section>
        </>
      ) : (
        <section className="border-y border-dashed border-white/10 py-16 text-center">
          <p className="text-xl font-extrabold">No signal found</p>
          <p className="mt-2 text-sm text-[#807885]">Try another word or clear the mood filter.</p>
          <button onClick={() => { setQuery(""); setMood("all"); }} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#d9ff55]">Reset discovery <ArrowRight size={16} /></button>
        </section>
      )}
    </div>
  );
}
