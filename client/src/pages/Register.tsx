import { useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowRight, Check, Headphones } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import heroArtwork from "../assets/auralis-hero.jpg";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      await register(form);
      showToast("Account created. Your frequency is ready.");
      navigate("/login");
    } catch (error: any) {
      showToast(error.response?.data?.message || "Could not create the account. Is the API running?", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0c0a0e] text-[#f5f1e8] lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden min-h-screen overflow-hidden border-r border-white/10 lg:block">
        <img src={heroArtwork} alt="Abstract sound sculpture" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 bg-[#0d0a0f]/90 p-12 backdrop-blur-md xl:p-16">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d9ff55]">A more intentional player</p>
          <h2 className="mt-4 max-w-xl text-4xl font-extrabold leading-tight tracking-[-0.04em]">Keep the songs. Shape the feeling around them.</h2>
          <ul className="mt-7 grid gap-3 text-sm text-[#c2bac7] sm:grid-cols-2">
            {["Adaptive Flow Sessions", "Listening history", "Personal playlists", "Offline demo catalog"].map((item) => <li key={item} className="flex items-center gap-2"><Check size={15} className="text-[#d9ff55]" /> {item}</li>)}
          </ul>
        </div>
      </aside>

      <section className="flex min-h-screen flex-col px-6 py-7 sm:px-10 lg:px-16 lg:py-10">
        <Link to="/" className="inline-flex w-fit items-center gap-3 text-sm font-extrabold tracking-[0.22em]">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#d9ff55] text-[#111014]"><Headphones size={18} strokeWidth={2.5} /></span>
          AURALIS
        </Link>

        <div className="my-auto w-full max-w-md py-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8373ff]">Create your space</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.03] tracking-[-0.045em] sm:text-5xl">Start listening with intention.</h1>
          <p className="mt-4 text-sm leading-6 text-[#99919e]">Save your music, sync your history, and build rituals that fit the moment.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {[
              { label: "Username", name: "username", type: "text", placeholder: "What should we call you?", autoComplete: "username" },
              { label: "Email", name: "email", type: "email", placeholder: "you@example.com", autoComplete: "email" },
              { label: "Password", name: "password", type: "password", placeholder: "At least 6 characters", autoComplete: "new-password" },
            ].map((field) => (
              <label key={field.name} className="block">
                <span className="mb-2 block text-sm font-semibold text-[#d8d1dc]">{field.label}</span>
                <input type={field.type} name={field.name} value={form[field.name as keyof typeof form]} onChange={handleChange} placeholder={field.placeholder} autoComplete={field.autoComplete} minLength={field.name === "password" ? 6 : undefined} required className="w-full rounded-xl border border-white/10 bg-[#17141b] px-4 py-3.5 outline-none transition placeholder:text-[#6d6671] focus:border-[#d9ff55] focus:ring-2 focus:ring-[#d9ff55]/15" />
              </label>
            ))}
            <button disabled={loading} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#d9ff55] px-5 py-3.5 font-extrabold text-[#111014] transition hover:bg-[#e5ff87] disabled:opacity-60">
              {loading ? "Creating your space…" : "Create account"} {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="mt-7 text-sm text-[#8d8592]">Already listening? <Link to="/login" className="font-bold text-[#f5f1e8] underline decoration-[#d9ff55] decoration-2 underline-offset-4">Sign in</Link></p>
        </div>
        <p className="text-xs text-[#625c66]">By joining, you agree to listen responsibly.</p>
      </section>
    </main>
  );
}
