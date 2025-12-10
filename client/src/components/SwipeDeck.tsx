import { useState, useRef, useEffect } from "react";
import { motion, useMotionValue, useTransform, AnimatePresence, PanInfo } from "framer-motion";
import { PlaceCard } from "./PlaceCard";
import { Heart, X, Star, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Place {
  id: string;
  name: string;
  neighborhood?: string;
  address?: string;
  description?: string;
  primary_layer1?: string;
  primary_layer2?: string;
  tags?: string[];
  latitude?: number;
  longitude?: number;
  image_url?: string;
  google_maps_url?: string;
  rating?: number;
  price_level?: string;
  hours?: string;
}

interface SwipeDeckProps {
  places: Place[];
  onSwipe: (placeId: string, direction: 'left' | 'right' | 'superlike') => void;
  onLoadMore?: () => void;
  isLoading?: boolean;
  activeGroupId?: number;
}

function SwipeCard({ 
  place, 
  onSwipe, 
  isTop 
}: { 
  place: Place; 
  onSwipe: (direction: 'left' | 'right' | 'superlike') => void;
  isTop: boolean;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0.5, 1, 1, 1, 0.5]);
  
  // Overlay indicators
  const likeOpacity = useTransform(x, [0, 100], [0, 1]);
  const nopeOpacity = useTransform(x, [-100, 0], [1, 0]);
  const superLikeOpacity = useTransform(y, [-100, 0], [1, 0]);

  const handleDragEnd = (_: any, info: PanInfo) => {
    const threshold = 100;
    const velocityThreshold = 500;

    if (info.offset.y < -threshold || info.velocity.y < -velocityThreshold) {
      onSwipe('superlike');
    } else if (info.offset.x > threshold || info.velocity.x > velocityThreshold) {
      onSwipe('right');
    } else if (info.offset.x < -threshold || info.velocity.x < -velocityThreshold) {
      onSwipe('left');
    }
  };

  return (
    <motion.div
      className="absolute inset-0 cursor-grab active:cursor-grabbing touch-none"
      style={{ x, y, rotate, opacity }}
      drag={isTop}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.9}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: 1.02 }}
      exit={{ 
        x: x.get() > 0 ? 300 : x.get() < 0 ? -300 : 0,
        y: y.get() < -50 ? -300 : 0,
        opacity: 0,
        transition: { duration: 0.3 }
      }}
    >
      {/* Like Indicator */}
      <motion.div 
        className="absolute top-8 right-8 z-10 bg-green-500 text-white px-4 py-2 rounded-lg font-bold text-xl rotate-12 border-4 border-green-600"
        style={{ opacity: likeOpacity }}
      >
        LIKE
      </motion.div>

      {/* Nope Indicator */}
      <motion.div 
        className="absolute top-8 left-8 z-10 bg-red-500 text-white px-4 py-2 rounded-lg font-bold text-xl -rotate-12 border-4 border-red-600"
        style={{ opacity: nopeOpacity }}
      >
        NOPE
      </motion.div>

      {/* Super Like Indicator */}
      <motion.div 
        className="absolute top-8 left-1/2 -translate-x-1/2 z-10 bg-blue-500 text-white px-4 py-2 rounded-lg font-bold text-xl border-4 border-blue-600"
        style={{ opacity: superLikeOpacity }}
      >
        SUPER LIKE ⭐
      </motion.div>

      <PlaceCard place={place} />
    </motion.div>
  );
}

export function SwipeDeck({ places, onSwipe, onLoadMore, isLoading, activeGroupId }: SwipeDeckProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [exitDirection, setExitDirection] = useState<'left' | 'right' | 'up' | null>(null);

  const visiblePlaces = places.slice(currentIndex, currentIndex + 3);

  const handleSwipe = (direction: 'left' | 'right' | 'superlike') => {
    const place = places[currentIndex];
    if (!place) return;

    setExitDirection(direction === 'superlike' ? 'up' : direction);
    onSwipe(place.id, direction);
    
    setTimeout(() => {
      setCurrentIndex(prev => prev + 1);
      setExitDirection(null);
    }, 300);

    // Load more when running low
    if (currentIndex >= places.length - 3 && onLoadMore) {
      onLoadMore();
    }
  };

  const handleButtonSwipe = (direction: 'left' | 'right' | 'superlike') => {
    handleSwipe(direction);
  };

  if (isLoading && places.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-slate-400">
        <Loader2 className="w-12 h-12 animate-spin mb-4" />
        <p>Loading places...</p>
      </div>
    );
  }

  if (currentIndex >= places.length) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-slate-400">
        <div className="text-6xl mb-4">🎉</div>
        <h3 className="text-xl font-bold text-white mb-2">You've seen them all!</h3>
        <p className="text-center mb-4">Check back later for more places to discover.</p>
        {onLoadMore && (
          <Button onClick={onLoadMore} variant="outline">
            Load More
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Active Group Indicator */}
      {activeGroupId && (
        <div className="bg-purple-500/20 border border-purple-500/50 rounded-full px-4 py-1 text-purple-300 text-sm">
          Swiping with group
        </div>
      )}

      {/* Card Stack */}
      <div className="relative w-full max-w-sm h-[500px]">
        <AnimatePresence>
          {visiblePlaces.map((place, index) => (
            <SwipeCard
              key={place.id}
              place={place}
              onSwipe={handleSwipe}
              isTop={index === 0}
            />
          )).reverse()}
        </AnimatePresence>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-4">
        <Button
          onClick={() => handleButtonSwipe('left')}
          size="lg"
          variant="outline"
          className="w-16 h-16 rounded-full border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-all"
        >
          <X className="w-8 h-8" />
        </Button>

        <Button
          onClick={() => handleButtonSwipe('superlike')}
          size="lg"
          className="w-14 h-14 rounded-full bg-blue-500 hover:bg-blue-600 text-white"
        >
          <Star className="w-6 h-6" />
        </Button>

        <Button
          onClick={() => handleButtonSwipe('right')}
          size="lg"
          variant="outline"
          className="w-16 h-16 rounded-full border-2 border-green-500 text-green-500 hover:bg-green-500 hover:text-white transition-all"
        >
          <Heart className="w-8 h-8" />
        </Button>
      </div>

      {/* Progress */}
      <div className="text-slate-400 text-sm">
        {currentIndex + 1} / {places.length}
      </div>
    </div>
  );
}
