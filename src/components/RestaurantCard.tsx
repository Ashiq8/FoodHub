import { useState } from "react";
import { Link } from "react-router-dom";
import { Star, Clock, Truck, Badge, Leaf, CircleDot, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFavorites } from "@/contexts/FavoritesContext";

interface RestaurantCardProps {
  id?: string;
  name: string;
  cuisine: string;
  rating: number;
  reviewCount?: number;
  deliveryTime: string;
  deliveryFee: string;
  distance?: string;
  priceForTwo: string;
  image?: string;
  logo?: string;
  featured?: boolean;
  veg?: boolean;
  open?: boolean;
  className?: string;
}

export function RestaurantCard({
  id,
  name,
  cuisine,
  rating,
  reviewCount,
  deliveryTime,
  deliveryFee,
  distance,
  priceForTwo,
  image,
  logo,
  featured,
  veg,
  open,
  className,
}: RestaurantCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const [isAnimating, setIsAnimating] = useState(false);
  
  const displayImage = image || logo || "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop";
  const displayLogo = logo || image || "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=100&h=100&fit=crop";
  const restaurantId = id || name.toLowerCase().replace(/\s+/g, "-");
  const isFav = isFavorite(restaurantId);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsAnimating(true);
    toggleFavorite(restaurantId);
    setTimeout(() => setIsAnimating(false), 300);
  };

  return (
    <Link to={`/restaurant/${restaurantId}`} className="block">
      <div
        className={cn(
          "group cursor-pointer overflow-hidden rounded-2xl bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl",
          !open && "opacity-75",
          className
        )}
      >
        <div className="relative h-48 overflow-hidden">
          <img
            src={displayImage}
            alt={name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          
          <div className="absolute left-4 top-4 flex flex-col gap-2">
            {featured && (
              <div className="flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white shadow-lg">
                <Badge className="h-3 w-3" />
                Featured
              </div>
            )}
            {!open && (
              <div className="flex items-center gap-1 rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white shadow-lg">
                Closed
              </div>
            )}
          </div>

          {/* Favorite Heart Button */}
          <button
            onClick={handleFavoriteClick}
            className={cn(
              "absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-lg transition-all duration-300 hover:scale-110 hover:bg-white",
              isAnimating && "scale-125"
            )}
            aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
          >
            <Heart
              className={cn(
                "h-5 w-5 transition-all duration-300",
                isFav 
                  ? "fill-red-500 text-red-500" 
                  : "text-gray-400 hover:text-red-400",
                isAnimating && "scale-125"
              )}
            />
          </button>

          <div className="absolute right-4 top-16">
            {veg !== undefined && (
              <div className={cn(
                "flex h-6 w-6 items-center justify-center rounded border-2 bg-white shadow-lg",
                veg ? "border-green-600" : "border-red-600"
              )}>
                <CircleDot className={cn(
                  "h-3 w-3",
                  veg ? "text-green-600" : "text-red-600"
                )} />
              </div>
            )}
          </div>

          <div className="absolute bottom-4 left-4 flex h-14 w-14 items-center justify-center rounded-full bg-white p-1 shadow-lg">
            <img
              src={displayLogo}
              alt={`${name} logo`}
              className="h-full w-full rounded-full object-cover"
            />
          </div>
        </div>

        <div className="p-4">
          <div className="mb-2 flex items-start justify-between">
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-semibold text-foreground transition-colors group-hover:text-primary">
                {name}
              </h3>
              <p className="truncate text-sm text-muted-foreground">{cuisine}</p>
            </div>
            <div className="ml-2 flex items-center gap-1 rounded-md bg-green-600 px-2 py-1 text-xs font-semibold text-white">
              <Star className="h-3 w-3 fill-current" />
              {rating}
            </div>
          </div>

          <div className="mb-2 flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{deliveryTime}</span>
            </div>
            <div className="flex items-center gap-1">
              <Truck className="h-4 w-4" />
              <span>{deliveryFee}</span>
            </div>
            {distance && (
              <div className="flex items-center gap-1">
                <span>{distance}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 text-sm">
            <span className="text-muted-foreground">{priceForTwo} for two</span>
            {reviewCount !== undefined && (
              <>
                <span className="text-muted-foreground">•</span>
                <span className="text-muted-foreground">{reviewCount.toLocaleString()} reviews</span>
              </>
            )}
          </div>

          {veg && (
            <div className="mt-2 flex items-center gap-1">
              <Leaf className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">Pure Vegetarian</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
