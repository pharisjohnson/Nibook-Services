import React, { useState, useEffect } from "react";
import {
  useGetAvailability,
  useUpdateAvailability,
  useListBlockedDates,
  useCreateBlockedDate,
  useDeleteBlockedDate,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetAvailabilityQueryKey, getListBlockedDatesQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Save, Info, Ban, X, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
type Day = typeof DAYS[number];

const DAY_LABELS: Record<Day, string> = {
  monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday",
  thursday: "Thursday", friday: "Friday", saturday: "Saturday", sunday: "Sunday",
};

const TIMES = [
  "06:00 AM","06:30 AM","07:00 AM","07:30 AM","08:00 AM","08:30 AM","09:00 AM","09:30 AM",
  "10:00 AM","10:30 AM","11:00 AM","11:30 AM","12:00 PM","12:30 PM","01:00 PM","01:30 PM",
  "02:00 PM","02:30 PM","03:00 PM","03:30 PM","04:00 PM","04:30 PM","05:00 PM","05:30 PM",
  "06:00 PM","06:30 PM","07:00 PM","07:30 PM","08:00 PM","08:30 PM","09:00 PM",
];

function to12h(t: string) {
  const [h, m] = t.split(":").map(Number);
  const ampm = h < 12 ? "AM" : "PM";
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")} ${ampm}`;
}

function to24h(t: string) {
  const [time, ampm] = t.split(" ");
  const [h, m] = time.split(":").map(Number);
  const hour = ampm === "PM" ? (h === 12 ? 12 : h + 12) : (h === 12 ? 0 : h);
  return `${hour.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
}

function diffHours(start: string, end: string) {
  const s = start.split(":").map(Number);
  const e = end.split(":").map(Number);
  return ((e[0] * 60 + e[1]) - (s[0] * 60 + s[1])) / 60;
}

const BUFFER_OPTIONS = [
  { label: "No buffer", value: "0" }, { label: "5 minutes", value: "5" },
  { label: "10 minutes", value: "10" }, { label: "15 minutes", value: "15" },
  { label: "30 minutes", value: "30" }, { label: "1 hour", value: "60" },
];
const NOTICE_OPTIONS = [
  { label: "30 minutes", value: "0.5" }, { label: "1 hour", value: "1" },
  { label: "2 hours", value: "2" }, { label: "4 hours", value: "4" },
  { label: "24 hours", value: "24" }, { label: "48 hours", value: "48" },
];
const ADVANCE_OPTIONS = [
  { label: "1 week", value: "7" }, { label: "2 weeks", value: "14" },
  { label: "30 days (1 month)", value: "30" }, { label: "60 days", value: "60" },
  { label: "90 days (3 months)", value: "90" },
];
const CANCEL_OPTIONS = [
  { label: "1 hour before", value: "1" }, { label: "4 hours before", value: "4" },
  { label: "Lock 24 hours before", value: "24" }, { label: "48 hours before", value: "48" },
];

export default function Availability() {
  const { data: availability, isLoading } = useGetAvailability();
  const { data: blockedDates, isLoading: blockedLoading } = useListBlockedDates();
  const updateAvailability = useUpdateAvailability();
  const createBlockedDate = useCreateBlockedDate();
  const deleteBlockedDate = useDeleteBlockedDate();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [schedule, setSchedule] = useState<Record<Day, { enabled: boolean; startTime: string; endTime: string }>>({
    monday: { enabled: true, startTime: "08:00", endTime: "18:00" },
    tuesday: { enabled: true, startTime: "08:00", endTime: "18:00" },
    wednesday: { enabled: true, startTime: "09:00", endTime: "17:00" },
    thursday: { enabled: true, startTime: "08:00", endTime: "18:00" },
    friday: { enabled: true, startTime: "08:00", endTime: "19:00" },
    saturday: { enabled: true, startTime: "09:00", endTime: "16:00" },
    sunday: { enabled: false, startTime: "10:00", endTime: "14:00" },
  });
  const [bufferMinutes, setBufferMinutes] = useState(15);
  const [minNoticeHours, setMinNoticeHours] = useState(2);
  const [maxAdvanceDays, setMaxAdvanceDays] = useState(30);
  const [cancellationWindowHours, setCancellationWindowHours] = useState(24);
  const [newDate, setNewDate] = useState("");
  const [newReason, setNewReason] = useState("");

  useEffect(() => {
    if (!availability) return;
    const s: typeof schedule = {} as typeof schedule;
    for (const day of DAYS) {
      s[day] = {
        enabled: availability[day].enabled,
        startTime: availability[day].startTime,
        endTime: availability[day].endTime,
      };
    }
    setSchedule(s);
    setBufferMinutes(availability.bufferMinutes ?? 15);
    setMinNoticeHours(availability.minNoticeHours ?? 2);
    setMaxAdvanceDays(availability.maxAdvanceDays ?? 30);
    setCancellationWindowHours(availability.cancellationWindowHours ?? 24);
  }, [availability]);

  const handleSave = async () => {
    const body: Record<string, unknown> = {
      bufferMinutes,
      minNoticeHours,
      maxAdvanceDays,
      cancellationWindowHours,
    };
    for (const day of DAYS) {
      body[day] = schedule[day];
    }
    await updateAvailability.mutateAsync(body as Parameters<typeof updateAvailability.mutateAsync>[0], {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAvailabilityQueryKey() });
        toast({ title: "Availability saved" });
      },
      onError: () => toast({ title: "Failed to save", variant: "destructive" }),
    });
  };

  const handleAddBlocked = async () => {
    if (!newDate) return;
    await createBlockedDate.mutateAsync({ date: newDate, reason: newReason || undefined }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBlockedDatesQueryKey() });
        setNewDate(""); setNewReason("");
        toast({ title: "Date blocked" });
      },
      onError: () => toast({ title: "Failed to block date", variant: "destructive" }),
    });
  };

  const handleDeleteBlocked = async (id: number) => {
    await deleteBlockedDate.mutateAsync({ id }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListBlockedDatesQueryKey() }),
      onError: () => toast({ title: "Failed to remove date", variant: "destructive" }),
    });
  };

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Availability</h2>
          <p className="text-muted-foreground mt-1">Set your working hours, time off, and booking rules.</p>
        </div>
        <Button onClick={handleSave} disabled={updateAvailability.isPending} className="bg-primary text-white">
          <Save className="h-4 w-4 mr-2" />
          Save Changes
        </Button>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
        <Info className="h-4 w-4 mt-0.5 shrink-0 text-blue-500" />
        <p><strong>Info:</strong> These settings control how clients can book on your public booking page. Time zone: <strong>Nairobi (EAT)</strong>.</p>
      </div>

      {/* Weekly schedule */}
      <div className="bg-white rounded-xl border divide-y">
        {isLoading ? (
          Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-4">
              <Skeleton className="h-6 w-10 rounded-full" />
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-9 w-28 ml-auto" />
              <Skeleton className="h-5 w-4" />
              <Skeleton className="h-9 w-28" />
            </div>
          ))
        ) : (
          DAYS.map((day) => {
            const { enabled, startTime, endTime } = schedule[day];
            const hours = enabled ? diffHours(startTime, endTime) : 0;
            return (
              <div key={day} className="flex items-center gap-4 px-6 py-4">
                <Switch
                  checked={enabled}
                  onCheckedChange={(v) => setSchedule(s => ({ ...s, [day]: { ...s[day], enabled: v } }))}
                />
                <span className="font-medium w-28">{DAY_LABELS[day]}</span>
                {enabled ? (
                  <>
                    <div className="flex items-center gap-2 ml-auto">
                      <Select value={to12h(startTime)} onValueChange={(v) => setSchedule(s => ({ ...s, [day]: { ...s[day], startTime: to24h(v) } }))}>
                        <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                        <SelectContent>{TIMES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                      </Select>
                      <span className="text-muted-foreground">–</span>
                      <Select value={to12h(endTime)} onValueChange={(v) => setSchedule(s => ({ ...s, [day]: { ...s[day], endTime: to24h(v) } }))}>
                        <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                        <SelectContent>{TIMES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground w-12 justify-end">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{hours}h</span>
                    </div>
                  </>
                ) : (
                  <span className="text-muted-foreground text-sm ml-auto italic">Unavailable</span>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Blocked dates */}
      <div className="bg-white rounded-xl border p-6 space-y-4">
        <div className="flex items-start gap-3">
          <Ban className="h-5 w-5 text-red-500 mt-0.5" />
          <div>
            <h3 className="font-semibold">Time-off & Blackout Dates</h3>
            <p className="text-sm text-muted-foreground">Block specific days without changing your weekly schedule. Clients won't be able to book on these dates.</p>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-sm font-medium">Add a blocked date</span>
          <input
            type="date"
            value={newDate}
            onChange={e => setNewDate(e.target.value)}
            className="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <Input
            placeholder="Reason (e.g. Holiday, Vacation)"
            value={newReason}
            onChange={e => setNewReason(e.target.value)}
            className="w-60"
          />
          <Button onClick={handleAddBlocked} disabled={!newDate || createBlockedDate.isPending} className="bg-primary text-white">
            + Block Date
          </Button>
        </div>
        {!blockedLoading && blockedDates && blockedDates.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            <p className="w-full text-sm text-muted-foreground">{blockedDates.length} date{blockedDates.length !== 1 ? "s" : ""} blocked</p>
            {blockedDates.map(bd => (
              <div key={bd.id} className="flex items-center gap-1.5 bg-red-50 border border-red-200 text-red-700 rounded-full px-3 py-1 text-sm">
                <Ban className="h-3.5 w-3.5" />
                <span className="font-medium">{new Date(bd.date + "T00:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}</span>
                {bd.reason && <span className="text-red-500">· {bd.reason}</span>}
                <button onClick={() => handleDeleteBlocked(bd.id)} className="ml-1 hover:text-red-900">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking rules */}
      <div className="bg-white rounded-xl border p-6 space-y-5">
        <div>
          <h3 className="font-semibold">Booking Rules</h3>
          <p className="text-sm text-muted-foreground">Control how and when clients can schedule and cancel appointments.</p>
        </div>
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Buffer between appointments</label>
            <Select value={String(bufferMinutes)} onValueChange={v => setBufferMinutes(Number(v))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{BUFFER_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">Give yourself time to clean up between clients.</p>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Minimum booking notice</label>
            <Select value={String(minNoticeHours)} onValueChange={v => setMinNoticeHours(Number(v))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{NOTICE_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">Earliest a client can book before an appointment.</p>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Maximum advance booking</label>
            <Select value={String(maxAdvanceDays)} onValueChange={v => setMaxAdvanceDays(Number(v))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{ADVANCE_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">How far in the future clients can book.</p>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium flex items-center gap-2">
              Cancellation window <Badge className="text-xs bg-blue-100 text-blue-700 border-0">New</Badge>
            </label>
            <Select value={String(cancellationWindowHours)} onValueChange={v => setCancellationWindowHours(Number(v))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{CANCEL_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">After this point clients cannot cancel on their own — they must contact you directly.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
