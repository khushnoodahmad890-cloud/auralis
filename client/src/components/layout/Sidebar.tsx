import {
  AudioLines,
  Compass,
  Disc3,
  FolderHeart,
  Headphones,
  Home,
  Library,
  ListMusic,
  Plus,
  Settings2,
  Sparkles,
  Upload,
} from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { usePlaylists } from "../../context/PlaylistContext";

const primaryNav = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/search", label: "Discover", icon: Compass },
  { to: "/flow", label: "Flow session", icon: AudioLines, badge: "NEW" },
  { to: "/library", label: "Your library", icon: Library },
];

const personalNav = [
  { to: "/queue", label: "Queue", icon: ListMusic },
  { to: "/playlists", label: "Playlists", icon: FolderHeart },
  { to: "/now-playing", label: "Now playing", icon: Disc3 },
  { to: "/add-song", label: "Upload music", icon: Upload },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const { playlists } = usePlaylists();

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
      isActive
        ? "bg-[#f5f1e8] text-[#111014]"
        : "text-[#9d95a2] hover:bg-white/[0.05] hover:text-[#f5f1e8]"
    }`;

  return (
    <aside className="hidden w-[260px] shrink-0 flex-col border-r border-white/[0.07] bg-[#0c0a0e] px-4 py-5 md:flex">
      <Link to="/" className="mb-8 flex items-center gap-3 px-2 text-sm font-extrabold tracking-[0.2em]">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-[#d9ff55] text-[#111014]">
          <Headphones size={18} strokeWidth={2.5} />
        </span>
        AURALIS
      </Link>

      <nav className="space-y-1" aria-label="Main navigation">
        {primaryNav.map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink key={to} to={to} end={end} className={navClass}>
            <Icon size={19} strokeWidth={2.2} />
            <span>{label}</span>
            {badge && (
              <span className="ml-auto rounded bg-[#d9ff55] px-1.5 py-0.5 text-[8px] font-black tracking-wider text-[#111014]">
                {badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <p className="mb-2 mt-8 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#625b67]">Your space</p>
      <nav className="space-y-1" aria-label="Your music">
        {personalNav.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={navClass}>
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-8 min-h-0 flex-1 border-t border-white/[0.07] pt-5">
        <div className="mb-3 flex items-center justify-between px-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#625b67]">Pinned playlists</p>
          <button
            onClick={() => navigate("/playlists")}
            className="text-[#78707c] transition hover:text-[#d9ff55]"
            aria-label="Create playlist"
            title="Create playlist"
          >
            <Plus size={16} />
          </button>
        </div>

        <div className="max-h-44 space-y-1 overflow-y-auto">
          {playlists.length === 0 ? (
            <button
              onClick={() => navigate("/playlists")}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs text-[#78707c] transition hover:bg-white/[0.04] hover:text-[#bdb5c2]"
            >
              <Sparkles size={16} /> Create your first playlist
            </button>
          ) : (
            playlists.slice(0, 6).map((playlist) => (
              <button
                key={playlist.id}
                onClick={() => navigate(`/playlist/${playlist.id}`)}
                className="block w-full truncate rounded-lg px-3 py-2 text-left text-sm text-[#8e8692] transition hover:bg-white/[0.04] hover:text-white"
              >
                {playlist.name}
              </button>
            ))
          )}
        </div>
      </div>

      <div className="mt-4 border-t border-white/[0.07] pt-4">
        <Link to="/admin" className="flex items-center gap-3 px-3 py-2 text-xs font-semibold text-[#6f6873] transition hover:text-[#aaa2ae]">
          <Settings2 size={16} /> Studio tools
        </Link>
      </div>
    </aside>
  );
}
