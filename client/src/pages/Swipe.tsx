import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { SwipeDeck } from "@/components/SwipeDeck";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Loader2, Users } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Swipe() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [activeGroupId, setActiveGroupId] = useState<number | undefined>();
  const [demoMode, setDemoMode] = useState(() => {
    return localStorage.getItem('swipe-planner-demo') === 'true';
  });

  const canAccess = isAuthenticated || demoMode;

  const { data: places, isLoading: placesLoading, refetch } = trpc.places.getForSwiping.useQuery(
    { limit: 20 },
    { enabled: canAccess }
  );

  const { data: groups } = trpc.groups.list.useQuery(undefined, {
    enabled: isAuthenticated, // Groups only for logged-in users
  });

  const enableDemoMode = () => {
    localStorage.setItem('swipe-planner-demo', 'true');
    setDemoMode(true);
    toast.success('Demo mode enabled! Swipes won\'t be saved.');
  };

  const recordSwipe = trpc.swipes.record.useMutation({
    onSuccess: (data) => {
      if (data.match) {
        toast.success("🎉 It's a Date!", {
          description: "Your group matched on this place!",
          duration: 5000,
        });
      }
    },
    onError: () => {
      toast.error("Failed to record swipe");
    },
  });

  const handleSwipe = (placeId: string, direction: 'left' | 'right' | 'superlike') => {
    if (demoMode && !isAuthenticated) {
      // In demo mode, just show a toast instead of saving
      const messages = {
        left: 'Passed!',
        right: 'Liked! (Sign in to save)',
        superlike: '⭐ Super Liked! (Sign in to save)',
      };
      toast(messages[direction]);
      return;
    }
    recordSwipe.mutate({ placeId, direction, groupId: activeGroupId });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }

  if (!canAccess) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex flex-col items-center justify-center p-4">
        <div className="text-center space-y-6">
          <div className="text-6xl">🃏</div>
          <h1 className="text-3xl font-bold text-white">Swipe Planner</h1>
          <p className="text-slate-400 max-w-md">
            Discover amazing places in Baltimore. Swipe right to like, left to pass, or up to super like!
          </p>
          <div className="flex flex-col gap-3">
            <Button
              onClick={() => window.location.href = getLoginUrl()}
              className="bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-900 font-bold hover:from-amber-600 hover:to-yellow-600"
            >
              Sign In to Start Swiping
            </Button>
            <Button
              onClick={enableDemoMode}
              variant="outline"
              className="border-amber-500/50 text-amber-400 hover:bg-amber-500/10"
            >
              Try Demo Mode
            </Button>
          </div>
          <p className="text-xs text-slate-500">
            Demo mode lets you browse without signing in. Swipes won't be saved.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 p-4">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">Discover</h1>
          
          {/* Group Selector */}
          {groups && groups.length > 0 && (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <Users className="w-4 h-4" />
                  {activeGroupId ? "In Group" : "Solo"}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Select Swipe Mode</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Select
                    value={activeGroupId?.toString() || "solo"}
                    onValueChange={(val) => setActiveGroupId(val === "solo" ? undefined : parseInt(val))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose mode" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="solo">Solo Swiping</SelectItem>
                      {groups.map((group) => (
                        <SelectItem key={group.id} value={group.id.toString()}>
                          {group.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-slate-400">
                    {activeGroupId 
                      ? "Swipes will count toward group matching. When everyone swipes right, it's a date!"
                      : "Swipe solo to build your personal collection."}
                  </p>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Swipe Deck */}
        <SwipeDeck
          places={places || []}
          onSwipe={handleSwipe}
          onLoadMore={() => refetch()}
          isLoading={placesLoading}
          activeGroupId={activeGroupId}
        />
      </div>
    </div>
  );
}
