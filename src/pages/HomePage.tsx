import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  Truck,
  Star,
  Zap,
  Shield,
  Award,
  Smartphone,
  ChevronDown,
  Pizza,
  Sandwich,
  UtensilsCrossed,
  Soup,
  IceCream,
  Coffee,
  ArrowRight,
  Play,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/Button";
import { CategoryCard } from "@/components/CategoryCard";
import { RestaurantCard } from "@/components/RestaurantCard";
import { TestimonialCard } from "@/components/TestimonialCard";
import { FeatureCard } from "@/components/FeatureCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { fetchRestaurants, type Restaurant, parseRestaurantForDisplay } from "@/services/restaurants";

// Static demo data
const categories = [
  { name: "Pizza", icon: <Pizza className="h-8 w-8 text-primary" />, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=200&h=200&fit=crop" },
  { name: "Burger", icon: <Sandwich className="h-8 w-8 text-primary" />, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&h=200&fit=crop" },
  { name: "Biryani", icon: <UtensilsCrossed className="h-8 w-8 text-primary" />, image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=200&h=200&fit=crop" },
  { name: "Chinese", icon: <Soup className="h-8 w-8 text-primary" />, image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=200&h=200&fit=crop" },
  { name: "South Indian", icon: <UtensilsCrossed className="h-8 w-8 text-primary" />, image: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=200&h=200&fit=crop" },
  { name: "North Indian", icon: <Soup className="h-8 w-8 text-primary" />, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=200&h=200&fit=crop" },
  { name: "Desserts", icon: <IceCream className="h-8 w-8 text-primary" />, image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=200&h=200&fit=crop" },
  { name: "Drinks", icon: <Coffee className="h-8 w-8 text-primary" />, image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=200&h=200&fit=crop" },
];

// Convert Supabase restaurant to RestaurantCard props
function toRestaurantCardProps(r: Restaurant) {
  const parsed = parseRestaurantForDisplay(r);
  return {
    id: r.id,
    name: r.name,
    cuisine: r.cuisine || "Various",
    rating: r.rating ?? 4.0,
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
  };
}

const features = [
  {
    icon: <Truck className="h-8 w-8 text-primary" />,
    title: "Fast Delivery",
    description: "Get your food delivered in 30 minutes or less. Our efficient delivery partners ensure your food arrives hot and fresh.",
  },
  {
    icon: <Star className="h-8 w-8 text-primary" />,
    title: "Top Rated",
    description: "Only the best restaurants make it to FoodHub. We partner with quality restaurants to ensure excellent food quality.",
  },
];

const testimonials = [
  {
    name: "Sarah Johnson",
    location: "New York",
    role: "Food Blogger",
    rating: 5,
    comment: "FoodHub has completely changed how I discover new restaurants. The variety and quality of options are unmatched. Highly recommend!",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
  },
  {
    name: "Michael Chen",
    location: "San Francisco",
    role: "Regular Customer",
    rating: 5,
    comment: "The delivery is always on time and the food arrives hot. The live tracking feature is incredibly useful.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
  },
  {
    name: "Emily Davis",
    location: "Chicago",
    role: "Busy Professional",
    rating: 5,
    comment: "The best food delivery app I've ever used! Great discounts, secure payments, and amazing restaurant selection. The app is super easy to use too!",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
  },
];

const searchTabs = ["Restaurants", "Cuisines", "Dishes"];

// Demo data fallback
const demoRestaurants = [
  {
    id: "demo-1",
    name: "Pizza Palace",
    cuisine: "Italian, Pizza, Pasta",
    rating: 4.8,
    deliveryTime: "25-30 min",
    deliveryFee: "₹40",
    priceForTwo: "₹600",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=100&h=100&fit=crop",
    featured: true,
  },
  {
    id: "demo-2",
    name: "Burger Barn",
    cuisine: "American, Burgers, Fast Food",
    rating: 4.6,
    deliveryTime: "20-25 min",
    deliveryFee: "₹30",
    priceForTwo: "₹450",
    image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=600&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=100&h=100&fit=crop",
    featured: true,
  },
  {
    id: "demo-3",
    name: "Taj Biryani House",
    cuisine: "Biryani, North Indian, Mughlai",
    rating: 4.9,
    deliveryTime: "30-35 min",
    deliveryFee: "₹50",
    priceForTwo: "₹800",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=100&h=100&fit=crop",
    featured: true,
  },
];

// Demo restaurants for loading state
const demoLoadingRestaurants = [
  { id: "1", name: "", cuisine: "", rating: 0, deliveryTime: "", deliveryFee: "", priceForTwo: "" },
  { id: "2", name: "", cuisine: "", rating: 0, deliveryTime: "", deliveryFee: "", priceForTwo: "" },
  { id: "3", name: "", cuisine: "", rating: 0, deliveryTime: "", deliveryFee: "", priceForTwo: "" },
];

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("Restaurants");
  const [location] = useState("Puducherry, India");
  const navigate = useNavigate();

  function handleFindFood() {
    const q = searchQuery.trim();
    if (q) {
      navigate(`/restaurants?q=${encodeURIComponent(q)}`);
    } else {
      navigate("/restaurants");
    }
  }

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

  // Get top 3 restaurants for featured section
  const featuredRestaurants = restaurants.length > 0
    ? restaurants.slice(0, 3).map(toRestaurantCardProps)
    : demoRestaurants;

  const displayRestaurants = loading
    ? demoLoadingRestaurants.map((r) => ({ ...r, id: `loading-${r.id}` }))
    : featuredRestaurants;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative w-full overflow-hidden bg-gradient-to-br from-orange-50 via-white to-orange-100">
        <div className="container relative z-10 mx-auto px-4 py-12 sm:px-6 lg:flex lg:items-center lg:gap-12 lg:py-24">
          <div className="mb-8 flex-1 lg:mb-0">
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-orange-600">
              <Zap className="h-4 w-4" />
              <span>Fast & Reliable Delivery</span>
            </div>
            <h1 className="mb-4 text-4xl font-bold leading-tight text-foreground sm:text-5xl lg:text-6xl">
              Your Favorite Food,{" "}
              <span className="text-primary">Delivered</span>
            </h1>
            <p className="mb-6 max-w-lg text-lg text-muted-foreground">
              Order from the best restaurants in your area. Fresh, delicious, and delivered to your doorstep in minutes.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Enter delivery address"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleFindFood(); }}
                  className="w-full rounded-xl border border-input bg-background py-3 pl-12 pr-4 text-sm shadow-sm transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <Button size="lg" className="shrink-0" onClick={handleFindFood}>
                Find Food
              </Button>
            </div>
            <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
              <button className="flex items-center gap-1 hover:text-foreground">
                <MapPin className="h-4 w-4" />
                <span>{location}</span>
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="hidden lg:block">
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&h=600&fit=crop"
                alt="Delicious food"
                className="h-96 w-96 rounded-3xl object-cover shadow-2xl"
              />
              <div className="absolute -bottom-4 -left-4 rounded-2xl bg-white p-4 shadow-xl">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                    <Shield className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">Safe & Secure</p>
                    <p className="text-xs text-muted-foreground">100% Protected</p>
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 rounded-2xl bg-white p-4 shadow-xl">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100">
                    <Award className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">Top Rated</p>
                    <p className="text-xs text-muted-foreground">4.9 Rating</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute -bottom-64 -right-64 h-96 w-96 rounded-full bg-orange-200/50 blur-3xl"></div>
        <div className="absolute -top-32 -left-32 h-64 w-64 rounded-full bg-orange-300/30 blur-3xl"></div>
      </section>

      {/* Search Tabs */}
      <section className="w-full border-b bg-white py-4">
        <div className="container mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto">
            {searchTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`rounded-full px-6 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab
                    ? "bg-primary text-primary-foreground"
                    : "bg-gray-100 text-muted-foreground hover:bg-gray-200"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="w-full py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">What's on your mind?</h2>
            <Link to="/restaurants">
              <Button variant="ghost" className="text-primary">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-8">
            {categories.map((category) => (
              <CategoryCard key={category.name} {...category} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Restaurants */}
      <section className="w-full bg-gradient-to-b from-gray-50 to-white py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:mb-12 sm:flex-row sm:items-center">
            <div>
              <h2 className="mb-1 text-2xl font-bold text-foreground sm:mb-2 sm:text-3xl">Featured Restaurants</h2>
              <p className="text-sm text-muted-foreground sm:text-base">Hand-picked restaurants with top ratings</p>
            </div>
            <Link to="/restaurants">
              <Button variant="ghost" className="text-primary">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          {error ? (
            <div className="flex flex-col items-center justify-center py-12">
              <EmptyState
                title="Failed to load restaurants"
                description={error}
                icon="error"
                actionLabel="Try Again"
                onAction={fetchData}
              />
              <Button onClick={fetchData} variant="outline" className="mt-4 gap-2">
                <RefreshCw className="h-4 w-4" />
                Retry
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {loading ? (
                demoLoadingRestaurants.map((_, i) => (
                  <LoadingSkeleton key={i} className="h-80 w-full rounded-2xl" />
                ))
              ) : displayRestaurants.length > 0 ? (
                displayRestaurants.map((restaurant) => (
                  <RestaurantCard key={restaurant.id} {...restaurant} />
                ))
              ) : (
                <div className="col-span-full py-12 text-center">
                  <p className="text-muted-foreground">No restaurants available</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose FoodHub */}
      <section className="w-full py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center sm:mb-12">
            <h2 className="mb-2 text-2xl font-bold text-foreground sm:mb-4 sm:text-3xl">Why Choose FoodHub?</h2>
            <p className="mx-auto max-w-2xl text-sm text-muted-foreground sm:text-base">
              We're committed to providing you with the best food delivery experience
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {features.map((feature) => (
              <FeatureCard key={feature.title} {...feature} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="w-full bg-gradient-to-b from-white to-orange-50 py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center sm:mb-12">
            <h2 className="mb-2 text-2xl font-bold text-foreground sm:mb-4 sm:text-3xl">What Our Customers Say</h2>
            <p className="mx-auto max-w-2xl text-sm text-muted-foreground sm:text-base">
              Join thousands of satisfied customers who love FoodHub
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {testimonials.map((testimonial) => (
              <TestimonialCard key={testimonial.name} {...testimonial} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="w-full bg-primary py-12 sm:py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-2 text-2xl font-bold text-primary-foreground sm:text-3xl">Ready to Order?</h2>
          <p className="mx-auto mb-6 max-w-2xl text-primary-foreground/80">
            Download our app for a better experience and exclusive offers
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" variant="secondary" className="gap-2">
              <Smartphone className="h-5 w-5" />
              Download for iOS
            </Button>
            <Button size="lg" variant="secondary" className="gap-2">
              <Play className="h-5 w-5" />
              Download for Android
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
