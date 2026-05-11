"use client";

import { useMemo } from "react";
import {
  Users,
  Clock,
  TrendingUp,
  FileDown,
  Building2,
  BarChart3,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useVMS } from "@/lib/store";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const CHART_COLORS = [
  "oklch(0.28 0.09 250)",
  "oklch(0.62 0.13 195)",
  "oklch(0.56 0.17 158)",
  "oklch(0.55 0.14 35)",
  "oklch(0.6 0.12 310)",
  "oklch(0.52 0.04 250)",
];

function exportCSV(rows: Record<string, string | number | null>[], filename: string) {
  const headers = Object.keys(rows[0] ?? {});
  const csv = [
    headers.join(","),
    ...rows.map((r) =>
      headers.map((h) => JSON.stringify(r[h] ?? "")).join(",")
    ),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const { visitors } = useVMS();

  // --- Aggregations ---
  const totalVisitors = visitors.length;
  const activeVisitors = visitors.filter((v) => v.status === "checked-in").length;

  const avgDurationMs = useMemo(() => {
    const completed = visitors.filter((v) => v.checkOutTime);
    if (!completed.length) return 0;
    const total = completed.reduce((sum, v) => {
      return sum + (new Date(v.checkOutTime!).getTime() - new Date(v.checkInTime).getTime());
    }, 0);
    return total / completed.length;
  }, [visitors]);

  const avgDurationStr = useMemo(() => {
    const hrs = Math.floor(avgDurationMs / (1000 * 60 * 60));
    const mins = Math.floor((avgDurationMs % (1000 * 60 * 60)) / (1000 * 60));
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  }, [avgDurationMs]);

  const purposeData = useMemo(() => {
    const counts: Record<string, number> = {};
    visitors.forEach((v) => {
      counts[v.purpose] = (counts[v.purpose] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [visitors]);

  const companyData = useMemo(() => {
    const counts: Record<string, number> = {};
    visitors.forEach((v) => {
      if (v.company) counts[v.company] = (counts[v.company] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, visits]) => ({ name, visits }));
  }, [visitors]);

  const departmentData = useMemo(() => {
    const counts: Record<string, number> = {};
    visitors.forEach((v) => {
      counts[v.hostDepartment] = (counts[v.hostDepartment] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [visitors]);

  // Daily trend over last 7 days
  const dailyTrend = useMemo(() => {
    const days: { date: string; checkIns: number; checkOuts: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toDateString();
      days.push({
        date: d.toLocaleDateString("en-US", { weekday: "short", month: "numeric", day: "numeric" }),
        checkIns: visitors.filter((v) => new Date(v.checkInTime).toDateString() === dateStr).length,
        checkOuts: visitors.filter((v) => v.checkOutTime && new Date(v.checkOutTime).toDateString() === dateStr).length,
      });
    }
    return days;
  }, [visitors]);

  const topHosts = useMemo(() => {
    const counts: Record<string, number> = {};
    visitors.forEach((v) => {
      counts[v.hostName] = (counts[v.hostName] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [visitors]);

  const handleExport = () => {
    const rows = visitors.map((v) => ({
      "Visitor ID": v.id,
      "First Name": v.firstName,
      "Last Name": v.lastName,
      Email: v.email,
      Phone: v.phone,
      Company: v.company,
      Purpose: v.purpose,
      "Host Name": v.hostName,
      "Host Department": v.hostDepartment,
      "Check-In Time": v.checkInTime,
      "Check-Out Time": v.checkOutTime,
      Status: v.status,
      "Badge Number": v.badgeNumber,
      Notes: v.notes,
    }));
    exportCSV(rows, `visitor-report-${new Date().toISOString().slice(0, 10)}.csv`);
  };

  const completionRate = visitors.length
    ? Math.round((visitors.filter((v) => v.status === "checked-out").length / visitors.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Export */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Data based on {totalVisitors} total visitor records
        </p>
        <Button size="sm" variant="outline" className="gap-2" onClick={handleExport}>
          <FileDown className="w-3.5 h-3.5" />
          Export CSV
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Visitors",
            value: totalVisitors,
            sub: "all time",
            icon: Users,
            color: "text-primary",
            bg: "bg-primary/10",
          },
          {
            label: "Currently Active",
            value: activeVisitors,
            sub: "on-site now",
            icon: TrendingUp,
            color: "text-[oklch(0.56_0.17_158)]",
            bg: "bg-[oklch(0.94_0.05_158)]",
          },
          {
            label: "Avg. Visit Duration",
            value: avgDurationStr,
            sub: "completed visits",
            icon: Clock,
            color: "text-[oklch(0.62_0.13_195)]",
            bg: "bg-[oklch(0.93_0.04_195)]",
          },
          {
            label: "Completion Rate",
            value: `${completionRate}%`,
            sub: "checked out",
            icon: BarChart3,
            color: "text-[oklch(0.55_0.14_35)]",
            bg: "bg-[oklch(0.95_0.04_35)]",
          },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-bold tabular-nums">{stat.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{stat.sub}</p>
                </div>
                <div className={`w-9 h-9 rounded-lg ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily trend */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">7-Day Visitor Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={dailyTrend}>
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: "oklch(0.52 0.04 250)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "oklch(0.52 0.04 250)" }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    fontSize: 12,
                    borderRadius: 8,
                    border: "1px solid oklch(0.89 0.015 250)",
                  }}
                />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                <Line
                  type="monotone"
                  dataKey="checkIns"
                  name="Check-Ins"
                  stroke="oklch(0.28 0.09 250)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="checkOuts"
                  name="Check-Outs"
                  stroke="oklch(0.55 0.14 35)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Purpose breakdown pie */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">By Purpose</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={purposeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {purposeData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
                />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Company visits & Department hosts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top companies */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              Top Visiting Companies
            </CardTitle>
          </CardHeader>
          <CardContent>
            {companyData.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No company data</p>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={companyData} layout="vertical" barSize={14}>
                  <XAxis
                    type="number"
                    tick={{ fontSize: 10, fill: "oklch(0.52 0.04 250)" }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fontSize: 10, fill: "oklch(0.52 0.04 250)" }}
                    axisLine={false}
                    tickLine={false}
                    width={90}
                  />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Bar dataKey="visits" radius={[0, 4, 4, 0]} fill="oklch(0.62 0.13 195)" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Department hosting */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Host Department Load</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2.5">
              {departmentData.slice(0, 6).map((d, i) => {
                const pct = Math.round((d.count / Math.max(1, totalVisitors)) * 100);
                return (
                  <div key={d.name} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-3 shrink-0">{i + 1}</span>
                    <span className="text-xs flex-1 truncate">{d.name}</span>
                    <div className="w-24 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs tabular-nums text-muted-foreground w-8 text-right">
                      {d.count}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top hosts table + full visitor export */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Top Hosts</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Host Name</TableHead>
                  <TableHead className="text-xs text-right">Visitors</TableHead>
                  <TableHead className="text-xs text-right">Share</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topHosts.map(([name, count]) => (
                  <TableRow key={name}>
                    <TableCell className="text-sm py-2">{name}</TableCell>
                    <TableCell className="text-sm py-2 text-right tabular-nums">{count}</TableCell>
                    <TableCell className="text-sm py-2 text-right">
                      <Badge variant="secondary" className="text-xs">
                        {Math.round((count / Math.max(1, totalVisitors)) * 100)}%
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Compliance panel */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Compliance Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              {
                label: "Visitors with photo on file",
                count: visitors.filter((v) => v.photo).length,
                total: totalVisitors,
                color: "bg-[oklch(0.56_0.17_158)]",
              },
              {
                label: "Visitors with email recorded",
                count: visitors.filter((v) => v.email).length,
                total: totalVisitors,
                color: "bg-primary",
              },
              {
                label: "Visitors properly checked out",
                count: visitors.filter((v) => v.checkOutTime).length,
                total: totalVisitors,
                color: "bg-[oklch(0.62_0.13_195)]",
              },
              {
                label: "Visits with host assigned",
                count: visitors.filter((v) => v.hostName).length,
                total: totalVisitors,
                color: "bg-[oklch(0.55_0.14_35)]",
              },
            ].map((item) => {
              const pct = item.total > 0 ? Math.round((item.count / item.total) * 100) : 0;
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">{item.label}</span>
                    <span className="text-xs font-semibold tabular-nums">
                      {item.count}/{item.total}
                      <span className="text-muted-foreground font-normal"> ({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${item.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
