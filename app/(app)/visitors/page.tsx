"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  Printer,
  Trash2,
  LogOut,
  User,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useVMS, type Visitor } from "@/lib/store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    time: d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
  };
}

function formatDuration(checkIn: string, checkOut: string | null): string {
  const end = checkOut ? new Date(checkOut).getTime() : Date.now();
  const diff = end - new Date(checkIn).getTime();
  const hrs = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (hrs > 0) return `${hrs}h ${mins}m`;
  return `${mins}m`;
}

export default function VisitorLogPage() {
  const { visitors, checkOutVisitor, deleteVisitor } = useVMS();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "checked-in" | "checked-out">("all");
  const [purposeFilter, setPurposeFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    return visitors.filter((v) => {
      const matchesSearch =
        !search ||
        `${v.firstName} ${v.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
        v.email.toLowerCase().includes(search.toLowerCase()) ||
        v.company.toLowerCase().includes(search.toLowerCase()) ||
        v.id.toLowerCase().includes(search.toLowerCase()) ||
        v.badgeNumber.toLowerCase().includes(search.toLowerCase());

      const matchesStatus = statusFilter === "all" || v.status === statusFilter;
      const matchesPurpose = purposeFilter === "all" || v.purpose === purposeFilter;

      return matchesSearch && matchesStatus && matchesPurpose;
    });
  }, [visitors, search, statusFilter, purposeFilter]);

  const sortedFiltered = useMemo(
    () => [...filtered].sort((a, b) => new Date(b.checkInTime).getTime() - new Date(a.checkInTime).getTime()),
    [filtered]
  );

  const handleCheckOut = (v: Visitor) => {
    checkOutVisitor(v.id);
    toast.success(`${v.firstName} ${v.lastName} checked out`);
  };

  const handleDelete = (v: Visitor) => {
    deleteVisitor(v.id);
    toast.success("Visitor record deleted");
  };

  const purposes = [...new Set(visitors.map((v) => v.purpose))];

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Search name, email, company, ID..."
            className="pl-9 h-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}
        >
          <SelectTrigger className="w-36 h-9">
            <Filter className="w-3.5 h-3.5 mr-1.5" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="checked-in">Checked In</SelectItem>
            <SelectItem value="checked-out">Checked Out</SelectItem>
          </SelectContent>
        </Select>
        <Select value={purposeFilter} onValueChange={setPurposeFilter}>
          <SelectTrigger className="w-36 h-9">
            <SelectValue placeholder="All Purposes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Purposes</SelectItem>
            {purposes.map((p) => (
              <SelectItem key={p} value={p}>
                {p}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground ml-auto">
          {sortedFiltered.length} of {visitors.length} records
        </p>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead className="w-8"></TableHead>
              <TableHead className="text-xs">Visitor</TableHead>
              <TableHead className="text-xs">Badge / ID</TableHead>
              <TableHead className="text-xs">Purpose</TableHead>
              <TableHead className="text-xs">Host</TableHead>
              <TableHead className="text-xs">Check-In</TableHead>
              <TableHead className="text-xs">Duration</TableHead>
              <TableHead className="text-xs">Status</TableHead>
              <TableHead className="text-xs text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedFiltered.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className="h-32 text-center">
                  <Search className="w-7 h-7 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No visitors found.</p>
                </TableCell>
              </TableRow>
            )}
            {sortedFiltered.map((v) => {
              const ci = formatDateTime(v.checkInTime);
              return (
                <TableRow key={v.id} className="hover:bg-accent/20">
                  <TableCell className="py-3">
                    {v.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={v.photo}
                        alt=""
                        className="w-7 h-7 rounded-full object-cover border border-border"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="w-3.5 h-3.5 text-primary/40" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="py-3">
                    <p className="text-sm font-medium">
                      {v.firstName} {v.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground truncate max-w-36">
                      {v.company || v.email}
                    </p>
                  </TableCell>
                  <TableCell className="py-3">
                    <p className="text-xs font-medium">{v.badgeNumber}</p>
                    <p className="text-xs font-mono text-muted-foreground truncate max-w-24">
                      {v.id.slice(0, 16)}…
                    </p>
                  </TableCell>
                  <TableCell className="py-3">
                    <Badge variant="outline" className="text-xs">
                      {v.purpose}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3">
                    <p className="text-xs">{v.hostName}</p>
                    <p className="text-xs text-muted-foreground">{v.hostDepartment}</p>
                  </TableCell>
                  <TableCell className="py-3">
                    <p className="text-xs font-medium tabular-nums">{ci.time}</p>
                    <p className="text-xs text-muted-foreground">{ci.date}</p>
                  </TableCell>
                  <TableCell className="py-3 tabular-nums">
                    <p className="text-xs">
                      {formatDuration(v.checkInTime, v.checkOutTime)}
                    </p>
                    {v.checkOutTime && (
                      <p className="text-xs text-muted-foreground">
                        Out: {formatDateTime(v.checkOutTime).time}
                      </p>
                    )}
                  </TableCell>
                  <TableCell className="py-3">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium",
                        v.status === "checked-in"
                          ? "bg-[oklch(0.94_0.05_158)] text-[oklch(0.45_0.17_158)]"
                          : "bg-[oklch(0.95_0.04_35)] text-[oklch(0.45_0.14_35)]"
                      )}
                    >
                      <span
                        className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          v.status === "checked-in"
                            ? "bg-[oklch(0.56_0.17_158)]"
                            : "bg-[oklch(0.55_0.14_35)]"
                        )}
                      />
                      {v.status === "checked-in" ? "Active" : "Departed"}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 text-right">
                    <div className="flex items-center gap-1 justify-end">
                      <Link href={`/pass/${v.id}`}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          title="View Pass"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                      <Link href={`/pass/${v.id}`}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          title="Print Pass"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                      {v.status === "checked-in" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          title="Check Out"
                          onClick={() => handleCheckOut(v)}
                        >
                          <LogOut className="w-3.5 h-3.5" />
                        </Button>
                      )}
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-destructive"
                            title="Delete Record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Visitor Record</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete the record for{" "}
                              <strong>
                                {v.firstName} {v.lastName}
                              </strong>
                              , including all activity logs. This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(v)}
                              className="bg-destructive text-white hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
