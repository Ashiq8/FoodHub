import { useState, useMemo, useEffect } from "react";
import { Search, X, SlidersHorizontal, ChevronDown } from "lucide-react";
import { RestaurantCard } from "@/components/RestaurantCard";
import { FilterDrawer, type FilterState } from "@/components/FilterDrawer";
import { Pagination } from "@/components/Pagination";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/Button";
import restaurants from "@/data/restaurants.json";

// ─── Safe parsers for formatted strings ──────────────────────────────────────

/** "25-30 min" → 25 (minimum minutes) */
function parseDeliveryTime(v?: string): number {
  if (!v) return Infinity;
  const m = v.match(/(\d+)/);
  return m ? parseInt(m[1], 10) : Infinity;
}

/** "₹40" → 40 (numeric rupees) */
function parseDeliveryFee(v?: string): number {
  if (!v) return Infinity;
  const m = v.replace(/[₹,]/g, "").match(/(\d+)/);
  return m ? parseInt(m[1], 10) : Infinity;
}

/** "1.2 km" → 1.2 (kilometers) */
function parseDistance(v?: string): number {
  if (!v) return Infinity;
  const m = v.match(/([\d.]+)/);
  return m ? parseFloat(m[1]) : Infinity;
}

/** "₹300" → 300 (numeric rupees) */
function parsePriceForTwo(v?: string): number {
  if (!v) return Infinity;
  const m = v.replace(/[₹,]/g, "").match(/(\d+)/);
  return m ? parseInt(m[1], 10) : Infinity;
}

// ─── Derived restaurant type with parsed numerics ────────────────────────────

interface Restaurant {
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
  // parsed numerics
  _deliveryMinutes: number;
  _deliveryFeeNum: number;
  _distanceNum: number;
  _priceForTwoNum: number;
}

function toRestaurant(r: (typeof restaurants)[number]): Restaurant {
  return {
    ...r,
    reviewCount: r.reviewCount ?? 0,
    featured: r.featured ?? false,
    veg: r.veg ?? false,
    open: r.open ?? true,
    _deliveryMinutes: parseDeliveryTime(r.deliveryTime),
    _deliveryFeeNum: parseDeliveryFee(r.deliveryFee),
    _distanceNum: parseDistance(r.distance),
    _priceForTwoNum: parsePriceForTwo(r.priceForTwo),
  };
}

// ─── Category chips ───────────────────────────────────────────────────────────

const CATEGORIES = [
  "All",
  "South Indian",
  "North Indian",
  "Biryani",
  "Pizza",
  "Burger",
  "Chinese",
  "Fast Food",
  "Desserts",
];

function categoryMatches(cuisine: string, category: string): boolean {
  if (category === "All") return true;
  return cuisine.toLowerCase().includes(category.toLowerCase());
}

// ─── Sort options ─────────────────────────────────────────────────────────────

type SortKey =
  | "recommended"
  | "rating_desc"
  | "delivery_asc"
  | "price_asc"
  | "distance_asc";

