import { useState, useMemo } from "react";
import {
  Search,
  MapPin,
  ChevronDown,
  SlidersHorizontal,
  UtensilsCrossed,
  Leaf,
  Star,
  Clock,
  X,
  Timer,
  Wallet,
  Navigation,
  RefreshCw,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/Button";
import { RestaurantCard } from "@/components/RestaurantCard";
import restaurants from "@/data/restaurants.json";

const CATEGORY_CHIPS = [
  { id: "all", label: "All" },
  { id: "indian", label: "Indian" },
  { id: "south-indian", label: "South Indian" },
  { id: "north-indian", label: "North Indian" },
  { id: "chinese", label: "Chinese" },
  { id: "pizza", label: "Pizza" },
  { id: "burger", label: "Burger" },
  { id: "biryani", label: "Biryani" },
  { id: "desserts", label: "Desserts" },
  { id: "drinks", label: "Drinks" },
];

const CUISINES = [
  "All Cuisines",
  "South Indian",
  "North Indian",
  "Indian",
  "Biryani",
  "Mughlai",
  "Italian",
  "Pizza",
  "American",
  "Chinese",
  "Thai",
  "Asian",
];

const SORT_OPTIONS = [
  { value: "relevance", label: "Relevance" },
  { value: "rating", label: "Rating (High to Low)" },
  { value: "delivery-time", label: "Delivery Time" },
  { value: "price-low", label: "Price (Low to High)" },
  { value: "price-high", label: "Price (High to Low)" },
  { value: "distance", label: "Distance" },
];

interface FilterState {
  cuisine: string;
  rating: number | null;
  deliveryTime: number | null;
  vegOnly: boolean;
  freeDelivery: boolean;
  openNow: boolean;
  priceRange: string;
}

export default function RestaurantListingPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("Connaught Place, New Delhi");
  const [isDetecting, setIsDetecting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("relevance");
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    cuisine: "",
    rating: null,
    deliveryTime: null,
    vegOnly: false,
    freeDelivery: false,
    openNow: true,
    priceRange: "",
  });

  const handleDetectLocation = () => {
    setIsDetecting(true);
    setTimeout(() => {
      setLocation("Connaught Place, New Delhi");
      setIsDetecting(false);
    }, 1500);
  };

  const clearAllFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSortBy("relevance");
    setFilters({
      cuisine: "",
      rating: null,
      deliveryTime: null,
      vegOnly: false,
      freeDelivery: false,
      openNow: true,
      priceRange: "",
    });
  };

  const hasActiveFilters = useMemo(() => {
    return (
      searchQuery !== "" ||
      selectedCategory !== "all" ||
      filters.cuisine !== "" ||
      filters.rating !== null ||
      filters.deliveryTime !== null ||
      filters.vegOnly ||
      filters.freeDelivery ||
      !filters.openNow ||
      filters.priceRange !== ""
    );
  }, [searchQuery, selectedCategory, filters]);

  const filteredRestaurants = useMemo(() => {
    let filtered = [...restaurants];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.name.toLowerCase().includes(query) ||
          r.cuisine.toLowerCase().includes(query)
      );
    }

    // Category filter
    if (selectedCategory !== "all") {
      const categoryLower = selectedCategory.toLowerCase();
      filtered = filtered.filter((r) => {
        const cuisineLower = r.cuisine.toLowerCase();
        switch (selectedCategory) {
          case "indian":
            return cuisineLower.includes("indian") || cuisineLower.includes("mughlai") || cuisineLower.includes("biryani");
          case "south-indian":
            return cuisineLower.includes("south") || cuisineLower.includes("dosa") || cuisineLower.includes("idli");
          case "north-indian":
            return cuisineLower.includes("north") || cuisineLower.includes("mughlai") || cuisineLower.includes("tandoor");
          case "chinese":
            return cuisineLower.includes("chinese") || cuisineLower.includes("wok") || cuisineLower.includes("asian");
          case "pizza":
            return cuisineLower.includes("pizza") || cuisineLower.includes("italian");
          case "burger":
            return cuisineLower.includes("burger") || cuisineLower.includes("american");
          case "biryani":
            return cuisineLower.includes("biryani");
          case "desserts":
            return cuisineLower.includes("dessert") || cuisineLower.includes("mithai") || cuisineLower.includes("snacks");
          case "drinks":
            return cuisineLower.includes("drinks") || cuisineLower.includes("beverages");
          default:
            return true;
        }
      });
    }

    // Cuisine filter
    if (filters.cuisine) {
      filtered = filtered.filter((r) =>
        r.cuisine.toLowerCase().includes(filters.cuisine.toLowerCase())
      );
    }

    // Rating filter
    if (filters.rating) {
      filtered = filtered.filter((r) => r.rating >= filters.rating!);
    }

    // Delivery time filter
    if (filters.deliveryTime) {
      filtered = filtered.filter((r) => {
        const time = parseInt(r.deliveryTime.split("-")[0]);
        return time <= filters.deliveryTime!;
      });
    }

    // Veg only filter
    if (filters.vegOnly) {
      filtered = filtered.filter((r) => r.veg === true);
    }

    // Free delivery filter
    if (filters.freeDelivery) {
      filtered = filtered.filter((r) => r.deliveryFee.includes("0") || r.deliveryFee.includes("Free"));
    }

    // Open now filter
    if (filters.openNow) {
      filtered = filtered.filter((r) => r.open === true);
    }

    // Price range filter
    if (filters.priceRange) {
      filtered = filtered.filter((r) => {
        const price = parseInt(r.priceForTwo.replace(/[^0-9]/g, ""));
        switch (filters.priceRange) {
          case "low":
            return price < 300;
          case "mid":
            return price >= 300 && price <= 600;
          case "high":
            return price > 600;
          default:
            return true;
        }
      });
    }

    // Sorting
    switch (sortBy) {
      case "rating":
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case "delivery-time":
        filtered.sort((a, b) => {
          const timeA = parseInt(a.deliveryTime.split("-")[0]);
          const timeB = parseInt(b.deliveryTime.split("-")[0]);
          return timeA - timeB;
        });
        break;
      case "price-low":
        filtered.sort((a, b) => {
          const priceA = parseInt(a.priceForTwo.replace(/[^0-9]/g, ""));
          const priceB = parseInt(b.priceForTwo.replace(/[^0-9]/g, ""));
          return priceA - priceB;
        });
        break;
      case "price-high":
        filtered.sort((a, b) => {
          const priceA = parseInt(a.priceForTwo.replace(/[^0-9]/g, ""));
          const priceB = parseInt(b.priceForTwo.replace(/[^0-9]/g, ""));
          return priceB - priceA;
        });
        break;
      case "distance":
        filtered.sort((a, b) => {
          const distA = parseFloat(a.distance.replace(/[^0-9.]/g, ""));
          const distB = parseFloat(b.distance.replace(/[^0-9.]/g, ""));
          return distA - distB;
        });
        break;
    }

    // Featured first (for relevance)
    if (sortBy === "relevance") {
      filtered.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    return filtered;
  }, [searchQuery, selectedCategory, sortBy, filters]);

  const handleFilterChange = (key: keyof FilterState, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-foreground">Restaurants</h1>
            <p className="text-sm text-muted-foreground">
              Find the best restaurants near you
            </p>
          </div>

          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Deliver to</p>
                  <div className="flex items-center gap-1">
                    <span className="font-medium">{location}</span>
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-sm">
                <span className="font-semibold text-foreground">{filteredRestaurants.length}</span>
                <span className="text-muted-foreground"> restaurants found</span>
              </div>
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAllFilters}
                  className="text-primary"
                >
                  <RefreshCw className="mr-1 h-4 w-4" />
                  Clear All
                </Button>
              )}
            </div>
          </div>

          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search restaurants or cuisines..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-input bg-background py-3 pl-12 pr-4 text-base placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 hover:bg-muted"
              >
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
          </div>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
              {CATEGORY_CHIPS.map((category) => {
                const isActive = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={cn(
                      "flex-shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "border-primary bg-primary text-white"
                        : "border-border bg-white text-muted-foreground hover:border-primary hover:text-primary"
                    )}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none rounded-full border border-border bg-white px-4 py-2 pr-10 text-sm font-medium focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              </div>

              <Button
                variant={showFilterDrawer ? "default" : "outline"}
                className="gap-2"
                onClick={() => setShowFilterDrawer(!showFilterDrawer)}
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {hasActiveFilters && (
                  <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">
                    !
                  </span>
                )}
              </Button>
            </div>
          </div>

          {showFilterDrawer && (
            <div className="mt-4 rounded-xl border bg-muted/30 p-4">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold">Filters</h3>
                <button
                  onClick={() => setShowFilterDrawer(false)}
                  className="rounded-full p-1 hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                <div>
                  <label className="mb-2 flex items-center gap-1 text-sm font-medium">
                    <UtensilsCrossed className="h-4 w-4" />
                    Cuisine
                  </label>
                  <select
                    value={filters.cuisine}
                    onChange={(e) => handleFilterChange("cuisine", e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                  >
                    {CUISINES.map((cuisine) => (
                      <option key={cuisine} value={cuisine === "All Cuisines" ? "" : cuisine}>
                        {cuisine}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-1 text-sm font-medium">
                    <Star className="h-4 w-4" />
                    Rating
                  </label>
                  <select
                    value={filters.rating || ""}
                    onChange={(e) => handleFilterChange("rating", e.target.value ? Number(e.target.value) : null)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                  >
                    <option value="">All Ratings</option>
                    <option value="4.5">4.5+ ★</option>
                    <option value="4">4.0+ ★</option>
                    <option value="3.5">3.5+ ★</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-1 text-sm font-medium">
                    <Timer className="h-4 w-4" />
                    Delivery Time
                  </label>
                  <select
                    value={filters.deliveryTime || ""}
                    onChange={(e) => handleFilterChange("deliveryTime", e.target.value ? Number(e.target.value) : null)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                  >
                    <option value="">Any Time</option>
                    <option value="20">Under 20 min</option>
                    <option value="30">Under 30 min</option>
                    <option value="45">Under 45 min</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-1 text-sm font-medium">
                    <Wallet className="h-4 w-4" />
                    Price for Two
                  </label>
                  <select
                    value={filters.priceRange}
                    onChange={(e) => handleFilterChange("priceRange", e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                  >
                    <option value="">Any Price</option>
                    <option value="low">Under ₹300</option>
                    <option value="mid">₹300 - ₹600</option>
                    <option value="high">Above ₹600</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2">
                  <button
                    onClick={() => handleFilterChange("vegOnly", !filters.vegOnly)}
                    className={cn(
                      "flex h-5 w-9 items-center rounded-full p-0.5 transition-colors",
                      filters.vegOnly ? "bg-primary" : "bg-muted-foreground/30"
                    )}
                  >
                    <div
                      className={cn(
                        "h-4 w-4 rounded-full bg-white transition-transform",
                        filters.vegOnly && "translate-x-4"
                      )}
                    />
                  </button>
                  <Leaf className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Veg Only</span>
                  {filters.vegOnly && <Check className="h-4 w-4 text-primary" />}
                </label>

                <label className="flex items-center gap-2">
                  <button
                    onClick={() => handleFilterChange("freeDelivery", !filters.freeDelivery)}
                    className={cn(
                      "flex h-5 w-9 items-center rounded-full p-0.5 transition-colors",
                      filters.freeDelivery ? "bg-primary" : "bg-muted-foreground/30"
                    )}
                  >
                    <div
                      className={cn(
                        "h-4 w-4 rounded-full bg-white transition-transform",
                        filters.freeDelivery && "translate-x-4"
                      )}
                    />
                  </button>
                  <Truck className="h-4 w-4 text-primary" />
                  <span className="text-sm">Free Delivery</span>
                  {filters.freeDelivery && <Check className="h-4 w-4 text-primary" />}
                </label>

                <label className="flex items-center gap-2">
                  <button
                    onClick={() => handleFilterChange("openNow", !filters.openNow)}
                    className={cn(
                      "flex h-5 w-9 items-center rounded-full p-0.5 transition-colors",
                      filters.openNow ? "bg-primary" : "bg-muted-foreground/30"
                    )}
                  >
                    <div
                      className={cn(
                        "h-4 w-4 rounded-full bg-white transition-transform",
                        filters.openNow && "translate-x-4"
                      )}
                    />
                  </button>
                  <Clock className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Open Now</span>
                  {filters.openNow && <Check className="h-4 w-4 text-primary" />}
                </label>
              </div>

              <div className="mt-4 flex justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setFilters({
                      cuisine: "",
                      rating: null,
                      deliveryTime: null,
                      vegOnly: false,
                      freeDelivery: false,
                      openNow: true,
                      priceRange: "",
                    })
                  }
                >
                  Clear Filters
                </Button>
                <Button size="sm" onClick={() => setShowFilterDrawer(false)}>
                  Apply
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {filteredRestaurants.length > 0 ? (
          <>
            <div className="mb-6">
              <h2 className="text-lg font-semibold">
                {selectedCategory === "all" ? "All Restaurants" : CATEGORY_CHIPS.find((c) => c.id === selectedCategory)?.label}
              </h2>
              <p className="text-sm text-muted-foreground">
                {filteredRestaurants.length} restaurant{filteredRestaurants.length !== 1 ? "s" : ""} available
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredRestaurants.map((restaurant) => (
                <RestaurantCard
                  key={restaurant.id}
                  id={restaurant.id}
                  name={restaurant.name}
                  cuisine={restaurant.cuisine}
                  rating={restaurant.rating}
                  reviewCount={restaurant.reviewCount}
                  deliveryTime={restaurant.deliveryTime}
                  deliveryFee={restaurant.deliveryFee}
                  distance={restaurant.distance}
                  priceForTwo={restaurant.priceForTwo}
                  image={restaurant.image}
                  logo={restaurant.logo}
                  featured={restaurant.featured}
                  veg={restaurant.veg}
                  open={restaurant.open}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="py-16 text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
              <UtensilsCrossed className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">No restaurants found</h3>
            <p className="mb-6 text-sm text-muted-foreground">
              Try adjusting your search or filters to find what you're looking for
            </p>
            <Button onClick={clearAllFilters} className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
