import { useState } from "react";
import { Link } from "react-router-dom";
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
} from "lucide-react";
import { Button } from "@/components/Button";
import { CategoryCard } from "@/components/CategoryCard";
import { RestaurantCard } from "@/components/RestaurantCard";
import { TestimonialCard } from "@/components/TestimonialCard";
import { FeatureCard } from "@/components/FeatureCard";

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

const restaurants = [
  {
    name: "Pizza Palace",
    cuisine: "Italian, Pizza, Pasta",
    rating: 4.8,
    deliveryTime: "25-30 min",
    deliveryFee: "₹40",
    priceForTwo: "₹600",
    coverImage: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=100&h=100&fit=crop",
    featured: true,
  },
  {
    name: "Burger Barn",
    cuisine: "American, Burgers, Fast Food",
    rating: 4.6,
    deliveryTime: "20-25 min",
    deliveryFee: "₹30",
    priceForTwo: "₹450",
    coverImage: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=600&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=100&h=100&fit=crop",
    featured: true,
  },
  {
    name: "Taj Biryani House",
    cuisine: "Biryani, North Indian, Mughlai",
    rating: 4.9,
    deliveryTime: "30-35 min",
    deliveryFee: "₹50",
    priceForTwo: "₹800",
    coverImage: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=100&h=100&fit=crop",
    featured: true,
  },
  {
    name: "Dragon Wok",
    cuisine: "Chinese, Thai, Asian",
    rating: 4.5,
    deliveryTime: "25-30 min",
    deliveryFee: "₹35",
    priceForTwo: "₹500",
    coverImage: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=100&h=100&fit=crop",
    featured: false,
  },
  {
    name: "Spice Garden",
    cuisine: "South Indian, Vegetarian",
    rating: 4.7,
    deliveryTime: "20-25 min",
    deliveryFee: "₹25",
    priceForTwo: "₹350",
    coverImage: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=600&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=100&h=100&fit=crop",
    featured: false,
  },
  {
    name: "Sweet Cravings",
    cuisine: "Desserts, Ice Cream, Bakery",
    rating: 4.8,
    deliveryTime: "15-20 min",
    deliveryFee: "₹30",
    priceForTwo: "₹400",
    coverImage: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=100&h=100&fit=crop",
    featured: false,
  },
];

const features = [
  {
    icon: <Zap className="h-8 w-8" />,
    title: "Fast Delivery",
    description: "Get your food delivered in 30 minutes or less. Our efficient delivery network ensures hot, fresh food at your doorstep.",
  },
  {
    icon: <MapPin className="h-8 w-8" />,
    title: "Live Order Tracking",
    description: "Track your order in real-time from kitchen to doorstep. Know exactly when your food is being prepared and dispatched.",
  },
  {
    icon: <Shield className="h-8 w-8" />,
    title: "Secure Payments",
    description: "Multiple payment options with bank-level security. Your transactions are always safe and protected with us.",
  },
  {
    icon: <Award className="h-8 w-8" />,
    title: "Top Rated Restaurants",
    description: "Only the best restaurants make it to FoodHub. We partner with quality restaurants to ensure excellent food quality.",
  },
];

const testimonials = [
  {
    name: "Priya Sharma",
    location: "Mumbai, India",
    rating: 5,
    comment: "FoodHub has transformed our family dinners! The variety of restaurants and the quick delivery never disappoint. My kids love ordering pizza every weekend!",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
  },
  {
    name: "Rahul Verma",
    location: "Delhi, India",
    rating: 5,
    comment: "As a busy professional, FoodHub is a lifesaver. The live tracking feature is amazing and I always know exactly when my food will arrive. Highly recommended!",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
  },
  {
    name: "Ananya Patel",
    location: "Bangalore, India",
    rating: 5,
    comment: "The best food delivery app I've ever used! Great discounts, secure payments, and amazing restaurant selection. The app is super easy to use too!",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
  },
];

const searchTabs = ["Restaurants", "Cuisines", "Dishes"];

