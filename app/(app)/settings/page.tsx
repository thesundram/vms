"use client";

import {
  Shield,
  Database,
  Bell,
  Printer,
  Users,
  Lock,
  Building2,
  Clock,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function SettingsPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Facility Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            Facility Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Facility Name</Label>
              <Input defaultValue="Headquarters" />
            </div>
            <div className="space-y-1.5">
              <Label>Reception Email</Label>
              <Input type="email" defaultValue="reception@facility.com" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Address</Label>
            <Input defaultValue="123 Enterprise Blvd, Suite 100" />
          </div>
          <Button size="sm">Save Facility Info</Button>
        </CardContent>
      </Card>

      {/* Visitor Pass */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Printer className="w-4 h-4" />
            Visitor Pass Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Require Photo</p>
              <p className="text-xs text-muted-foreground">
                Prevent check-in completion without a captured photo
              </p>
            </div>
            <Switch defaultChecked={false} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Auto-print Pass on Check-In</p>
              <p className="text-xs text-muted-foreground">
                Automatically open the print dialog after successful check-in
              </p>
            </div>
            <Switch defaultChecked={false} />
          </div>
          <Separator />
          <div className="space-y-1.5">
            <Label>Pass Validity</Label>
            <Select defaultValue="day">
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Valid for day of issue</SelectItem>
                <SelectItem value="visit">Valid for this visit only</SelectItem>
                <SelectItem value="week">Valid for 7 days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Security & Privacy */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Security &amp; Privacy
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Data Retention</p>
              <p className="text-xs text-muted-foreground">
                Automatically purge visitor records older than the set period
              </p>
            </div>
            <Select defaultValue="90">
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">30 days</SelectItem>
                <SelectItem value="60">60 days</SelectItem>
                <SelectItem value="90">90 days</SelectItem>
                <SelectItem value="365">1 year</SelectItem>
                <SelectItem value="never">Never</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Visitor Privacy Consent</p>
              <p className="text-xs text-muted-foreground">
                Display a privacy notice to visitors during check-in
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Audit Log</p>
              <p className="text-xs text-muted-foreground">
                Log all administrative actions for compliance
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Bell className="w-4 h-4" />
            Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Notify Host on Visitor Arrival</p>
              <p className="text-xs text-muted-foreground">
                Send an email notification to the host when their visitor checks in
              </p>
            </div>
            <Switch defaultChecked={false} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Overstay Alerts</p>
              <p className="text-xs text-muted-foreground">
                Alert reception when a visitor has been on-site beyond the expected duration
              </p>
            </div>
            <Switch defaultChecked={false} />
          </div>
          <Separator />
          <div className="space-y-1.5">
            <Label>Overstay Threshold</Label>
            <Select defaultValue="120">
              <SelectTrigger className="w-48">
                <Clock className="w-3.5 h-3.5 mr-1.5" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="60">1 hour</SelectItem>
                <SelectItem value="120">2 hours</SelectItem>
                <SelectItem value="240">4 hours</SelectItem>
                <SelectItem value="480">8 hours</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Database className="w-4 h-4" />
            Data Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Export All Records</p>
              <p className="text-xs text-muted-foreground">
                Download a full CSV export of all visitor data
              </p>
            </div>
            <Button variant="outline" size="sm" className="gap-2">
              Export CSV
            </Button>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-destructive">Clear All Data</p>
              <p className="text-xs text-muted-foreground">
                Permanently delete all visitor records from local storage
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="border-destructive text-destructive hover:bg-destructive/5 gap-2"
              onClick={() => {
                if (
                  typeof window !== "undefined" &&
                  window.confirm(
                    "Are you sure? This will permanently erase ALL visitor records and cannot be undone."
                  )
                ) {
                  localStorage.removeItem("vms_visitors");
                  localStorage.removeItem("vms_activity_log");
                  localStorage.removeItem("vms_badge_counter");
                  window.location.reload();
                }
              }}
            >
              <Lock className="w-3.5 h-3.5" />
              Clear Data
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <Users className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <p className="text-sm font-semibold">VisitorIQ v1.0</p>
              <p className="text-xs text-muted-foreground">
                Comprehensive Visitor Management System &mdash; Built with Next.js
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
