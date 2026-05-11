"use client";

import { usePathname } from "next/navigation";
import { Clock, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";

const PAGE_TITLES: Record<string, { title: string; description: string }> = {
  "/": { title: "Dashboard", description: "Real-time visitor overview and activity feed" },
  "/check-in": { title: "Visitor Check-In", description: "Register a new visitor and capture their photo" },
  "/check-out": { title: "Visitor Check-Out", description: "Process a visitor departure" },
  "/visitors": { title: "Visitor Log", description: "Complete history of all visitor activity" },
  "/reports": { title: "Reports & Analytics", description: "Administrative reports and compliance data" },
  "/settings": { title: "Settings", description: "System configuration and preferences" },
};

function LiveClock() {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    setTime(new Date());
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!time) return null;

  return (
    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <Clock className="w-3.5 h-3.5" />
      <span className="font-mono text-xs tabular-nums">
        {time.toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        })}{" "}
        &middot;{" "}
        {time.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })}
      </span>
    </div>
  );
}

export function AppHeader() {
  const pathname = usePathname();
  const passMatch = pathname.match(/^\/pass\//);
  const key = passMatch ? "/" : pathname;
  const page = PAGE_TITLES[key] ?? { title: "VisitorIQ", description: "" };

  return (
    <header className="flex items-center justify-between h-16 px-6 bg-card border-b border-border shrink-0">
      <div>
        <h1 className="text-base font-semibold text-foreground">{page.title}</h1>
        <p className="text-xs text-muted-foreground leading-tight">{page.description}</p>
      </div>
      <div className="flex items-center gap-4">
        <div className="relative hidden md:flex items-center">
          <Search className="absolute left-2.5 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Search visitors..."
            className="pl-8 h-8 w-48 text-sm bg-background"
          />
        </div>
        <LiveClock />
      </div>
    </header>
  );
}
