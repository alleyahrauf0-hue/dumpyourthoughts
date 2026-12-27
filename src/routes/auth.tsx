import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Logo, PhoneFrame } from "@/components/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Mindora" },
      { name: "description", content: "Log in or create your Mindora account, or continue as a guest." },
      { property: "og:title", content: "Sign in — Mindora" },
      { property: "og:description", content: "Log in to organize your thoughts and tasks with Mindora." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

const schema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(6, "Password must be at least 6 characters").max(72),
});

const field = "w-full rounded-xl border border-input bg-background px-4 py-3 text-[14px] focus:outline-2 focus:outline-primary placeholder:text-muted-foreground";

function AuthPage() {
  const [tab, setTab] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const { ready, mode, enterGuest } = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (ready && mode) navigate({ to: "/home", replace: true });
  }, [ready, mode, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse({ email, password });
    if (!r.success) return toast.error(r.error.issues[0].message);
    setBusy(true);
    if (tab === "login") {
      const { error } = await supabase.auth.signInWithPassword(r.data);
      if (error) toast.error(error.message);
    } else {
      const { data, error } = await supabase.auth.signUp({ ...r.data, options: { emailRedirectTo: window.location.origin + "/home" } });
      if (error) toast.error(error.message);
      else if (!data.session) setSent(true);
    }
    setBusy(false);
  };

  return (
    <PhoneFrame>
      <div className="w-full max-w-md self-center flex-1 flex flex-col px-6 pt-12 pb-8">
        <div className="animate-rise">
          <Logo size="lg" />
          <div className="mono-label !text-primary mt-5">Mindora</div>
          <h1 className="mt-6 font-display text-[28px] font-bold leading-[1.05] tracking-tight">Empty the bag.<br />Sort the mess.</h1>
          <p className="mt-2 text-[13px] text-muted-foreground">Thoughts to clear next steps.</p>
        </div>

        {sent ? (
          <div className="mt-10 rounded-2xl outline-1 outline-primary/50 bg-primary/10 p-5 animate-rise">
            <div className="font-display font-semibold text-primary">Check your inbox</div>
            <p className="mt-1 text-[13px] text-muted-foreground">We sent a confirmation link to {email}. Open it to activate your account, then log in.</p>
            <button onClick={() => { setSent(false); setTab("login"); }} className="mt-4 mono-label !text-primary">back to login</button>
          </div>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-2 rounded-xl outline-1 outline-border p-1 font-mono text-[11px] uppercase tracking-[0.14em]">
              {(["login", "signup"] as const).map((t) => (
                <button key={t} onClick={() => setTab(t)} className={`rounded-lg py-2 ${tab === t ? "bg-primary/15 text-primary" : "text-muted-foreground"}`}>
                  {t === "login" ? "login" : "create account"}
                </button>
              ))}
            </div>
            <form onSubmit={submit} className="mt-5 space-y-3">
              <input className={field} type="email" placeholder="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <input className={field} type="password" placeholder="Password" autoComplete={tab === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
              <button disabled={busy} className="w-full rounded-2xl bg-primary text-primary-foreground font-display font-semibold py-3.5 disabled:opacity-60">
                {busy ? "…" : tab === "login" ? "Login" : "Create account"}
              </button>
            </form>
          </>
        )}

        <div className="mt-auto pt-8">
          <button
            onClick={() => { enterGuest(); navigate({ to: "/home" }); }}
            className="w-full rounded-2xl outline-1 outline-border py-3.5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground hover:outline-primary/50"
          >
            continue as guest
          </button>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">Guest tasks are saved on this device only.</p>
        </div>
      </div>
    </PhoneFrame>
  );
}
