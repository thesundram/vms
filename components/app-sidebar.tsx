"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  UserPlus,
  LogOut,
  Users,
  FileBarChart2,
  ShieldCheck,
  Settings,
  Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useVMS } from "@/lib/store";
import { Badge } from "@/components/ui/badge";

const NAV_ITEMS = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Check In",
    href: "/check-in",
    icon: UserPlus,
  },
  {
    label: "Check Out",
    href: "/check-out",
    icon: LogOut,
  },
  {
    label: "Visitor Log",
    href: "/visitors",
    icon: Users,
  },
  {
    label: "Reports",
    href: "/reports",
    icon: FileBarChart2,
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { getActiveVisitors } = useVMS();
  const activeCount = getActiveVisitors().length;

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-sidebar text-sidebar-foreground border-r border-sidebar-border shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-sidebar-border">
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-sidebar-primary">
          <ShieldCheck className="w-5 h-5 text-sidebar-primary-foreground" />
        </div>
        <div>
          <p className="font-semibold text-sidebar-foreground text-sm leading-tight">
            VisitorIQ
          </p>
          <p className="text-xs text-sidebar-foreground/50 leading-tight">
            Management System
          </p>
        </div>
      </div>

      {/* Active visitors indicator */}
      <div className="mx-4 mt-4 mb-2 flex items-center justify-between rounded-lg bg-sidebar-accent/60 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[oklch(0.56_0.17_158)] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[oklch(0.56_0.17_158)]"></span>
          </span>
          <span className="text-xs text-sidebar-foreground/70">Active visitors</span>
        </div>
        <span className="text-sm font-bold text-sidebar-primary">{activeCount}</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
              {item.label === "Check In" && (
                <Badge
                  variant="secondary"
                  className="ml-auto text-[10px] px-1.5 py-0 h-4 bg-sidebar-primary/30 text-sidebar-primary-foreground border-0"
                >
                  New
                </Badge>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-sidebar-border px-3 py-3 space-y-0.5">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
        >
          <Settings className="w-4 h-4 shrink-0" />
          <span>Settings</span>
        </Link>
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-sidebar-foreground/70">
          <Bell className="w-4 h-4 shrink-0" />
          <span>Notifications</span>
        </div>
      </div>

      <div className="px-4 py-3 border-t border-sidebar-border">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-7 h-7 rounded-full bg-sidebar-primary/30 text-sidebar-primary-foreground text-xs font-bold">
            A
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-sidebar-foreground truncate">
              Admin User
            </p>
            <p className="text-xs text-sidebar-foreground/40 truncate">
              admin@facility.com
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
