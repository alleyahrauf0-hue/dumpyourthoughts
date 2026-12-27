import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AppShell, SectionLabel } from "@/components/AppShell";
import { useSession } from "@/lib/session";
import { useTasks } from "@/lib/tasks";
import { CATEGORIES, formatDue } from "@/lib/types";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile & Settings — Mindora" },
      { name: "description", content: "Manage your Mindora profile, notifications, theme, categories and history." },
      { property: "og:title", content: "Profile & Settings — Mindora" },
      { property: "og:description", content: "Your Mindora account and preferences." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

const ACCENTS = [
  { id: "navy", label: "Navy", cls: "bg-primary" },
  { id: "blue", label: "Muted blue", cls: "bg-brand-secondary" },
  { id: "sage", label: "Sage", cls: "bg-brand-sage" },
];

function ProfilePage() {
  const { displayName, user, mode, logout } = useSession();
  const { tasks } = useTasks();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [notif, setNotif] = useState(false);
  const [accent, setAccent] = useState("navy");

  useEffect(() => {
    setNotif(localStorage.getItem("ms_notif") === "1");
    const storedAccent = localStorage.getItem("ms_accent");
    const legacyAccent: Record<string, string> = { neon: "navy", amber: "blue", coral: "sage" };
    const nextAccent = storedAccent ? legacyAccent[storedAccent] ?? storedAccent : "navy";
    setAccent(nextAccent);
    if (storedAccent && storedAccent !== nextAccent) localStorage.setItem("ms_accent", nextAccent);
    if (nextAccent === "navy") delete document.documentElement.dataset.accent;
    else if (nextAccent === "blue" || nextAccent === "sage") document.documentElement.dataset.accent = nextAccent;
  }, []);

  const toggleNotif = async () => {
    const next = !notif;
    if (next && "Notification" in window) {
      const p = await Notification.requestPermission();
      if (p !== "granted") return toast.error("Notifications are blocked in your browser.");
    }
    setNotif(next);
    localStorage.setItem("ms_notif", next ? "1" : "0");
    toast(next ? "Reminders on" : "Reminders off");
  };

  const pickAccent = (id: string) => {
    setAccent(id);
    localStorage.setItem("ms_accent", id);
    if (id === "navy") delete document.documentElement.dataset.accent;
    else document.documentElement.dataset.accent = id;
  };

  const doLogout = async () => {
    await qc.cancelQueries();
    qc.clear();
    await logout();
    navigate({ to: "/auth", replace: true });
  };

  const completed = tasks.filter((t) => t.completed).sort((a, b) => (b.completed_at ?? "").localeCompare(a.completed_at ?? ""));

  return (
    <AppShell subtitle="profile">
      <div className="px-5 pb-5 animate-rise flex items-center gap-4">
        <div className="size-14 rounded-2xl bg-primary/15 outline-1 outline-primary/40 grid place-items-center font-display text-2xl font-bold text-primary">{displayName.charAt(0)}</div>
        <div className="min-w-0">
          <h1 className="font-display text-[22px] font-bold tracking-tight truncate">{displayName}</h1>
          <div className="mono-label !text-[9px] truncate">{mode === "guest" ? "guest · saved on this device" : user?.email}</div>
        </div>
      </div>

      <div className="px-5 space-y-6">
        <div>
          <SectionLabel>settings</SectionLabel>
          <div className="rounded-xl outline-1 outline-border bg-card divide-y divide-border">
            <div className="flex items-center justify-between p-3.5">
              <span className="text-[14px]">Notifications</span>
              <button onClick={toggleNotif} aria-label="Toggle notifications" className={`w-11 h-6 rounded-full p-0.5 transition-colors ${notif ? "bg-primary" : "bg-border"}`}>
                <span className={`block size-5 rounded-full bg-foreground transition-transform ${notif ? "translate-x-5" : ""}`} />
              </button>
            </div>
            <div className="flex items-center justify-between p-3.5">
              <span className="text-[14px]">Theme accent</span>
              <div className="flex gap-2">
                {ACCENTS.map((a) => (
                  <button key={a.id} onClick={() => pickAccent(a.id)} aria-label={a.label} className={`size-6 rounded-full ${a.cls} ${accent === a.id ? "ring-2 ring-foreground ring-offset-2 ring-offset-card" : ""}`} />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div>
          <SectionLabel>categories</SectionLabel>
          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map((c) => (
              <div key={c} className="rounded-xl outline-1 outline-border bg-card p-3">
                <div className="mono-label !text-[9px] !text-primary">{c}</div>
                <div className="font-display text-lg font-bold mt-1">{tasks.filter((t) => t.category === c && !t.completed).length}</div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <SectionLabel right={<span className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary">{completed.length}</span>}>completed history</SectionLabel>
          <div className="rounded-xl outline-1 outline-border bg-card divide-y divide-border max-h-64 overflow-y-auto">
            {completed.length === 0 && <p className="p-3.5 text-[13px] text-muted-foreground">No completed tasks yet.</p>}
            {completed.map((t) => (
              <div key={t.id} className="p-3 flex items-center justify-between gap-3">
                <span className="text-[13px] line-through text-muted-foreground truncate">{t.title}</span>
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground shrink-0">{formatDue(t)}</span>
              </div>
            ))}
          </div>
        </div>

        <button onClick={doLogout} className="w-full rounded-2xl outline-1 outline-hot/50 text-hot py-3.5 font-mono text-[11px] uppercase tracking-[0.16em] hover:bg-hot/10">
          {mode === "guest" ? "exit guest mode" : "log out"}
        </button>
      </div>
    </AppShell>
  );
}
