"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

export type VisitorStatus = "checked-in" | "checked-out";
export type VisitorPurpose =
  | "Meeting"
  | "Interview"
  | "Delivery"
  | "Maintenance"
  | "Vendor"
  | "Other";

export interface Visitor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  purpose: VisitorPurpose;
  hostName: string;
  hostDepartment: string;
  photo: string | null; // base64 data URL
  checkInTime: string; // ISO string
  checkOutTime: string | null; // ISO string
  status: VisitorStatus;
  badgeNumber: string;
  notes: string;
}

export interface ActivityLog {
  id: string;
  visitorId: string;
  visitorName: string;
  action: "check-in" | "check-out";
  timestamp: string;
  hostName: string;
  purpose: VisitorPurpose;
}

interface VMSStore {
  visitors: Visitor[];
  activityLog: ActivityLog[];
  addVisitor: (visitor: Omit<Visitor, "id" | "badgeNumber" | "status" | "checkOutTime">) => Visitor;
  checkOutVisitor: (id: string) => void;
  getVisitor: (id: string) => Visitor | undefined;
  getActiveVisitors: () => Visitor[];
  deleteVisitor: (id: string) => void;
}

const VMSContext = createContext<VMSStore | null>(null);

const SEED_VISITORS: Visitor[] = [
  {
    id: "VIS-20240001",
    firstName: "Sarah",
    lastName: "Mitchell",
    email: "sarah.mitchell@acmecorp.com",
    phone: "+1 (555) 234-5678",
    company: "Acme Corp",
    purpose: "Meeting",
    hostName: "James Patterson",
    hostDepartment: "Sales",
    photo: null,
    checkInTime: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    checkOutTime: null,
    status: "checked-in",
    badgeNumber: "B-0001",
    notes: "Q2 partnership discussion",
  },
  {
    id: "VIS-20240002",
    firstName: "David",
    lastName: "Chen",
    email: "d.chen@techbridge.io",
    phone: "+1 (555) 876-5432",
    company: "TechBridge",
    purpose: "Interview",
    hostName: "Priya Sharma",
    hostDepartment: "Engineering",
    photo: null,
    checkInTime: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    checkOutTime: null,
    status: "checked-in",
    badgeNumber: "B-0002",
    notes: "Senior backend engineer candidate",
  },
  {
    id: "VIS-20240003",
    firstName: "Maria",
    lastName: "Santos",
    email: "m.santos@globalvend.com",
    phone: "+1 (555) 345-6789",
    company: "Global Vendor Solutions",
    purpose: "Vendor",
    hostName: "Tom Harris",
    hostDepartment: "Operations",
    photo: null,
    checkInTime: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    checkOutTime: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    status: "checked-out",
    badgeNumber: "B-0003",
    notes: "",
  },
  {
    id: "VIS-20240004",
    firstName: "Robert",
    lastName: "Kimura",
    email: "r.kimura@fastlogistics.net",
    phone: "+1 (555) 456-7890",
    company: "Fast Logistics",
    purpose: "Delivery",
    hostName: "Warehouse Staff",
    hostDepartment: "Logistics",
    photo: null,
    checkInTime: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    checkOutTime: new Date(Date.now() - 1000 * 60 * 100).toISOString(),
    status: "checked-out",
    badgeNumber: "B-0004",
    notes: "Package #PKG-8821",
  },
  {
    id: "VIS-20240005",
    firstName: "Aisha",
    lastName: "Okonkwo",
    email: "a.okonkwo@consultpro.com",
    phone: "+1 (555) 567-8901",
    company: "ConsultPro",
    purpose: "Meeting",
    hostName: "Elena Rodriguez",
    hostDepartment: "Finance",
    photo: null,
    checkInTime: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    checkOutTime: null,
    status: "checked-in",
    badgeNumber: "B-0005",
    notes: "Annual audit review",
  },
];

const SEED_LOGS: ActivityLog[] = SEED_VISITORS.flatMap((v) => {
  const logs: ActivityLog[] = [
    {
      id: `LOG-${v.id}-IN`,
      visitorId: v.id,
      visitorName: `${v.firstName} ${v.lastName}`,
      action: "check-in",
      timestamp: v.checkInTime,
      hostName: v.hostName,
      purpose: v.purpose,
    },
  ];
  if (v.checkOutTime) {
    logs.push({
      id: `LOG-${v.id}-OUT`,
      visitorId: v.id,
      visitorName: `${v.firstName} ${v.lastName}`,
      action: "check-out",
      timestamp: v.checkOutTime,
      hostName: v.hostName,
      purpose: v.purpose,
    });
  }
  return logs;
});

let badgeCounter = 6;

