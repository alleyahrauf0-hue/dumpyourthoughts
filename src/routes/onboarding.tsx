import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Brain, Layers, Target } from "lucide-react";
import { Logo, PhoneFrame } from "@/components/AppShell";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "How Mindora works" },
      { name: "description", content: "Capture your thoughts, let Mindora organize them, and stay on top of your tasks." },
      { property: "og:title", content: "How Mindora works" },
      { property: "og:description", content: "Three steps from messy thoughts to organized tasks with Mindora." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Onboarding,
});

const SLIDES = [
  { Icon: Brain, tag: "(a) dump", title: "Dump your thoughts.", body: "Type or speak everything on your mind — one messy sentence is fine." },
  { Icon: Layers, tag: "(b) sort", title: "Mindora organizes them.", body: "Each thought becomes a task with a category, priority and due date." },
  { Icon: Target, tag: "(c) do", title: "Stay on top of it.", body: "Track today, upcoming and done — with a calendar view of your week." },
];

function Onboarding() {
  const [i, setI] = useState(0);
  const navigate = useNavigate();
  const finish = () => {
    localStorage.setItem("ms_onboarded", "1");
    navigate({ to: "/auth" });
  };
  const s = SLIDES[i];
  return (
    <PhoneFrame>
      <div className="px-5 pt-4 flex items-center justify-between">
        <div className="flex items-center gap-2"><Logo /><span className="font-display font-semibold tracking-tight">Mindora</span></div>
        <button onClick={finish} className="mono-label hover:text-foreground">skip</button>
      </div>
      <div key={i} className="mx-auto w-full max-w-lg flex-1 flex flex-col justify-center px-7 animate-rise">
        <div className="size-24 rounded-3xl bg-primary/10 outline-1 outline-primary/40 grid place-items-center mb-8">
          <s.Icon className="size-10 text-primary" />
        </div>
        <div className="mono-label mb-2">{s.tag}</div>
        <h1 className="font-display text-3xl font-bold leading-[1.05] tracking-tight">{s.title}</h1>
        <p className="mt-3 text-[15px] text-muted-foreground max-w-[32ch]">{s.body}</p>
      </div>
      <div className="mx-auto w-full max-w-lg px-5 pb-8 space-y-5">
        <div className="flex gap-2 justify-center">
          {SLIDES.map((_, k) => (
            <span key={k} className={`h-1 rounded-full transition-all ${k === i ? "w-8 bg-primary" : "w-3 bg-border"}`} />
          ))}
        </div>
        <button
          onClick={() => (i < SLIDES.length - 1 ? setI(i + 1) : finish())}
          className="w-full rounded-2xl bg-primary text-primary-foreground font-display font-semibold py-3.5"
        >
          {i < SLIDES.length - 1 ? "Next" : "Get started"}
        </button>
      </div>
    </PhoneFrame>
  );
}
