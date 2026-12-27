import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Mic, MicOff, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { AppShell, SectionLabel } from "@/components/AppShell";
import { TaskCard } from "@/components/TaskCard";
import { organizeThoughts } from "@/lib/organize.functions";
import { parseThoughts } from "@/lib/parser";
import { useTasks } from "@/lib/tasks";
import { toISODate, type DraftTask } from "@/lib/types";

export const Route = createFileRoute("/dump")({
  head: () => ({
    meta: [
      { title: "Thoughts — Mindora" },
      { name: "description", content: "Type or speak what's on your mind and Mindora sorts it into organized tasks." },
      { property: "og:title", content: "Thoughts — Mindora" },
      { property: "og:description", content: "One messy sentence in, sorted tasks out." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DumpPage,
});

const EXAMPLE = "I have to finish my Software Engineering assignment tomorrow, call Sara tonight, and buy stationery on Friday.";

type SR = { start: () => void; stop: () => void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void; continuous: boolean; interimResults: boolean; lang: string };

function DumpPage() {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [drafts, setDrafts] = useState<DraftTask[] | null>(null);
  const [source, setSource] = useState<"ai" | "fallback">("ai");
  const [listening, setListening] = useState(false);
  const recRef = useRef<SR | null>(null);
  const baseRef = useRef("");
  const { addMany } = useTasks();
  const navigate = useNavigate();

  const toggleMic = () => {
    if (listening) return recRef.current?.stop();
    const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) return toast.error("Voice input isn't supported in this browser. Try Chrome.");
    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";
    baseRef.current = text ? text.trimEnd() + " " : "";
    rec.onresult = (e) => {
      let s = "";
      for (let i = 0; i < e.results.length; i++) s += e.results[i][0].transcript;
      setText(baseRef.current + s);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  };

  const organize = async () => {
    if (!text.trim()) return toast.error("Write something first.");
    recRef.current?.stop();
    setBusy(true);
    const now = new Date();
    try {
      const res = await organizeThoughts({ data: { text: text.slice(0, 3000), today: toISODate(now), weekday: now.toLocaleDateString("en-US", { weekday: "long" }) } });
      setDrafts(res.tasks);
      setSource(res.source);
    } catch {
      setDrafts(parseThoughts(text, now));
      setSource("fallback");
    }
    setBusy(false);
  };

  const saveAll = async () => {
    if (!drafts?.length) return;
    try {
      await addMany.mutateAsync(drafts);
      toast.success(`${drafts.length} tasks saved`);
      setDrafts(null);
      setText("");
      navigate({ to: "/tasks" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't save tasks");
    }
  };

  if (drafts) {
    return (
      <AppShell subtitle={`sorted · ${drafts.length} items`}>
        <div className="px-5 pb-4 animate-rise">
          <div className="mono-label mb-1.5">(b) sorted trays</div>
          <h1 className="font-display text-[26px] font-bold leading-[1.05] tracking-tight">Here's your mess,<br />sorted.</h1>
          <p className="mt-2 text-[13px] text-muted-foreground">Review, tweak, then save. {source === "fallback" && <span className="text-warn">Sorted with the offline parser.</span>}</p>
        </div>
        <div className="px-5">
          <SectionLabel right={<span className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary">{drafts.length} cards</span>}>review</SectionLabel>
          <div className="space-y-2.5">
            {drafts.length === 0 && <p className="text-[13px] text-muted-foreground">No tasks found. Try adding a few more details.</p>}
            {drafts.map((d, i) => (
              <TaskCard
                key={i + d.title}
                task={d}
                delay={i * 80}
                onSave={(t) => setDrafts(drafts.map((x, k) => (k === i ? t : x)))}
                onDelete={() => setDrafts(drafts.filter((_, k) => k !== i))}
              />
            ))}
          </div>
          <div className="mt-6 grid grid-cols-[1fr_2fr] gap-2">
            <button onClick={() => setDrafts(null)} className="rounded-2xl outline-1 outline-border py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">back</button>
            <button onClick={saveAll} disabled={!drafts.length || addMany.isPending} className="rounded-2xl bg-primary text-primary-foreground font-display font-semibold py-3.5 disabled:opacity-50">
              {addMany.isPending ? "Saving…" : `Save ${drafts.length} tasks`}
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell subtitle="brain dump">
      <div className="px-5 pb-4 animate-rise">
        <div className="mono-label mb-1.5">(a) inbox</div>
        <h1 className="font-display text-[26px] font-bold leading-[1.05] tracking-tight">Empty the bag.</h1>
        <p className="mt-2 text-[13px] text-muted-foreground">Write it like you'd say it. Deadlines, people, errands — all in one go.</p>
      </div>
      <div className="px-5">
        <div className={`rounded-2xl bg-background outline-1 ${listening ? "outline-primary" : "outline-border"} focus-within:outline-primary transition-[outline-color]`}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={3000}
            placeholder="What's on your mind?"
            className="w-full min-h-[240px] resize-none bg-transparent p-4 text-[15px] leading-relaxed outline-none placeholder:text-muted-foreground"
          />
          <div className="flex items-center justify-between px-3 pb-3">
            <button onClick={() => setText(EXAMPLE)} className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-primary">try example</button>
            <button onClick={toggleMic} aria-label={listening ? "Stop voice input" : "Start voice input"} className={`size-11 rounded-full grid place-items-center outline-1 ${listening ? "bg-hot/20 outline-hot text-hot animate-pulse" : "outline-border text-muted-foreground hover:text-primary hover:outline-primary"}`}>
              {listening ? <MicOff className="size-5" /> : <Mic className="size-5" />}
            </button>
          </div>
        </div>
        {listening && <div className="mt-2 mono-label !text-hot">● listening…</div>}
        <button onClick={organize} disabled={busy} className="mt-5 w-full rounded-2xl bg-primary text-primary-foreground font-display font-semibold py-4 flex items-center justify-center gap-2 disabled:opacity-70">
          <Sparkles className={`size-4 ${busy ? "animate-spin" : ""}`} />
          {busy ? "Sorting your thoughts…" : "Organize my thoughts"}
        </button>
      </div>
    </AppShell>
  );
}
