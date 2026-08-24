import { useEffect, useMemo, useState } from "react";
import {
  AudioLines,
  Cloud,
  Disc3,
  Edit3,
  HardDrive,
  MoreHorizontal,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usePlayer } from "../context/PlayerContext";
import { useToast } from "../context/ToastContext";
import { deleteSong, getSongs, isLocalSong } from "../services/songService";
import type { Song } from "../types/song";

function formatTime(seconds = 0) {
  return `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60).toString().padStart(2, "0")}`;
}

export default function Admin() {
  const { user } = useAuth();
  const { playSong } = usePlayer();
  const { showToast } = useToast();
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  async function loadSongs() {
    setLoading(true);
    try {
      setSongs(await getSongs());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadSongs();
  }, []);

  const filteredSongs = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return songs;
    return songs.filter((song) => [song.title, song.artist, song.album].some((value) => value.toLowerCase().includes(normalized)));
  }, [query, songs]);

  const ownUploads = songs.filter((song) => isLocalSong(song.id) || song.user_id === user?.id).length;
  const totalMinutes = Math.ceil(songs.reduce((total, song) => total + song.duration, 0) / 60);

  async function handleDelete(song: Song) {
    const canManage = isLocalSong(song.id) || (!user?.isGuest && song.user_id === user?.id);
    if (!canManage) {
      showToast("Catalog tracks are read-only. You can manage music you upload.", "info");
      return;
    }
    if (!window.confirm(`Delete “${song.title}”?`)) return;
    try {
      await deleteSong(song.id);
      setSongs((current) => current.filter((item) => item.id !== song.id));
      showToast("Track deleted");
    } catch (error: any) {
      showToast(error.response?.data?.message || "Could not delete this track", "error");
    }
  }

  return (
    <div className="mx-auto max-w-[1450px] space-y-8 pb-4">
      <header className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-7 lg:flex-row lg:items-end">
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#d9ff55]"><Sparkles size={14} /> Creator studio</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.045em] sm:text-5xl">Shape your catalog.</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#978f9c]">Upload original music, refine its metadata, and decide how it appears inside Flow Sessions.</p>
        </div>
        <Link to="/add-song" className="flex items-center justify-center gap-2 rounded-xl bg-[#d9ff55] px-5 py-3.5 text-sm font-extrabold text-[#111014] transition hover:bg-[#e7ff8c]"><Upload size={17} /> Add music</Link>
      </header>

      <section className="grid border-y border-white/[0.08] sm:grid-cols-3">
        <div className="flex items-center gap-4 border-b border-white/[0.08] px-3 py-5 sm:border-b-0 sm:border-r sm:px-6"><span className="grid h-10 w-10 place-items-center rounded-lg bg-[#8373ff]/15 text-[#9d91ff]"><Disc3 size={19} /></span><div><p className="text-2xl font-extrabold">{songs.length}</p><p className="text-xs text-[#77707c]">catalog tracks</p></div></div>
        <div className="flex items-center gap-4 border-b border-white/[0.08] px-3 py-5 sm:border-b-0 sm:border-r sm:px-6"><span className="grid h-10 w-10 place-items-center rounded-lg bg-[#ff6b87]/15 text-[#ff8fa5]"><HardDrive size={19} /></span><div><p className="text-2xl font-extrabold">{ownUploads}</p><p className="text-xs text-[#77707c]">your uploads</p></div></div>
        <div className="flex items-center gap-4 px-3 py-5 sm:px-6"><span className="grid h-10 w-10 place-items-center rounded-lg bg-[#d9ff55]/15 text-[#d9ff55]">{user?.isGuest ? <HardDrive size={19} /> : <Cloud size={19} />}</span><div><p className="text-lg font-extrabold">{user?.isGuest ? "Local session" : "Cloud connected"}</p><p className="text-xs text-[#77707c]">~{totalMinutes} minutes of audio</p></div></div>
      </section>

      <section>
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#716a75]">Music library</p><h2 className="mt-1 text-2xl font-extrabold">Release manager</h2></div>
          <label className="relative block sm:w-72"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#655e69]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter your catalog…" className="w-full rounded-xl border border-white/[0.08] bg-[#151217] py-2.5 pl-10 pr-4 text-sm outline-none placeholder:text-[#625b67] focus:border-[#d9ff55]/60" /></label>
        </div>

        {loading ? (
          <div className="grid min-h-64 place-items-center border-y border-white/[0.07]"><div className="text-center"><AudioLines className="mx-auto animate-pulse text-[#d9ff55]" /><p className="mt-3 text-xs font-bold uppercase tracking-[0.16em] text-[#716a75]">Loading catalog</p></div></div>
        ) : filteredSongs.length === 0 ? (
          <div className="border-y border-dashed border-white/10 py-16 text-center"><Plus size={34} className="mx-auto text-[#5f5863]" /><h3 className="mt-4 text-xl font-extrabold">No tracks found</h3><p className="mt-2 text-sm text-[#817986]">Upload your first release or clear the search.</p><Link to="/add-song" className="mt-5 inline-block text-sm font-extrabold text-[#d9ff55]">Add music →</Link></div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#151217]">
            <div className="hidden grid-cols-[56px_minmax(0,1.2fr)_minmax(130px,.7fr)_100px_90px] gap-4 border-b border-white/[0.07] px-4 py-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#655e69] md:grid"><span /><span>Track</span><span>Sonic profile</span><span>Duration</span><span className="text-right">Actions</span></div>
            <div className="divide-y divide-white/[0.06]">
              {filteredSongs.map((song) => {
                const local = isLocalSong(song.id);
                const owned = local || song.user_id === user?.id;
                return (
                  <div key={song.id} className="group grid grid-cols-[52px_minmax(0,1fr)_40px] items-center gap-3 p-3 transition hover:bg-white/[0.025] md:grid-cols-[56px_minmax(0,1.2fr)_minmax(130px,.7fr)_100px_90px] md:gap-4 md:px-4">
                    <button onClick={() => playSong(song)} className="relative overflow-hidden rounded-lg"><img src={song.cover} alt="" className="h-12 w-12 object-cover" /><span className="absolute inset-0 grid place-items-center bg-black/60 opacity-0 transition group-hover:opacity-100"><Play size={16} fill="currentColor" /></span></button>
                    <div className="min-w-0"><div className="flex items-center gap-2"><p className="truncate text-sm font-extrabold">{song.title}</p>{owned && <span className="rounded bg-[#d9ff55]/10 px-1.5 py-0.5 text-[8px] font-black text-[#d9ff55]">YOURS</span>}</div><p className="mt-1 truncate text-xs text-[#817986]">{song.artist} · {song.album}</p></div>
                    <div className="hidden items-center gap-2 md:flex"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: song.color || "#8373ff" }} /><span className="text-xs font-semibold capitalize text-[#817986]">{song.mood || "focus"} · {song.energy || 50}%</span></div>
                    <span className="hidden font-mono text-xs text-[#716a75] md:block">{formatTime(song.duration)}</span>
                    <div className="flex items-center justify-end gap-1">
                      {owned && <Link to={`/edit-song/${song.id}`} className="rounded-lg p-2 text-[#716a75] transition hover:bg-white/[0.06] hover:text-white" aria-label={`Edit ${song.title}`} title="Edit"><Edit3 size={16} /></Link>}
                      {owned && <button onClick={() => void handleDelete(song)} className="rounded-lg p-2 text-[#716a75] transition hover:bg-[#ff6b87]/10 hover:text-[#ff8fa5]" aria-label={`Delete ${song.title}`} title="Delete"><Trash2 size={16} /></button>}
                      <MoreHorizontal size={17} className="hidden text-[#4f4952]" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
