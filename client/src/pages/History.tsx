import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { PlaceCard } from "@/components/PlaceCard";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Loader2, Heart, X, Star } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function History() {
  const { isAuthenticated, loading: authLoading } = useAuth();

  const { data: swipes, isLoading } = trpc.swipes.history.useQuery(
    { limit: 100 },
    { enabled: isAuthenticated }
  );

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
          <h1 className="text-2xl font-bold text-white">Sign in to view your history</h1>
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

  const likedSwipes = swipes?.filter(s => s.swipeDirection === 'right' || s.swipeDirection === 'superlike') || [];
  const passedSwipes = swipes?.filter(s => s.swipeDirection === 'left') || [];
  const superLikedSwipes = swipes?.filter(s => s.swipeDirection === 'superlike') || [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-white mb-6">Swipe History</h1>

        <Tabs defaultValue="liked" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="liked" className="gap-2">
              <Heart className="w-4 h-4" />
              Liked ({likedSwipes.length})
            </TabsTrigger>
            <TabsTrigger value="superliked" className="gap-2">
              <Star className="w-4 h-4" />
              Super ({superLikedSwipes.length})
            </TabsTrigger>
            <TabsTrigger value="passed" className="gap-2">
              <X className="w-4 h-4" />
              Passed ({passedSwipes.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="liked">
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
              </div>
            ) : likedSwipes.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <Heart className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No liked places yet. Start swiping!</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {likedSwipes.map((swipe) => (
                  swipe.place && (
                    <PlaceCard key={swipe.id} place={swipe.place} compact />
                  )
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="superliked">
            {superLikedSwipes.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <Star className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No super likes yet. Swipe up on places you love!</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {superLikedSwipes.map((swipe) => (
                  swipe.place && (
                    <PlaceCard key={swipe.id} place={swipe.place} compact />
                  )
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="passed">
            {passedSwipes.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <X className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No passed places.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {passedSwipes.map((swipe) => (
                  swipe.place && (
                    <PlaceCard key={swipe.id} place={swipe.place} compact />
                  )
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
