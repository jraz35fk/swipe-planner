import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getLoginUrl } from "@/const";
import { Loader2, Users, Plus, Copy, UserPlus } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

export default function Groups() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [newGroupName, setNewGroupName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);

  const utils = trpc.useUtils();

  const { data: groups, isLoading } = trpc.groups.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const createGroup = trpc.groups.create.useMutation({
    onSuccess: (data) => {
      utils.groups.list.invalidate();
      setCreateOpen(false);
      setNewGroupName("");
      if (data) {
        toast.success("Group created!", {
          description: `Invite code: ${data.inviteCode}`,
        });
      }
    },
  });

  const joinGroup = trpc.groups.join.useMutation({
    onSuccess: (data) => {
      if (data.success) {
        utils.groups.list.invalidate();
        setJoinOpen(false);
        setInviteCode("");
        toast.success("Joined group!");
      } else {
        toast.error(data.error || "Failed to join group");
      }
    },
  });

  const copyInviteCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success("Invite code copied!");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex flex-col items-center justify-center p-4">
        <div className="text-center space-y-6">
          <h1 className="text-2xl font-bold text-white">Sign in to manage groups</h1>
          <Button
            onClick={() => window.location.href = getLoginUrl()}
            className="bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-900 font-bold"
          >
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-amber-500" />
            <h1 className="text-2xl font-bold text-white">Swipe Groups</h1>
          </div>
          <div className="flex gap-2">
            {/* Join Group Dialog */}
            <Dialog open={joinOpen} onOpenChange={setJoinOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <UserPlus className="w-4 h-4" />
                  Join
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Join a Group</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Invite Code</Label>
                    <Input
                      placeholder="Enter invite code"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                      className="uppercase"
                    />
                  </div>
                  <Button
                    onClick={() => joinGroup.mutate({ inviteCode })}
                    disabled={!inviteCode || joinGroup.isPending}
                    className="w-full"
                  >
                    {joinGroup.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Join Group"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            {/* Create Group Dialog */}
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2 bg-amber-500 hover:bg-amber-600 text-slate-900">
                  <Plus className="w-4 h-4" />
                  Create
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create a Swipe Group</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Group Name</Label>
                    <Input
                      placeholder="e.g., Friday Night Crew"
                      value={newGroupName}
                      onChange={(e) => setNewGroupName(e.target.value)}
                    />
                  </div>
                  <Button
                    onClick={() => createGroup.mutate({ name: newGroupName })}
                    disabled={!newGroupName || createGroup.isPending}
                    className="w-full"
                  >
                    {createGroup.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create Group"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Info Banner */}
        <div className="bg-purple-500/20 border border-purple-500/30 rounded-xl p-4 mb-6">
          <h3 className="text-purple-300 font-semibold mb-1">How Group Matching Works</h3>
          <p className="text-purple-200/70 text-sm">
            Create or join a group with friends. When everyone in the group swipes right on the same place, 
            you'll all get a "It's a Date!" notification. Perfect for planning group outings!
          </p>
        </div>

        {/* Groups List */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
          </div>
        ) : !groups || groups.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <h2 className="text-xl font-semibold text-white mb-2">No groups yet</h2>
            <p>Create a group or join one with an invite code!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {groups.map((group) => (
              <div
                key={group.id}
                className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 hover:border-amber-500/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-white">{group.name}</h3>
                    <p className="text-sm text-slate-400">
                      Created {new Date(group.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyInviteCode(group.inviteCode)}
                    className="gap-2 text-amber-400 hover:text-amber-300"
                  >
                    <Copy className="w-4 h-4" />
                    {group.inviteCode}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
