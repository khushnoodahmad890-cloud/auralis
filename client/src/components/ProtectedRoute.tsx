import type { ReactNode } from "react";
import { AudioLines } from "lucide-react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="grid h-screen place-items-center bg-[#0c0a0e] text-[#f5f1e8]">
        <div className="text-center">
          <AudioLines className="mx-auto animate-pulse text-[#d9ff55]" size={34} />
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-[#746d78]">Finding your signal</p>
        </div>
      </div>
    );
  }

  return user ? <>{children}</> : <Navigate to="/login" replace />;
}
