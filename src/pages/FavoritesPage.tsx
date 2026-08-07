import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Filter, X, Heart, Star, Clock, Truck, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { useFavorites } from "@/contexts/FavoritesContext";
import { fetchRestaurants, parseRestaurantForDisplay, type Restaurant } from "@/services/restaurants";

type SortOption = "rating" | "delivery" | "alphabetical";

export default function FavoritesPage() {
  const { favorites, toggleFavorite, isFavorite } = useFavorites();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortOption>("rating");
  const [showFilter, setShowFilter] = useState(false);
  const [allRestaurants, setAllRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    const { data, error: fetchError } = await fetchRestaurants();
    if (fetchError) {
      setError(fetchError);
    } else {
      setAllRestaurants(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Get favorite restaurants with full data
  const favoriteRestaurants = useMemo(() => {
    return allRestaurants.filter((r) => isFavorite(r.id)).map(parseRestaurantForDisplay);
  }, [allRestaurants, favorites]);

  // Extract unique cuisines from favorites
  const availableCuisines = useMemo(() => {
    const cuisines = new Set<string>();
    favoriteRestaurants.forEach((r) => {
      if (r.cuisine) {
        r.cuisine.split(",").forEach((c) => cuisines.add(c.trim()));
      }
    });
    return Array.from(cuisines).sort();
  }, [favoriteRestaurants]);

  // Filter and sort favorites
  const filteredRestaurants = useMemo(() => {
    let result = [...favoriteRestaurants];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (r) =>
          r.name.toLowerCase().includes(query) ||
          (r.cuisine && r.cuisine.toLowerCase().includes(query))
      );
    }

    // Cuisine filter
    if (selectedCuisine) {
      result = result.filter((r) =>
        r.cuisine && r.cuisine.toLowerCase().includes(selectedCuisine.toLowerCase())
      );
    }

    // Sort
    switch (sortBy) {
      case "rating":
        result.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
        break;
      case "delivery":
        result.sort((a, b) => {
          const aTime = parseInt((a.deliveryTime || "30-40").split("-")[0]);
          const bTime = parseInt((b.deliveryTime || "30-40").split("-")[0]);
          return aTime - bTime;
        });
        break;
      case "alphabetical":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return result;
  }, [favoriteRestaurants, searchQuery, selectedCuisine, sortBy]);

  const handleRemoveFavorite = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(id);
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen w-full overflow-x-hidden bg-gray-50">
        <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="mb-2 text-3xl font-bold text-foreground sm:text-4xl">My Favorites</h1>
            <p className="text-muted-foreground">Loading...</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <LoadingSkeleton key={i} className="h-80 w-full rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen w-full overflow-x-hidden bg-gray-50">
        <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <EmptyState
            title="Failed to load restaurants"
            description={error}
            icon="error"
            actionLabel="Try Again"
            onAction={fetchData}
          />
          <div className="mt-4 flex justify-center">
            <Button onClick={fetchData} variant="outline" className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (favorites.size === 0) {
    return (
      <div className="min-h-screen w-full overflow-x-hidden bg-gray-50">
        <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <EmptyState
            title="No Favorites Yet"
            description="Save restaurants you love by clicking the heart icon."
            icon="search"
            actionLabel="Browse Restaurants"
            onAction={() => (window.location.href = "/#/restaurants")}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gray-50">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-foreground sm:text-4xl">
            My Favorites
          </h1>
          <p className="text-muted-foreground">
            {favorites.size} restaurant{favorites.size !== 1 ? "s" : ""} saved
          </p>
        </div>

        {/* Search and Filter Bar */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search your favorites..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border bg-white py-3 pl-12 pr-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="flex gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-xl border bg-white px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="rating">Sort by Rating</option>
              <option value="delivery">Sort by Delivery Time</option>
              <option value="alphabetical">Sort Alphabetically</option>
            </select>

            {/* Filter Button */}
            <Button
              variant="outline"
              onClick={() => setShowFilter(!showFilter)}
              className={cn(showFilter && "border-primary bg-primary/5")}
            >
              <Filter className="mr-2 h-4 w-4" />
              Filter
              {selectedCuisine && (
                <span className="ml-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-white">
                  1
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Filter Chips */}
        {showFilter && (
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCuisine("")}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                selectedCuisine === ""
                  ? "bg-primary text-white"
                  : "bg-white text-muted-foreground hover:bg-gray-100"
              )}
            >
              All Cuisines
            </button>
            {availableCuisines.map((cuisine) => (
              <button
                key={cuisine}
                onClick={() => setSelectedCuisine(cuisine)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  selectedCuisine === cuisine
                    ? "bg-primary text-white"
                    : "bg-white text-muted-foreground hover:bg-gray-100"
                )}
              >
                {cuisine}
              </button>
            ))}
          </div>
        )}

        {/* Active Filters */}
        {(searchQuery || selectedCuisine) && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">Active filters:</span>
            {searchQuery && (
              <span className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">
                "{searchQuery}"
                <button onClick={() => setSearchQuery("")}>
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {selectedCuisine && (
              <span className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">
                {selectedCuisine}
                <button onClick={() => setSelectedCuisine("")}>
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCuisine("");
              }}
              className="text-sm text-muted-foreground hover:text-primary"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Results Count */}
        <p className="mb-6 text-sm text-muted-foreground">
          Showing {filteredRestaurants.length} of {favoriteRestaurants.length} restaurants
        </p>

        {/* Favorites Grid */}
        {filteredRestaurants.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRestaurants.map((restaurant, index) => (
              <Link
                key={restaurant.id}
                to={`/restaurant/${restaurant.id}`}
                className="group animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="relative overflow-hidden rounded-2xl bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                  {/* Image Section */}
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={restaurant.image || restaurant.logo || ""}
                      alt={restaurant.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

                    {/* Remove Favorite Button */}
                    <button
                      onClick={(e) => handleRemoveFavorite(e, restaurant.id)}
                      className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-lg transition-all duration-300 hover:scale-110 hover:bg-white"
                    >
                      <Heart className="h-5 w-5 fill-red-500 text-red-500" />
                    </button>

                    {/* Restaurant Logo */}
                    <div className="absolute bottom-4 left-4 flex h-14 w-14 items-center justify-center rounded-full bg-white p-1 shadow-lg">
                      <img
                        src={restaurant.logo || restaurant.image || ""}
                        alt={`${restaurant.name} logo`}
                        className="h-full w-full rounded-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Content Section */}
                  <div className="p-4">
                    <div className="mb-2 flex items-start justify-between">
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-semibold text-foreground transition-colors group-hover:text-primary">
                          {restaurant.name}
                        </h3>
                        <p className="truncate text-sm text-muted-foreground">
                          {restaurant.cuisine}
                        </p>
                      </div>
                      <div className="ml-2 flex items-center gap-1 rounded-md bg-green-600 px-2 py-1 text-xs font-semibold text-white">
                        <Star className="h-3 w-3 fill-current" />
                        {restaurant.rating ?? "N/A"}
                      </div>
                    </div>

                    <div className="mb-2 flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{restaurant.deliveryTime}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Truck className="h-4 w-4" />
                        <span>{restaurant.deliveryFee}</span>
                      </div>
                    </div>

                    <div className="text-sm text-muted-foreground">
                      {restaurant.priceForTwo} for two
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <div className="mb-4 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                <Search className="h-8 w-8 text-gray-400" />
              </div>
            </div>
            <h3 className="mb-2 text-lg font-semibold">No matches found</h3>
            <p className="mb-4 text-muted-foreground">
              Try adjusting your search or filters
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("");
                setSelectedCuisine("");
              }}
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
