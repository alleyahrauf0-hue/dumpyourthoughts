import { useState } from "react";
import { Check } from "lucide-react";
import { CATEGORIES, PRIORITIES, formatDue, type DraftTask } from "@/lib/types";

export const dotClass = (p: string) =>
  p === "High" ? "bg-hot glow-dot-hot" : p === "Medium" ? "bg-warn glow-dot-warn" : "bg-primary glow-dot-primary";

const field = "w-full rounded-lg bg-background outline-1 outline-border px-2.5 py-2 text-[13px] focus:outline-primary";

export function TaskEditor({ value, onSave, onCancel }: { value: DraftTask; onSave: (t: DraftTask) => void; onCancel: () => void }) {
  const [t, setT] = useState(value);
  return (
    <div className="rounded-xl outline-1 outline-primary/50 bg-card p-3 space-y-2">
      <input className={field} value={t.title} maxLength={140} onChange={(e) => setT({ ...t, title: e.target.value })} aria-label="Title" />
      <div className="grid grid-cols-2 gap-2">
        <select className={field} value={t.category} onChange={(e) => setT({ ...t, category: e.target.value as DraftTask["category"] })} aria-label="Category">
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className={field} value={t.priority} onChange={(e) => setT({ ...t, priority: e.target.value as DraftTask["priority"] })} aria-label="Priority">
          {PRIORITIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input type="date" className={field} value={t.due_date ?? ""} onChange={(e) => setT({ ...t, due_date: e.target.value || null })} aria-label="Due date" />
        <input type="time" className={field} value={t.due_time ?? ""} onChange={(e) => setT({ ...t, due_time: e.target.value || null })} aria-label="Due time" />
      </div>
      <div className="flex justify-end gap-3 font-mono text-[11px] uppercase tracking-[0.14em] pt-1">
        <button onClick={onCancel} className="text-muted-foreground hover:text-foreground">cancel</button>
        <button onClick={() => t.title.trim() && onSave({ ...t, title: t.title.trim() })} className="text-primary">save</button>
      </div>
    </div>
  );
}

export function TaskCard({
  task,
  completed,
  onToggle,
  onSave,
  onDelete,
  delay = 0,
}: {
  task: DraftTask;
  completed?: boolean;
  onToggle?: () => void;
  onSave: (t: DraftTask) => void;
  onDelete: () => void;
  delay?: number;
}) {
  const [editing, setEditing] = useState(false);
  if (editing) return <TaskEditor value={task} onCancel={() => setEditing(false)} onSave={(t) => { onSave(t); setEditing(false); }} />;
  return (
    <div className="animate-rise rounded-xl outline-1 outline-border bg-card p-3 flex items-start gap-3 hover:outline-primary/40 transition-[outline-color] duration-200" style={{ animationDelay: `${delay}ms` }}>
      {onToggle ? (
        <button onClick={onToggle} aria-label={completed ? "Mark incomplete" : "Complete task"} className={`mt-0.5 size-5 shrink-0 rounded-md outline-1 grid place-items-center ${completed ? "bg-primary outline-primary text-primary-foreground" : "outline-border hover:outline-primary"}`}>
          {completed && <Check className="size-3.5" />}
        </button>
      ) : (
        <div className={`mt-1 size-2.5 rounded-full shrink-0 ${dotClass(task.priority)}`} />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`font-display font-semibold text-[14px] tracking-tight ${completed ? "line-through text-muted-foreground" : ""}`}>{task.title}</span>
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-primary outline-1 outline-primary/30 rounded px-1.5 py-0.5">{task.category}</span>
        </div>
        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground mt-1.5 flex items-center gap-1.5">
          {onToggle && <span className={`inline-block size-1.5 rounded-full ${dotClass(task.priority)}`} />}
          {task.priority} · due {formatDue(task)}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0 font-mono text-[10px] text-muted-foreground">
        <button onClick={() => setEditing(true)} className="hover:text-primary transition-colors">edit</button>
        <button onClick={onDelete} className="hover:text-hot transition-colors">del</button>
      </div>
    </div>
  );
}
