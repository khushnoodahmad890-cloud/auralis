import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Activity,
  AudioLines,
  Check,
  Pause,
  Play,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  TimerReset,
} from "lucide-react";
import { demoSongs, moodCopy } from "../data/catalog";
import { getSongs } from "../services/songService";
import type { Mood, Song } from "../types/song";
import { usePlayer } from "../context/PlayerContext";
import { useToast } from "../context/ToastContext";

const moods = Object.keys(moodCopy) as Mood[];
const sessionLengths = [12, 25, 45];

function formatClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

export default function Flow() {
  const [searchParams] = useSearchParams();
  const { playQueue, currentSong, isPlaying, togglePlay } = usePlayer();
  const { showToast } = useToast();
  const [catalog, setCatalog] = useState<Song[]>(demoSongs);
  const [mood, setMood] = useState<Mood>(() => {
    const requestedMood = searchParams.get("mood");
    return moods.includes(requestedMood as Mood) ? (requestedMood as Mood) : "focus";
  });
  const [intensity, setIntensity] = useState(58);
  const [minutes, setMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(minutes * 60);
  const [sessionActive, setSessionActive] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    void getSongs().then(setCatalog);
  }, []);

  useEffect(() => {
    if (!hasStarted) setSecondsLeft(minutes * 60);
  }, [hasStarted, minutes]);

  useEffect(() => {
    if (!sessionActive) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          setSessionActive(false);
          showToast("Flow complete. Take the quiet with you.");
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sessionActive, showToast]);

  const sequence = useMemo(() => {
    return [...catalog]
      .sort((a, b) => {
        const aMood = a.mood === mood ? 0 : 100;
        const bMood = b.mood === mood ? 0 : 100;
        return aMood + Math.abs((a.energy ?? 50) - intensity) - (bMood + Math.abs((b.energy ?? 50) - intensity));
      })
      .slice(0, Math.min(6, catalog.length));
  }, [catalog, intensity, mood]);

  const totalDuration = sequence.reduce((total, song) => total + song.duration, 0);
  const progress = hasStarted ? 1 - secondsLeft / (minutes * 60) : 0;
  const circumference = 2 * Math.PI * 112;

  function startSession() {
    if (sequence.length === 0) return;
    playQueue(sequence);
    setSecondsLeft(minutes * 60);
    setHasStarted(true);
    setSessionActive(true);
    showToast(`${moodCopy[mood].label} flow started — ${minutes} minutes.`);
  }

  function toggleSession() {
    if (!hasStarted) {
      startSession();
      return;
    }
    setSessionActive((current) => !current);
    if (currentSong && isPlaying === sessionActive) void togglePlay();
  }

  function resetSession() {
    setSessionActive(false);
    setHasStarted(false);
    setSecondsLeft(minutes * 60);
  }

  return (
    <div className="mx-auto max-w-[1480px] space-y-8 pb-4">
      <header className="flex flex-col justify-between gap-5 border-b border-white/[0.08] pb-7 lg:flex-row lg:items-end">
        <div>
          <p className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-[#d9ff55]">
            <Sparkles size={14} /> Auralis experiment 01
          </p>
          <h1 className="text-4xl font-extrabold tracking-[-0.045em] sm:text-5xl">Design your listening state.</h1>
          <p className="mt-3 max-w-2xl leading-7 text-[#9d95a2]">
            Flow builds an adaptive sequence from your mood, desired energy, and available time—then keeps the music moving without breaking your attention.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#7f7784]">
          <span className="h-2 w-2 rounded-full bg-[#71d6c7]" /> Adaptive engine online
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
        <section className="auralis-grid relative min-h-[570px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141117] p-5 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#756d79]">Sonic compass</p>
              <p className="mt-1 text-sm text-[#aaa2af]">Choose the state you want to move toward.</p>
            </div>
            <AudioLines className="text-[#d9ff55]" size={24} />
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            {moods.map((item) => {
              const selected = mood === item;
              const details = moodCopy[item];
              return (
                <button
                  key={item}
                  onClick={() => setMood(item)}
                  className={`relative min-h-28 rounded-xl border p-4 text-left transition hover:-translate-y-0.5 ${
                    selected ? "border-white/30 bg-white/[0.08]" : "border-white/[0.07] bg-[#0f0d11]/80 hover:border-white/20"
                  }`}
                >
                  <span className="mb-6 block h-2 w-10 rounded-full" style={{ backgroundColor: details.color }} />
                  <span className="block text-lg font-extrabold">{details.label}</span>
                  <span className="mt-1 block text-xs text-[#918895]">{details.description}</span>
                  {selected && <Check size={17} className="absolute right-4 top-4 text-[#d9ff55]" />}
                </button>
              );
            })}
          </div>

          <div className="mt-8 border-t border-white/[0.08] pt-7">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-bold"><Activity size={17} className="text-[#ff6b87]" /> Desired energy</span>
              <span className="font-mono text-sm font-bold text-[#d9ff55]">{intensity}%</span>
            </div>
            <input
              type="range"
              min={15}
              max={95}
              value={intensity}
              onChange={(event) => setIntensity(Number(event.target.value))}
              className="w-full cursor-pointer"
              aria-label="Desired energy"
            />
            <div className="mt-2 flex justify-between text-[10px] font-bold uppercase tracking-[0.16em] text-[#605963]">
              <span>Still</span><span>Driven</span>
            </div>
          </div>
        </section>

        <aside className="flex flex-col rounded-2xl border border-white/[0.08] bg-[#17131a] p-6 sm:p-7">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#756d79]">Your ritual</p>
              <h2 className="mt-1 text-xl font-extrabold">{moodCopy[mood].label} · {minutes} min</h2>
            </div>
            <SlidersHorizontal size={20} className="text-[#8373ff]" />
          </div>

          <div className="relative mx-auto my-8 grid h-64 w-64 place-items-center">
            <svg className="absolute inset-0 -rotate-90" viewBox="0 0 256 256" aria-hidden="true">
              <circle cx="128" cy="128" r="112" fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="8" />
              <circle
                cx="128"
                cy="128"
                r="112"
                fill="none"
                stroke={moodCopy[mood].color}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - progress)}
                className="transition-all duration-500"
              />
            </svg>
            <div className="relative text-center">
              <span className="block font-mono text-5xl font-extrabold tracking-[-0.06em]">{formatClock(secondsLeft)}</span>
              <span className="mt-2 block text-xs font-bold uppercase tracking-[0.18em] text-[#756d79]">
                {sessionActive ? "In flow" : hasStarted ? "Paused" : "Ready"}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2" aria-label="Session length">
            {sessionLengths.map((length) => (
              <button
                key={length}
                onClick={() => {
                  setMinutes(length);
                  setHasStarted(false);
                  setSessionActive(false);
                }}
                className={`rounded-lg border py-2.5 text-sm font-bold transition ${
                  minutes === length ? "border-[#d9ff55] bg-[#d9ff55] text-[#111014]" : "border-white/10 text-[#928a97] hover:border-white/25 hover:text-white"
                }`}
              >
                {length}m
              </button>
            ))}
          </div>

          <div className="mt-5 flex gap-2">
            <button onClick={toggleSession} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#f5f1e8] px-4 py-3.5 font-extrabold text-[#111014] transition hover:bg-[#d9ff55]">
              {sessionActive ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
              {sessionActive ? "Pause flow" : hasStarted ? "Resume flow" : "Start flow"}
            </button>
            <button onClick={resetSession} className="rounded-xl border border-white/10 p-3.5 text-[#8f8794] transition hover:border-white/25 hover:text-white" aria-label="Reset session" title="Reset session">
              <TimerReset size={19} />
            </button>
          </div>
        </aside>
      </div>

      <section className="border-t border-white/[0.08] pt-7">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#756d79]">Adaptive sequence</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.03em]">Built for this moment</h2>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#7c7480]">
            <RefreshCw size={14} /> {Math.ceil(totalDuration / 60)} min loop · reshaped live
          </div>
        </div>

        <div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
          {sequence.map((song, index) => (
            <button key={song.id} onClick={() => playQueue(sequence, index)} className="group grid w-full grid-cols-[36px_48px_1fr_auto] items-center gap-3 px-2 py-3 text-left transition hover:bg-white/[0.035] sm:grid-cols-[44px_54px_1fr_100px_100px] sm:px-4">
              <span className="font-mono text-xs text-[#655e69] group-hover:text-[#d9ff55]">{String(index + 1).padStart(2, "0")}</span>
              <img src={song.cover} alt="" className="h-12 w-12 rounded-lg object-cover sm:h-14 sm:w-14" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-extrabold">{song.title}</span>
                <span className="mt-1 block truncate text-xs text-[#88808d]">{song.artist}</span>
              </span>
              <span className="hidden text-xs font-semibold capitalize text-[#817986] sm:block">{song.mood}</span>
              <span className="text-right font-mono text-xs text-[#817986]">{song.energy}%</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
