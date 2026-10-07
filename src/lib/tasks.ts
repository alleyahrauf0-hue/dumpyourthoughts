import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "./session";
import { addDays, toISODate, type DraftTask, type Task } from "./types";

const LS = "ms_guest_tasks";

function demoTasks(): Task[] {
  const now = new Date();
  const mk = (t: DraftTask, done = false): Task => ({
    ...t,
    id: crypto.randomUUID(),
    completed: done,
    completed_at: done ? now.toISOString() : null,
    created_at: now.toISOString(),
  });
  return [
    mk({ title: "Finish Software Engineering assignment", category: "Study", priority: "High", due_date: toISODate(addDays(now, 1)), due_time: "23:59" }),
    mk({ title: "Call Sara", category: "Personal", priority: "Medium", due_date: toISODate(now), due_time: "20:00" }),
    mk({ title: "Buy stationery", category: "Shopping", priority: "Low", due_date: toISODate(addDays(now, 3)), due_time: null }),
    mk({ title: "Gym session", category: "Health", priority: "Medium", due_date: toISODate(now), due_time: "18:00" }),
    mk({ title: "Prepare slides for team meeting", category: "Work", priority: "High", due_date: toISODate(addDays(now, 2)), due_time: "10:00" }),
    mk({ title: "Read chapter 4 of Databases", category: "Study", priority: "Medium", due_date: toISODate(addDays(now, -1)), due_time: null }, true),
  ];
}

function readLocal(): Task[] {
  const raw = localStorage.getItem(LS);
  if (!raw) {
    const d = demoTasks();
    localStorage.setItem(LS, JSON.stringify(d));
    return d;
  }
  return JSON.parse(raw) as Task[];
}
const writeLocal = (t: Task[]) => localStorage.setItem(LS, JSON.stringify(t));

function normalize(r: Record<string, unknown>): Task {
  return { ...(r as unknown as Task), due_time: r.due_time ? String(r.due_time).slice(0, 5) : null };
}

export function sortTasks(a: Task, b: Task) {
  const ka = `${a.due_date ?? "9999"}${a.due_time ?? "99"}`;
  const kb = `${b.due_date ?? "9999"}${b.due_time ?? "99"}`;
  return ka.localeCompare(kb);
}

export function useTasks() {
  const { mode, user, ready } = useSession();
  const qc = useQueryClient();
  const key = ["tasks", mode, user?.id ?? "guest"];

  const query = useQuery({
    queryKey: key,
    enabled: ready && !!mode,
    queryFn: async (): Promise<Task[]> => {
      if (mode === "guest") return readLocal().sort(sortTasks);
      const { data, error } = await supabase.from("tasks").select("*").order("due_date", { ascending: true, nullsFirst: false });
      if (error) throw error;
      return (data ?? []).map((r) => normalize(r as Record<string, unknown>)).sort(sortTasks);
    },
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: key });

  const addMany = useMutation({
    mutationFn: async (drafts: DraftTask[]) => {
      if (mode === "guest") {
        const now = new Date().toISOString();
        writeLocal([...readLocal(), ...drafts.map((d) => ({ ...d, id: crypto.randomUUID(), completed: false, completed_at: null, created_at: now }))]);
        return;
      }
      const { error } = await supabase.from("tasks").insert(drafts.map((d) => ({ ...d, user_id: user!.id })));
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Task> }) => {
      if (patch.completed !== undefined) patch.completed_at = patch.completed ? new Date().toISOString() : null;
      if (mode === "guest") {
        writeLocal(readLocal().map((t) => (t.id === id ? { ...t, ...patch } : t)));
        return;
      }
      const { error } = await supabase.from("tasks").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      if (mode === "guest") {
        writeLocal(readLocal().filter((t) => t.id !== id));
        return;
      }
      const { error } = await supabase.from("tasks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  return { tasks: query.data ?? [], isLoading: query.isLoading, addMany, update, remove };
}
