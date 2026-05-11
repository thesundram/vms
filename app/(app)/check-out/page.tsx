"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Search,
  LogOut,
  User,
  Building2,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useVMS, type Visitor } from "@/lib/store";
import { cn } from "@/lib/utils";

function formatDuration(checkIn: string): string {
  const diff = Date.now() - new Date(checkIn).getTime();
  const hrs = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (hrs > 0) return `${hrs}h ${mins}m`;
  return `${mins}m`;
}

export default function CheckOutPage() {
  const { visitors, checkOutVisitor, getActiveVisitors } = useVMS();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVisitor, setSelectedVisitor] = useState<Visitor | null>(null);
  const [checkedOut, setCheckedOut] = useState<string | null>(null);

  const activeVisitors = getActiveVisitors();

  const filtered = searchQuery
    ? activeVisitors.filter(
        (v) =>
          `${v.firstName} ${v.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
          v.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          v.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
          v.badgeNumber.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : activeVisitors;

  const handleCheckOut = (visitor: Visitor) => {
    checkOutVisitor(visitor.id);
    setCheckedOut(visitor.id);
    setSelectedVisitor(null);
    setSearchQuery("");
    toast.success(`${visitor.firstName} ${visitor.lastName} checked out successfully`, {
      description: `Duration: ${formatDuration(visitor.checkInTime)} · Badge ${visitor.badgeNumber} returned`,
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Search className="w-4 h-4" />
            Find Visitor
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, ID, badge number, or company..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSelectedVisitor(null);
                setCheckedOut(null);
              }}
              autoFocus
            />
          </div>
        </CardContent>
      </Card>

      {/* Active visitors list */}
      {!selectedVisitor && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground px-1">
            {filtered.length} active visitor{filtered.length !== 1 ? "s" : ""}
            {searchQuery && ` matching "${searchQuery}"`}
          </p>
          {filtered.length === 0 && activeVisitors.length > 0 && (
            <Card>
              <CardContent className="py-8 text-center">
                <Search className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No visitors match your search.</p>
              </CardContent>
            </Card>
          )}
          {activeVisitors.length === 0 && (
            <Card>
              <CardContent className="py-8 text-center">
                <CheckCircle2 className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No visitors are currently checked in.</p>
              </CardContent>
            </Card>
          )}
          {filtered.map((visitor) => (
            <button
              key={visitor.id}
              onClick={() => setSelectedVisitor(visitor)}
              className={cn(
                "w-full text-left rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:border-primary/40 hover:bg-accent",
                checkedOut === visitor.id && "opacity-40 pointer-events-none"
              )}
            >
              <div className="flex items-center gap-3">
                {visitor.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={visitor.photo}
                    alt={visitor.firstName}
                    className="w-10 h-10 rounded-full object-cover border border-border"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-primary">
                      {visitor.firstName[0]}{visitor.lastName[0]}
                    </span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm">
                      {visitor.firstName} {visitor.lastName}
                    </p>
                    <Badge variant="outline" className="text-xs h-5">
                      {visitor.badgeNumber}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {visitor.company ? `${visitor.company} · ` : ""}
                    {visitor.purpose} · {visitor.hostName}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                    <Clock className="w-3 h-3" />
                    {formatDuration(visitor.checkInTime)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(visitor.checkInTime).toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Selected visitor confirmation */}
      {selectedVisitor && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <LogOut className="w-4 h-4" />
              Confirm Check-Out
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              {selectedVisitor.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={selectedVisitor.photo}
                  alt={selectedVisitor.firstName}
                  className="w-16 h-16 rounded-xl object-cover border border-border"
                />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="w-7 h-7 text-primary/40" />
                </div>
              )}
              <div>
                <p className="font-semibold text-lg">
                  {selectedVisitor.firstName} {selectedVisitor.lastName}
                </p>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" />
                  {selectedVisitor.company || "No company"}
                </p>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">Visitor ID</p>
                <p className="font-mono font-medium text-xs">{selectedVisitor.id}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">Badge</p>
                <p className="font-medium">{selectedVisitor.badgeNumber}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">Purpose</p>
                <p className="font-medium">{selectedVisitor.purpose}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">Host</p>
                <p className="font-medium">{selectedVisitor.hostName}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">Check-In</p>
                <p className="font-medium tabular-nums">
                  {new Date(selectedVisitor.checkInTime).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">Duration</p>
                <p className="font-medium tabular-nums">{formatDuration(selectedVisitor.checkInTime)}</p>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setSelectedVisitor(null)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-destructive hover:bg-destructive/90 text-white gap-2"
                onClick={() => handleCheckOut(selectedVisitor)}
              >
                <LogOut className="w-4 h-4" />
                Confirm Check-Out
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
