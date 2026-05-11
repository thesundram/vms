"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  User,
  Building2,
  Phone,
  Mail,
  Users,
  FileText,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CameraCapture } from "@/components/camera-capture";
import { useVMS, type VisitorPurpose } from "@/lib/store";
import { cn } from "@/lib/utils";

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  purpose: VisitorPurpose;
  hostName: string;
  hostDepartment: string;
  notes: string;
}

const PURPOSES: VisitorPurpose[] = [
  "Meeting",
  "Interview",
  "Delivery",
  "Maintenance",
  "Vendor",
  "Other",
];

const DEPARTMENTS = [
  "Engineering",
  "Sales",
  "Finance",
  "HR",
  "Operations",
  "Legal",
  "Marketing",
  "Executive",
  "Logistics",
  "Other",
];

type Step = "details" | "photo" | "review";

export default function CheckInPage() {
  const router = useRouter();
  const { addVisitor } = useVMS();
  const [step, setStep] = useState<Step>("details");
  const [photo, setPhoto] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    getValues,
  } = useForm<FormData>({
    defaultValues: {
      purpose: "Meeting",
      hostDepartment: "Engineering",
    },
  });

  const watchedValues = watch();

  const steps: { id: Step; label: string; number: number }[] = [
    { id: "details", label: "Visitor Details", number: 1 },
    { id: "photo", label: "Photo Capture", number: 2 },
    { id: "review", label: "Review & Confirm", number: 3 },
  ];

  const handleNext = () => {
    if (step === "details") {
      // Only validate form fields on the details step
      handleSubmit(() => setStep("photo"))();
    } else if (step === "photo") {
      setStep("review");
    }
  };

  const handleBack = () => {
    if (step === "photo") setStep("details");
    else if (step === "review") setStep("photo");
  };

  const onSubmit = async () => {
    setIsSubmitting(true);
    try {
      const values = getValues();
      const visitor = addVisitor({
        ...values,
        photo: photo || null,
        checkInTime: new Date().toISOString(),
      });
      toast.success(`${visitor.firstName} ${visitor.lastName} checked in successfully`, {
        description: `Badge: ${visitor.badgeNumber} · ID: ${visitor.id}`,
      });
      router.push(`/pass/${visitor.id}`);
    } catch {
      toast.error("Check-in failed. Please try again.");
      setIsSubmitting(false);
    }
  };

  const stepIndex = steps.findIndex((s) => s.id === step);

  return (
    <div className="max-w-2xl mx-auto">
      {/* Step indicator */}
      <div className="flex items-center gap-0 mb-8">
        {steps.map((s, i) => (
          <div key={s.id} className="flex items-center flex-1">
            <div className="flex items-center gap-2 flex-1">
              <div
                className={cn(
                  "flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold transition-colors shrink-0",
                  stepIndex > i
                    ? "bg-[oklch(0.56_0.17_158)] text-white"
                    : step === s.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {stepIndex > i ? <CheckCircle2 className="w-4 h-4" /> : s.number}
              </div>
              <span
                className={cn(
                  "text-sm hidden sm:inline",
                  step === s.id ? "font-semibold text-foreground" : "text-muted-foreground"
                )}
              >
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  "h-0.5 flex-1 mx-3 transition-colors",
                  stepIndex > i ? "bg-[oklch(0.56_0.17_158)]" : "bg-border"
                )}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Visitor Details */}
      {step === "details" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <User className="w-4 h-4" />
              Visitor Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  placeholder="John"
                  {...register("firstName", { required: "First name is required" })}
                  className={cn(errors.firstName && "border-destructive")}
                />
                {errors.firstName && (
                  <p className="text-xs text-destructive">{errors.firstName.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  placeholder="Doe"
                  {...register("lastName", { required: "Last name is required" })}
                  className={cn(errors.lastName && "border-destructive")}
                />
                {errors.lastName && (
                  <p className="text-xs text-destructive">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">
                  <Mail className="w-3.5 h-3.5 inline mr-1" />
                  Email Address *
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john@company.com"
                  {...register("email", {
                    required: "Email is required",
                    pattern: { value: /^\S+@\S+$/i, message: "Invalid email" },
                  })}
                  className={cn(errors.email && "border-destructive")}
                />
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">
                  <Phone className="w-3.5 h-3.5 inline mr-1" />
                  Phone Number
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+1 (555) 000-0000"
                  {...register("phone")}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="company">
                <Building2 className="w-3.5 h-3.5 inline mr-1" />
                Company / Organization
              </Label>
              <Input
                id="company"
                placeholder="Acme Corp"
                {...register("company")}
              />
            </div>

            <Separator />

            <div className="space-y-1.5">
              <Label htmlFor="purpose">Purpose of Visit *</Label>
              <Select
                defaultValue="Meeting"
                onValueChange={(v) => setValue("purpose", v as VisitorPurpose)}
              >
                <SelectTrigger id="purpose">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PURPOSES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="hostName">
                  <Users className="w-3.5 h-3.5 inline mr-1" />
                  Host Name *
                </Label>
                <Input
                  id="hostName"
                  placeholder="Jane Smith"
                  {...register("hostName", { required: "Host name is required" })}
                  className={cn(errors.hostName && "border-destructive")}
                />
                {errors.hostName && (
                  <p className="text-xs text-destructive">{errors.hostName.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="hostDepartment">Host Department</Label>
                <Select
                  defaultValue="Engineering"
                  onValueChange={(v) => setValue("hostDepartment", v)}
                >
                  <SelectTrigger id="hostDepartment">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPARTMENTS.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">
                <FileText className="w-3.5 h-3.5 inline mr-1" />
                Notes / Additional Info
              </Label>
              <Textarea
                id="notes"
                placeholder="Any relevant notes..."
                rows={2}
                {...register("notes")}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Photo Capture */}
      {step === "photo" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Capture Visitor Photo</CardTitle>
            <p className="text-sm text-muted-foreground">
              A photograph will be printed on the visitor pass. You may skip this step.
            </p>
          </CardHeader>
          <CardContent>
            <CameraCapture
              onCapture={(dataUrl) => setPhoto(dataUrl || null)}
              capturedPhoto={photo}
              autoStart
            />
            <p className="text-xs text-muted-foreground mt-3 text-center">
              By capturing a photo, you confirm the visitor has consented to photography per your facility privacy policy.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Review */}
      {step === "review" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Review &amp; Confirm
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Please verify all details before completing check-in.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4 items-start">
              <div className="w-16 h-20 rounded-lg overflow-hidden bg-muted border border-border shrink-0 flex items-center justify-center">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt="Visitor" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-6 h-6 text-muted-foreground/40" />
                )}
              </div>
              <div className="flex-1 space-y-1">
                <p className="font-semibold text-foreground">
                  {watchedValues.firstName} {watchedValues.lastName}
                </p>
                <p className="text-sm text-muted-foreground">{watchedValues.company || "No company"}</p>
                <p className="text-sm text-muted-foreground">{watchedValues.email}</p>
                {watchedValues.phone && (
                  <p className="text-sm text-muted-foreground">{watchedValues.phone}</p>
                )}
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">Purpose</p>
                <p className="font-medium">{watchedValues.purpose}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">Host</p>
                <p className="font-medium">{watchedValues.hostName}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">Department</p>
                <p className="font-medium">{watchedValues.hostDepartment}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">Check-In Time</p>
                <p className="font-medium tabular-nums">
                  {new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>

            {watchedValues.notes && (
              <div className="bg-muted rounded-lg px-3 py-2.5">
                <p className="text-xs text-muted-foreground mb-0.5">Notes</p>
                <p className="text-sm">{watchedValues.notes}</p>
              </div>
            )}

            <div className="bg-muted/50 border border-border rounded-lg px-3 py-2.5 text-xs text-muted-foreground leading-relaxed">
              By proceeding, you confirm that the visitor has read and agreed to your facility&apos;s visitor policy
              and that their data will be processed in accordance with applicable data protection regulations.
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6">
        <Button
          variant="outline"
          onClick={handleBack}
          disabled={step === "details"}
        >
          Back
        </Button>
        <div className="flex gap-2">
          {step !== "review" ? (
            <Button type="button" onClick={handleNext} className="gap-2">
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              onClick={onSubmit}
              disabled={isSubmitting}
              className="bg-[oklch(0.56_0.17_158)] hover:bg-[oklch(0.50_0.17_158)] text-white gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              {isSubmitting ? "Processing..." : "Complete Check-In"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
