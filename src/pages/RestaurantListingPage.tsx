import { useState } from "react";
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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/Button";

const CATEGORY_CHIPS = [
  { id: "all", label: "All", icon: UtensilsCrossed },
  { id: "veg", label: "Pure Veg", icon: Leaf },
  { id: "top-rated", label: "Top Rated", icon: Star },
  { id: "fast-delivery", label: "Fast Delivery", icon: Clock },
];

const SORT_OPTIONS = [
  { value: "relevance", label: "Relevance" },
  { value: "rating", label: "Rating" },
  { value: "delivery-time", label: "Delivery Time" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
];

export default function RestaurantListingPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("Detect location");
  const [isDetecting, setIsDetecting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("relevance");
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);

  const handleDetectLocation = () => {
    setIsDetecting(true);
    setTimeout(() => {
      setLocation("Connaught Place, New Delhi");
      setIsDetecting(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header Section */}
      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-6">
          {/* Page Title */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-foreground">Restaurants</h1>
            <p className="text-sm text-muted-foreground">
              Find the best restaurants near you
            </p>
          </div>

          {/* Location & Restaurant Count Row */}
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

              <Button
                variant="ghost"
                size="sm"
                onClick={handleDetectLocation}
                disabled={isDetecting}
                className="text-xs"
              >
                {isDetecting ? (
                  <span className="flex items-center gap-1">
                    <span className="h-3 w-3 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    Detecting...
                  </span>
                ) : (
                  "Detect location"
                )}
              </Button>
            </div>
          </div>

          {/* Search Bar */}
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

          {/* Category Chips & Controls Row */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Category Chips */}
            <div className="flex items-center gap-3 overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
              {CATEGORY_CHIPS.map((category) => {
                const Icon = category.icon;
                const isActive = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={cn(
                      "flex flex-shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:border-primary hover:text-primary"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {category.label}
                  </button>
                );
              })}
            </div>

            {/* Sort & Filter Controls */}
            <div className="flex items-center gap-3">
              {/* Sort Dropdown */}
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

              {/* Filter Button */}
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => setShowFilterDrawer(!showFilterDrawer)}
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </Button>
            </div>
          </div>

          {/* Filter Drawer (collapsible) */}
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
                  <label className="mb-2 block text-sm font-medium">Cuisine</label>
                  <select className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none">
                    <option value="">All Cuisines</option>
                    <option value="indian">Indian</option>
                    <option value="italian">Italian</option>
                    <option value="chinese">Chinese</option>
                    <option value="mexican">Mexican</option>
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium">Rating</label>
                  <select className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none">
                    <option value="">All Ratings</option>
                    <option value="4.5">4.5+ ★</option>
                    <option value="4">4.0+ ★</option>
                    <option value="3.5">3.5+ ★</option>
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium">Delivery Time</label>
                  <select className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none">
                    <option value="">Any Time</option>
                    <option value="20">Under 20 min</option>
                    <option value="30">Under 30 min</option>
                    <option value="45">Under 45 min</option>
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium">Price Range</label>
                  <select className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none">
                    <option value="">Any Price</option>
                    <option value="low">Under ₹300</option>
                    <option value="mid">₹300 - ₹600</option>
                    <option value="high">Above ₹600</option>
                  </select>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-6">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm">Pure Veg</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm">Open Now</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm">Free Delivery</span>
                </label>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <Button variant="outline" size="sm">
                  Clear All
                </Button>
                <Button size="sm">Apply Filters</Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content - Restaurant Grid */}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="text-lg font-semibold">Popular Restaurants</h2>
          <p className="text-sm text-muted-foreground">
            Discover top-rated restaurants in your area
          </p>
        </div>

        {/* Restaurant Grid - Placeholder */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {/* Empty state placeholder - cards will be added later */}
          <div className="col-span-full py-12 text-center">
            <UtensilsCrossed className="mx-auto mb-4 h-12 w-12 text-muted-foreground/50" />
            <p className="text-muted-foreground">Restaurant cards coming soon...</p>
          </div>
        </div>
      </div>
    </div>
  );
}
