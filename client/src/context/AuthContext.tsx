import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  getProfile,
  login as loginApi,
  register as registerApi,
} from "../services/authService";
import { readStorage, writeStorage } from "../lib/storage";

export type User = {
  id: number;
  username: string;
  email: string;
  avatar?: string | null;
  bio?: string | null;
  created_at?: string;
  isGuest?: boolean;
};

type RegisterData = { username: string; email: string; password: string };
type LoginData = { email: string; password: string };

type AuthContextType = {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  continueAsGuest: () => void;
  logout: () => void;
  updateUser: (user: User) => void;
};

const AuthContext = createContext<AuthContextType | null>(null);
const GUEST_KEY = "auralis:guest";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));
  const [user, setUser] = useState<User | null>(() => readStorage<User | null>(GUEST_KEY, null));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const profile = await getProfile(token);
        if (active) setUser(profile);
      } catch {
        localStorage.removeItem("token");
        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadUser();
    return () => {
      active = false;
    };
  }, [token]);

  async function login(data: LoginData) {
    const response = await loginApi(data);
    localStorage.setItem("token", response.token);
    localStorage.removeItem(GUEST_KEY);
    setToken(response.token);
    setUser(response.user);
  }

  async function register(data: RegisterData) {
    await registerApi(data);
  }

  function continueAsGuest() {
    const guest: User = {
      id: 0,
      username: "Listener",
      email: "guest@auralis.local",
      bio: "Exploring a new frequency.",
      isGuest: true,
    };
    writeStorage(GUEST_KEY, guest);
    setUser(guest);
    setLoading(false);
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem(GUEST_KEY);
    setToken(null);
    setUser(null);
  }

  function updateUser(updatedUser: User) {
    setUser(updatedUser);
    if (updatedUser.isGuest) writeStorage(GUEST_KEY, updatedUser);
  }

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, register, continueAsGuest, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
