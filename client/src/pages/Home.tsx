import { useEffect, useMemo, useState } from "react";
import { ArrowRight, AudioLines, Clock3, Headphones, Play, Radio, Sparkles, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import heroArtwork from "../assets/auralis-hero.jpg";
import SongRow from "../components/SongRow";
import { useAuth } from "../context/AuthContext";
import { useHistory } from "../context/HistoryContext";
import { usePlayer } from "../context/PlayerContext";
import { demoSongs, moodCopy } from "../data/catalog";
import { getSongs } from "../services/songService";
import type { Mood, Song } from "../types/song";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function Home() {
  const { user } = useAuth();
  const { history } = useHistory();
  const { playQueue, currentSong, togglePlay, isPlaying } = usePlayer();
  const [songs, setSongs] = useState<Song[]>(demoSongs);

  useEffect(() => {
    void getSongs().then(setSongs);
  }, []);

  const dailySignal = songs.slice(0, 5);
  const topArtist = useMemo(() => {
    const counts = history.reduce<Record<string, number>>((all, song) => {
      all[song.artist] = (all[song.artist] || 0) + 1;
      return all;
    }, {});
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "Still discovering";
  }, [history]);

  function playDailySignal() {
    playQueue(dailySignal);
  }

  function resume() {
    if (currentSong) void togglePlay();
    else playDailySignal();
  }

  return (
    <div className="mx-auto max-w-[1500px] space-y-10 pb-3">
      <section className="relative min-h-[360px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1b1420] sm:min-h-[410px]">
        <img src={heroArtwork} alt="Abstract chrome sound sculpture" className="absolute inset-0 h-full w-full object-cover object-center sm:object-[65%_center]" />
        <div className="absolute inset-y-0 left-0 w-full bg-[#100c13]/88 sm:w-[68%] lg:w-[58%]" />
        <div className="relative z-10 flex min-h-[360px] max-w-3xl flex-col justify-center p-6 sm:min-h-[410px] sm:p-10 lg:p-14">
          <p className="mb-5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.22em] text-[#d9ff55]">
            <Radio size={14} /> {getGreeting()}, {user?.username || "Listener"}
          </p>
          <h1 className="max-w-2xl text-balance text-4xl font-extrabold leading-[1.02] tracking-[-0.05em] sm:text-6xl lg:text-7xl">
            Find the sound your day needs.
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-[#b1a9b6] sm:text-base">
            Auralis turns your mood, energy, and time into a listening experience that moves with you.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={playDailySignal} className="flex items-center gap-2 rounded-xl bg-[#d9ff55] px-5 py-3.5 text-sm font-extrabold text-[#111014] transition hover:bg-[#e7ff8d]">
              <Play size={17} fill="currentColor" /> Play daily signal
            </button>
            <Link to="/flow" className="flex items-center gap-2 rounded-xl border border-white/20 bg-black/20 px-5 py-3.5 text-sm font-extrabold backdrop-blur-sm transition hover:border-white/40 hover:bg-black/35">
              <AudioLines size={17} /> Build a flow
            </Link>
          </div>
        </div>
        <div className="absolute bottom-5 right-5 hidden items-center gap-3 rounded-xl border border-white/10 bg-[#110e14]/80 px-4 py-3 backdrop-blur-lg md:flex">
          <span className="flex h-7 items-end gap-1" aria-hidden="true">
            {[40, 80, 55, 100, 62].map((height, index) => <span key={index} className="equalizer-bar w-1 rounded-full bg-[#d9ff55]" style={{ height: `${height}%`, animationDelay: `${index * 0.1}s` }} />)}
          </span>
          <span>
            <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#77707c]">Live signal</span>
            <span className="block text-xs font-bold text-[#eee9e1]">Made for right now</span>
          </span>
        </div>
      </section>

      <section className="grid border-y border-white/[0.08] sm:grid-cols-3">
        <div className="flex items-center gap-4 border-b border-white/[0.08] px-2 py-5 sm:border-b-0 sm:border-r sm:px-6">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#8373ff]/15 text-[#9d91ff]"><Clock3 size={19} /></span>
          <div><p className="text-2xl font-extrabold">{history.length}</p><p className="text-xs text-[#7f7784]">recent signals</p></div>
        </div>
        <div className="flex items-center gap-4 border-b border-white/[0.08] px-2 py-5 sm:border-b-0 sm:border-r sm:px-6">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#ff6b87]/15 text-[#ff8fa5]"><Headphones size={19} /></span>
          <div className="min-w-0"><p className="truncate text-base font-extrabold">{topArtist}</p><p className="text-xs text-[#7f7784]">your current orbit</p></div>
        </div>
        <button onClick={resume} className="flex items-center gap-4 px-2 py-5 text-left transition hover:bg-white/[0.03] sm:px-6">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#d9ff55]/15 text-[#d9ff55]"><Zap size={19} /></span>
          <div className="min-w-0"><p className="truncate text-base font-extrabold">{currentSong ? currentSong.title : "Daily signal"}</p><p className="text-xs text-[#7f7784]">{isPlaying ? "playing now" : currentSong ? "tap to resume" : "ready when you are"}</p></div>
        </button>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#716a75]">Sonic compass</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">Where do you want to go?</h2>
          </div>
          <Link to="/flow" className="hidden items-center gap-2 text-xs font-bold text-[#9b93a0] transition hover:text-[#d9ff55] sm:flex">Open Flow <ArrowRight size={15} /></Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {(Object.keys(moodCopy) as Mood[]).map((mood) => (
            <Link key={mood} to={`/flow?mood=${mood}`} className="group relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#151217] p-5 transition hover:-translate-y-0.5 hover:border-white/20">
              <span className="mb-9 block h-2 w-12 rounded-full" style={{ backgroundColor: moodCopy[mood].color }} />
              <h3 className="text-lg font-extrabold">{moodCopy[mood].label}</h3>
              <p className="mt-1 text-xs text-[#8d8592]">{moodCopy[mood].description}</p>
              <ArrowRight size={17} className="absolute right-5 top-5 text-[#625b67] transition group-hover:translate-x-1 group-hover:text-white" />
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <div className="mb-5 flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#716a75]">Curated today</p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.03em]">Your daily signal</h2>
            </div>
            <button onClick={playDailySignal} className="flex items-center gap-2 text-xs font-bold text-[#9b93a0] transition hover:text-[#d9ff55]"><Play size={14} fill="currentColor" /> Play all</button>
          </div>
          <div className="divide-y divide-white/[0.06] border-y border-white/[0.07]">
            {dailySignal.map((song) => <SongRow key={song.id} song={song} />)}
          </div>
        </div>

        <aside className="rounded-2xl border border-white/[0.08] bg-[#17131a] p-6">
          <Sparkles className="text-[#d9ff55]" size={22} />
          <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-[#77707c]">How it works</p>
          <h3 className="mt-2 text-2xl font-extrabold tracking-[-0.03em]">Your signal gets smarter as you listen.</h3>
          <p className="mt-4 text-sm leading-6 text-[#978f9c]">Likes, repeats, skips, and Flow choices gently shape the next sequence. No endless setup, just better timing.</p>
          <Link to="/flow" className="mt-7 flex items-center gap-2 text-sm font-extrabold text-[#d9ff55]">Try a listening ritual <ArrowRight size={16} /></Link>
        </aside>
      </section>

      <section>
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#716a75]">Listening trail</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.03em]">Recently played</h2>
        </div>
        {history.length > 0 ? (
          <div className="divide-y divide-white/[0.06] border-y border-white/[0.07]">
            {history.slice(0, 5).map((song) => <SongRow key={song.id} song={song} />)}
          </div>
        ) : (
          <div className="border-y border-dashed border-white/10 py-10 text-center text-sm text-[#7f7784]">Your listening trail will appear here.</div>
        )}
      </section>
    </div>
  );
}
