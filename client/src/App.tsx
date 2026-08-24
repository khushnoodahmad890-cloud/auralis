import { ArrowLeft, RadioTower } from "lucide-react";
import { Link, Route, Routes } from "react-router-dom";
import MobileNav from "./components/layout/MobileNav";
import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";
import Player from "./components/player/Player";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import AddSong from "./pages/AddSong";
import Admin from "./pages/Admin";
import Album from "./pages/Album";
import Artist from "./pages/Artist";
import Billing from "./pages/Billing";
import EditSong from "./pages/EditSong";
import Flow from "./pages/Flow";
import Home from "./pages/Home";
import Library from "./pages/Library";
import Login from "./pages/Login";
import NowPlaying from "./pages/NowPlaying";
import Playlist from "./pages/Playlist";
import Playlists from "./pages/Playlists";
import Premium from "./pages/Premium";
import Profile from "./pages/Profile";
import Queue from "./pages/Queue";
import Register from "./pages/Register";
import Search from "./pages/Search";

function NotFound() {
  return (
    <div className="grid min-h-[65vh] place-items-center text-center">
      <div>
        <RadioTower size={42} className="mx-auto text-[#d9ff55]" />
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#716a75]">Signal lost · 404</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-[-0.04em]">This frequency is quiet.</h1>
        <Link to="/" className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-[#d9ff55]"><ArrowLeft size={16} /> Back to home</Link>
      </div>
    </div>
  );
}

function AuralisLayout() {
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#0c0a0e] text-[#f5f1e8]">
      <div className="flex min-h-0 flex-1">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <main className="min-h-0 flex-1 overflow-y-auto bg-[#100d12] px-4 pb-44 pt-5 sm:px-6 sm:pt-7 md:pb-28 lg:px-8">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Search />} />
              <Route path="/flow" element={<Flow />} />
              <Route path="/library" element={<Library />} />
              <Route path="/queue" element={<Queue />} />
              <Route path="/now-playing" element={<NowPlaying />} />
              <Route path="/playlists" element={<Playlists />} />
              <Route path="/album/:id" element={<Album />} />
              <Route path="/artist/:name" element={<Artist />} />
              <Route path="/playlist/:id" element={<Playlist />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/add-song" element={<AddSong />} />
              <Route path="/edit-song/:id" element={<EditSong />} />
              <Route path="/premium" element={<Premium />} />
              <Route path="/billing" element={<Billing />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
      </div>
      <Player />
      <MobileNav />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/*" element={<ProtectedRoute><AuralisLayout /></ProtectedRoute>} />
      </Routes>
    </AuthProvider>
  );
}