export function HomePage() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gray-50">
      {/* Hero Section */}
      <section className="relative min-h-[70vh] overflow-hidden bg-gradient-to-br from-primary via-orange-500 to-orange-400 py-8 sm:py-12 md:py-16">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-16 -left-16 h-64 w-64 rounded-full bg-white sm:h-80 sm:w-80 md:h-96 md:w-96" />
          <div className="absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-white sm:h-80 sm:w-80 md:h-96 md:w-96" />
        </div>

        <div className="container relative mx-auto flex min-h-[70vh] items-center px-4 sm:px-6 lg:px-8">
          <div className="grid w-full gap-8 lg:grid-cols-2 lg:items-center">
            {/* Left Content */}
            <div className="flex flex-col justify-center text-center lg:text-left">
              <h1 className="mb-4 text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
                Your Favorite Food,
                <span className="block text-yellow-300">Delivered Fast!</span>
              </h1>
              <p className="mb-6 text-base text-white/90 sm:text-lg md:text-xl">
                Order from the best restaurants in your area. Fresh, delicious, and delivered to your doorstep in minutes.
              </p>

              {/* Search Box - Moved closer to heading */}
              <div className="mx-auto max-w-2xl rounded-2xl bg-white p-2 shadow-2xl lg:mx-0">
                {/* Tabs */}
                <div className="mb-3 flex gap-1 rounded-xl bg-gray-100 p-1">
                  {searchTabs.map((tab, index) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(index)}
                      className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium transition-all sm:px-4 sm:py-2 sm:text-sm ${
                        activeTab === index
                          ? "bg-white text-primary shadow"
                          : "text-gray-600 hover:text-primary"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {/* Search Input */}
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <MapPin className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-primary" />
                    <input
                      type="text"
                      placeholder={`Enter delivery ${searchTabs[activeTab].toLowerCase()}...`}
                      className="w-full rounded-xl border-2 border-gray-100 py-3 pl-10 pr-4 text-sm focus:border-primary focus:outline-none sm:py-4"
                    />
                  </div>
                  <Button size="lg" className="bg-primary px-6 hover:bg-primary/90 sm:px-8">
                    <Search className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                    <span className="hidden sm:inline">Search</span>
                  </Button>
                </div>

                {/* Location Quick Select */}
                <div className="mt-3 flex items-center gap-2 px-1">
                  <span className="text-xs text-gray-500 sm:text-sm">Deliver to:</span>
                  <button className="flex items-center gap-1 text-xs font-medium text-primary hover:text-primary/80 sm:text-sm">
                    <MapPin className="h-3 w-3 sm:h-4 sm:w-4" />
                    Mumbai
                    <ChevronDown className="h-3 w-3 sm:h-4 sm:w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Image */}
            <div className="relative hidden lg:block">
              <div className="relative z-10">
                <img
                  src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=500&fit=crop"
                  alt="Delicious food"
                  className="max-w-full rounded-3xl shadow-2xl"
                />
              </div>
              {/* Floating Cards */}
              <div className="absolute -left-4 top-1/4 animate-bounce">
                <div className="rounded-xl bg-white p-3 shadow-xl sm:p-4">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 sm:h-12 sm:w-12">
                      <Truck className="h-5 w-5 text-green-600 sm:h-6 sm:w-6" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Delivery</p>
                      <p className="font-semibold">25 min</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -right-4 bottom-1/4 animate-bounce" style={{ animationDelay: "0.5s" }}>
                <div className="rounded-xl bg-white p-3 shadow-xl sm:p-4">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-100 sm:h-12 sm:w-12">
                      <Star className="h-5 w-5 text-yellow-500 sm:h-6 sm:w-6" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Rating</p>
                      <p className="font-semibold">4.8+</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="w-full py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:mb-12 sm:flex-row sm:items-center">
            <div>
              <h2 className="mb-1 text-2xl font-bold text-foreground sm:mb-2 sm:text-3xl">What's on your mind?</h2>
              <p className="text-sm text-muted-foreground sm:text-base">Explore our most popular food categories</p>
            </div>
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
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {restaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.name} {...restaurant} />
            ))}
          </div>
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

      {/* Promotional Banner */}
      <section className="w-full bg-primary py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-6 lg:flex-row lg:justify-between lg:gap-8">
            <div className="text-center lg:text-left">
              <h2 className="mb-3 text-2xl font-bold text-white sm:mb-4 sm:text-3xl md:text-4xl">
                Get 50% Off Your First Order!
              </h2>
              <p className="mb-4 text-base text-white/90 sm:mb-6 sm:text-lg">
                Use code <span className="font-bold">WELCOME50</span> at checkout
              </p>
              <Link to="/register">
                <Button size="lg" variant="secondary" className="bg-white text-primary hover:bg-white/90">
                  Order Now <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1606787502855-2af8521c51ce?w=400&h=300&fit=crop"
                alt="Promotional food"
                className="max-w-full rounded-2xl shadow-2xl"
              />
              <div className="absolute -top-3 -right-3 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-400 text-lg font-bold text-primary sm:-top-4 sm:right-4 sm:h-20 sm:w-20 sm:text-xl lg:-top-4 lg:right-4">
                50%
                <br />
                <span className="text-xs">OFF</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="w-full py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center sm:mb-12">
            <h2 className="mb-2 text-2xl font-bold text-foreground sm:mb-4 sm:text-3xl">What Our Customers Say</h2>
            <p className="text-sm text-muted-foreground sm:text-base">Don't just take our word for it</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {testimonials.map((testimonial) => (
              <TestimonialCard key={testimonial.name} {...testimonial} />
            ))}
          </div>
        </div>
      </section>

      {/* Download App Section */}
      <section className="w-full bg-gray-900 py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-6 lg:flex-row lg:justify-between lg:gap-8">
            {/* Phone Mockup */}
            <div className="relative hidden lg:block">
              <img
                src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=300&h=500&fit=crop"
                alt="FoodHub App"
                className="h-[400px] max-w-full rounded-3xl shadow-2xl sm:h-[450px] lg:h-[500px]"
              />
              <div className="absolute inset-0 flex items-center justify-center rounded-3xl bg-black/20">
                <button className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-xl transition-transform hover:scale-110 sm:h-16 sm:w-16">
                  <Play className="ml-1 h-5 w-5 text-primary sm:h-6 sm:w-6" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="max-w-xl text-center lg:text-left">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/20 px-3 py-1 text-xs font-medium text-primary sm:mb-4 sm:px-4 sm:py-2 sm:text-sm">
                <Smartphone className="h-4 w-4" />
                Download App
              </div>
              <h2 className="mb-3 text-2xl font-bold text-white sm:mb-4 sm:text-3xl md:text-4xl">
                Get the FoodHub App
              </h2>
              <p className="mb-6 text-sm text-gray-400 sm:mb-8 sm:text-base lg:text-lg">
                Download our app for exclusive deals, faster ordering, and real-time order tracking. 
                Available on iOS and Android.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                {/* Google Play */}
                <button className="flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-black transition-transform hover:scale-105 sm:px-6 sm:py-4">
                  <svg className="h-8 w-8 sm:h-10 sm:w-10" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.198l2.807 1.626a1 1 0 0 1 0 1.73l-2.808 1.626L15.206 12l2.492-2.491zM5.864 2.658L16.8 8.99l-2.302 2.302-8.634-8.634z"/>
                  </svg>
                  <div className="text-left">
                    <div className="text-xs text-gray-500">GET IT ON</div>
                    <div className="font-semibold">Google Play</div>
                  </div>
                </button>
                {/* App Store */}
                <button className="flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-black transition-transform hover:scale-105 sm:px-6 sm:py-4">
                  <svg className="h-8 w-8 sm:h-10 sm:w-10" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                  </svg>
                  <div className="text-left">
                    <div className="text-xs text-gray-500">Download on the</div>
                    <div className="font-semibold">App Store</div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
