import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export type AuthMode = "login" | "signup" | "forgot" | "reset" | "account";
const AuthContext = createContext<{
  session: Session | null; loading: boolean; mode: AuthMode | null;
  error: string; openAuth: (mode?: AuthMode) => void; closeAuth: () => void;
  clearError: () => void;
} | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(!!supabase);
  const [mode, setMode] = useState<AuthMode | null>(window.location.pathname === "/auth/reset" ? "reset" : null);
  const [error, setError] = useState("");
  useEffect(() => {
    const params=new URLSearchParams(window.location.search);
    const hash=new URLSearchParams(window.location.hash.slice(1));
    if (params.has("error") || hash.has("error")) {
      setError("This sign-in link has expired or is invalid. Sign in or request a new password-reset link.");
      setMode("login");
      window.history.replaceState({}, "", window.location.pathname);
    }
    if (!supabase) return;
    let live = true;
    let version = 0;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, next) => {
      if (!live) return;
      version++;
      setSession(next); setLoading(false);
      if (event === "PASSWORD_RECOVERY") setMode("reset");
      if (event === "SIGNED_OUT") setMode(null);
    });
    const initialVersion = version;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!live) return;
      if (version === initialVersion) setSession(data.session);
      setLoading(false);
      if (error) {setError("Your sign-in link or session could not be restored. Please sign in again."); setMode("login");}
    }).catch(() => {
      if (live) {setLoading(false); setError("Couldn't connect to your account. Please try again.");}
    });
    return () => {live=false; subscription.unsubscribe();};
  }, []);
  return <AuthContext.Provider value={{session, loading, mode, error, openAuth: (next = "login") => setMode(next), closeAuth: () => {setMode(null); if (window.location.pathname.startsWith("/auth/")) window.history.replaceState({}, "", "/");}, clearError: () => setError("")}}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("AuthProvider is required");
  return context;
}
