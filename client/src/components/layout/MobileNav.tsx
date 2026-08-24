import { AudioLines, Compass, Home, Library, ListMusic } from "lucide-react";
import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/search", label: "Discover", icon: Compass },
  { to: "/flow", label: "Flow", icon: AudioLines },
  { to: "/library", label: "Library", icon: Library },
  { to: "/queue", label: "Queue", icon: ListMusic },
];

export default function MobileNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 flex h-[68px] items-center justify-around border-t border-white/[0.08] bg-[#0d0b0f]/95 px-1 backdrop-blur-xl md:hidden" aria-label="Mobile navigation">
      {navItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `flex min-w-14 flex-col items-center gap-1 py-2 text-[10px] font-bold transition ${
              isActive ? "text-[#d9ff55]" : "text-[#77707c] hover:text-white"
            }`
          }
        >
          <Icon size={20} strokeWidth={2.2} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
