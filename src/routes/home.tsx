import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, SectionLabel } from "@/components/AppShell";
import { TaskCard } from "@/components/TaskCard";
import { useSession } from "@/lib/session";
import { useTasks } from "@/lib/tasks";
import { toISODate } from "@/lib/types";

export const Route = createFileRoute("/home")({
  head: () => ({
    meta: [
      { title: "Home — Mindora" },
      { name: "description", content: "Your Mindora dashboard: today's tasks, progress, and a one-tap thought dump." },
      { property: "og:title", content: "Home — Mindora" },
      { property: "og:description", content: "Today's tasks and quick stats at a glance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function HomePage() {
  const { displayName } = useSession();
  const { tasks, update, remove } = useTasks();
  const today = toISODate(new Date());
  const pending = tasks.filter((t) => !t.completed);
  const done = tasks.filter((t) => t.completed);
  const todays = pending.filter((t) => t.due_date && t.due_date <= today);
  const upcoming = (todays.length ? todays : pending).slice(0, 4);
  const rate = tasks.length ? Math.round((done.length / tasks.length) * 100) : 0;
  const high = pending.filter((t) => t.priority === "High").length;

  return (
    <AppShell subtitle={`${pending.length} open items`}>
      <div className="px-5 pb-5 animate-rise">
        <div className="mono-label mb-1.5">{new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}</div>
        <h1 className="font-display text-[26px] font-bold leading-[1.05] tracking-tight">{greeting()}, {displayName}.</h1>
        <p className="mt-2 text-[13px] text-muted-foreground max-w-[42ch]">Pour every loose thought into your inbox. Mindora helps turn each one into a clear next step.</p>
      </div>

      <div className="px-5">
        <Link to="/dump" className="w-full rounded-2xl bg-primary/10 outline-1 outline-primary/50 py-4 px-4 flex items-center gap-3 hover:bg-primary/15 transition-[background] duration-200">
          <span className="size-11 shrink-0 rounded-lg bg-primary grid place-items-center font-display font-bold text-primary-foreground text-xl">+</span>
          <span className="min-w-0">
            <span className="block font-display font-semibold text-[16px] tracking-tight text-primary">Brain dump</span>
            <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground mt-0.5">type or speak · auto-sorted</span>
          </span>
        </Link>
      </div>

      <div className="mt-5 px-5 grid grid-cols-3 gap-2 animate-rise" style={{ animationDelay: "120ms" }}>
        <Stat label="pending" value={pending.length} tone="text-primary" />
        <Stat label="today" value={todays.length} tone="text-foreground" />
        <Stat label="done" value={done.length} tone="text-warn" />
      </div>
      <div className="mt-2 px-5 grid grid-cols-2 gap-2 animate-rise" style={{ animationDelay: "160ms" }}>
        <div className="rounded-xl outline-1 outline-border bg-card p-3">
          <div className="mono-label !text-[9px]">completion</div>
          <div className="mt-2 h-1.5 rounded-full bg-border overflow-hidden"><div className="h-full bg-primary" style={{ width: `${rate}%` }} /></div>
          <div className="mt-1.5 font-display text-sm font-semibold">{rate}%</div>
        </div>
        <div className="rounded-xl outline-1 outline-border bg-card p-3">
          <div className="mono-label !text-[9px]">high priority</div>
          <div className="font-display text-[22px] font-bold text-hot leading-none mt-2">{String(high).padStart(2, "0")}</div>
        </div>
      </div>

      <div className="mt-6 px-5 animate-rise" style={{ animationDelay: "220ms" }}>
        <SectionLabel right={<Link to="/tasks" className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary">all tasks →</Link>}>
          {todays.length ? "(b) due today" : "(b) up next"}
        </SectionLabel>
        <div className="space-y-2.5">
          {upcoming.length === 0 && <p className="text-[13px] text-muted-foreground">Nothing pending. Dump some thoughts to get started.</p>}
          {upcoming.map((t) => (
            <TaskCard
              key={t.id}
              task={t}
              completed={t.completed}
              onToggle={() => update.mutate({ id: t.id, patch: { completed: true } })}
              onSave={(d) => update.mutate({ id: t.id, patch: d })}
              onDelete={() => remove.mutate(t.id)}
            />
          ))}
        </div>
      </div>
    </AppShell>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="rounded-xl outline-1 outline-border bg-card py-3 px-3">
      <div className="mono-label !text-[9px]">{label}</div>
      <div className={`font-display text-[22px] font-bold leading-none mt-1 ${tone}`}>{String(value).padStart(2, "0")}</div>
    </div>
  );
}
