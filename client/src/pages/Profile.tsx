import { useState, type ChangeEvent } from "react";
import {
  CalendarDays,
  Camera,
  Check,
  ChevronRight,
  Disc3,
  Heart,
  KeyRound,
  Library,
  Loader2,
  LockKeyhole,
  MapPin,
  Music2,
  Pencil,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useHistory } from "../context/HistoryContext";
import { usePlayer } from "../context/PlayerContext";
import { usePlaylists } from "../context/PlaylistContext";
import { useToast } from "../context/ToastContext";
import { imageFileToSquareDataUrl } from "../lib/image";
import { changePassword, updateProfile } from "../services/authService";

const BIO_LIMIT = 280;

export default function Profile() {
  const { user, token, updateUser } = useAuth();
  const { likedSongs, playSong } = usePlayer();
  const { history } = useHistory();
  const { playlists } = usePlaylists();
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [form, setForm] = useState({
    username: user?.username || "",
    avatar: user?.avatar || "",
    bio: user?.bio || "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  if (!user) return null;

  const activeUser = user;

  const memberSince = activeUser.created_at
    ? new Date(activeUser.created_at).toLocaleDateString(undefined, { month: "long", year: "numeric" })
    : activeUser.isGuest
      ? "This session"
      : "Recently";
  const avatar = editing ? form.avatar : activeUser.avatar || "";

  function startEditing() {
    setForm({ username: activeUser.username, avatar: activeUser.avatar || "", bio: activeUser.bio || "" });
    setAvatarError(false);
    setEditing(true);
  }

  async function handleAvatarFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setAvatarBusy(true);
    try {
      const dataUrl = await imageFileToSquareDataUrl(file);
      setForm((current) => ({ ...current, avatar: dataUrl }));
      setAvatarError(false);
      showToast("Photo ready — save your profile to keep it.", "info");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not use this image", "error");
    } finally {
      setAvatarBusy(false);
      event.target.value = "";
    }
  }

  async function handleSave() {
    if (!form.username.trim()) {
      showToast("Display name can't be empty", "error");
      return;
    }

    if (activeUser.isGuest || !token) {
      updateUser({
        ...activeUser,
        username: form.username.trim(),
        avatar: form.avatar.trim() || null,
        bio: form.bio.trim() || null,
        isGuest: true,
      });
      showToast("Profile saved on this device");
      setEditing(false);
      return;
    }

    setSaving(true);
    try {
      const response = await updateProfile(
        { username: form.username.trim(), avatar: form.avatar.trim(), bio: form.bio.trim() },
        token
      );
      updateUser(response.user);
      showToast("Profile updated");
      setEditing(false);
    } catch (error: any) {
      showToast(error.response?.data?.message || "Could not update profile", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordSave() {
    if (activeUser.isGuest || !token) {
      showToast("Password settings require a full account", "info");
      return;
    }
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      showToast("Fill out all password fields", "error");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast("New passwords don't match", "error");
      return;
    }

    setPasswordSaving(true);
    try {
      await changePassword(
        { currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword },
        token
      );
      showToast("Password updated");
      setShowPasswordForm(false);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error: any) {
      showToast(error.response?.data?.message || "Could not update password", "error");
    } finally {
      setPasswordSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1240px] space-y-7 pb-4">
      <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#17131a]">
        <div className="relative h-36 overflow-hidden bg-[#8373ff] sm:h-44">
          <span className="absolute -left-10 -top-24 h-64 w-64 rounded-full border-[42px] border-[#d9ff55]" />
          <span className="absolute right-[8%] top-10 h-32 w-32 rotate-12 bg-[#ff6b87]" />
          <span className="absolute bottom-7 right-[28%] h-3 w-32 bg-[#f5f1e8]" />
        </div>

        <div className="relative px-5 pb-7 sm:px-8">
          <div className="-mt-14 flex flex-col gap-5 sm:-mt-16 sm:flex-row sm:items-end">
            <div className="group relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border-4 border-[#17131a] bg-[#d9ff55] sm:h-32 sm:w-32">
              {avatar && !avatarError ? (
                <img src={avatar} alt={activeUser.username} onError={() => setAvatarError(true)} className="h-full w-full object-cover" />
              ) : (
                <span className="grid h-full w-full place-items-center text-4xl font-extrabold text-[#111014]">{activeUser.username.charAt(0).toUpperCase()}</span>
              )}
              {editing && (
                <label htmlFor="avatar-file" className="absolute inset-0 grid cursor-pointer place-items-center bg-black/65 opacity-0 transition group-hover:opacity-100">
                  {avatarBusy ? <Loader2 className="animate-spin" /> : <Camera size={24} />}
                </label>
              )}
            </div>

            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9d91ff]">Listener profile</p>
                {activeUser.isGuest && <span className="rounded bg-[#d9ff55] px-1.5 py-0.5 text-[9px] font-black text-[#111014]">GUEST</span>}
              </div>
              <h1 className="mt-2 truncate text-3xl font-extrabold tracking-[-0.04em] sm:text-5xl">{activeUser.username}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#837b88]">
                <span className="flex items-center gap-1.5"><CalendarDays size={13} /> Joined {memberSince}</span>
                <span className="flex items-center gap-1.5"><MapPin size={13} /> Your private listening space</span>
              </div>
            </div>

            {!editing && (
              <div className="flex gap-2">
                <button onClick={startEditing} className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#f5f1e8] px-4 py-3 text-sm font-extrabold text-[#111014] transition hover:bg-[#d9ff55]"><Pencil size={16} /> Edit profile</button>
                <Link to="/add-song" className="flex items-center gap-2 rounded-xl border border-white/15 px-4 py-3 text-sm font-extrabold transition hover:border-[#d9ff55]/60 hover:text-[#d9ff55]"><Upload size={16} /> <span className="hidden sm:inline">Add music</span></Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_350px]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-white/[0.08] bg-[#151217] p-5 sm:p-7">
            <div className="flex items-center justify-between">
              <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#716a75]">Identity</p><h2 className="mt-1 text-xl font-extrabold">About you</h2></div>
              {!editing && <UserRound size={20} className="text-[#8373ff]" />}
            </div>

            {editing ? (
              <div className="mt-6 space-y-5">
                <input id="avatar-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarFile} className="sr-only" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-xs font-bold text-[#aaa2af]">Display name</span>
                    <input value={form.username} onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))} maxLength={50} className="w-full rounded-xl border border-white/10 bg-[#0f0d11] px-4 py-3 text-sm outline-none transition focus:border-[#d9ff55]" />
                  </label>
                  <div>
                    <span className="mb-2 block text-xs font-bold text-[#aaa2af]">Profile photo</span>
                    <div className="flex gap-2">
                      <label htmlFor="avatar-file" className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-[#0f0d11] px-4 py-3 text-sm font-bold transition hover:border-white/25"><Camera size={16} /> Choose photo</label>
                      {form.avatar && <button onClick={() => setForm((current) => ({ ...current, avatar: "" }))} className="rounded-xl border border-white/10 px-3 text-[#817986] transition hover:border-[#ff6b87]/50 hover:text-[#ff8fa5]" aria-label="Remove photo"><X size={17} /></button>}
                    </div>
                  </div>
                </div>

                <label className="block">
                  <span className="mb-2 flex items-center justify-between text-xs font-bold text-[#aaa2af]"><span>Bio</span><span className="font-mono text-[#655e69]">{form.bio.length}/{BIO_LIMIT}</span></span>
                  <textarea value={form.bio} onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))} maxLength={BIO_LIMIT} rows={4} placeholder="Share what you listen for…" className="w-full resize-y rounded-xl border border-white/10 bg-[#0f0d11] px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-[#5e5762] focus:border-[#d9ff55]" />
                </label>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button onClick={handleSave} disabled={saving || avatarBusy} className="flex items-center gap-2 rounded-xl bg-[#d9ff55] px-5 py-3 text-sm font-extrabold text-[#111014] transition hover:bg-[#e7ff8c] disabled:opacity-50">{saving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} Save changes</button>
                  <button onClick={() => setEditing(false)} disabled={saving} className="rounded-xl border border-white/10 px-5 py-3 text-sm font-bold text-[#9a929f] transition hover:border-white/25 hover:text-white">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="mt-5">
                <p className="max-w-2xl whitespace-pre-line text-sm leading-7 text-[#b0a8b5]">{activeUser.bio || "No bio yet. Add a few words about the sounds, scenes, or moods that move you."}</p>
                <p className="mt-5 text-xs text-[#665f6a]">{activeUser.email}</p>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-white/[0.08] bg-[#151217] p-5 sm:p-7">
            <div className="flex items-end justify-between">
              <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#716a75]">Listening trail</p><h2 className="mt-1 text-xl font-extrabold">Recently in your orbit</h2></div>
              <Link to="/library" className="text-xs font-bold text-[#8d8592] transition hover:text-[#d9ff55]">View library</Link>
            </div>
            {history.length ? (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {history.slice(0, 4).map((song) => (
                  <button key={song.id} onClick={() => playSong(song)} className="group flex items-center gap-3 rounded-xl border border-white/[0.07] p-3 text-left transition hover:border-white/20">
                    <img src={song.cover} alt="" className="h-12 w-12 rounded-lg object-cover" />
                    <span className="min-w-0"><span className="block truncate text-sm font-extrabold">{song.title}</span><span className="mt-1 block truncate text-xs text-[#7e7682]">{song.artist}</span></span>
                    <ChevronRight size={16} className="ml-auto text-[#554f59] transition group-hover:translate-x-0.5 group-hover:text-[#d9ff55]" />
                  </button>
                ))}
              </div>
            ) : <div className="mt-5 border-y border-dashed border-white/10 py-8 text-center text-sm text-[#746d78]">Your listening trail will appear here.</div>}
          </section>

          <section className="rounded-2xl border border-white/[0.08] bg-[#151217] p-5 sm:p-7">
            <div className="flex items-center justify-between">
              <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#716a75]">Security</p><h2 className="mt-1 text-xl font-extrabold">Account access</h2></div>
              <ShieldCheck size={21} className="text-[#71d6c7]" />
            </div>

            {activeUser.isGuest ? (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#d9ff55]/15 bg-[#d9ff55]/5 p-4">
                <LockKeyhole size={18} className="mt-0.5 shrink-0 text-[#d9ff55]" />
                <div><p className="text-sm font-extrabold">Guest profiles stay on this device</p><p className="mt-1 text-xs leading-5 text-[#8d8592]">Create an account to sync your profile, uploads, and playlists between devices.</p><Link to="/register" className="mt-3 inline-block text-xs font-extrabold text-[#d9ff55]">Create account →</Link></div>
              </div>
            ) : !showPasswordForm ? (
              <button onClick={() => setShowPasswordForm(true)} className="mt-5 flex w-full items-center justify-between rounded-xl border border-white/[0.08] p-4 text-left transition hover:border-white/20"><span className="flex items-center gap-3"><KeyRound size={18} className="text-[#8373ff]" /><span><span className="block text-sm font-extrabold">Change password</span><span className="mt-1 block text-xs text-[#77707c]">Keep your account secure</span></span></span><ChevronRight size={17} className="text-[#5f5863]" /></button>
            ) : (
              <div className="mt-5 space-y-4">
                <label className="block"><span className="mb-2 block text-xs font-bold text-[#aaa2af]">Current password</span><input type="password" value={passwordForm.currentPassword} onChange={(event) => setPasswordForm((current) => ({ ...current, currentPassword: event.target.value }))} className="w-full rounded-xl border border-white/10 bg-[#0f0d11] px-4 py-3 text-sm outline-none focus:border-[#d9ff55]" /></label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block"><span className="mb-2 block text-xs font-bold text-[#aaa2af]">New password</span><input type="password" minLength={6} value={passwordForm.newPassword} onChange={(event) => setPasswordForm((current) => ({ ...current, newPassword: event.target.value }))} className="w-full rounded-xl border border-white/10 bg-[#0f0d11] px-4 py-3 text-sm outline-none focus:border-[#d9ff55]" /></label>
                  <label className="block"><span className="mb-2 block text-xs font-bold text-[#aaa2af]">Confirm password</span><input type="password" minLength={6} value={passwordForm.confirmPassword} onChange={(event) => setPasswordForm((current) => ({ ...current, confirmPassword: event.target.value }))} className="w-full rounded-xl border border-white/10 bg-[#0f0d11] px-4 py-3 text-sm outline-none focus:border-[#d9ff55]" /></label>
                </div>
                <div className="flex gap-2"><button onClick={handlePasswordSave} disabled={passwordSaving} className="flex items-center gap-2 rounded-xl bg-[#f5f1e8] px-4 py-3 text-sm font-extrabold text-[#111014] hover:bg-[#d9ff55]">{passwordSaving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} Update password</button><button onClick={() => setShowPasswordForm(false)} className="rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-[#8d8592]">Cancel</button></div>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-5">
          <section className="grid grid-cols-3 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#151217] lg:grid-cols-1">
            {[
              { icon: Heart, value: likedSongs.length, label: "Liked tracks", color: "#ff6b87" },
              { icon: Library, value: playlists.length, label: "Playlists", color: "#8373ff" },
              { icon: Disc3, value: history.length, label: "Recent signals", color: "#d9ff55" },
            ].map(({ icon: Icon, value, label, color }, index) => (
              <div key={label} className={`p-4 text-center lg:flex lg:items-center lg:gap-4 lg:p-5 lg:text-left ${index ? "border-l border-white/[0.07] lg:border-l-0 lg:border-t" : ""}`}>
                <span className="mx-auto grid h-9 w-9 place-items-center rounded-lg lg:mx-0" style={{ backgroundColor: `${color}18`, color }}><Icon size={17} /></span>
                <div><p className="mt-2 text-xl font-extrabold lg:mt-0">{value}</p><p className="text-[10px] text-[#77707c] lg:text-xs">{label}</p></div>
              </div>
            ))}
          </section>

          <Link to="/add-song" className="group block overflow-hidden rounded-2xl border border-white/[0.08] bg-[#d9ff55] p-6 text-[#111014] transition hover:bg-[#e7ff8c]">
            <Music2 size={25} />
            <p className="mt-9 text-xs font-black uppercase tracking-[0.18em]">Creator studio</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.03em]">Add your own music.</h2>
            <p className="mt-2 text-sm leading-6 text-black/65">Upload audio, artwork, lyrics, and sonic metadata.</p>
            <span className="mt-5 flex items-center gap-2 text-sm font-extrabold">Open uploader <ChevronRight size={16} className="transition group-hover:translate-x-1" /></span>
          </Link>

          <section className="rounded-2xl border border-white/[0.08] bg-[#151217] p-5">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#716a75]"><Sparkles size={14} /> Profile tip</p>
            <p className="mt-3 text-sm leading-6 text-[#918996]">A photo and a short bio make shared playlists feel more personal.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
