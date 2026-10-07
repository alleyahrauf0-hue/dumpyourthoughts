import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Logo, PhoneFrame } from "@/components/AppShell";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MindSort — Dump your thoughts. We'll sort them." },
      { name: "description", content: "MindSort turns a messy brain dump into organized tasks with categories, priorities and due dates." },
      { property: "og:title", content: "MindSort — Dump your thoughts. We'll sort them." },
      { property: "og:description", content: "Turn a messy brain dump into organized, prioritized tasks." },
    ],
  }),
  component: Splash,
});

function Splash() {
  const { ready, mode } = useSession();
  const navigate = useNavigate();
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      const onboarded = localStorage.getItem("ms_onboarded") === "1";
      navigate({ to: mode ? "/home" : onboarded ? "/auth" : "/onboarding", replace: true });
    }, 1800);
    return () => clearTimeout(t);
  }, [ready, mode, navigate]);

  return (
    <PhoneFrame>
      <div className="flex-1 flex flex-col items-center justify-center gap-5 px-8 text-center">
        <div className="animate-rise rounded-2xl animate-pulse-glow"><Logo size="lg" /></div>
        <div className="animate-rise" style={{ animationDelay: "150ms" }}>
          <h1 className="font-display text-4xl font-bold tracking-tight">MindSort</h1>
          <p className="mt-2 text-sm text-muted-foreground">Dump your thoughts. We'll sort them.</p>
        </div>
        <div className="w-32 h-0.5 bg-border overflow-hidden rounded-full animate-rise" style={{ animationDelay: "300ms" }}>
          <div className="h-full bg-primary animate-sweep" style={{ animationDuration: "1.6s" }} />
        </div>
      </div>
    </PhoneFrame>
  );
}
