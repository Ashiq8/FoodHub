import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Star, Clock, Truck, MapPin, Heart, Share2, ArrowLeft,
  CircleDot, Shield, Utensils, ChevronDown, Plus,
  ThumbsUp, BarChart3, ChefHat, Check, ShoppingCart
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/Button";
import { RestaurantCard } from "@/components/RestaurantCard";
import {
  fetchRestaurantById,
  parseRestaurantForDisplay,
  type RestaurantWithParsed
} from "@/services/restaurants";

import { fetchMenuItemsByRestaurant, type MenuCategory } from "@/services/menuItems";

import { useCart, type MenuItem as CartMenuItem } from "@/contexts/CartContext";
import { useFavorites } from "@/contexts/FavoritesContext";

// ─── Types ────────────────────────────────────────────────────────────────────

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  veg: boolean;
  rating: number;
  prepTime: string;
  image: string;
  popular?: boolean;
}


interface Review {
  id: string;
  author: string;
  avatar: string;
  rating: number;
  date: string;
  text: string;
  helpful: number;
}

// ─── Static reviews (based on restaurant rating) ───────────────────────────────

function generateReviews(restaurantName: string, rating: number): Review[] {
  const avatars = [
    "https://i.pravatar.cc/100?img=1", "https://i.pravatar.cc/100?img=2",
    "https://i.pravatar.cc/100?img=3", "https://i.pravatar.cc/100?img=4",
    "https://i.pravatar.cc/100?img=5", "https://i.pravatar.cc/100?img=6",
    "https://i.pravatar.cc/100?img=7", "https://i.pravatar.cc/100?img=8",
  ];
  const reviews: Review[] = [
    {
      id: "r1",
      author: "Priya Sharma",
      avatar: avatars[0],
      rating: 5,
      date: "2 days ago",
      text: `Absolutely loved the food at ${restaurantName}! The flavors were authentic and the portion sizes were generous. Will definitely order again. The delivery was prompt and the packaging was excellent.`,
      helpful: 24,
    },
    {
      id: "r2",
      author: "Rahul Verma",
      avatar: avatars[1],
      rating: 4,
      date: "1 week ago",
      text: `Great taste and reasonable prices. The biryani was particularly excellent. Slight delay in delivery but the food arrived hot. Overall a very satisfying experience.`,
      helpful: 18,
    },
    {
      id: "r3",
      author: "Ananya Patel",
      avatar: avatars[2],
      rating: 5,
      date: "2 weeks ago",
      text: `Best food delivery I've had in a while! Every dish was perfectly cooked and seasoned. The staff was helpful with a custom request. Highly recommended!`,
      helpful: 31,
    },
    {
      id: "r4",
      author: "Vikram Nair",
      avatar: avatars[3],
      rating: 4,
      date: "3 weeks ago",
      text: `Consistently good quality. Have ordered multiple times and never been disappointed. The menu variety is impressive and there's something for everyone.`,
      helpful: 12,
    },
    {
      id: "r5",
      author: "Sneha Iyer",
      avatar: avatars[4],
      rating: 5,
      date: "1 month ago",
      text: `A delightful experience from start to finish. The food was fresh, aromatic, and exactly as described. Great value for money. The restaurant maintains excellent hygiene standards.`,
      helpful: 27,
    },
    {
      id: "r6",
      author: "Arjun Menon",
      avatar: avatars[5],
      rating: 4,
      date: "1 month ago",
      text: `Good food with authentic flavors. The spices were perfectly balanced — not too mild, not too hot. Service could be a bit faster during peak hours.`,
      helpful: 9,
    },
  ];

  return reviews.slice(0, Math.min(3 + Math.floor(rating), 6));
}

// ─── Main component ────────────────────────────────────────────────────────────

type Tab = "menu" | "reviews" | "info";

