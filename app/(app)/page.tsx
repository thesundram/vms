"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  Users,
  UserPlus,
  LogOut,
  TrendingUp,
  Clock,
  ArrowRight,
  Building2,
  Calendar,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useVMS } from "@/lib/store";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Cell,
} from "recharts";

function formatTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDuration(checkIn: string): string {
  const diff = Date.now() - new Date(checkIn).getTime();
  const hrs = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (hrs > 0) return `${hrs}h ${mins}m`;
  return `${mins}m`;
}

const PURPOSE_COLORS: Record<string, string> = {
  Meeting: "oklch(0.28 0.09 250)",
  Interview: "oklch(0.62 0.13 195)",
  Delivery: "oklch(0.55 0.14 35)",
  Maintenance: "oklch(0.6 0.12 310)",
  Vendor: "oklch(0.56 0.17 158)",
  Other: "oklch(0.52 0.04 250)",
};

export default function DashboardPage() {
  const { visitors, activityLog, checkOutVisitor, getActiveVisitors } = useVMS();
  const activeVisitors = getActiveVisitors();

  const todayVisitors = useMemo(() => {
    const today = new Date().toDateString();
    return visitors.filter(
      (v) => new Date(v.checkInTime).toDateString() === today
    );
  }, [visitors]);

  const todayCheckIns = todayVisitors.length;
  const todayCheckOuts = todayVisitors.filter((v) => v.status === "checked-out").length;

  const purposeData = useMemo(() => {
    const counts: Record<string, number> = {};
    visitors.forEach((v) => {
      counts[v.purpose] = (counts[v.purpose] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [visitors]);

  const recentActivity = useMemo(
    () => [...activityLog].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 8),
    [activityLog]
  );

  const stats = [
    {
      label: "Currently Inside",
      value: activeVisitors.length,
      icon: Users,
      color: "text-primary",
      bg: "bg-primary/10",
      description: "visitors on-site",
    },
    {
      label: "Today's Check-Ins",
      value: todayCheckIns,
      icon: UserPlus,
      color: "text-[oklch(0.56_0.17_158)]",
      bg: "bg-[oklch(0.94_0.05_158)]",
      description: "since midnight",
    },
    {
      label: "Today's Check-Outs",
      value: todayCheckOuts,
      icon: LogOut,
      color: "text-[oklch(0.55_0.14_35)]",
      bg: "bg-[oklch(0.95_0.04_35)]",
      description: "departed today",
    },
    {
      label: "Total Visitors",
      value: visitors.length,
      icon: TrendingUp,
      color: "text-[oklch(0.62_0.13_195)]",
      bg: "bg-[oklch(0.93_0.04_195)]",
      description: "all time",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="border border-border">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                    {stat.label}
                  </p>
                  <p className="text-3xl font-bold text-foreground tabular-nums">
                    {stat.value}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{stat.description}</p>
                </div>
                <div className={`flex items-center justify-center w-9 h-9 rounded-lg ${stat.bg}`}>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active visitors */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[oklch(0.56_0.17_158)] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[oklch(0.56_0.17_158)]"></span>
                </span>
                Active Visitors
                <Badge variant="secondary" className="ml-1 text-xs">
                  {activeVisitors.length}
                </Badge>
              </CardTitle>
              <Link href="/visitors">
                <Button variant="ghost" size="sm" className="text-xs h-7 gap-1">
                  View all
                  <ArrowRight className="w-3 h-3" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="pt-0">
              {activeVisitors.length === 0 ? (
                <div className="py-8 text-center">
                  <Users className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No visitors currently on-site</p>
                  <Link href="/check-in">
                    <Button size="sm" variant="outline" className="mt-3 gap-2">
                      <UserPlus className="w-3.5 h-3.5" />
                      Check In a Visitor
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {activeVisitors.map((visitor) => (
                    <div
                      key={visitor.id}
                      className="flex items-center gap-3 p-3 rounded-lg border border-border bg-background hover:bg-accent/40 transition-colors"
                    >
                      {visitor.photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={visitor.photo}
                          alt={visitor.firstName}
                          className="w-9 h-9 rounded-full object-cover border border-border shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <span className="text-xs font-bold text-primary">
                            {visitor.firstName[0]}{visitor.lastName[0]}
                          </span>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/pass/${visitor.id}`}
                            className="text-sm font-medium hover:underline truncate"
                          >
                            {visitor.firstName} {visitor.lastName}
                          </Link>
                          <Badge
                            variant="outline"
                            className="text-[10px] h-4 px-1.5 shrink-0"
                          >
                            {visitor.badgeNumber}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          <Building2 className="w-3 h-3 inline mr-0.5" />
                          {visitor.company || visitor.purpose} · {visitor.hostName}
                        </p>
                      </div>
                      <div className="text-right shrink-0 space-y-1">
                        <p className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                          <Clock className="w-3 h-3" />
                          {formatDuration(visitor.checkInTime)}
                        </p>
                        <button
                          onClick={() => checkOutVisitor(visitor.id)}
                          className="text-xs text-destructive hover:underline"
                        >
                          Check out
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Purpose breakdown chart */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Visit Purpose Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={purposeData} barSize={28}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: "oklch(0.52 0.04 250)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "oklch(0.52 0.04 250)" }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    cursor={{ fill: "oklch(0.94 0.01 250)" }}
                    contentStyle={{
                      fontSize: 12,
                      borderRadius: 8,
                      border: "1px solid oklch(0.89 0.015 250)",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                    }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {purposeData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={PURPOSE_COLORS[entry.name] ?? "oklch(0.52 0.04 250)"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Activity feed */}
        <Card className="flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 flex-1 overflow-hidden">
            <div className="space-y-0">
              {recentActivity.map((log, i) => (
                <div key={log.id}>
                  <div className="flex items-start gap-3 py-2.5">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        log.action === "check-in"
                          ? "bg-[oklch(0.94_0.05_158)] text-[oklch(0.56_0.17_158)]"
                          : "bg-[oklch(0.95_0.04_35)] text-[oklch(0.55_0.14_35)]"
                      }`}
                    >
                      {log.action === "check-in" ? (
                        <UserPlus className="w-3 h-3" />
                      ) : (
                        <LogOut className="w-3 h-3" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground truncate">
                        {log.visitorName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {log.action === "check-in" ? "Checked in" : "Checked out"}
                        {" · "}{log.purpose}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground tabular-nums shrink-0">
                      {formatTime(log.timestamp)}
                    </p>
                  </div>
                  {i < recentActivity.length - 1 && (
                    <Separator className="opacity-50" />
                  )}
                </div>
              ))}
              {recentActivity.length === 0 && (
                <div className="py-8 text-center">
                  <p className="text-sm text-muted-foreground">No activity yet</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <div className="flex gap-3">
        <Link href="/check-in" className="flex-1">
          <Button className="w-full gap-2 bg-primary hover:bg-primary/90">
            <UserPlus className="w-4 h-4" />
            New Check-In
          </Button>
        </Link>
        <Link href="/check-out" className="flex-1">
          <Button variant="outline" className="w-full gap-2">
            <LogOut className="w-4 h-4" />
            Process Check-Out
          </Button>
        </Link>
        <Link href="/reports" className="flex-1">
          <Button variant="outline" className="w-full gap-2">
            <TrendingUp className="w-4 h-4" />
            View Reports
          </Button>
        </Link>
      </div>
    </div>
  );
}
