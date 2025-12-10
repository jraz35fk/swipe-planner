import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { PlaceCard } from "@/components/PlaceCard";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Loader2, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function Favorites() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const utils = trpc.useUtils();

  const { data: favorites, isLoading } = trpc.favorites.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const removeFavorite = trpc.favorites.remove.useMutation({
    onSuccess: () => {
      utils.favorites.list.invalidate();
      toast.success("Removed from favorites");
    },
  });

  const addToCollection = trpc.collection.add.useMutation({
    onSuccess: () => {
      toast.success("Added to your collection!");
    },
  });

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
          <h1 className="text-2xl font-bold text-white">Sign in to view favorites</h1>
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
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Star className="w-6 h-6 text-amber-500" />
          <h1 className="text-2xl font-bold text-white">Favorites</h1>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
          </div>
        ) : !favorites || favorites.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Star className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <h2 className="text-xl font-semibold text-white mb-2">No favorites yet</h2>
            <p>Super like places to add them to your favorites!</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {favorites.map((fav) => (
              fav.place && (
                <div key={fav.id} className="relative">
                  <PlaceCard 
                    place={fav.place} 
                    showActions
                    onAttended={() => addToCollection.mutate({ placeId: fav.placeId })}
                  />
                  <Button
                    onClick={() => removeFavorite.mutate({ placeId: fav.placeId })}
                    size="sm"
                    variant="ghost"
                    className="absolute top-4 right-4 text-red-400 hover:text-red-300 hover:bg-red-500/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              )
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
