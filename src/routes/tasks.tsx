import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { AppShell, SectionLabel } from "@/components/AppShell";
import { TaskCard } from "@/components/TaskCard";
import { useTasks } from "@/lib/tasks";
import { toISODate } from "@/lib/types";

export const Route = createFileRoute("/tasks")({
  head: () => ({
    meta: [
      { title: "My Tasks — Mindora" },
      { name: "description", content: "All your sorted tasks with filters, search, editing and completion." },
      { property: "og:title", content: "My Tasks — Mindora" },
      { property: "og:description", content: "Filter, search and complete your tasks." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TasksPage,
});

const FILTERS = ["All", "Today", "Upcoming", "Completed", "High"] as const;

function TasksPage() {
  const { tasks, update, remove } = useTasks();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [q, setQ] = useState("");
  const today = toISODate(new Date());

  const list = tasks.filter((t) => {
    if (q && !`${t.title} ${t.category}`.toLowerCase().includes(q.toLowerCase())) return false;
    switch (filter) {
      case "Today": return !t.completed && t.due_date === today;
      case "Upcoming": return !t.completed && !!t.due_date && t.due_date > today;
      case "Completed": return t.completed;
      case "High": return !t.completed && t.priority === "High";
      default: return true;
    }
  });
  const sorted = [...list].sort((a, b) => Number(a.completed) - Number(b.completed));

  return (
    <AppShell subtitle={`${tasks.length} tasks total`}>
      <div className="px-5 pb-4 animate-rise">
        <div className="mono-label mb-1.5">(c) trays</div>
        <h1 className="font-display text-[26px] font-bold leading-[1.05] tracking-tight">My tasks</h1>
      </div>
      <div className="px-5">
        <div className="flex items-center gap-2 rounded-xl bg-background outline-1 outline-border focus-within:outline-primary px-3">
          <Search className="size-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tasks" className="flex-1 bg-transparent py-2.5 text-[14px] outline-none placeholder:text-muted-foreground" />
        </div>
        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`shrink-0 rounded-lg px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] outline-1 ${filter === f ? "bg-primary/15 outline-primary text-primary" : "outline-border text-muted-foreground"}`}>
              {f === "High" ? "high priority" : f}
            </button>
          ))}
        </div>
        <div className="mt-5">
          <SectionLabel right={<span className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary">{sorted.length} cards</span>}>{filter.toLowerCase()}</SectionLabel>
          <div className="space-y-2.5">
            {sorted.length === 0 && <p className="text-[13px] text-muted-foreground">No tasks here.</p>}
            {sorted.map((t) => (
              <TaskCard
                key={t.id}
                task={t}
                completed={t.completed}
                onToggle={() => {
                  update.mutate({ id: t.id, patch: { completed: !t.completed } });
                  if (!t.completed) toast.success("Task completed");
                }}
                onSave={(d) => update.mutate({ id: t.id, patch: d })}
                onDelete={() => { remove.mutate(t.id); toast("Task deleted"); }}
              />
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
