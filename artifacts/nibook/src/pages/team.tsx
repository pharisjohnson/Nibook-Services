import React, { useState } from "react";
import {
  useListTeamMembers,
  useInviteTeamMember,
  useUpdateTeamMember,
  useRemoveTeamMember,
} from "@workspace/api-client-react";
import { getListTeamMembersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { UserPlus, Crown, MoreHorizontal, Trash2, Lock } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";

const ROLE_LABELS: Record<string, string> = {
  owner: "Owner", admin: "Admin", manager: "Manager", staff: "Staff",
};
const ROLE_COLORS: Record<string, string> = {
  owner: "bg-purple-100 text-purple-700",
  admin: "bg-blue-100 text-blue-700",
  manager: "bg-green-100 text-green-700",
  staff: "bg-gray-100 text-gray-700",
};
const STATUS_COLORS: Record<string, string> = {
  active: "bg-green-100 text-green-700",
  invited: "bg-amber-100 text-amber-700",
};

function initials(name: string) {
  return name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
}

export default function Team() {
  const { data: team, isLoading } = useListTeamMembers();
  const inviteTeamMember = useInviteTeamMember();
  const updateTeamMember = useUpdateTeamMember();
  const removeTeamMember = useRemoveTeamMember();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [inviteOpen, setInviteOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "manager" | "staff">("staff");

  const handleInvite = async () => {
    if (!name || !email) return;
    await inviteTeamMember.mutateAsync({ name, email, role }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTeamMembersQueryKey() });
        setInviteOpen(false);
        setName(""); setEmail(""); setRole("staff");
        toast({ title: "Team member invited" });
      },
      onError: () => toast({ title: "Failed to invite", variant: "destructive" }),
    });
  };

  const handleRoleChange = async (id: number, newRole: string) => {
    await updateTeamMember.mutateAsync({ id, role: newRole as "admin" | "manager" | "staff" }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListTeamMembersQueryKey() }),
      onError: () => toast({ title: "Failed to update role", variant: "destructive" }),
    });
  };

  const handleRemove = async (id: number) => {
    await removeTeamMember.mutateAsync({ id }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListTeamMembersQueryKey() }),
      onError: () => toast({ title: "Failed to remove member", variant: "destructive" }),
    });
  };

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Team</h2>
          <p className="text-muted-foreground mt-1">Manage your team members and their roles.</p>
        </div>
        <Button onClick={() => setInviteOpen(true)} className="bg-primary text-white">
          <UserPlus className="h-4 w-4 mr-2" /> Invite Member
        </Button>
      </div>

      {/* Team members list */}
      <div className="bg-white rounded-xl border divide-y">
        {isLoading ? (
          Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-5">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="space-y-1.5 flex-1">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48" />
              </div>
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
          ))
        ) : (
          team?.map(member => (
            <div key={member.id} className="flex items-center gap-4 px-6 py-4">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                  {initials(member.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{member.name}</span>
                  {member.role === "owner" && <Crown className="h-3.5 w-3.5 text-amber-500" />}
                </div>
                <p className="text-sm text-muted-foreground">{member.email}</p>
              </div>
              <Badge className={`text-xs border-0 ${ROLE_COLORS[member.role]}`}>
                {ROLE_LABELS[member.role]}
              </Badge>
              <Badge className={`text-xs border-0 ${STATUS_COLORS[member.status]}`}>
                {member.status === "invited" ? "Pending" : "Active"}
              </Badge>
              {member.role !== "owner" && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleRoleChange(member.id, "admin")}>Set as Admin</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleRoleChange(member.id, "manager")}>Set as Manager</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleRoleChange(member.id, "staff")}>Set as Staff</DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-red-600"
                      onClick={() => handleRemove(member.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />Remove
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          ))
        )}
        {!isLoading && (!team || team.length === 0) && (
          <div className="py-12 text-center text-muted-foreground">
            <UserPlus className="h-8 w-8 mx-auto mb-3 text-gray-300" />
            <p>No team members yet. Invite someone to get started.</p>
          </div>
        )}
      </div>

      {/* Pro upsell */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-6 flex items-center justify-between">
        <div className="text-white">
          <div className="flex items-center gap-2 mb-1">
            <Lock className="h-4 w-4 text-amber-400" />
            <span className="text-sm font-semibold text-amber-400 uppercase tracking-wide">Pro Feature</span>
          </div>
          <h3 className="font-bold text-lg">Unlimited team members</h3>
          <p className="text-slate-300 text-sm">Free plan is limited to 2 team members. Upgrade to add unlimited staff, set permissions, and track individual performance.</p>
        </div>
        <Button className="bg-white text-slate-900 hover:bg-gray-100 shrink-0 ml-6">
          Upgrade to Pro
        </Button>
      </div>

      {/* Invite dialog */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Invite Team Member</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input placeholder="e.g. Jane W." value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" placeholder="jane@example.com" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Select value={role} onValueChange={v => setRole(v as typeof role)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button onClick={handleInvite} disabled={!name || !email || inviteTeamMember.isPending} className="bg-primary text-white">
              Send Invitation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
