export const CATEGORIES = ["Study", "Work", "Personal", "Shopping", "Health", "Other"] as const;
export const PRIORITIES = ["High", "Medium", "Low"] as const;
export type Category = (typeof CATEGORIES)[number];
export type Priority = (typeof PRIORITIES)[number];

export interface DraftTask {
  title: string;
  category: Category;
  priority: Priority;
  due_date: string | null; // YYYY-MM-DD
  due_time: string | null; // HH:MM
}

export interface Task extends DraftTask {
  id: string;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
}

export function toISODate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(base: Date, n: number) {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
}

export function formatDue(t: Pick<DraftTask, "due_date" | "due_time">) {
  if (!t.due_date && !t.due_time) return "no date";
  let label = "";
  if (t.due_date) {
    const today = toISODate(new Date());
    const tomorrow = toISODate(addDays(new Date(), 1));
    if (t.due_date === today) label = "today";
    else if (t.due_date === tomorrow) label = "tomorrow";
    else {
      const d = new Date(t.due_date + "T00:00:00");
      label = d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
    }
  }
  if (t.due_time) label += (label ? " " : "") + t.due_time.slice(0, 5);
  return label;
}
