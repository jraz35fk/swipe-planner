import { MapPin, Star, Clock, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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

interface PlaceCardProps {
  place: Place;
  onSuperLike?: () => void;
  onAttended?: () => void;
  showActions?: boolean;
  compact?: boolean;
}

export function PlaceCard({ place, onSuperLike, onAttended, showActions = false, compact = false }: PlaceCardProps) {
  // Use place image or a category-based placeholder
  const getCategoryImage = (category?: string) => {
    const images: Record<string, string> = {
      'Food & Drink': 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop',
      'Sports': 'https://images.unsplash.com/photo-1461896836934- voices-of-a-distant-star-1?w=400&h=300&fit=crop',
      'Entertainment': 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=300&fit=crop',
      'Outdoors': 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop',
      'Shopping': 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop',
      'Arts & Culture': 'https://images.unsplash.com/photo-1499781350541-7783f6c6a0c8?w=400&h=300&fit=crop',
    };
    return images[category || ''] || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop';
  };
  const placeholderImage = getCategoryImage(place.primary_layer1);

  if (compact) {
    return (
      <div className="bg-card rounded-xl overflow-hidden shadow-lg border-2 border-amber-500/30 hover:border-amber-500/60 transition-all">
        <div className="relative h-32">
          <img
            src={place.image_url && place.image_url.startsWith('http') ? place.image_url : placeholderImage}
            alt={place.name}
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).src = placeholderImage; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <div className="absolute bottom-2 left-2 right-2">
            <h3 className="text-white font-bold text-sm truncate">{place.name}</h3>
            {place.neighborhood && (
              <p className="text-white/80 text-xs flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {place.neighborhood}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-sm mx-auto">
      {/* Trading Card Frame */}
      <div className="bg-gradient-to-br from-amber-600 via-amber-500 to-yellow-500 p-1 rounded-2xl shadow-2xl">
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl overflow-hidden">
          {/* Card Header */}
          <div className="bg-gradient-to-r from-amber-600 to-yellow-500 px-4 py-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                {place.primary_layer1 || "Place"}
              </span>
              {place.rating && (
                <div className="flex items-center gap-1 text-slate-900">
                  <Star className="w-3 h-3 fill-current" />
                  <span className="text-xs font-bold">{place.rating}</span>
                </div>
              )}
            </div>
          </div>

          {/* Card Image */}
          <div className="relative aspect-[4/3] overflow-hidden">
            <img
              src={place.image_url && place.image_url.startsWith('http') ? place.image_url : placeholderImage}
              alt={place.name}
              className="w-full h-full object-cover"
              onError={(e) => { (e.target as HTMLImageElement).src = placeholderImage; }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            
            {/* Holographic Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-white/5 pointer-events-none" />
          </div>

          {/* Card Content */}
          <div className="p-4 space-y-3">
            {/* Title */}
            <h2 className="text-xl font-bold text-white leading-tight">{place.name}</h2>
            
            {/* Location */}
            {place.neighborhood && (
              <div className="flex items-center gap-2 text-amber-400">
                <MapPin className="w-4 h-4" />
                <span className="text-sm font-medium">{place.neighborhood}</span>
              </div>
            )}

            {/* Description */}
            {place.description && (
              <p className="text-slate-300 text-sm line-clamp-2">{place.description}</p>
            )}

            {/* Tags */}
            {place.tags && place.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {place.tags.slice(0, 4).map((tag, i) => (
                  <Badge key={i} variant="secondary" className="bg-amber-500/20 text-amber-300 border-amber-500/30 text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {/* Hours */}
            {place.hours && (
              <div className="flex items-center gap-2 text-slate-400 text-xs">
                <Clock className="w-3 h-3" />
                <span>{place.hours}</span>
              </div>
            )}

            {/* Action Buttons */}
            {showActions && (
              <div className="flex gap-2 pt-2">
                {onSuperLike && (
                  <Button
                    onClick={onSuperLike}
                    size="sm"
                    className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600"
                  >
                    <Star className="w-4 h-4 mr-1" />
                    Super Like
                  </Button>
                )}
                {onAttended && (
                  <Button
                    onClick={onAttended}
                    size="sm"
                    variant="outline"
                    className="flex-1 border-amber-500 text-amber-400 hover:bg-amber-500/20"
                  >
                    I've Been Here
                  </Button>
                )}
              </div>
            )}

            {/* Google Maps Link */}
            {place.google_maps_url && (
              <a
                href={place.google_maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-amber-400 transition-colors"
              >
                <ExternalLink className="w-3 h-3" />
                View on Google Maps
              </a>
            )}
          </div>

          {/* Card Footer */}
          <div className="bg-gradient-to-r from-amber-600/20 to-yellow-500/20 px-4 py-2 border-t border-amber-500/20">
            <div className="flex justify-between items-center text-xs text-slate-400">
              <span>Baltimore, MD</span>
              {place.price_level && <span>{place.price_level}</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