function generateId(): string {
  const timestamp = Date.now();
  const rand = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0");
  return `VIS-${timestamp}-${rand}`;
}

function generateBadge(): string {
  const num = badgeCounter++;
  return `B-${num.toString().padStart(4, "0")}`;
}

export function VMSProvider({ children }: { children: React.ReactNode }) {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [activityLog, setActivityLog] = useState<ActivityLog[]>([]);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    try {
      const storedVisitors = localStorage.getItem("vms_visitors");
      const storedLogs = localStorage.getItem("vms_activity_log");
      const storedCounter = localStorage.getItem("vms_badge_counter");

      if (storedVisitors && storedLogs) {
        setVisitors(JSON.parse(storedVisitors));
        setActivityLog(JSON.parse(storedLogs));
        if (storedCounter) badgeCounter = parseInt(storedCounter);
      } else {
        setVisitors(SEED_VISITORS);
        setActivityLog(SEED_LOGS);
        localStorage.setItem("vms_visitors", JSON.stringify(SEED_VISITORS));
        localStorage.setItem("vms_activity_log", JSON.stringify(SEED_LOGS));
        localStorage.setItem("vms_badge_counter", "6");
      }
    } catch {
      setVisitors(SEED_VISITORS);
      setActivityLog(SEED_LOGS);
    }
  }, []);

  const persist = useCallback(
    (newVisitors: Visitor[], newLogs: ActivityLog[]) => {
      try {
        localStorage.setItem("vms_visitors", JSON.stringify(newVisitors));
        localStorage.setItem("vms_activity_log", JSON.stringify(newLogs));
        localStorage.setItem("vms_badge_counter", badgeCounter.toString());
      } catch {
        // silent fail
      }
    },
    []
  );

  const addVisitor = useCallback(
    (data: Omit<Visitor, "id" | "badgeNumber" | "status" | "checkOutTime">) => {
      const newVisitor: Visitor = {
        ...data,
        id: generateId(),
        badgeNumber: generateBadge(),
        status: "checked-in",
        checkOutTime: null,
      };
      const newLog: ActivityLog = {
        id: `LOG-${newVisitor.id}-IN`,
        visitorId: newVisitor.id,
        visitorName: `${newVisitor.firstName} ${newVisitor.lastName}`,
        action: "check-in",
        timestamp: newVisitor.checkInTime,
        hostName: newVisitor.hostName,
        purpose: newVisitor.purpose,
      };
      setVisitors((prev) => {
        const updated = [newVisitor, ...prev];
        setActivityLog((prevLogs) => {
          const updatedLogs = [newLog, ...prevLogs];
          persist(updated, updatedLogs);
          return updatedLogs;
        });
        return updated;
      });
      return newVisitor;
    },
    [persist]
  );

  const checkOutVisitor = useCallback(
    (id: string) => {
      const checkOutTime = new Date().toISOString();
      setVisitors((prev) => {
        const updated = prev.map((v) =>
          v.id === id ? { ...v, status: "checked-out" as VisitorStatus, checkOutTime } : v
        );
        const visitor = updated.find((v) => v.id === id);
        if (!visitor) return prev;
        const newLog: ActivityLog = {
          id: `LOG-${id}-OUT-${Date.now()}`,
          visitorId: id,
          visitorName: `${visitor.firstName} ${visitor.lastName}`,
          action: "check-out",
          timestamp: checkOutTime,
          hostName: visitor.hostName,
          purpose: visitor.purpose,
        };
        setActivityLog((prevLogs) => {
          const updatedLogs = [newLog, ...prevLogs];
          persist(updated, updatedLogs);
          return updatedLogs;
        });
        return updated;
      });
    },
    [persist]
  );

  const getVisitor = useCallback(
    (id: string) => visitors.find((v) => v.id === id),
    [visitors]
  );

  const getActiveVisitors = useCallback(
    () => visitors.filter((v) => v.status === "checked-in"),
    [visitors]
  );

  const deleteVisitor = useCallback(
    (id: string) => {
      setVisitors((prev) => {
        const updated = prev.filter((v) => v.id !== id);
        setActivityLog((prevLogs) => {
          const updatedLogs = prevLogs.filter((l) => l.visitorId !== id);
          persist(updated, updatedLogs);
          return updatedLogs;
        });
        return updated;
      });
    },
    [persist]
  );

  return (
    <VMSContext.Provider
      value={{
        visitors,
        activityLog,
        addVisitor,
        checkOutVisitor,
        getVisitor,
        getActiveVisitors,
        deleteVisitor,
      }}
    >
      {children}
    </VMSContext.Provider>
  );
}

export function useVMS(): VMSStore {
  const ctx = useContext(VMSContext);
  if (!ctx) throw new Error("useVMS must be used within VMSProvider");
  return ctx;
}
