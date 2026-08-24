import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  AudioLines,
  Check,
  ChevronLeft,
  FileAudio,
  ImagePlus,
  Info,
  Link2,
  Loader2,
  Music2,
  Play,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { moodCopy } from "../data/catalog";
import { addLocalSong, addSong, uploadMusicFiles } from "../services/songService";
import type { Mood, Song } from "../types/song";

const moods = Object.keys(moodCopy) as Mood[];
const defaultCover = "/covers/night-bloom.svg";

type SongDraft = Omit<Song, "id" | "created_at">;

function fileSize(bytes: number) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB`;
}

function readAudioDuration(url: string): Promise<number> {
  return new Promise((resolve) => {
    const audio = new Audio();
    audio.preload = "metadata";
    audio.onloadedmetadata = () => resolve(Number.isFinite(audio.duration) ? Math.round(audio.duration) : 0);
    audio.onerror = () => resolve(0);
    audio.src = url;
  });
}

export default function AddSong() {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const { showToast } = useToast();
  const [source, setSource] = useState<"file" | "url">("file");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("Publishing track…");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [audioPreview, setAudioPreview] = useState("");
  const [coverPreview, setCoverPreview] = useState("");
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [form, setForm] = useState({
    title: "",
    artist: user?.username || "",
    album: "Single",
    duration: 0,
    cover: "",
    audio: "",
    lyrics: "",
    mood: "focus" as Mood,
    energy: 55,
  });

  function updateField(name: string, value: string | number) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleAudioFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("audio/")) {
      showToast("Choose an audio file", "error");
      return;
    }
    if (file.size > 30 * 1024 * 1024) {
      showToast("Audio files must be smaller than 30 MB", "error");
      return;
    }
    if (audioPreview.startsWith("blob:")) URL.revokeObjectURL(audioPreview);
    const preview = URL.createObjectURL(file);
    setAudioFile(file);
    setAudioPreview(preview);
    const duration = await readAudioDuration(preview);
    setForm((current) => ({
      ...current,
      duration: duration || current.duration,
      title: current.title || file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
    }));
  }

  function handleCoverFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      showToast("Cover art must be JPG, PNG, or WebP", "error");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      showToast("Cover art must be smaller than 8 MB", "error");
      return;
    }
    if (coverPreview.startsWith("blob:")) URL.revokeObjectURL(coverPreview);
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const audio = source === "file" ? audioPreview : form.audio.trim();
    const cover = source === "file" ? coverPreview || defaultCover : form.cover.trim() || defaultCover;

    if (!audio || (source === "file" && !audioFile)) {
      showToast("Choose an audio file before publishing", "error");
      return;
    }
    if (!form.duration || form.duration <= 0) {
      showToast("Add a valid track duration", "error");
      return;
    }
    if (!rightsConfirmed) {
      showToast("Confirm that you have permission to publish this audio", "error");
      return;
    }

    setLoading(true);
    try {
      let uploadedAudio = audio;
      let uploadedCover = cover;
      let sessionOnly = source === "file";

      if (!user?.isGuest && token && source === "file" && audioFile) {
        setStatus("Uploading audio and artwork…");
        try {
          const uploaded = await uploadMusicFiles(audioFile, coverFile || undefined);
          uploadedAudio = uploaded.audio;
          uploadedCover = uploaded.cover || defaultCover;
          sessionOnly = false;
        } catch {
          showToast("Upload server unavailable — keeping this track in your session", "info");
        }
      }

      const payload: SongDraft = {
        title: form.title.trim(),
        artist: form.artist.trim(),
        album: form.album.trim(),
        duration: Number(form.duration),
        cover: uploadedCover,
        audio: uploadedAudio,
        lyrics: form.lyrics.trim() || undefined,
        mood: form.mood,
        energy: form.energy,
        color: moodCopy[form.mood].color,
      };

      setStatus("Adding sonic metadata…");
      if (user?.isGuest || !token || (source === "file" && sessionOnly)) {
        addLocalSong(payload, sessionOnly);
      } else {
        try {
          await addSong(payload);
        } catch {
          addLocalSong(payload, sessionOnly);
          showToast("API unavailable — added to this listening session", "info");
        }
      }

      showToast(`“${payload.title}” is now in your library`);
      navigate("/admin");
    } catch (error: any) {
      showToast(error.response?.data?.message || "Could not publish this track", "error");
    } finally {
      setLoading(false);
      setStatus("Publishing track…");
    }
  }

  const inputClass = "w-full rounded-xl border border-white/10 bg-[#0f0d11] px-4 py-3 text-sm outline-none transition placeholder:text-[#5e5762] focus:border-[#d9ff55] focus:ring-2 focus:ring-[#d9ff55]/10";

  return (
    <div className="mx-auto max-w-[1320px] space-y-7 pb-4">
      <header className="flex flex-col justify-between gap-5 border-b border-white/[0.08] pb-7 sm:flex-row sm:items-end">
        <div>
          <Link to="/admin" className="mb-4 flex items-center gap-2 text-xs font-bold text-[#817986] transition hover:text-white"><ChevronLeft size={15} /> Back to studio</Link>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#d9ff55]"><Sparkles size={14} /> Creator studio</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.045em] sm:text-5xl">Add music to your signal.</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#978f9c]">Upload an original track, add its artwork and mood, then publish it into your Auralis catalog.</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#817986]"><span className="h-2 w-2 rounded-full bg-[#71d6c7]" /> {user?.isGuest ? "Guest · local session" : "Account storage connected"}</div>
      </header>

      <form onSubmit={handleSubmit} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-white/[0.08] bg-[#151217] p-5 sm:p-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#716a75]">01 · Source</p><h2 className="mt-1 text-xl font-extrabold">Choose your audio</h2></div>
              <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/[0.08] bg-[#0f0d11] p-1">
                <button type="button" onClick={() => setSource("file")} className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition ${source === "file" ? "bg-[#f5f1e8] text-[#111014]" : "text-[#817986] hover:text-white"}`}><Upload size={14} /> Upload</button>
                <button type="button" onClick={() => setSource("url")} className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition ${source === "url" ? "bg-[#f5f1e8] text-[#111014]" : "text-[#817986] hover:text-white"}`}><Link2 size={14} /> URL</button>
              </div>
            </div>

            {source === "file" ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_220px]">
                <div>
                  <input id="audio-file" type="file" accept="audio/mpeg,audio/wav,audio/ogg,audio/mp4,.mp3,.wav,.ogg,.m4a" onChange={handleAudioFile} className="sr-only" />
                  <label htmlFor="audio-file" className={`flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center transition ${audioFile ? "border-[#d9ff55]/50 bg-[#d9ff55]/[0.04]" : "border-white/15 hover:border-[#d9ff55]/45 hover:bg-white/[0.02]"}`}>
                    <span className={`grid h-12 w-12 place-items-center rounded-xl ${audioFile ? "bg-[#d9ff55] text-[#111014]" : "bg-white/[0.06] text-[#8d8592]"}`}><FileAudio size={22} /></span>
                    <span className="mt-4 max-w-full truncate text-sm font-extrabold">{audioFile ? audioFile.name : "Choose an audio file"}</span>
                    <span className="mt-1 text-xs text-[#716a75]">{audioFile ? `${fileSize(audioFile.size)} · ${form.duration || 0}s` : "MP3, WAV, OGG, or M4A · up to 30 MB"}</span>
                  </label>
                  {audioPreview && <audio controls src={audioPreview} className="mt-3 h-10 w-full" />}
                </div>

                <div>
                  <input id="cover-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleCoverFile} className="sr-only" />
                  <label htmlFor="cover-file" className="group relative flex aspect-square cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-white/15 bg-[#0f0d11] transition hover:border-[#ff6b87]/50">
                    {coverPreview ? <img src={coverPreview} alt="Cover preview" className="h-full w-full object-cover" /> : <span className="text-center"><ImagePlus size={25} className="mx-auto text-[#817986]" /><span className="mt-2 block text-xs font-bold text-[#817986]">Add cover art</span><span className="mt-1 block text-[10px] text-[#5f5863]">Square works best</span></span>}
                    {coverPreview && <span className="absolute inset-0 grid place-items-center bg-black/65 text-xs font-bold opacity-0 transition group-hover:opacity-100">Replace artwork</span>}
                  </label>
                </div>
              </div>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <label className="block"><span className="mb-2 block text-xs font-bold text-[#aaa2af]">Audio URL</span><input type="url" value={form.audio} onChange={(event) => updateField("audio", event.target.value)} placeholder="https://example.com/track.mp3" className={inputClass} /></label>
                <label className="block"><span className="mb-2 block text-xs font-bold text-[#aaa2af]">Cover image URL <span className="text-[#655e69]">optional</span></span><input type="url" value={form.cover} onChange={(event) => updateField("cover", event.target.value)} placeholder="https://example.com/cover.jpg" className={inputClass} /></label>
                {form.audio && <audio controls src={form.audio} className="h-10 w-full sm:col-span-2" />}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-white/[0.08] bg-[#151217] p-5 sm:p-7">
            <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#716a75]">02 · Metadata</p><h2 className="mt-1 text-xl font-extrabold">Tell us about the track</h2></div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="mb-2 block text-xs font-bold text-[#aaa2af]">Track title</span><input value={form.title} onChange={(event) => updateField("title", event.target.value)} placeholder="Name your track" required className={inputClass} /></label>
              <label className="block"><span className="mb-2 block text-xs font-bold text-[#aaa2af]">Artist</span><input value={form.artist} onChange={(event) => updateField("artist", event.target.value)} placeholder="Artist name" required className={inputClass} /></label>
              <label className="block"><span className="mb-2 block text-xs font-bold text-[#aaa2af]">Album or release</span><input value={form.album} onChange={(event) => updateField("album", event.target.value)} placeholder="Single" required className={inputClass} /></label>
              <label className="block"><span className="mb-2 block text-xs font-bold text-[#aaa2af]">Duration in seconds</span><input type="number" min={1} value={form.duration || ""} onChange={(event) => updateField("duration", Number(event.target.value))} placeholder="Detected from audio" required className={inputClass} /></label>
            </div>
            <label className="mt-4 block"><span className="mb-2 flex items-center justify-between text-xs font-bold text-[#aaa2af]"><span>Lyrics <span className="text-[#655e69]">optional</span></span><span className="font-mono text-[#5f5863]">{form.lyrics.length} characters</span></span><textarea value={form.lyrics} onChange={(event) => updateField("lyrics", event.target.value)} rows={6} placeholder="Paste lyrics here. Line breaks will be preserved in Now Playing." className={`${inputClass} resize-y leading-6`} /></label>
          </section>

          <section className="rounded-2xl border border-white/[0.08] bg-[#151217] p-5 sm:p-7">
            <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#716a75]">03 · Sonic profile</p><h2 className="mt-1 text-xl font-extrabold">How should this track feel?</h2></div>
            <div className="mt-6 grid gap-2 sm:grid-cols-4">
              {moods.map((mood) => (
                <button key={mood} type="button" onClick={() => updateField("mood", mood)} className={`relative rounded-xl border p-4 text-left transition ${form.mood === mood ? "border-white/30 bg-white/[0.07]" : "border-white/[0.08] hover:border-white/20"}`}>
                  <span className="mb-5 block h-2 w-9 rounded-full" style={{ backgroundColor: moodCopy[mood].color }} />
                  <span className="block text-sm font-extrabold">{moodCopy[mood].label}</span>
                  {form.mood === mood && <Check size={15} className="absolute right-3 top-3 text-[#d9ff55]" />}
                </button>
              ))}
            </div>
            <div className="mt-6"><div className="mb-3 flex items-center justify-between"><span className="flex items-center gap-2 text-sm font-bold"><AudioLines size={16} className="text-[#ff6b87]" /> Energy level</span><span className="font-mono text-sm font-bold text-[#d9ff55]">{form.energy}%</span></div><input type="range" min={0} max={100} value={form.energy} onChange={(event) => updateField("energy", Number(event.target.value))} className="w-full" /></div>
          </section>
        </div>

        <aside className="space-y-5 xl:sticky xl:top-0 xl:self-start">
          <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#151217]">
            <div className="aspect-square bg-[#0f0d11]">
              <img src={coverPreview || form.cover || defaultCover} alt="Release artwork preview" className="h-full w-full object-cover" onError={(event) => { event.currentTarget.src = defaultCover; }} />
            </div>
            <div className="p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#716a75]">Release preview</p>
              <h2 className="mt-2 truncate text-xl font-extrabold">{form.title || "Untitled track"}</h2>
              <p className="mt-1 truncate text-sm text-[#8d8592]">{form.artist || "Unknown artist"} · {form.album || "Single"}</p>
              <div className="mt-4 flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: moodCopy[form.mood].color }} /><span className="text-xs font-bold capitalize text-[#817986]">{form.mood} · {form.energy}% energy</span><Play size={15} className="ml-auto text-[#d9ff55]" fill="currentColor" /></div>
            </div>
          </section>

          {user?.isGuest && <div className="flex gap-3 rounded-xl border border-[#d9ff55]/15 bg-[#d9ff55]/5 p-4"><Info size={17} className="mt-0.5 shrink-0 text-[#d9ff55]" /><p className="text-xs leading-5 text-[#9b93a0]">File uploads in guest mode last for this browser session. Use URLs or create an account for persistent storage.</p></div>}

          <section className="rounded-2xl border border-white/[0.08] bg-[#151217] p-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#716a75]">Publishing checklist</p>
            <ul className="mt-4 space-y-3 text-xs text-[#918996]">
              <li className="flex items-center gap-2"><Check size={14} className={audioPreview || form.audio ? "text-[#71d6c7]" : "text-[#5f5863]"} /> Audio source added</li>
              <li className="flex items-center gap-2"><Check size={14} className={form.title && form.artist ? "text-[#71d6c7]" : "text-[#5f5863]"} /> Title and artist complete</li>
              <li className="flex items-center gap-2"><Check size={14} className={form.duration > 0 ? "text-[#71d6c7]" : "text-[#5f5863]"} /> Duration confirmed</li>
              <li className="flex items-center gap-2"><Check size={14} className={rightsConfirmed ? "text-[#71d6c7]" : "text-[#5f5863]"} /> Publishing rights confirmed</li>
            </ul>
            <label className="mt-5 flex cursor-pointer items-start gap-3 border-t border-white/[0.07] pt-4"><input type="checkbox" checked={rightsConfirmed} onChange={(event) => setRightsConfirmed(event.target.checked)} className="mt-0.5 h-4 w-4 accent-[#d9ff55]" /><span className="text-xs leading-5 text-[#8d8592]">I own this audio or have permission to publish it.</span></label>
            <button type="submit" disabled={loading} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#d9ff55] px-5 py-3.5 text-sm font-extrabold text-[#111014] transition hover:bg-[#e7ff8c] disabled:cursor-wait disabled:opacity-50">{loading ? <Loader2 size={17} className="animate-spin" /> : <Music2 size={17} />}{loading ? status : "Publish track"}</button>
            <button type="button" onClick={() => navigate("/admin")} disabled={loading} className="mt-2 w-full rounded-xl border border-white/10 px-5 py-3 text-xs font-bold text-[#817986] transition hover:border-white/20 hover:text-white"><X size={14} className="mr-1 inline" /> Cancel</button>
          </section>
        </aside>
      </form>
    </div>
  );
}
