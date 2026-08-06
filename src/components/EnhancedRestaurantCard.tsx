import { useState } from "react";
import { Star, Clock, Truck, Badge, Heart, Eye, ShoppingBag, Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  reviewsCount: number;
  deliveryTime: string;
  deliveryFee: string;
  distance: string;
  priceForTwo: string;
  vegOnly: boolean;
  featured: boolean;
  open: boolean;
  coverImage: string;
  logo: string;
}

interface EnhancedRestaurantCardProps {
  restaurant: Restaurant;
  onQuickView: (restaurant: Restaurant) => void;
  onOrderNow: (restaurant: Restaurant) => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
}

export function EnhancedRestaurantCard({
  restaurant,
  onQuickView,
  onOrderNow,
  isFavorite,
  onToggleFavorite,
}: EnhancedRestaurantCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [logoLoaded, setLogoLoaded] = useState(false);

  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      {/* Cover Image */}
      <div className="relative h-48 overflow-hidden bg-muted">
        {!imageLoaded && (
          <div className="absolute inset-0 animate-pulse bg-muted" />
        )}
        <img
          src={restaurant.coverImage}
          alt={restaurant.name}
          className={cn(
            "h-full w-full object-cover transition-transform duration-500 group-hover:scale-110",
            !imageLoaded && "invisible"
          )}
          onLoad={() => setImageLoaded(true)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {restaurant.featured && (
            <span className="flex items-center gap-1 rounded-full bg-gradient-to-r from-primary to-orange-500 px-3 py-1 text-xs font-semibold text-white shadow-lg">
              <Badge className="h-3 w-3" />
              Featured
            </span>
          )}
          {!restaurant.open && (
            <span className="rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white shadow-lg">
              Closed
            </span>
          )}
          {restaurant.vegOnly && (
            <span className="flex items-center gap-1 rounded-full bg-green-600 px-2 py-1 text-xs font-semibold text-white shadow-lg">
              <Leaf className="h-3 w-3" />
              Pure Veg
            </span>
          )}
        </div>

        {/* Favorite Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(restaurant.id);
          }}
          className={cn(
            "absolute right-3 top-3 rounded-full bg-white/90 p-2 shadow-lg transition-all duration-200 hover:scale-110",
            isFavorite ? "text-red-500" : "text-gray-400 hover:text-red-500"
          )}
        >
          <Heart className={cn("h-5 w-5", isFavorite && "fill-current")} />
        </button>

        {/* Logo */}
        <div className="absolute bottom-3 left-3 flex h-14 w-14 items-center justify-center rounded-full bg-white p-1 shadow-xl ring-2 ring-white">
          {!logoLoaded && (
            <div className="h-full w-full rounded-full bg-muted animate-pulse" />
          )}
          <img
            src={restaurant.logo}
            alt={`${restaurant.name} logo`}
            className={cn(
              "h-full w-full rounded-full object-cover",
              !logoLoaded && "invisible"
            )}
            onLoad={() => setLogoLoaded(true)}
          />
        </div>

        {/* Hover Overlay with Actions */}
        <div className="absolute inset-0 flex items-center justify-center gap-3 bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <button
            onClick={() => onQuickView(restaurant)}
            className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-gray-900 shadow-lg transition-transform duration-200 hover:scale-105"
          >
            <Eye className="h-4 w-4" />
            Quick View
          </button>
          <button
            onClick={() => onOrderNow(restaurant)}
            disabled={!restaurant.open}
            className={cn(
              "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium shadow-lg transition-transform duration-200 hover:scale-105",
              restaurant.open
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "cursor-not-allowed bg-gray-400 text-white"
            )}
          >
            <ShoppingBag className="h-4 w-4" />
            Order Now
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="mb-2 flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold text-foreground transition-colors group-hover:text-primary">
              {restaurant.name}
            </h3>
            <p className="truncate text-sm text-muted-foreground">
              {restaurant.cuisine}
            </p>
          </div>
          <div className="flex flex-shrink-0 items-center gap-1 rounded-md bg-green-600 px-2 py-1 text-xs font-semibold text-white">
            <Star className="h-3 w-3 fill-current" />
            {restaurant.rating}
            <span className="ml-1 text-white/80">({restaurant.reviewsCount.toLocaleString()})</span>
          </div>
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{restaurant.deliveryTime}</span>
          </div>
          <div className="flex items-center gap-1">
            <Truck className="h-4 w-4" />
            <span>{restaurant.deliveryFee}</span>
          </div>
          <span>•</span>
          <span>{restaurant.priceForTwo} for two</span>
          <span>•</span>
          <span>{restaurant.distance}</span>
        </div>

        {/* Quick Info Chips */}
        <div className="flex flex-wrap gap-2">
          {restaurant.open ? (
            <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
              ● Open
            </span>
          ) : (
            <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
              ● Closed
            </span>
          )}
          {restaurant.deliveryFee === "₹0" || restaurant.deliveryFee === "Free" ? (
            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
              Free Delivery
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
