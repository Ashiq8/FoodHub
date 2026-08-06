import { X, Filter } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/Button";

export interface FilterState {
  cuisines: string[];
  rating: number;
  maxDeliveryTime: number;
  vegOnly: boolean;
  priceRange: string;
  openNow: boolean;
  freeDelivery: boolean;
}

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onClearFilters: () => void;
  availableCuisines: string[];
}

const PRICE_RANGES = [
  { label: "Under ₹200", value: "under200" },
  { label: "₹200 - ₹400", value: "200-400" },
  { label: "₹400 - ₹600", value: "400-600" },
  { label: "₹600 - ₹800", value: "600-800" },
  { label: "Above ₹800", value: "above800" },
];

export function FilterDrawer({
  isOpen,
  onClose,
  filters,
  onFiltersChange,
  onClearFilters,
  availableCuisines,
}: FilterDrawerProps) {
  const handleCuisineToggle = (cuisine: string) => {
    const newCuisines = filters.cuisines.includes(cuisine)
      ? filters.cuisines.filter((c) => c !== cuisine)
      : [...filters.cuisines, cuisine];
    onFiltersChange({ ...filters, cuisines: newCuisines });
  };

  const activeFilterCount =
    (filters.cuisines.length > 0 ? 1 : 0) +
    (filters.rating > 0 ? 1 : 0) +
    (filters.maxDeliveryTime < 60 ? 1 : 0) +
    (filters.vegOnly ? 1 : 0) +
    (filters.priceRange !== "" ? 1 : 0) +
    (filters.openNow ? 1 : 0) +
    (filters.freeDelivery ? 1 : 0);

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/50 transition-opacity md:hidden",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={cn(
          "fixed bottom-0 left-0 right-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-white shadow-2xl transition-transform duration-300 md:hidden",
          isOpen ? "translate-y-0" : "translate-y-full"
        )}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-4 py-4">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            <h2 className="text-lg font-semibold">Filters</h2>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-white">
                {activeFilterCount}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 hover:bg-muted"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Filter Content */}
        <div className="space-y-6 p-4">
          {/* Cuisine Filter */}
          <div>
            <h3 className="mb-3 font-semibold">Cuisine</h3>
            <div className="flex flex-wrap gap-2">
              {availableCuisines.map((cuisine) => (
                <button
                  key={cuisine}
                  onClick={() => handleCuisineToggle(cuisine)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-sm transition-colors",
                    filters.cuisines.includes(cuisine)
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:border-primary hover:text-primary"
                  )}
                >
                  {cuisine}
                </button>
              ))}
            </div>
          </div>

          {/* Rating Filter */}
          <div>
            <h3 className="mb-3 font-semibold">Rating</h3>
            <div className="flex flex-wrap gap-2">
              {[4.5, 4.0, 3.5, 3.0].map((rating) => (
                <button
                  key={rating}
                  onClick={() =>
                    onFiltersChange({
                      ...filters,
                      rating: filters.rating === rating ? 0 : rating,
                    })
                  }
                  className={cn(
                    "flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm transition-colors",
                    filters.rating === rating
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:border-primary hover:text-primary"
                  )}
                >
                  {rating}+ ★
                </button>
              ))}
            </div>
          </div>

          {/* Delivery Time Filter */}
          <div>
            <h3 className="mb-3 font-semibold">Max Delivery Time</h3>
            <div className="flex flex-wrap gap-2">
              {[20, 30, 45, 60].map((time) => (
                <button
                  key={time}
                  onClick={() =>
                    onFiltersChange({
                      ...filters,
                      maxDeliveryTime:
                        filters.maxDeliveryTime === time ? 60 : time,
                    })
                  }
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-sm transition-colors",
                    filters.maxDeliveryTime === time && time < 60
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:border-primary hover:text-primary"
                  )}
                >
                  {time} min
                </button>
              ))}
            </div>
          </div>

          {/* Price Filter */}
          <div>
            <h3 className="mb-3 font-semibold">Price for Two</h3>
            <div className="flex flex-wrap gap-2">
              {PRICE_RANGES.map((range) => (
                <button
                  key={range.value}
                  onClick={() =>
                    onFiltersChange({
                      ...filters,
                      priceRange:
                        filters.priceRange === range.value ? "" : range.value,
                    })
                  }
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-sm transition-colors",
                    filters.priceRange === range.value
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:border-primary hover:text-primary"
                  )}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>

          {/* Toggle Filters */}
          <div className="space-y-3">
            <h3 className="font-semibold">Other Filters</h3>
            <label className="flex items-center justify-between">
              <span>Pure Veg</span>
              <button
                onClick={() =>
                  onFiltersChange({ ...filters, vegOnly: !filters.vegOnly })
                }
                className={cn(
                  "relative h-6 w-11 rounded-full transition-colors",
                  filters.vegOnly ? "bg-primary" : "bg-muted"
                )}
              >
                <span
                  className={cn(
                    "absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform",
                    filters.vegOnly ? "left-6" : "left-1"
                  )}
                />
              </button>
            </label>
            <label className="flex items-center justify-between">
              <span>Open Now</span>
              <button
                onClick={() =>
                  onFiltersChange({ ...filters, openNow: !filters.openNow })
                }
                className={cn(
                  "relative h-6 w-11 rounded-full transition-colors",
                  filters.openNow ? "bg-primary" : "bg-muted"
                )}
              >
                <span
                  className={cn(
                    "absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform",
                    filters.openNow ? "left-6" : "left-1"
                  )}
                />
              </button>
            </label>
            <label className="flex items-center justify-between">
              <span>Free Delivery</span>
              <button
                onClick={() =>
                  onFiltersChange({
                    ...filters,
                    freeDelivery: !filters.freeDelivery,
                  })
                }
                className={cn(
                  "relative h-6 w-11 rounded-full transition-colors",
                  filters.freeDelivery ? "bg-primary" : "bg-muted"
                )}
              >
                <span
                  className={cn(
                    "absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform",
                    filters.freeDelivery ? "left-6" : "left-1"
                  )}
                />
              </button>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex gap-3 border-t bg-white p-4">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onClearFilters}
          >
            Clear All
          </Button>
          <Button className="flex-1" onClick={onClose}>
            Show Results
          </Button>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <div
        className={cn(
          "hidden w-72 flex-shrink-0 border-r bg-white p-6 lg:block",
          isOpen && "block"
        )}
      >
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            <h2 className="text-lg font-semibold">Filters</h2>
          </div>
          {activeFilterCount > 0 && (
            <button
              onClick={onClearFilters}
              className="text-sm text-primary hover:underline"
            >
              Clear all
            </button>
          )}
        </div>

        <div className="space-y-6">
          {/* Cuisine Filter */}
          <div>
            <h3 className="mb-3 font-semibold">Cuisine</h3>
            <div className="max-h-60 space-y-2 overflow-y-auto">
              {availableCuisines.map((cuisine) => (
                <label
                  key={cuisine}
                  className="flex cursor-pointer items-center gap-2"
                >
                  <input
                    type="checkbox"
                    checked={filters.cuisines.includes(cuisine)}
                    onChange={() => handleCuisineToggle(cuisine)}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm">{cuisine}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Rating Filter */}
          <div>
            <h3 className="mb-3 font-semibold">Rating</h3>
            <div className="space-y-2">
              {[4.5, 4.0, 3.5, 3.0].map((rating) => (
                <label
                  key={rating}
                  className="flex cursor-pointer items-center gap-2"
                >
                  <input
                    type="radio"
                    name="rating"
                    checked={filters.rating === rating}
                    onChange={() =>
                      onFiltersChange({
                        ...filters,
                        rating: filters.rating === rating ? 0 : rating,
                      })
                    }
                    className="h-4 w-4 border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm">{rating}+ ★</span>
                </label>
              ))}
            </div>
          </div>

          {/* Delivery Time Filter */}
          <div>
            <h3 className="mb-3 font-semibold">Max Delivery Time</h3>
            <div className="space-y-2">
              {[20, 30, 45, 60].map((time) => (
                <label
                  key={time}
                  className="flex cursor-pointer items-center gap-2"
                >
                  <input
                    type="radio"
                    name="deliveryTime"
                    checked={filters.maxDeliveryTime === time}
                    onChange={() =>
                      onFiltersChange({ ...filters, maxDeliveryTime: time })
                    }
                    className="h-4 w-4 border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm">
                    {time === 60 ? "Any" : `${time} min`}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Price Filter */}
          <div>
            <h3 className="mb-3 font-semibold">Price for Two</h3>
            <div className="space-y-2">
              {PRICE_RANGES.map((range) => (
                <label
                  key={range.value}
                  className="flex cursor-pointer items-center gap-2"
                >
                  <input
                    type="radio"
                    name="priceRange"
                    checked={filters.priceRange === range.value}
                    onChange={() =>
                      onFiltersChange({
                        ...filters,
                        priceRange:
                          filters.priceRange === range.value ? "" : range.value,
                      })
                    }
                    className="h-4 w-4 border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm">{range.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Toggle Filters */}
          <div className="space-y-3">
            <h3 className="font-semibold">Other Filters</h3>
            <label className="flex cursor-pointer items-center justify-between">
              <span>Pure Veg</span>
              <button
                onClick={() =>
                  onFiltersChange({ ...filters, vegOnly: !filters.vegOnly })
                }
                className={cn(
                  "relative h-6 w-11 rounded-full transition-colors",
                  filters.vegOnly ? "bg-primary" : "bg-muted"
                )}
              >
                <span
                  className={cn(
                    "absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform",
                    filters.vegOnly ? "left-6" : "left-1"
                  )}
                />
              </button>
            </label>
            <label className="flex cursor-pointer items-center justify-between">
              <span>Open Now</span>
              <button
                onClick={() =>
                  onFiltersChange({ ...filters, openNow: !filters.openNow })
                }
                className={cn(
                  "relative h-6 w-11 rounded-full transition-colors",
                  filters.openNow ? "bg-primary" : "bg-muted"
                )}
              >
                <span
                  className={cn(
                    "absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform",
                    filters.openNow ? "left-6" : "left-1"
                  )}
                />
              </button>
            </label>
            <label className="flex cursor-pointer items-center justify-between">
              <span>Free Delivery</span>
              <button
                onClick={() =>
                  onFiltersChange({
                    ...filters,
                    freeDelivery: !filters.freeDelivery,
                  })
                }
                className={cn(
                  "relative h-6 w-11 rounded-full transition-colors",
                  filters.freeDelivery ? "bg-primary" : "bg-muted"
                )}
              >
                <span
                  className={cn(
                    "absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform",
                    filters.freeDelivery ? "left-6" : "left-1"
                  )}
                />
              </button>
            </label>
          </div>
        </div>
      </div>
    </>
  );
}
