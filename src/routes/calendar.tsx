import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AppShell, SectionLabel } from "@/components/AppShell";
import { TaskCard, dotClass } from "@/components/TaskCard";
import { useTasks } from "@/lib/tasks";
import { toISODate } from "@/lib/types";

export const Route = createFileRoute("/calendar")({
  head: () => ({
    meta: [
      { title: "Calendar — Mindora" },
      { name: "description", content: "See your Mindora tasks laid out by due date." },
      { property: "og:title", content: "Calendar — Mindora" },
      { property: "og:description", content: "Your tasks on a month calendar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CalendarPage,
});

function CalendarPage() {
  const { tasks, update, remove } = useTasks();
  const [cursor, setCursor] = useState(() => { const d = new Date(); d.setDate(1); return d; });
  const [selected, setSelected] = useState(toISODate(new Date()));
  const today = toISODate(new Date());

  const y = cursor.getFullYear();
  const m = cursor.getMonth();
  const offset = (new Date(y, m, 1).getDay() + 6) % 7; // Monday first
  const days = new Date(y, m + 1, 0).getDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const byDate = new Map<string, typeof tasks>();
  tasks.forEach((t) => { if (t.due_date) byDate.set(t.due_date, [...(byDate.get(t.due_date) ?? []), t]); });
  const dayTasks = byDate.get(selected) ?? [];

  return (
    <AppShell subtitle="calendar">
      <div className="px-5 pb-4 animate-rise flex items-end justify-between">
        <div>
          <div className="mono-label mb-1.5">(d) timeline</div>
          <h1 className="font-display text-[26px] font-bold leading-[1.05] tracking-tight">{cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</h1>
        </div>
        <div className="flex gap-1.5">
          <button aria-label="Previous month" onClick={() => setCursor(new Date(y, m - 1, 1))} className="size-8 rounded-lg outline-1 outline-border grid place-items-center hover:outline-primary"><ChevronLeft className="size-4" /></button>
          <button aria-label="Next month" onClick={() => setCursor(new Date(y, m + 1, 1))} className="size-8 rounded-lg outline-1 outline-border grid place-items-center hover:outline-primary"><ChevronRight className="size-4" /></button>
        </div>
      </div>
      <div className="px-5">
        <div className="rounded-2xl outline-1 outline-border bg-card p-3">
          <div className="grid grid-cols-7 mb-1">
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <div key={i} className="text-center mono-label !text-[9px] py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((d, i) => {
              if (!d) return <div key={i} />;
              const iso = toISODate(new Date(y, m, d));
              const list = byDate.get(iso) ?? [];
              const open = list.filter((t) => !t.completed);
              const isSel = iso === selected;
              return (
                <button key={i} onClick={() => setSelected(iso)} className={`aspect-square rounded-lg flex flex-col items-center justify-center gap-1 text-[13px] font-display ${isSel ? "bg-primary/15 outline-1 outline-primary text-primary" : iso === today ? "outline-1 outline-border text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                  {d}
                  <span className="flex gap-0.5 h-1.5">
                    {open.slice(0, 3).map((t) => <span key={t.id} className={`size-1.5 rounded-full ${dotClass(t.priority)}`} />)}
                    {!open.length && list.length > 0 && <span className="size-1.5 rounded-full bg-muted-foreground/50" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-5">
          <SectionLabel right={<span className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary">{dayTasks.length} cards</span>}>
            {new Date(selected + "T00:00:00").toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short" })}
          </SectionLabel>
          <div className="space-y-2.5">
            {dayTasks.length === 0 && <p className="text-[13px] text-muted-foreground">Nothing due this day.</p>}
            {dayTasks.map((t) => (
              <TaskCard key={t.id} task={t} completed={t.completed}
                onToggle={() => update.mutate({ id: t.id, patch: { completed: !t.completed } })}
                onSave={(d) => update.mutate({ id: t.id, patch: d })}
                onDelete={() => remove.mutate(t.id)} />
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
