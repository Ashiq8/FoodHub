import { Star, Clock, Truck, Badge } from "lucide-react";
import { cn } from "@/lib/utils";

interface RestaurantCardProps {
  name: string;
  cuisine: string;
  rating: number;
  deliveryTime: string;
  deliveryFee: string;
  priceForTwo: string;
  coverImage: string;
  logo: string;
  featured?: boolean;
  className?: string;
}

export function RestaurantCard({
  name,
  cuisine,
  rating,
  deliveryTime,
  deliveryFee,
  priceForTwo,
  coverImage,
  logo,
  featured,
  className,
}: RestaurantCardProps) {
  return (
    <div
      className={cn(
        "group overflow-hidden rounded-2xl bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl",
        className
      )}
    >
      {/* Cover Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={coverImage}
          alt={name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        
        {/* Featured Badge */}
        {featured && (
          <div className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">
            <Badge className="h-3 w-3" />
            Featured
          </div>
        )}

        {/* Logo */}
        <div className="absolute bottom-4 left-4 flex h-14 w-14 items-center justify-center rounded-full bg-white p-1 shadow-lg">
          <img
            src={logo}
            alt={`${name} logo`}
            className="h-full w-full rounded-full object-cover"
          />
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="mb-2 flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
              {name}
            </h3>
            <p className="text-sm text-muted-foreground">{cuisine}</p>
          </div>
          <div className="flex items-center gap-1 rounded-md bg-green-600 px-2 py-1 text-xs font-semibold text-white">
            <Star className="h-3 w-3 fill-current" />
            {rating}
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{deliveryTime}</span>
          </div>
          <div className="flex items-center gap-1">
            <Truck className="h-4 w-4" />
            <span>{deliveryFee}</span>
          </div>
          <span>•</span>
          <span>{priceForTwo} for two</span>
        </div>
      </div>
    </div>
  );
}
