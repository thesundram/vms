"use client";

import { useParams, useRouter } from "next/navigation";
import { useVMS } from "@/lib/store";
import {
  Printer,
  ArrowLeft,
  LogOut,
  ShieldCheck,
  User,
  Building2,
  Clock,
  Phone,
  Mail,
  Calendar,
  Hash,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { AppSidebar } from "@/components/app-sidebar";
import { AppHeader } from "@/components/app-header";

function QRPlaceholder({ value }: { value: string }) {
  // Simple visual QR-like placeholder using the visitor ID
  const blocks = value.split("").map((c) => c.charCodeAt(0));
  const size = 8;
  const grid = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, col) => {
      const idx = (row * size + col) % blocks.length;
      return blocks[idx] % 2 === 0;
    })
  );

  return (
    <div className="p-2 bg-white border border-gray-200 rounded-lg inline-block" role="img" aria-label="QR Code">
      <div className={`grid gap-0`} style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
        {grid.map((row, r) =>
          row.map((filled, c) => (
            <div
              key={`${r}-${c}`}
              className={`w-4 h-4 ${filled ? "bg-gray-900" : "bg-white"}`}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default function VisitorPassPage() {
  const params = useParams();
  const router = useRouter();
  const { getVisitor, checkOutVisitor } = useVMS();
  const visitor = getVisitor(params.id as string);

  if (!visitor) {
    return (
      <div className="flex min-h-screen bg-background">
        <AppSidebar />
        <div className="flex flex-col flex-1">
          <AppHeader />
          <main className="flex-1 flex items-center justify-center p-6">
            <div className="text-center space-y-3">
              <ShieldCheck className="w-10 h-10 text-muted-foreground/30 mx-auto" />
              <p className="text-muted-foreground">Visitor not found.</p>
              <Button variant="outline" onClick={() => router.push("/visitors")}>
                Back to Visitor Log
              </Button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const handlePrint = () => window.print();

  const handleCheckOut = () => {
    checkOutVisitor(visitor.id);
    toast.success(`${visitor.firstName} ${visitor.lastName} checked out`);
    router.push("/check-out");
  };

  const checkInDate = new Date(visitor.checkInTime);

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />
      <div className="flex flex-col flex-1 min-w-0">
        <AppHeader />
        <main className="flex-1 p-6 overflow-auto">
          {/* Actions bar — hidden on print */}
          <div className="flex items-center justify-between mb-6 print:hidden">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.back()}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <div className="flex gap-2">
              {visitor.status === "checked-in" && (
                <Button
                  variant="destructive"
                  size="sm"
                  className="gap-2"
                  onClick={handleCheckOut}
                >
                  <LogOut className="w-4 h-4" />
                  Check Out
                </Button>
              )}
              <Button size="sm" className="gap-2" onClick={handlePrint}>
                <Printer className="w-4 h-4" />
                Print Pass
              </Button>
            </div>
          </div>

          {/* Visitor Pass Card */}
          <div className="flex justify-center">
            <div
              id="visitor-pass-print"
              className="w-full max-w-md bg-card border border-border rounded-2xl overflow-hidden shadow-lg"
            >
              {/* Pass header */}
              <div className="bg-primary px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-primary-foreground" />
                  <span className="text-primary-foreground font-bold text-sm tracking-wide uppercase">
                    VisitorIQ
                  </span>
                </div>
                <Badge
                  className={`text-xs font-semibold border-0 ${
                    visitor.status === "checked-in"
                      ? "bg-[oklch(0.56_0.17_158)] text-white"
                      : "bg-[oklch(0.55_0.14_35)] text-white"
                  }`}
                >
                  {visitor.status === "checked-in" ? "ACTIVE" : "DEPARTED"}
                </Badge>
              </div>

              {/* Photo + Name section */}
              <div className="px-6 py-5 flex items-start gap-5">
                <div className="shrink-0">
                  {visitor.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={visitor.photo}
                      alt={`${visitor.firstName} ${visitor.lastName}`}
                      className="w-24 h-24 rounded-xl object-cover border-2 border-border"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-xl bg-muted border-2 border-border flex items-center justify-center">
                      <User className="w-10 h-10 text-muted-foreground/30" />
                    </div>
                  )}
                </div>
                <div className="flex-1 pt-1 space-y-1.5">
                  <div>
                    <p className="text-xl font-bold text-foreground leading-tight">
                      {visitor.firstName} {visitor.lastName}
                    </p>
                    {visitor.company && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5">
                        <Building2 className="w-3.5 h-3.5" />
                        {visitor.company}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs font-mono px-2 py-0.5">
                      {visitor.badgeNumber}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {visitor.purpose}
                    </Badge>
                  </div>
                  <div className="font-mono text-xs text-muted-foreground break-all">
                    <Hash className="w-3 h-3 inline mr-0.5" />
                    {visitor.id}
                  </div>
                </div>
              </div>

              <Separator />

              {/* Details grid */}
              <div className="px-6 py-4 grid grid-cols-2 gap-4">
                <div className="space-y-0.5">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Host</p>
                  <p className="text-sm font-medium">{visitor.hostName}</p>
                  <p className="text-xs text-muted-foreground">{visitor.hostDepartment}</p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Check-In</p>
                  <p className="text-sm font-medium tabular-nums">
                    {checkInDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {checkInDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </p>
                </div>
                {visitor.email && (
                  <div className="space-y-0.5">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Email</p>
                    <p className="text-xs font-medium truncate flex items-center gap-1">
                      <Mail className="w-3 h-3 shrink-0" />
                      {visitor.email}
                    </p>
                  </div>
                )}
                {visitor.phone && (
                  <div className="space-y-0.5">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Phone</p>
                    <p className="text-xs font-medium flex items-center gap-1">
                      <Phone className="w-3 h-3 shrink-0" />
                      {visitor.phone}
                    </p>
                  </div>
                )}
                {visitor.checkOutTime && (
                  <div className="space-y-0.5 col-span-2">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Check-Out</p>
                    <p className="text-sm font-medium tabular-nums flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(visitor.checkOutTime).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                      <span className="text-muted-foreground text-xs">·</span>
                      <span className="text-xs text-muted-foreground">
                        Duration:{" "}
                        {(() => {
                          const diff = new Date(visitor.checkOutTime).getTime() - new Date(visitor.checkInTime).getTime();
                          const hrs = Math.floor(diff / (1000 * 60 * 60));
                          const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                          return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
                        })()}
                      </span>
                    </p>
                  </div>
                )}
                {visitor.notes && (
                  <div className="col-span-2 bg-muted rounded-lg px-3 py-2">
                    <p className="text-xs text-muted-foreground mb-0.5">Notes</p>
                    <p className="text-xs">{visitor.notes}</p>
                  </div>
                )}
              </div>

              <Separator />

              {/* QR + footer */}
              <div className="px-6 py-4 flex items-center justify-between">
                <QRPlaceholder value={visitor.id} />
                <div className="text-right space-y-1">
                  <div className="flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
                    <Calendar className="w-3 h-3" />
                    <span>Valid for day of issue only</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    This pass must be worn visibly at all times.
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Return badge to reception on departure.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
