import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { parseThoughts } from "@/lib/parser";
import { CATEGORIES, PRIORITIES, type DraftTask } from "@/lib/types";

const Input = z.object({
  text: z.string().trim().min(1).max(3000),
  today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  weekday: z.string().max(20),
});

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["tasks"],
  properties: {
    tasks: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "category", "priority", "due_date", "due_time"],
        properties: {
          title: { type: "string" },
          category: { type: "string", enum: [...CATEGORIES] },
          priority: { type: "string", enum: [...PRIORITIES] },
          due_date: { type: ["string", "null"], description: "YYYY-MM-DD" },
          due_time: { type: ["string", "null"], description: "HH:MM 24h" },
        },
      },
    },
  },
};

async function callAI(text: string, today: string, weekday: string): Promise<DraftTask[]> {
  const key = process.env.LOVABLE_API_KEY;
  if (!key) throw new Error("no key");
  const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": key, "X-Lovable-AIG-SDK": "fetch" },
    body: JSON.stringify({
      model: "openai/gpt-6-astra",
      stream: true,
      store: false,
      reasoning: { effort: "low" },
      text: { format: { type: "json_schema", name: "organized_tasks", strict: true, schema } },
      input: [
        {
          role: "system",
          content: `You split a student's messy brain dump into separate, concise actionable tasks. Today is ${weekday}, ${today}. Resolve relative dates (tomorrow, Friday, next week) to YYYY-MM-DD. "tonight" means today at 20:00 unless a time is given. Use null when no date/time is implied. Titles are short (2-6 words), no date words. Priority: High for deadlines/exams/urgent, Low for shopping/optional, otherwise Medium.`,
        },
        { role: "user", content: text },
      ],
    }),
  });
  if (!res.ok || !res.body) throw new Error(`AI ${res.status}`);
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  let out = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (!data || data === "[DONE]") continue;
      try {
        const ev = JSON.parse(data);
        if (ev.type === "response.output_text.delta") out += ev.delta;
      } catch {
        /* ignore */
      }
    }
  }
  const parsed = JSON.parse(out) as { tasks: DraftTask[] };
  return parsed.tasks.filter((t) => t.title?.trim());
}

export const organizeThoughts = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    try {
      const tasks = await callAI(data.text, data.today, data.weekday);
      if (tasks.length) return { tasks, source: "ai" as const };
    } catch (e) {
      console.error("organize AI failed, using fallback", e);
    }
    const now = new Date(data.today + "T12:00:00");
    return { tasks: parseThoughts(data.text, now), source: "fallback" as const };
  });