export default function RestaurantDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [restaurant, setRestaurant] = useState<RestaurantWithParsed | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadRestaurant() {
      if (!id) {
        setError("No restaurant ID provided");
        setLoading(false);
        return;
      }
      const result = await fetchRestaurantById(id);
      if (result.error || !result.data) {
        setError(result.error || "Restaurant not found");
        setRestaurant(null);
      } else {
        setRestaurant(parseRestaurantForDisplay(result.data));
        setError("");
      }
      setLoading(false);
    }
    loadRestaurant();
  }, [id]);

  // Use the cart context
  const { addItem, totalItems } = useCart();

  const [activeTab, setActiveTab] = useState<Tab>("menu");
  const [activeMenuCategory, setActiveMenuCategory] = useState("Recommended");
  // Use favorites context
  const { isFavorite: checkIsFavorite, toggleFavorite } = useFavorites();
  const isFavorite = id ? checkIsFavorite(id) : false;

  const [addedItems, setAddedItems] = useState<Set<string>>(new Set());
  const [expandedCategory, setExpandedCategory] = useState<string | null>("Recommended");

  // Menu data from Supabase
  const [supabaseMenuCategories, setSupabaseMenuCategories] = useState<MenuCategory[]>([]);
  const [menuLoading, setMenuLoading] = useState(false);
  const [menuError, setMenuError] = useState<string | null>(null);

  // Fetch menu items from Supabase
  useEffect(() => {
    if (!id) return;
    
    const loadMenu = async () => {
      setMenuLoading(true);
      try {
        const data = await fetchMenuItemsByRestaurant(id);
        setSupabaseMenuCategories(data);
      } catch (err) {
        setMenuError(err instanceof Error ? err.message : "Failed to load menu");
      } finally {
        setMenuLoading(false);
      }
    };
    
    loadMenu();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Loading currentRestaurant...</p>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">{error || "Restaurant not found"}</p>
          <Button onClick={() => navigate("/#/restaurants")}>Back to Restaurants</Button>
        </div>
      </div>
    );
  }

  const currentRestaurant = restaurant;
  const reviews = generateReviews(currentRestaurant.name, currentRestaurant.rating ?? 0);

  // Similar restaurants -- disabled pending Supabase migration
  const similarRestaurants: Array<{
    id: string; name: string; cuisine: string; rating: number; reviewCount: number;
    deliveryTime: string; deliveryFee: string; distance: string; priceForTwo: string;
    image?: string; logo?: string; featured: boolean; veg: boolean; open: boolean;
  }> = [];

  function handleAddToCart(item: MenuItem) {
    if (!currentRestaurant) return;
    // Convert to cart menu item format
    const cartItem: CartMenuItem = {
      id: item.id,
      name: item.name,
      description: item.description,
      price: item.price,
      veg: item.veg,
      rating: item.rating,
      prepTime: item.prepTime,
      image: item.image,
      popular: item.popular,
    };

    // Add to cart with restaurant info
    console.log("RestaurantDetails item:", item);
    console.log("RestaurantDetails price:", item.price, typeof item.price);
    addItem(cartItem, {
      id: currentRestaurant.id,
      name: currentRestaurant.name,
      image: currentRestaurant.image,
      logo: currentRestaurant.logo,
      deliveryFee: currentRestaurant.deliveryFee,
    });

    // Show added animation
    setAddedItems((prev) => new Set(prev).add(item.id));
    setTimeout(() => {
      setAddedItems((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    }, 1500);
  }

  function handleShare() {
    if (!currentRestaurant) return;
    if (navigator.share) {
      navigator.share({
        title: currentRestaurant.name,
        text: `Check out ${currentRestaurant.name} on FoodHub!`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  }

  const menuCategories = supabaseMenuCategories.map((m) => m.category);

  return (
    <div className="min-h-screen bg-background">
      {/* ── Hero / Cover ──────────────────────────────────────────────── */}
      <div className="relative">
        <div className="h-64 w-full overflow-hidden bg-muted">
          <img
            src={currentRestaurant.image || currentRestaurant.logo || ""}
            alt={currentRestaurant.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        </div>

        {/* Back button */}
        <button
          onClick={() => navigate("/#/restaurants")}
          className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-lg backdrop-blur-sm transition-transform hover:scale-105"
        >
          <ArrowLeft className="h-5 w-5 text-foreground" />
        </button>

        {/* Action buttons */}
        <div className="absolute right-4 top-4 flex gap-2">
          <button
            onClick={handleShare}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-lg backdrop-blur-sm transition-transform hover:scale-105"
          >
            <Share2 className="h-4 w-4 text-foreground" />
          </button>
          <button
            onClick={() => id && toggleFavorite(id)}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full shadow-lg backdrop-blur-sm transition-all hover:scale-105",
              isFavorite
                ? "bg-red-500 text-white"
                : "bg-white/90 text-muted-foreground hover:text-red-500"
            )}
          >
            <Heart className={cn("h-4 w-4", isFavorite && "fill-current")} />
          </button>
        </div>

        {/* Cart badge */}
        {totalItems > 0 && (
          <button
            onClick={() => navigate("/#/cart")}
            className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-lg transition-transform hover:scale-105 animate-bounce-in"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>View Cart ({totalItems})</span>
          </button>
        )}

        {/* Logo overlay */}
        <div className="absolute bottom-0 left-6 translate-y-1/2">
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white p-1.5 shadow-xl ring-4 ring-white">
            <img
              src={currentRestaurant.logo || currentRestaurant.image || ""}
              alt={`${currentRestaurant.name} logo`}
              className="h-full w-full rounded-xl object-cover"
            />
          </div>
        </div>
      </div>

      {/* ── Restaurant Info ─────────────────────────────────────────── */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-4 pt-12 pb-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-foreground">{currentRestaurant.name}</h1>
                {currentRestaurant.veg ? (
                  <div className="flex h-6 w-6 items-center justify-center rounded border-2 border-green-600 bg-white shadow">
                    <CircleDot className="h-3.5 w-3.5 text-green-600" />
                  </div>
                ) : (
                  <div className="flex h-6 w-6 items-center justify-center rounded border-2 border-red-600 bg-white shadow">
                    <CircleDot className="h-3.5 w-3.5 text-red-600" />
                  </div>
                )}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{currentRestaurant.cuisine}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {currentRestaurant.priceForTwo} for two
              </p>
            </div>

            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-1 rounded-md bg-green-600 px-2.5 py-1.5 text-sm font-semibold text-white">
                <Star className="h-3.5 w-3.5 fill-current" />
                {currentRestaurant.rating}
                <span className="ml-1 text-white/80 text-xs">
                  ({currentRestaurant.reviewCount?.toLocaleString() ?? 0})
                </span>
              </div>
            </div>
          </div>

          {/* Quick info row */}
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-primary" />
              <span>{currentRestaurant.deliveryTime}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Truck className="h-4 w-4 text-primary" />
              <span>{currentRestaurant.deliveryFee}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-primary" />
              <span>{currentRestaurant.distance}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  currentRestaurant.open ? "bg-green-500" : "bg-red-500"
                )}
              />
              <span>{currentRestaurant.open ? "Open" : "Closed"}</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row">
            <button
              onClick={() => navigate("/#/cart")}
              className="flex-1 rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground shadow transition-colors hover:bg-primary/90"
            >
              Order Now
            </button>
            <button
              onClick={() => navigate(`/reservation/${id}`)}
              className="flex-1 rounded-lg border-2 border-primary bg-white px-6 py-3 font-semibold text-primary shadow transition-colors hover:bg-primary/5"
            >
              Reserve Table
            </button>
          </div>
        </div>
      </div>

      {/* ── Tabs ─────────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-10 border-b border-border bg-white shadow-sm">
        <div className="container mx-auto flex gap-1 px-4">
          {(["menu", "reviews", "info"] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "relative px-4 py-3.5 text-sm font-medium capitalize transition-colors",
                activeTab === tab
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab}
              {tab === "reviews" && (
                <span className="ml-1 text-xs text-muted-foreground">
                  ({reviews.length})
                </span>
              )}
              {activeTab === tab && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ── Tab Content ──────────────────────────────────────────────── */}
      <div className="container mx-auto px-4 py-6">
        {/* ── Menu Tab ── */}
        {activeTab === "menu" && (
          <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
            {/* Loading skeleton */}
            {menuLoading && (
              <>
                <div className="lg:w-56 lg:flex-shrink-0">
                  <div className="sticky top-24 space-y-2">
                    {[1,2,3,4,5].map(i => <div key={i} className="h-10 w-full animate-pulse rounded-lg bg-muted" />)}
                  </div>
                </div>
                <div className="min-w-0 flex-1 space-y-8">
                  {[1,2,3].map(i => (
                    <div key={i}>
                      <div className="mb-3 h-6 w-32 animate-pulse rounded bg-muted" />
                      <div className="space-y-3">
                        {[1,2,3,4].map(j => (
                          <div key={j} className="flex gap-4 rounded-xl border border-border bg-white p-3">
                            <div className="min-w-0 flex-1 space-y-2">
                              <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
                              <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                              <div className="h-4 w-full animate-pulse rounded bg-muted" />
                            </div>
                            <div className="h-20 w-24 animate-pulse rounded-lg bg-muted" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Error state */}
            {menuError && (
              <div className="flex w-full flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 p-8 text-center">
                <div className="mb-2 text-4xl">⚠️</div>
                <h3 className="mb-1 text-lg font-semibold text-red-700">Failed to load menu</h3>
                <p className="mb-4 text-sm text-red-600">{menuError}</p>
                <button
                  onClick={() => {
                    if (id) {
                      setMenuError(null);
                      setMenuLoading(true);
                      fetchMenuItemsByRestaurant(id)
                        .then(setSupabaseMenuCategories)
                        .catch(e => setMenuError(e instanceof Error ? e.message : "Failed to load menu"))
                        .finally(() => setMenuLoading(false));
                    }
                  }}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Empty state */}
            {!menuLoading && !menuError && supabaseMenuCategories.length === 0 && (
              <div className="flex w-full flex-col items-center justify-center rounded-xl border border-border bg-white p-12 text-center">
                <Utensils className="mb-3 h-12 w-12 text-muted-foreground" />
                <h3 className="mb-1 text-lg font-semibold text-foreground">No menu available</h3>
                <p className="text-sm text-muted-foreground">This restaurant hasn't added their menu yet.</p>
              </div>
            )}

            {/* Menu content */}
            {!menuLoading && !menuError && supabaseMenuCategories.length > 0 && (
              <>
            {/* Category sidebar */}
            <div className="lg:w-56 lg:flex-shrink-0">
              <div className="sticky top-24 space-y-1">
                {menuCategories.map((cat) => {
                  const catData = supabaseMenuCategories.find((m) => m.category === cat);
                  return (
                    <button
                      key={cat}
                      onClick={() => {
                        setActiveMenuCategory(cat);
                        setExpandedCategory(expandedCategory === cat ? null : cat);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        activeMenuCategory === cat
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <span>{cat}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {catData?.items.length ?? 0}
                        </span>
                        <ChevronDown
                          className={cn(
                            "h-3.5 w-3.5 transition-transform",
                            expandedCategory === cat && "rotate-180"
                          )}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Menu items */}
            <div className="min-w-0 flex-1">
              {supabaseMenuCategories.map((cat) => (
                <div key={cat.id} className="mb-8">
                  <button
                    onClick={() =>
                      setExpandedCategory(expandedCategory === cat.category ? null : cat.category)
                    }
                    className="mb-3 flex w-full items-center justify-between"
                  >
                    <h2 className="text-lg font-semibold text-foreground">
                      {cat.category}
                      <span className="ml-2 text-sm font-normal text-muted-foreground">
                        ({cat.items.length})
                      </span>
                    </h2>
                    <ChevronDown
                      className={cn(
                        "h-5 w-5 text-muted-foreground transition-transform lg:hidden",
                        expandedCategory === cat.category && "rotate-180"
                      )}
                    />
                  </button>

                  {(!expandedCategory || expandedCategory === cat.category) && (
                    <div className="space-y-3">
                      {cat.items.map((item) => (
                        <div
                          key={item.id}
                          className="group flex gap-4 rounded-xl border border-border bg-white p-3 transition-shadow hover:shadow-md"
                        >
                          {/* Item info */}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start gap-2">
                              <div
                                className={cn(
                                  "mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded border",
                                  item.veg
                                    ? "border-green-600 bg-green-50"
                                    : "border-red-600 bg-red-50"
                                )}
                              >
                                <CircleDot
                                  className={cn(
                                    "h-2.5 w-2.5",
                                    item.veg ? "text-green-600" : "text-red-600"
                                  )}
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <h3 className="font-medium text-foreground">{item.name}</h3>
                                  {item.popular && (
                                    <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700">
                                      Popular
                                    </span>
                                  )}
                                </div>
                                <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                  <span>{item.rating}</span>
                                  <span>•</span>
                                  <span>{item.prepTime}</span>
                                </div>
                                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                                  {item.description}
                                </p>
                                <p className="mt-2 font-semibold text-foreground">{item.price}</p>
                              </div>
                            </div>
                          </div>

                          {/* Image + Add */}
                          <div className="flex flex-col items-end gap-2">
                            <div className="relative h-20 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <button
                              onClick={() => handleAddToCart(item)}
                              className={cn(
                                "flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-semibold transition-all",
                                addedItems.has(item.id)
                                  ? "bg-green-500 text-white"
                                  : "border border-primary bg-white text-primary hover:bg-primary hover:text-white"
                              )}
                            >
                              {addedItems.has(item.id) ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  Added
                                </>
                              ) : (
                                <>
                                  <Plus className="h-3.5 w-3.5" />
                                  Add
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
              </>
            )}
          </div>
        )}

        {/* ── Reviews Tab ── */}
        {activeTab === "reviews" && (
          <div className="mx-auto max-w-2xl space-y-6">
            {/* Rating summary */}
            <div className="flex items-center gap-6 rounded-xl border border-border bg-white p-6">
              <div className="text-center">
                <div className="text-5xl font-bold text-foreground">{currentRestaurant.rating}</div>
                <div className="mt-1 flex items-center justify-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "h-4 w-4",
                        i < Math.floor(currentRestaurant.rating ?? 0)
                          ? "fill-yellow-400 text-yellow-400"
                          : "fill-muted text-muted"
                      )}
                    />
                  ))}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {currentRestaurant.reviewCount?.toLocaleString() ?? 0} reviews
                </p>
              </div>
              <div className="h-16 w-px bg-border" />
              <div className="flex-1 space-y-2">
                {[5, 4, 3, 2, 1].map((star) => {
                  const pct = star === 5 ? 60 : star === 4 ? 25 : star === 3 ? 10 : 3;
                  return (
                    <div key={star} className="flex items-center gap-2 text-sm">
                      <span className="w-3 text-muted-foreground">{star}</span>
                      <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                      <div className="flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-2 rounded-full bg-yellow-400"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-8 text-xs text-muted-foreground">{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Review cards */}
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="rounded-xl border border-border bg-white p-5">
                  <div className="flex items-start gap-3">
                    <img
                      src={review.avatar}
                      alt={review.author}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-foreground">{review.author}</h4>
                        <span className="text-xs text-muted-foreground">{review.date}</span>
                      </div>
                      <div className="mt-1 flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={cn(
                              "h-3.5 w-3.5",
                              i < review.rating
                                ? "fill-yellow-400 text-yellow-400"
                                : "fill-muted text-muted"
                            )}
                          />
                        ))}
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                        {review.text}
                      </p>
                      <button className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
                        <ThumbsUp className="h-3.5 w-3.5" />
                        Helpful ({review.helpful})
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Info Tab ── */}
        {activeTab === "info" && (
          <div className="mx-auto max-w-2xl space-y-6">
            <div className="rounded-xl border border-border bg-white p-6">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
                <Utensils className="h-5 w-5 text-primary" />
                About
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {currentRestaurant.name} is a popular dining destination known for its authentic {" "}
                {currentRestaurant.cuisine} cuisine. With a rating of {currentRestaurant.rating} stars from {" "}
                {currentRestaurant.reviewCount?.toLocaleString() ?? 0} happy customers, we are committed
                to delivering fresh, hygienic, and delicious food right to your doorstep.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-white p-6">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
                <Shield className="h-5 w-5 text-primary" />
                Safety & Hygiene
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  "Temperature-controlled kitchen",
                  "Contactless delivery",
                  "Sealed packaging",
                  "Regular sanitization",
                  "Vaccinated staff",
                  "HACCP compliant kitchen",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-sm text-foreground">
                    <Check className="h-4 w-4 flex-shrink-0 text-green-600" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-white p-6">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
                <ChefHat className="h-5 w-5 text-primary" />
                Chef's Special
              </h3>
              <div className="space-y-3">
                {["Biryani", "Curry", "Tandoor"].map((special) => (
                  <div
                    key={special}
                    className="flex items-center justify-between rounded-lg border border-border px-4 py-3"
                  >
                    <span className="text-sm font-medium text-foreground">{special}</span>
                    <span className="text-sm text-green-600">Chef's Recommendation</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-white p-6">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
                <BarChart3 className="h-5 w-5 text-primary" />
                Quick Stats
              </h3>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { label: "Rating", value: `${currentRestaurant.rating} ★` },
                  { label: "Reviews", value: `${currentRestaurant.reviewCount?.toLocaleString() ?? 0}+` },
                  { label: "Delivery", value: currentRestaurant.deliveryTime },
                  { label: "Distance", value: currentRestaurant.distance },
                ].map((stat) => (
                  <div key={stat.label} className="text-center">
                    <div className="text-lg font-bold text-foreground">{stat.value}</div>
                    <div className="text-xs text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-white p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">Address</h3>
              <div className="flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                <span>
                  {currentRestaurant.name}, MG Road Area, {currentRestaurant.distance} from your location
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Similar Restaurants ─────────────────────────────────────────── */}
      {similarRestaurants.length > 0 && (
        <div className="border-t border-border bg-white py-8">
          <div className="container mx-auto px-4">
            <h2 className="mb-6 text-xl font-bold text-foreground">
              Similar Restaurants
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {similarRestaurants.map((r) => (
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
          </div>
        </div>
      )}

      {/* ── Sticky Add to Cart Bar (mobile) ─────────────────────────────── */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white p-3 shadow-lg lg:hidden">
        <Button
          className="w-full gap-2"
          onClick={() => navigate("/#/cart")}
        >
          <ShoppingCart className="h-4 w-4" />
          {totalItems > 0 ? `View Cart (${totalItems})` : "Add items to cart"}
        </Button>
      </div>
    </div>
  );
}
