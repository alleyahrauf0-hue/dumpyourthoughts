import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Home, PenLine, ListChecks, CalendarDays, User } from "lucide-react";
import { useSession } from "@/lib/session";

export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen grid-bg bg-background flex justify-center sm:items-center sm:p-6">
      <div className="relative w-full max-w-[430px] min-h-screen sm:min-h-[860px] sm:max-h-[920px] sm:rounded-[28px] bg-card outline-1 outline-border overflow-hidden flex flex-col shadow-2xl">
        {children}
      </div>
    </div>
  );
}

export function Logo({ size = "sm" }: { size?: "sm" | "lg" }) {
  const box = size === "lg" ? "size-20 text-4xl rounded-2xl" : "size-7 text-sm rounded-md";
  return (
    <div className={`${box} bg-primary/15 outline-1 outline-primary/40 grid place-items-center font-display font-bold text-primary`}>M</div>
  );
}

const NAV = [
  { to: "/home", label: "home", Icon: Home },
  { to: "/dump", label: "dump", Icon: PenLine },
  { to: "/tasks", label: "tasks", Icon: ListChecks },
  { to: "/calendar", label: "cal", Icon: CalendarDays },
  { to: "/profile", label: "you", Icon: User },
] as const;

export function AppShell({ children, subtitle }: { children: ReactNode; subtitle?: string }) {
  const { ready, mode } = useSession();
  const navigate = useNavigate();
  useEffect(() => {
    if (ready && !mode) navigate({ to: "/auth", replace: true });
  }, [ready, mode, navigate]);

  const now = new Date();
  const stamp = `${now.toLocaleDateString(undefined, { weekday: "short" })} ${now.getDate()} · ${now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}`;

  return (
    <PhoneFrame>
      <div className="h-1 w-full bg-primary/80 animate-sweep" />
      <div className="px-5 pt-4 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Logo />
          <div className="leading-none">
            <div className="font-display font-semibold text-[15px] tracking-tight">MindSort</div>
            <div className="mono-label !text-[9px] mt-1">{subtitle ?? "dump · sort · do"}</div>
          </div>
        </div>
        <div className="mono-label !text-[9px]">{stamp}</div>
      </div>
      <main className="flex-1 overflow-y-auto pb-24">{ready && mode ? children : null}</main>
      <nav className="absolute bottom-0 inset-x-0 border-t border-border bg-card/95 backdrop-blur grid grid-cols-5 px-2 py-2.5">
        {NAV.map(({ to, label, Icon }) => (
          <Link key={to} to={to} className="group flex flex-col items-center gap-1 text-muted-foreground" activeProps={{ className: "is-active text-primary" }}>
            <div className="size-7 rounded-[6px] outline-1 outline-border grid place-items-center group-[.is-active]:outline-primary group-[.is-active]:bg-primary/15">
              <Icon className="size-3.5" />
            </div>
            <span className="font-mono text-[8px] uppercase tracking-[0.12em]">{label}</span>
          </Link>
        ))}
      </nav>
    </PhoneFrame>
  );
}

export function SectionLabel({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="mono-label">{children}</div>
      {right}
    </div>
  );
}
