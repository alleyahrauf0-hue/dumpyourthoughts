import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type Mode = "user" | "guest" | null;
interface SessionCtx {
  ready: boolean;
  mode: Mode;
  user: User | null;
  displayName: string;
  enterGuest: () => void;
  logout: () => Promise<void>;
}

const Ctx = createContext<SessionCtx | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [guest, setGuest] = useState(false);

  useEffect(() => {
    setGuest(localStorage.getItem("ms_guest") === "1");
    const accent = localStorage.getItem("ms_accent");
    if (accent) document.documentElement.dataset.accent = accent;
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const mode: Mode = user ? "user" : guest ? "guest" : null;
  const displayName = user?.email ? user.email.split("@")[0] : "Guest";

  return (
    <Ctx.Provider
      value={{
        ready,
        mode,
        user,
        displayName: displayName.charAt(0).toUpperCase() + displayName.slice(1),
        enterGuest: () => {
          localStorage.setItem("ms_guest", "1");
          setGuest(true);
        },
        logout: async () => {
          localStorage.removeItem("ms_guest");
          setGuest(false);
          await supabase.auth.signOut();
        },
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useSession() {
  const c = useContext(Ctx);
  if (!c) throw new Error("SessionProvider missing");
  return c;
}
