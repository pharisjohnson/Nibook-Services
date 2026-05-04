import React, { useState, useEffect } from "react";
import { useGetWorkspace, useUpdateWorkspace } from "@workspace/api-client-react";
import { getGetWorkspaceQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Save, ExternalLink, Copy, Check, Link2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type Tab = "business" | "theme" | "payments" | "whatsapp" | "policy" | "widget" | "connections" | "support";

const TABS: { key: Tab; label: string }[] = [
  { key: "business", label: "Business" },
  { key: "theme", label: "Theme" },
  { key: "payments", label: "Payments" },
  { key: "whatsapp", label: "WhatsApp" },
  { key: "policy", label: "Policy" },
  { key: "widget", label: "Widget" },
  { key: "connections", label: "Connections" },
  { key: "support", label: "Support" },
];

const THEMES = [
  { key: "classic", label: "Classic", topColor: "#2563EB", bgColor: "#f8faff" },
  { key: "midnight", label: "Midnight", topColor: "#1e293b", bgColor: "#0f172a" },
  { key: "ocean", label: "Ocean", topColor: "#38bdf8", bgColor: "#f0f9ff" },
  { key: "forest", label: "Forest", topColor: "#22c55e", bgColor: "#f0fdf4" },
  { key: "rose", label: "Rose", topColor: "#f43f5e", bgColor: "#fff1f2" },
  { key: "amber", label: "Amber", topColor: "#f59e0b", bgColor: "#fffbeb" },
];

const CONNECTIONS = [
  { name: "Google Calendar", description: "Sync bookings automatically", icon: "🗓" },
  { name: "Slack", description: "Get booking notifications in Slack", icon: "💬" },
  { name: "Zapier", description: "Connect with 5,000+ apps", icon: "⚡" },
];

export default function Settings() {
  const { data: workspace, isLoading } = useGetWorkspace();
  const updateWorkspace = useUpdateWorkspace();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [tab, setTab] = useState<Tab>("business");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [theme, setTheme] = useState("classic");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [cancellationPolicy, setCancellationPolicy] = useState("");
  const [showPolicy, setShowPolicy] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!workspace) return;
    setBusinessName(workspace.businessName);
    setPhone(workspace.phone);
    setEmail(workspace.email);
    setTheme(workspace.theme);
    setWhatsappNumber(workspace.whatsappNumber ?? "");
    setCancellationPolicy(workspace.cancellationPolicy ?? "");
    setShowPolicy(workspace.showPolicyOnBooking ?? false);
  }, [workspace]);

  const handleSave = async () => {
    const body: Record<string, unknown> = {};
    if (tab === "business") { body.businessName = businessName; body.phone = phone; body.email = email; }
    if (tab === "theme") { body.theme = theme; }
    if (tab === "whatsapp") { body.whatsappNumber = whatsappNumber; }
    if (tab === "policy") { body.cancellationPolicy = cancellationPolicy; body.showPolicyOnBooking = showPolicy; }
    await updateWorkspace.mutateAsync(body as Parameters<typeof updateWorkspace.mutateAsync>[0], {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetWorkspaceQueryKey() });
        toast({ title: "Settings saved" });
      },
      onError: () => toast({ title: "Failed to save", variant: "destructive" }),
    });
  };

  const handleCopy = () => {
    const url = `nibook.com/book/${workspace?.slug}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const charCount = cancellationPolicy.length;

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
          <p className="text-muted-foreground mt-1">Manage your workspace preferences.</p>
        </div>
        {["business","theme","whatsapp","policy"].includes(tab) && (
          <Button onClick={handleSave} disabled={updateWorkspace.isPending} className="bg-primary text-white">
            <Save className="h-4 w-4 mr-2" /> Save Changes
          </Button>
        )}
      </div>

      {/* Tab nav */}
      <div className="flex gap-1 border-b overflow-x-auto">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors",
              tab === t.key
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border p-6">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        ) : (
          <>
            {/* Business tab */}
            {tab === "business" && (
              <div className="space-y-6 max-w-2xl">
                <div>
                  <h3 className="font-semibold text-base">Business Profile</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">This info appears on your public booking page.</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Business name</Label>
                    <Input value={businessName} onChange={e => setBusinessName(e.target.value)} placeholder="Your business name" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Phone number</Label>
                    <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+254 700 000 000" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Contact email</Label>
                  <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
                </div>
                <div className="space-y-1.5">
                  <Label>Your booking link</Label>
                  <div className="flex items-center gap-2 border rounded-md px-3 py-2 bg-gray-50">
                    <span className="text-muted-foreground text-sm select-none">nibook.com/book/</span>
                    <span className="text-primary font-medium text-sm">{workspace?.slug}</span>
                    <button onClick={handleCopy} className="ml-auto text-muted-foreground hover:text-foreground transition-colors">
                      {copied ? <Check className="h-4 w-4 text-green-500" /> : <ExternalLink className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Theme tab */}
            {tab === "theme" && (
              <div className="space-y-5">
                <div>
                  <h3 className="font-semibold text-base">Page Theme</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">Choose how your public booking page looks to clients.</p>
                </div>
                <div className="grid grid-cols-3 gap-4 max-w-2xl">
                  {THEMES.map(t => (
                    <button
                      key={t.key}
                      onClick={() => setTheme(t.key)}
                      className={cn(
                        "border-2 rounded-xl overflow-hidden text-center transition-all",
                        theme === t.key ? "border-primary shadow-sm" : "border-border hover:border-gray-400"
                      )}
                    >
                      <div className="relative h-20" style={{ backgroundColor: t.bgColor }}>
                        <div className="h-5 w-full" style={{ backgroundColor: t.topColor }} />
                        <div className="px-3 pt-2 space-y-1.5">
                          <div className="h-2 rounded-full w-3/4 bg-current opacity-20" />
                          <div className="h-2 rounded-full w-1/2 bg-current opacity-10" />
                        </div>
                        {theme === t.key && (
                          <div className="absolute top-2 right-2 bg-primary text-white rounded-full w-5 h-5 flex items-center justify-center">
                            <Check className="h-3 w-3" />
                          </div>
                        )}
                      </div>
                      <div className="py-2 text-sm font-medium border-t">{t.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Payments tab */}
            {tab === "payments" && (
              <div className="space-y-5 max-w-2xl">
                <div>
                  <h3 className="font-semibold text-base">Payment Methods</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">Choose which payment methods clients can use when booking.</p>
                </div>
                <div className="space-y-3">
                  {[
                    { key: "mpesa", label: "M-Pesa", desc: "Mobile money payments (Kenya, Tanzania, Uganda)" },
                    { key: "bank_transfer", label: "Bank Transfer", desc: "Direct bank transfers" },
                    { key: "in_person", label: "In Person", desc: "Clients pay when they arrive" },
                  ].map(pm => (
                    <div key={pm.key} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{pm.label}</p>
                        <p className="text-sm text-muted-foreground">{pm.desc}</p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* WhatsApp tab */}
            {tab === "whatsapp" && (
              <div className="space-y-5 max-w-2xl">
                <div>
                  <h3 className="font-semibold text-base">WhatsApp Notifications</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">Get booking notifications via WhatsApp.</p>
                </div>
                <div className="space-y-1.5">
                  <Label>WhatsApp number</Label>
                  <Input value={whatsappNumber} onChange={e => setWhatsappNumber(e.target.value)} placeholder="+254 700 000 000" />
                  <p className="text-xs text-muted-foreground">Include country code. You'll receive a message when a client books.</p>
                </div>
              </div>
            )}

            {/* Policy tab */}
            {tab === "policy" && (
              <div className="space-y-5 max-w-2xl">
                <div>
                  <h3 className="font-semibold text-base">Cancellation Policy</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">Write your cancellation terms. Clients will see this on your booking page before confirming.</p>
                </div>
                <div className="flex items-center justify-between border rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 text-sm">
                      👁
                    </div>
                    <div>
                      <p className="font-medium text-sm">Show policy on booking page</p>
                      <p className="text-xs text-muted-foreground">Clients must acknowledge it before booking</p>
                    </div>
                  </div>
                  <Switch checked={showPolicy} onCheckedChange={setShowPolicy} />
                </div>
                <div className="space-y-1.5">
                  <Label>Policy text</Label>
                  <Textarea
                    value={cancellationPolicy}
                    onChange={e => setCancellationPolicy(e.target.value)}
                    placeholder="Describe your cancellation and no-show policy..."
                    rows={5}
                  />
                  <p className="text-xs text-muted-foreground text-right">{charCount} characters</p>
                </div>
                {cancellationPolicy && (
                  <div>
                    <p className="text-sm font-medium text-primary mb-2">Preview — how clients see it</p>
                    <div className="border border-amber-200 bg-amber-50 rounded-lg p-4 space-y-3">
                      <div className="flex items-center gap-2 text-amber-800 font-semibold text-sm">
                        <span>📋</span> Cancellation Policy
                      </div>
                      <p className="text-sm text-amber-700">{cancellationPolicy}</p>
                      <label className="flex items-center gap-2 text-sm text-amber-700 cursor-pointer">
                        <input type="checkbox" className="rounded" />
                        I have read and agree to the cancellation policy
                      </label>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Widget tab */}
            {tab === "widget" && (
              <div className="space-y-5 max-w-2xl">
                <div>
                  <h3 className="font-semibold text-base">Booking Widget</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">Embed your booking form on any website.</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 border">
                  <p className="text-sm font-mono text-gray-700 break-all">{`<iframe src="https://nibook.com/widget/${workspace?.slug}" width="100%" height="600" frameborder="0"></iframe>`}</p>
                </div>
                <Button variant="outline" onClick={() => { navigator.clipboard.writeText(`<iframe src="https://nibook.com/widget/${workspace?.slug}" width="100%" height="600" frameborder="0"></iframe>`); toast({ title: "Code copied" }); }}>
                  <Copy className="h-4 w-4 mr-2" /> Copy embed code
                </Button>
              </div>
            )}

            {/* Connections tab */}
            {tab === "connections" && (
              <div className="space-y-4 max-w-2xl">
                <div>
                  <h3 className="font-semibold text-base">Connections</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">Connect your favourite tools to Nibook.</p>
                </div>
                {CONNECTIONS.map(c => (
                  <div key={c.name} className="flex items-center justify-between border rounded-lg p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center">
                        <Link2 className="h-4 w-4 text-gray-500" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{c.name}</p>
                        <p className="text-xs text-muted-foreground">{c.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground">Not connected</span>
                      <Button variant="outline" size="sm">Connect</Button>
                    </div>
                  </div>
                ))}
                <p className="text-sm text-muted-foreground text-center pt-2">
                  Connections require a Pro plan. <a href="#" className="text-primary hover:underline">Upgrade now</a>
                </p>
              </div>
            )}

            {/* Support tab */}
            {tab === "support" && (
              <div className="space-y-5 max-w-2xl">
                <div>
                  <h3 className="font-semibold text-base">Support</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">Get help with your Nibook account.</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { title: "Help Center", desc: "Browse articles and tutorials", href: "#" },
                    { title: "WhatsApp Support", desc: "Chat with our team on WhatsApp", href: "#" },
                    { title: "Email Support", desc: "support@nibook.com", href: "mailto:support@nibook.com" },
                    { title: "Feature Requests", desc: "Suggest new features for Nibook", href: "#" },
                  ].map(s => (
                    <a key={s.title} href={s.href} className="border rounded-lg p-4 hover:border-primary hover:bg-primary/5 transition-colors block">
                      <p className="font-medium text-sm">{s.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{s.desc}</p>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
