import { useEffect, useState } from "react";
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Crown,
  LogOut,
  Search,
  Sparkles,
  Upload,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Topbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [showUpdates, setShowUpdates] = useState(false);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        navigate("/search");
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [navigate]);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="relative z-40 flex h-16 shrink-0 items-center justify-between border-b border-white/[0.07] bg-[#0f0c11]/95 px-3 backdrop-blur-xl sm:px-5 lg:px-7">
      <div className="flex min-w-0 items-center gap-2">
        <div className="hidden items-center gap-1 sm:flex">
          <button onClick={() => navigate(-1)} className="rounded-lg p-2 text-[#8e8693] transition hover:bg-white/[0.06] hover:text-white" aria-label="Go back" title="Back">
            <ChevronLeft size={20} />
          </button>
          <button onClick={() => navigate(1)} className="rounded-lg p-2 text-[#8e8693] transition hover:bg-white/[0.06] hover:text-white" aria-label="Go forward" title="Forward">
            <ChevronRight size={20} />
          </button>
        </div>

        <button
          onClick={() => navigate("/search")}
          className="flex min-w-0 items-center gap-3 rounded-xl border border-white/[0.08] bg-[#18151b] px-3 py-2 text-left text-sm text-[#8f8794] transition hover:border-white/[0.16] sm:ml-2 sm:w-72"
        >
          <Search size={17} className="shrink-0" />
          <span className="truncate">Search artists, tracks, moods…</span>
          <kbd className="ml-auto hidden rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-[#77707b] sm:inline">⌘K</kbd>
        </button>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          onClick={() => navigate("/add-song")}
          className="flex items-center gap-2 rounded-lg border border-white/10 px-2.5 py-2 text-xs font-bold text-[#aaa2af] transition hover:border-[#d9ff55]/40 hover:text-[#d9ff55] sm:px-3"
          title="Upload music"
        >
          <Upload size={15} /> <span className="hidden sm:inline">Add music</span>
        </button>

        <button
          onClick={() => navigate("/premium")}
          className="hidden items-center gap-2 rounded-lg border border-[#d9ff55]/30 px-3 py-2 text-xs font-bold text-[#d9ff55] transition hover:bg-[#d9ff55] hover:text-[#111014] lg:flex"
        >
          <Crown size={15} /> Upgrade
        </button>

        <div className="relative">
          <button
            onClick={() => setShowUpdates((current) => !current)}
            className="relative rounded-lg p-2.5 text-[#a49ca9] transition hover:bg-white/[0.06] hover:text-white"
            aria-label="Notifications"
            aria-expanded={showUpdates}
          >
            <Bell size={18} />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#ff6b87]" />
          </button>
          {showUpdates && (
            <div className="absolute right-0 top-12 w-72 rounded-xl border border-white/10 bg-[#1a161d] p-4 shadow-2xl shadow-black/50">
              <div className="flex gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#d9ff55] text-[#111014]"><Sparkles size={17} /></span>
                <div>
                  <p className="text-sm font-bold">Flow Sessions are here</p>
                  <p className="mt-1 text-xs leading-5 text-[#918996]">Build an adaptive listening ritual around your mood and energy.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <button onClick={() => navigate("/profile")} className="flex items-center gap-2 rounded-lg p-1.5 pr-2.5 transition hover:bg-white/[0.06]" title="View profile">
          <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#8373ff] text-xs font-extrabold text-white">
            {user?.avatar ? <img src={user.avatar} alt="" className="h-full w-full object-cover" /> : user?.username?.charAt(0).toUpperCase() || "L"}
          </span>
          <span className="hidden max-w-24 truncate text-xs font-bold sm:block">{user?.username || "Listener"}</span>
        </button>

        <button onClick={handleLogout} className="rounded-lg p-2.5 text-[#776f7b] transition hover:bg-[#ff6b87]/10 hover:text-[#ff8ca2]" aria-label="Sign out" title="Sign out">
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}
