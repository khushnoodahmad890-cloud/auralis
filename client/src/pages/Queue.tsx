import { useState, type DragEvent, type MouseEvent } from "react";
import { Clock3, GripVertical, ListMusic, Play, Radio, Trash2, X } from "lucide-react";
import { Link } from "react-router-dom";
import { usePlayer } from "../context/PlayerContext";
import { useToast } from "../context/ToastContext";

function formatTime(seconds = 0) {
  return `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60).toString().padStart(2, "0")}`;
}

export default function Queue() {
  const { currentSong, queue, queueIndex, playQueue, reorderQueue, removeFromQueue, clearQueue } = usePlayer();
  const { showToast } = useToast();
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const upcoming = queue.slice(queueIndex + 1);
  const upcomingDuration = upcoming.reduce((total, song) => total + song.duration, 0);

  function queueIndexFromUpcoming(index: number) {
    return queueIndex + 1 + index;
  }

  function handleDrop(index: number) {
    if (draggedIndex !== null && draggedIndex !== index) reorderQueue(queueIndexFromUpcoming(draggedIndex), queueIndexFromUpcoming(index));
    setDraggedIndex(null);
    setDragOverIndex(null);
  }

  function handleRemove(event: MouseEvent, index: number, title: string) {
    event.stopPropagation();
    removeFromQueue(queueIndexFromUpcoming(index));
    showToast(`Removed “${title}” from the queue.`, "info");
  }

  return (
    <div className="mx-auto max-w-[1250px] space-y-8 pb-4">
      <header className="flex flex-col justify-between gap-5 border-b border-white/[0.08] pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#d9ff55]"><Radio size={14} /> Listening sequence</p>
          <h1 className="text-4xl font-extrabold tracking-[-0.045em] sm:text-5xl">Your queue</h1>
          <p className="mt-2 text-sm text-[#918996]">Drag upcoming tracks to reshape what happens next.</p>
        </div>
        {upcoming.length > 0 && <button onClick={clearQueue} className="flex items-center gap-2 text-xs font-bold text-[#817986] transition hover:text-[#ff8fa5]"><Trash2 size={15} /> Clear upcoming</button>}
      </header>

      <section className="grid border-y border-white/[0.08] sm:grid-cols-3">
        <div className="border-b border-white/[0.08] px-3 py-5 sm:border-b-0 sm:border-r sm:px-6"><p className="text-xs text-[#77707c]">Playing now</p><p className="mt-1 text-2xl font-extrabold">{currentSong ? "1 track" : "Quiet"}</p></div>
        <div className="border-b border-white/[0.08] px-3 py-5 sm:border-b-0 sm:border-r sm:px-6"><p className="text-xs text-[#77707c]">Coming up</p><p className="mt-1 text-2xl font-extrabold">{upcoming.length} tracks</p></div>
        <div className="px-3 py-5 sm:px-6"><p className="text-xs text-[#77707c]">Time ahead</p><p className="mt-1 text-2xl font-extrabold">~{Math.ceil(upcomingDuration / 60)} min</p></div>
      </section>

      {currentSong && (
        <section className="relative overflow-hidden rounded-2xl border border-white/[0.09] bg-[#17131a] p-5 sm:p-7">
          <div className="absolute inset-y-0 left-0 w-1" style={{ backgroundColor: currentSong.color || "#d9ff55" }} />
          <div className="flex items-center gap-5">
            <img src={currentSong.cover} alt="" className="h-20 w-20 rounded-xl object-cover sm:h-24 sm:w-24" />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#d9ff55]">Now playing</p>
              <h2 className="mt-2 truncate text-2xl font-extrabold sm:text-3xl">{currentSong.title}</h2>
              <p className="mt-1 truncate text-sm text-[#918996]">{currentSong.artist}</p>
            </div>
            <div className="hidden items-center gap-2 font-mono text-xs text-[#716a75] sm:flex"><Clock3 size={15} /> {formatTime(currentSong.duration)}</div>
          </div>
        </section>
      )}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#716a75]">Next in line</p><h2 className="mt-1 text-2xl font-extrabold">Up next</h2></div>
          {upcoming.length > 1 && <p className="hidden items-center gap-1 text-xs text-[#6d6671] sm:flex"><GripVertical size={14} /> drag to reorder</p>}
        </div>

        {upcoming.length === 0 ? (
          <div className="border-y border-dashed border-white/10 py-14 text-center">
            <ListMusic size={36} className="mx-auto text-[#5f5863]" />
            <h3 className="mt-4 text-xl font-extrabold">The queue is open.</h3>
            <p className="mt-2 text-sm text-[#817986]">Add a track or let Flow build the next sequence.</p>
            <Link to="/flow" className="mt-5 inline-block text-sm font-extrabold text-[#d9ff55]">Build a Flow →</Link>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06] border-y border-white/[0.07]">
            {upcoming.map((song, index) => (
              <div
                key={`${song.id}-${index}`}
                draggable
                onDragStart={() => setDraggedIndex(index)}
                onDragOver={(event: DragEvent) => { event.preventDefault(); setDragOverIndex(index); }}
                onDragLeave={() => setDragOverIndex(null)}
                onDrop={() => handleDrop(index)}
                onDragEnd={() => { setDraggedIndex(null); setDragOverIndex(null); }}
                onClick={() => playQueue(queue, queueIndexFromUpcoming(index))}
                className={`group grid cursor-pointer grid-cols-[32px_48px_minmax(0,1fr)_36px] items-center gap-3 px-1 py-3 transition sm:grid-cols-[28px_34px_54px_minmax(0,1fr)_70px_38px] sm:px-3 ${draggedIndex === index ? "opacity-40" : "hover:bg-white/[0.03]"} ${dragOverIndex === index && draggedIndex !== index ? "drag-over" : ""}`}
              >
                <span className="hidden cursor-grab text-[#554f59] sm:block"><GripVertical size={17} /></span>
                <span className="font-mono text-xs text-[#625b67]">{String(index + 1).padStart(2, "0")}</span>
                <img src={song.cover} alt="" className="h-12 w-12 rounded-lg object-cover sm:h-[54px] sm:w-[54px]" />
                <span className="min-w-0"><span className="block truncate text-sm font-extrabold">{song.title}</span><span className="mt-1 block truncate text-xs text-[#817986]">{song.artist}</span></span>
                <span className="hidden items-center gap-2 font-mono text-xs text-[#625b67] sm:flex"><Play size={13} className="opacity-0 group-hover:opacity-100" fill="currentColor" /> {formatTime(song.duration)}</span>
                <button onClick={(event) => handleRemove(event, index, song.title)} className="grid h-8 w-8 place-items-center rounded-lg text-[#625b67] transition hover:bg-[#ff6b87]/10 hover:text-[#ff8fa5]" aria-label={`Remove ${song.title}`}><X size={16} /></button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