const SORT_OPTIONS: { label: string; value: SortKey }[] = [
  { label: "Recommended", value: "recommended" },
  { label: "Rating: High to Low", value: "rating_desc" },
  { label: "Delivery Time: Fastest", value: "delivery_asc" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Distance: Nearest", value: "distance_asc" },
];

function sortRestaurants(list: Restaurant[], key: SortKey): Restaurant[] {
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

// ─── Main page component ──────────────────────────────────────────────────────

const ITEMS_PER_PAGE = 12;

export default function RestaurantListingPage() {
  const [searchQuery, setSearchQuery] = useState("");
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

  // Derived list of all parsed restaurants
  const allRestaurants = useMemo(
    () => restaurants.map(toRestaurant),
    []
  );

  // Unique cuisines from dataset for the drawer
  const availableCuisines = useMemo(() => {
    const set = new Set<string>();
    restaurants.forEach((r) => {
      r.cuisine.split(",").forEach((c) => set.add(c.trim()));
    });
    return Array.from(set).sort();
  }, []);

  // Active filter count badge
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

  // Reset page when filters/search/category/sort change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, sortBy, filters]);

  // Filter + sort pipeline
  const processedRestaurants = useMemo(() => {
    let result = allRestaurants;

    // 1. Search (name + cuisine)
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.cuisine.toLowerCase().includes(q)
      );
    }

    // 2. Category
    if (selectedCategory !== "All") {
      result = result.filter((r) => categoryMatches(r.cuisine, selectedCategory));
    }

    // 3. Cuisine filter (from drawer)
    if (filters.cuisines.length > 0) {
      result = result.filter((r) =>
        filters.cuisines.some((c) =>
          r.cuisine.toLowerCase().includes(c.toLowerCase())
        )
      );
    }

    // 4. Rating filter
    if (filters.rating > 0) {
      result = result.filter((r) => r.rating >= filters.rating);
    }

    // 5. Delivery time filter
    if (filters.maxDeliveryTime < 60) {
      result = result.filter(
        (r) => r._deliveryMinutes <= filters.maxDeliveryTime
      );
    }

    // 6. Veg only filter
    if (filters.vegOnly) {
      result = result.filter((r) => r.veg);
    }

    // 7. Price range filter
    if (filters.priceRange) {
      result = result.filter((r) => {
        switch (filters.priceRange) {
          case "under200":
            return r._priceForTwoNum < 200;
          case "200-400":
            return r._priceForTwoNum >= 200 && r._priceForTwoNum <= 400;
          case "400-600":
            return r._priceForTwoNum > 400 && r._priceForTwoNum <= 600;
          case "600-800":
            return r._priceForTwoNum > 600 && r._priceForTwoNum <= 800;
          case "above800":
            return r._priceForTwoNum > 800;
          default:
            return true;
        }
      });
    }

    // 8. Open now filter
    if (filters.openNow) {
      result = result.filter((r) => r.open);
    }

    // 9. Free delivery filter
    if (filters.freeDelivery) {
      result = result.filter((r) => r._deliveryFeeNum === 0);
    }

    // 10. Sort
    return sortRestaurants(result, sortBy);
  }, [allRestaurants, searchQuery, selectedCategory, filters, sortBy]);

  // Pagination
  const totalPages = Math.ceil(processedRestaurants.length / ITEMS_PER_PAGE);
  const pagedRestaurants = processedRestaurants.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  function clearAllFilters() {
    setFilters({
      cuisines: [],
      rating: 0,
      maxDeliveryTime: 60,
      vegOnly: false,
      priceRange: "",
      openNow: false,
      freeDelivery: false,
    });
    setSelectedCategory("All");
    setSearchQuery("");
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Page header */}
        <div className="mb-6">
          <h1 className="mb-1 text-2xl font-bold text-foreground">Restaurants</h1>
          <p className="text-sm text-muted-foreground">
            {processedRestaurants.length} restaurant{processedRestaurants.length !== 1 ? "s" : ""} found
          </p>
        </div>

        {/* Search bar */}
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
          {/* Sort dropdown */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="appearance-none rounded-lg border border-border bg-background px-4 py-2 pr-10 text-sm font-medium text-foreground shadow-sm transition-colors hover:border-primary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>

          {/* Filter toggle (mobile) */}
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

          {/* Active filter pills (desktop) */}
          {activeFilterCount > 0 && (
            <div className="hidden items-center gap-2 md:flex">
              {filters.vegOnly && (
                <span className="rounded-full border border-primary bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  Veg Only
                </span>
              )}
              {filters.openNow && (
                <span className="rounded-full border border-primary bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  Open Now
                </span>
              )}
              {filters.rating > 0 && (
                <span className="rounded-full border border-primary bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  {filters.rating}+ ★
                </span>
              )}
              {filters.freeDelivery && (
                <span className="rounded-full border border-primary bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  Free Delivery
                </span>
              )}
              {filters.priceRange && (
                <span className="rounded-full border border-primary bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  {filters.priceRange}
                </span>
              )}
              {filters.maxDeliveryTime < 60 && (
                <span className="rounded-full border border-primary bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  ≤{filters.maxDeliveryTime} min
                </span>
              )}
            </div>
          )}
        </div>

        {/* Results */}
        {pagedRestaurants.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {pagedRestaurants.map((r) => (
                <RestaurantCard
                  key={r.id}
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

      {/* Filter drawer (mobile) */}
      <FilterDrawer
        isOpen={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        filters={filters}
        onFiltersChange={setFilters}
        onClearFilters={() =>
          setFilters({
            cuisines: [],
            rating: 0,
            maxDeliveryTime: 60,
            vegOnly: false,
            priceRange: "",
            openNow: false,
            freeDelivery: false,
          })
        }
        availableCuisines={availableCuisines}
      />
    </div>
  );
}
