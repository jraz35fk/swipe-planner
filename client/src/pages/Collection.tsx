import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { PlaceCard } from "@/components/PlaceCard";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Loader2, Layers, Trophy } from "lucide-react";

export default function Collection() {
  const { isAuthenticated, loading: authLoading } = useAuth();

  const { data: collection, isLoading } = trpc.collection.list.useQuery(undefined, {
    enabled: isAuthenticated,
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
          <h1 className="text-2xl font-bold text-white">Sign in to view your collection</h1>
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
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Layers className="w-6 h-6 text-amber-500" />
            <h1 className="text-2xl font-bold text-white">My Deck</h1>
          </div>
          <div className="flex items-center gap-2 bg-amber-500/20 px-4 py-2 rounded-full">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span className="text-amber-400 font-bold">{collection?.length || 0} Cards</span>
          </div>
        </div>

        {/* Stats */}
        {collection && collection.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-slate-800/50 rounded-xl p-4 text-center border border-slate-700">
              <div className="text-2xl font-bold text-white">{collection.length}</div>
              <div className="text-sm text-slate-400">Places Visited</div>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-4 text-center border border-slate-700">
              <div className="text-2xl font-bold text-amber-400">
                {new Set(collection.map(c => c.place?.primary_layer1).filter(Boolean)).size}
              </div>
              <div className="text-sm text-slate-400">Categories</div>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-4 text-center border border-slate-700">
              <div className="text-2xl font-bold text-green-400">
                {new Set(collection.map(c => c.place?.neighborhood).filter(Boolean)).size}
              </div>
              <div className="text-sm text-slate-400">Neighborhoods</div>
            </div>
          </div>
        )}

        {/* Collection Grid */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
          </div>
        ) : !collection || collection.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Layers className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <h2 className="text-xl font-semibold text-white mb-2">Your deck is empty</h2>
            <p>Mark places as "attended" to add them to your collection!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {collection.map((item) => (
              item.place && (
                <div key={item.id} className="relative group">
                  <PlaceCard place={item.place} compact />
                  {/* Collected Badge */}
                  <div className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                    ✓ Collected
                  </div>
                </div>
              )
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
