import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Home, PenLine, ListChecks, CalendarDays, User } from "lucide-react";
import { useSession } from "@/lib/session";

export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-background flex justify-center md:p-6">
      <div className="relative w-full max-w-[1200px] min-h-dvh md:min-h-[calc(100dvh_-_3rem)] md:rounded-3xl bg-card md:border md:border-border overflow-hidden flex flex-col shadow-soft">
        {children}
      </div>
    </div>
  );
}

export function Logo({ size = "sm" }: { size?: "sm" | "lg" }) {
  const box = size === "lg" ? "size-20 text-4xl rounded-2xl" : "size-7 text-sm rounded-md";
  return <div aria-hidden="true" className={`${box} bg-primary/10 outline-1 outline-primary/20 grid place-items-center font-display font-bold text-primary`}>M</div>;
}

const NAV = [
  { to: "/home", label: "home", title: "Dashboard", Icon: Home },
  { to: "/dump", label: "dump", title: "Thoughts", Icon: PenLine },
  { to: "/tasks", label: "tasks", title: "Tasks", Icon: ListChecks },
  { to: "/calendar", label: "cal", title: "Calendar", Icon: CalendarDays },
  { to: "/profile", label: "you", title: "Profile", Icon: User },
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
      <header className="px-5 py-4 flex items-center justify-between gap-4 border-b border-border/70">
        <div className="flex min-w-0 items-center gap-2">
          <Logo />
          <div className="min-w-0 leading-none">
            <div className="font-display font-semibold text-[16px] tracking-tight">Mindora</div>
            <div className="mono-label !text-[9px] mt-1 truncate">{subtitle ?? "thoughts · tasks · focus"}</div>
          </div>
        </div>
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
          {NAV.map(({ to, title, Icon }) => (
            <Link key={to} to={to} className="group flex items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground" activeProps={{ className: "is-active bg-primary/5 text-primary" }}>
              <Icon className="size-4" />
              <span>{title}</span>
            </Link>
          ))}
        </nav>
        <div className="hidden sm:block shrink-0 mono-label !text-[9px]">{stamp}</div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 overflow-y-auto pb-24 lg:pb-8">{ready && mode ? children : null}</main>
      <nav aria-label="Main navigation" className="absolute bottom-0 inset-x-0 border-t border-border bg-card/95 backdrop-blur grid grid-cols-5 px-2 py-2.5 lg:hidden">
        {NAV.map(({ to, label, Icon }) => (
          <Link key={to} to={to} className="group flex flex-col items-center gap-1 text-muted-foreground" activeProps={{ className: "is-active text-primary" }}>
            <div className="size-7 rounded-lg border border-border grid place-items-center group-[.is-active]:border-primary/30 group-[.is-active]:bg-primary/5">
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
