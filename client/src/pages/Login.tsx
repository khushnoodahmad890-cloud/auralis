import { useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowRight, Headphones, Sparkles } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import heroArtwork from "../assets/auralis-hero.jpg";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function Login() {
  const navigate = useNavigate();
  const { login, continueAsGuest } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      await login(form);
      showToast("You are back on your frequency.");
      navigate("/");
    } catch (error: any) {
      showToast(error.response?.data?.message || "Could not sign in. Try the guest experience.", "error");
    } finally {
      setLoading(false);
    }
  }

  function handleGuest() {
    continueAsGuest();
    showToast("Guest mode is ready — no setup needed.", "info");
    navigate("/");
  }

  return (
    <main className="min-h-screen bg-[#0c0a0e] text-[#f5f1e8] lg:grid lg:grid-cols-[0.9fr_1.1fr]">
      <section className="flex min-h-screen flex-col px-6 py-7 sm:px-10 lg:px-16 lg:py-10">
        <Link to="/" className="inline-flex w-fit items-center gap-3 text-sm font-extrabold tracking-[0.22em]">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#d9ff55] text-[#111014]">
            <Headphones size={18} strokeWidth={2.5} />
          </span>
          AURALIS
        </Link>

        <div className="my-auto w-full max-w-md py-12 lg:py-16">
          <p className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#d9ff55]">
            <Sparkles size={14} /> Your music, in focus
          </p>
          <h1 className="text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-6xl">
            Welcome back to your frequency.
          </h1>
          <p className="mt-5 max-w-sm leading-7 text-[#aaa2b0]">
            Sign in to keep your history, playlists, and listening rituals in sync.
          </p>

          <form onSubmit={handleSubmit} className="mt-10 space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-[#d8d1dc]">Email</span>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full rounded-xl border border-white/10 bg-[#17141b] px-4 py-3.5 outline-none transition placeholder:text-[#6d6671] focus:border-[#d9ff55] focus:ring-2 focus:ring-[#d9ff55]/15"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-[#d8d1dc]">Password</span>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Your password"
                autoComplete="current-password"
                required
                className="w-full rounded-xl border border-white/10 bg-[#17141b] px-4 py-3.5 outline-none transition placeholder:text-[#6d6671] focus:border-[#d9ff55] focus:ring-2 focus:ring-[#d9ff55]/15"
              />
            </label>

            <button
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#d9ff55] px-5 py-3.5 font-extrabold text-[#111014] transition hover:bg-[#e5ff87] disabled:cursor-wait disabled:opacity-60"
            >
              {loading ? "Tuning in…" : "Sign in"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-[0.16em] text-[#716a75]">
            <span className="h-px flex-1 bg-white/10" /> or <span className="h-px flex-1 bg-white/10" />
          </div>

          <button
            onClick={handleGuest}
            className="w-full rounded-xl border border-white/15 px-5 py-3.5 font-bold transition hover:border-[#d9ff55]/60 hover:bg-white/[0.04]"
          >
            Explore the demo — no account needed
          </button>

          <p className="mt-7 text-sm text-[#8d8592]">
            New here?{" "}
            <Link to="/register" className="font-bold text-[#f5f1e8] underline decoration-[#d9ff55] decoration-2 underline-offset-4">
              Create an account
            </Link>
          </p>
        </div>

        <p className="text-xs text-[#625c66]">© 2026 Auralis. Listen with intention.</p>
      </section>

      <aside className="relative hidden min-h-screen overflow-hidden border-l border-white/10 lg:block">
        <img src={heroArtwork} alt="Abstract sound sculpture" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 bg-[#0d0a0f]/90 p-12 backdrop-blur-md xl:p-16">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d9ff55]">New · Flow Sessions</p>
          <blockquote className="mt-4 max-w-xl text-3xl font-bold leading-tight tracking-[-0.03em]">
            Music that reshapes itself around the way you want to feel.
          </blockquote>
          <div className="mt-7 flex gap-2" aria-hidden="true">
            {[20, 34, 48, 29, 56, 40, 67, 51, 32, 45, 26, 58].map((height, index) => (
              <span key={index} className="w-1.5 rounded-full bg-[#d9ff55]" style={{ height }} />
            ))}
          </div>
        </div>
      </aside>
    </main>
  );
}
