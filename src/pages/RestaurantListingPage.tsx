import { useState, useMemo, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, X, SlidersHorizontal, ChevronDown, RefreshCw } from "lucide-react";
import { RestaurantCard } from "@/components/RestaurantCard";
import { FilterDrawer, type FilterState } from "@/components/FilterDrawer";
import { Pagination } from "@/components/Pagination";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/Button";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import {
  fetchRestaurants,
  type Restaurant,
  parseRestaurantForDisplay,
} from "@/services/restaurants";

// ─── Categories ───────────────────────────────────────────────────────────────

const CATEGORIES = [
  "All", "American", "Italian", "Japanese", "Mexican",
  "Chinese", "Indian", "Mediterranean", "BBQ", "Thai", "French",
];

function categoryMatches(cuisine: string, category: string): boolean {
  if (category === "All") return true;
  return cuisine.toLowerCase().includes(category.toLowerCase());
}

// ─── Sort ─────────────────────────────────────────────────────────────────────

type SortKey = "recommended" | "rating_desc" | "delivery_asc" | "price_asc" | "distance_asc";

const SORT_OPTIONS: { label: string; value: SortKey }[] = [
  { label: "Recommended", value: "recommended" },
  { label: "Rating: High to Low", value: "rating_desc" },
  { label: "Delivery Time: Fastest", value: "delivery_asc" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Distance: Nearest", value: "distance_asc" },
];

function sortRestaurants(list: RestaurantDisplay[], key: SortKey): RestaurantDisplay[] {
  const sorted = [...list];
  switch (key) {
    case "rating_desc":
      return sorted.sort((a, b) => b.rating - a.rating);
    case "delivery_asc":
      return sorted.sort((a, b) => a._deliveryMinutes - b._deliveryMinutes);
    case "price_asc":
      return sorted.sort((a, b) => a._priceForTwoNum - b._priceForTwoNum);
    case "distance_asc":
      return sorted.sort((a, b) => a._distanceNum - b._distanceNum);
    default:
      return sorted.sort((a, b) => {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return b.rating - a.rating;
      });
  }
}

// ─── Restaurant display type ─────────────────────────────────────────────────

interface RestaurantDisplay {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  deliveryFee: string;
  distance: string;
  priceForTwo: string;
  image?: string;
  logo?: string;
  featured: boolean;
  veg: boolean;
  open: boolean;
  _deliveryMinutes: number;
  _deliveryFeeNum: number;
  _distanceNum: number;
  _priceForTwoNum: number;
}

function toRestaurant(r: Restaurant): RestaurantDisplay {
  const parsed = parseRestaurantForDisplay(r);
  return {
    id: parsed.id,
    name: parsed.name,
    cuisine: parsed.cuisine || "Various",
    rating: parsed.rating ?? 4.0,
    reviewCount: parsed.reviewCount,
    deliveryTime: parsed.deliveryTime,
    deliveryFee: parsed.deliveryFee,
    distance: parsed.distance,
    priceForTwo: parsed.priceForTwo,
    image: parsed.image,
    logo: parsed.logo,
    featured: parsed.featured,
    veg: parsed.veg,
    open: parsed.open,
    _deliveryMinutes: parsed._deliveryMinutes,
    _deliveryFeeNum: parsed._deliveryFeeNum,
    _distanceNum: parsed._distanceNum,
    _priceForTwoNum: parsed._priceForTwoNum,
  };
}

// ─── Page component ───────────────────────────────────────────────────────────

const ITEMS_PER_PAGE = 12;

export default function RestaurantListingPage() {
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState<SortKey>("recommended");
  const [currentPage, setCurrentPage] = useState(1);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const [filters, setFilters] = useState<FilterState>({
    cuisines: [],
    rating: 0,
    maxDeliveryTime: 60,
    vegOnly: false,
    priceRange: "",
    openNow: false,
    freeDelivery: false,
  });

  // Fetch restaurants from Supabase
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    const { data, error: fetchError } = await fetchRestaurants();
    if (fetchError) {
      setError(fetchError);
    } else {
      setRestaurants(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const allRestaurants = useMemo(
    () => restaurants.map(toRestaurant),
    [restaurants]
  );

  const availableCuisines = useMemo(() => {
    const set = new Set<string>();
    restaurants.forEach((r) => {
      if (r.cuisine) {
        r.cuisine.split(",").forEach((c) => set.add(c.trim()));
      }
    });
    return Array.from(set).sort();
  }, [restaurants]);

  const activeFilterCount = useMemo(() => {
    return (
      (filters.cuisines.length > 0 ? 1 : 0) +
      (filters.rating > 0 ? 1 : 0) +
      (filters.maxDeliveryTime < 60 ? 1 : 0) +
      (filters.vegOnly ? 1 : 0) +
      (filters.priceRange !== "" ? 1 : 0) +
      (filters.openNow ? 1 : 0) +
      (filters.freeDelivery ? 1 : 0)
    );
  }, [filters]);

  useEffect(() => { setCurrentPage(1); }, [searchQuery, selectedCategory, sortBy, filters]);

  const processedRestaurants = useMemo(() => {
    let result = allRestaurants;

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (r) => r.name.toLowerCase().includes(q) || r.cuisine.toLowerCase().includes(q)
      );
    }

    if (selectedCategory !== "All") {
      result = result.filter((r) => categoryMatches(r.cuisine, selectedCategory));
    }

    if (filters.cuisines.length > 0) {
      result = result.filter((r) =>
        filters.cuisines.some((c) => r.cuisine.toLowerCase().includes(c.toLowerCase()))
      );
    }

    if (filters.rating > 0) {
      result = result.filter((r) => r.rating >= filters.rating);
    }

    if (filters.maxDeliveryTime < 60) {
      result = result.filter((r) => r._deliveryMinutes <= filters.maxDeliveryTime);
    }

    if (filters.vegOnly) {
      result = result.filter((r) => r.veg);
    }

    if (filters.priceRange) {
      result = result.filter((r) => {
        switch (filters.priceRange) {
          case "under200": return r._priceForTwoNum < 200;
          case "200-400": return r._priceForTwoNum >= 200 && r._priceForTwoNum <= 400;
          case "400-600": return r._priceForTwoNum > 400 && r._priceForTwoNum <= 600;
          case "600-800": return r._priceForTwoNum > 600 && r._priceForTwoNum <= 800;
          case "above800": return r._priceForTwoNum > 800;
          default: return true;
        }
      });
    }

    if (filters.openNow) {
      result = result.filter((r) => r.open);
    }

    if (filters.freeDelivery) {
      result = result.filter((r) => r._deliveryFeeNum === 0);
    }

    return sortRestaurants(result, sortBy);
  }, [allRestaurants, searchQuery, selectedCategory, filters, sortBy]);

  const totalPages = Math.ceil(processedRestaurants.length / ITEMS_PER_PAGE);
  const pagedRestaurants = processedRestaurants.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  function clearAllFilters() {
    setFilters({
      cuisines: [], rating: 0, maxDeliveryTime: 60, vegOnly: false,
      priceRange: "", openNow: false, freeDelivery: false,
    });
    setSelectedCategory("All");
    setSearchQuery("");
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background pb-20 lg:pb-0">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-6">
            <h1 className="mb-1 text-2xl font-bold text-foreground">Restaurants</h1>
            <p className="text-sm text-muted-foreground">Loading restaurants...</p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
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
      <div className="min-h-screen bg-background pb-20 lg:pb-0">
        <div className="container mx-auto px-4 py-8">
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

  return (
    <div className="min-h-screen bg-background pb-20 lg:pb-0">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="mb-1 text-2xl font-bold text-foreground">Restaurants</h1>
          <p className="text-sm text-muted-foreground">
            {processedRestaurants.length} restaurant{processedRestaurants.length !== 1 ? "s" : ""} found
          </p>
        </div>

        {/* Search */}
        <div className="relative mb-6 max-w-md">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name or cuisine..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-input bg-background py-3 pl-12 pr-12 text-sm transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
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

        {/* Category chips */}
        <div className="mb-6 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                selectedCategory === cat
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:border-primary hover:text-primary"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sort + filter bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="appearance-none rounded-lg border border-border bg-background px-4 py-2 pr-10 text-sm font-medium text-foreground shadow-sm transition-colors hover:border-primary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>

          <Button
            variant="outline"
            size="sm"
            className="gap-2 md:hidden"
            onClick={() => setFilterDrawerOpen(true)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                {activeFilterCount}
              </span>
            )}
          </Button>

          {activeFilterCount > 0 && (
            <div className="hidden items-center gap-2 md:flex">
              {filters.vegOnly && <span className="rounded-full border border-primary bg-primary/10 px-3 py-1 text-xs font-medium text-primary">Veg Only</span>}
              {filters.openNow && <span className="rounded-full border border-primary bg-primary/10 px-3 py-1 text-xs font-medium text-primary">Open Now</span>}
              {filters.rating > 0 && <span className="rounded-full border border-primary bg-primary/10 px-3 py-1 text-xs font-medium text-primary">{filters.rating}+ ★</span>}
              {filters.freeDelivery && <span className="rounded-full border border-primary bg-primary/10 px-3 py-1 text-xs font-medium text-primary">Free Delivery</span>}
              {filters.priceRange && <span className="rounded-full border border-primary bg-primary/10 px-3 py-1 text-xs font-medium text-primary">{filters.priceRange}</span>}
              {filters.maxDeliveryTime < 60 && <span className="rounded-full border border-primary bg-primary/10 px-3 py-1 text-xs font-medium text-primary">≤{filters.maxDeliveryTime} min</span>}
            </div>
          )}
        </div>

        {/* Results */}
        {pagedRestaurants.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {pagedRestaurants.map((r) => (
                <Link key={r.id} to={`/restaurant/${r.id}`} className="block">
                  <RestaurantCard
                    id={r.id}
                    name={r.name}
                    cuisine={r.cuisine}
                    rating={r.rating}
                    reviewCount={r.reviewCount}
                    deliveryTime={r.deliveryTime}
                    deliveryFee={r.deliveryFee}
                    distance={r.distance}
                    priceForTwo={r.priceForTwo}
                    image={r.image}
                    logo={r.logo}
                    featured={r.featured}
                    veg={r.veg}
                    open={r.open}
                  />
                </Link>
              ))}
            </div>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </>
        ) : (
          <EmptyState
            title="No restaurants found"
            description="Try adjusting your search, category, or filters to find what you're looking for."
            icon="search"
            actionLabel="Clear all filters"
            onAction={clearAllFilters}
          />
        )}
      </div>

      <FilterDrawer
        isOpen={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        filters={filters}
        onFiltersChange={setFilters}
        onClearFilters={() =>
          setFilters({
            cuisines: [], rating: 0, maxDeliveryTime: 60, vegOnly: false,
            priceRange: "", openNow: false, freeDelivery: false,
          })
        }
        availableCuisines={availableCuisines}
      />
    </div>
  );
}
