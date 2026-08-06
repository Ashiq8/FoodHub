import { X, Star, Clock, Truck, MapPin, Leaf, Shield, Utensils } from "lucide-react";
import { cn } from "@/lib/utils";
import { Restaurant } from "@/components/EnhancedRestaurantCard";
import { Button } from "@/components/Button";

interface QuickViewModalProps {
  restaurant: Restaurant | null;
  isOpen: boolean;
  onClose: () => void;
  onOrderNow: (restaurant: Restaurant) => void;
}

export function QuickViewModal({
  restaurant,
  isOpen,
  onClose,
  onOrderNow,
}: QuickViewModalProps) {
  if (!restaurant) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-50 bg-black/50 transition-opacity",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className={cn(
          "fixed left-1/2 top-1/2 z-50 w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl bg-white shadow-2xl transition-all duration-300",
          isOpen ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
        )}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full bg-white/90 p-2 shadow-lg hover:bg-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header Image */}
        <div className="relative h-48">
          <img
            src={restaurant.coverImage}
            alt={restaurant.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          
          {/* Badges */}
          <div className="absolute bottom-4 left-4 flex gap-2">
            {restaurant.featured && (
              <span className="rounded-full bg-gradient-to-r from-primary to-orange-500 px-3 py-1 text-xs font-semibold text-white">
                Featured
              </span>
            )}
            {restaurant.vegOnly && (
              <span className="flex items-center gap-1 rounded-full bg-green-600 px-3 py-1 text-xs font-semibold text-white">
                <Leaf className="h-3 w-3" />
                Pure Veg
              </span>
            )}
            {!restaurant.open && (
              <span className="rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white">
                Closed
              </span>
            )}
          </div>

          {/* Logo */}
          <div className="absolute bottom-4 right-4 flex h-20 w-20 items-center justify-center rounded-full bg-white p-1 shadow-xl ring-4 ring-white">
            <img
              src={restaurant.logo}
              alt={`${restaurant.name} logo`}
              className="h-full w-full rounded-full object-cover"
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-4">
            <h2 className="text-2xl font-bold">{restaurant.name}</h2>
            <p className="text-muted-foreground">{restaurant.cuisine}</p>
          </div>

          {/* Rating and Reviews */}
          <div className="mb-6 flex items-center gap-4">
            <div className="flex items-center gap-1 rounded-md bg-green-600 px-3 py-1.5 text-sm font-semibold text-white">
              <Star className="h-4 w-4 fill-current" />
              {restaurant.rating}
            </div>
            <span className="text-sm text-muted-foreground">
              {restaurant.reviewsCount.toLocaleString()} reviews
            </span>
          </div>

          {/* Info Grid */}
          <div className="mb-6 grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
              <Clock className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Delivery Time</p>
                <p className="font-medium">{restaurant.deliveryTime}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
              <Truck className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Delivery Fee</p>
                <p className="font-medium">{restaurant.deliveryFee}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
              <Utensils className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Price for Two</p>
                <p className="font-medium">{restaurant.priceForTwo}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
              <MapPin className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Distance</p>
                <p className="font-medium">{restaurant.distance}</p>
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="mb-6 flex items-center gap-2">
            {restaurant.open ? (
              <span className="flex items-center gap-2 text-green-600">
                <span className="h-2 w-2 rounded-full bg-green-600" />
                Open Now
              </span>
            ) : (
              <span className="flex items-center gap-2 text-red-600">
                <span className="h-2 w-2 rounded-full bg-red-600" />
                Closed
              </span>
            )}
          </div>

          {/* Features */}
          <div className="mb-6 flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-sm text-primary">
              <Shield className="h-4 w-4" />
              Hygenic
            </div>
            <div className="flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-sm text-primary">
              <Utensils className="h-4 w-4" />
              Clean Kitchen
            </div>
            <div className="flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-sm text-primary">
              <Shield className="h-4 w-4" />
              Follows Safety Measures
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Close
            </Button>
            <Button
              className="flex-1"
              onClick={() => {
                onOrderNow(restaurant);
                onClose();
              }}
              disabled={!restaurant.open}
            >
              Order Now
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
