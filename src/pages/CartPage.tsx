import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft, Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { useCart } from "@/contexts/CartContext";
import { useState, useEffect } from "react";

// Animation wrapper component
function AnimatedItem({
  children,
  animation,
}: {
  children: React.ReactNode;
  animation: "add" | "remove" | "update" | null;
}) {
  const [visible, setVisible] = useState(true);
  const [animClass, setAnimClass] = useState("");

  useEffect(() => {
    if (animation === "add") {
      setAnimClass("animate-slideIn");
    } else if (animation === "remove") {
      setAnimClass("animate-slideOut");
      const timer = setTimeout(() => setVisible(false), 300);
      return () => clearTimeout(timer);
    } else if (animation === "update") {
      setAnimClass("animate-pulse-once");
    }
  }, [animation]);

  if (!visible) return null;

  return <div className={cn(animClass)}>{children}</div>;
}

export default function CartPage() {
  const navigate = useNavigate();
  const {
    items,
    restaurant,
    incrementQuantity,
    decrementQuantity,
    removeItem,
    subtotal,
    deliveryFee,
    gst,
    grandTotal,
    totalItems,
    isEmpty,
  } = useCart();

  const [animatedItems, setAnimatedItems] = useState<Map<string, "add" | "remove" | "update" | null>>(new Map());

  // Track item changes for animations
  const [previousItems, setPreviousItems] = useState(items);

  useEffect(() => {
    const newAnimated = new Map<string, "add" | "remove" | "update" | null>();
    
    items.forEach((item) => {
      const prevItem = previousItems.find((p) => p.id === item.id);
      if (!prevItem) {
        newAnimated.set(item.id, "add");
      } else if (prevItem.quantity !== item.quantity) {
        newAnimated.set(item.id, "update");
      }
    });

    previousItems.forEach((prev) => {
      if (!items.find((i) => i.id === prev.id)) {
        newAnimated.set(prev.id, "remove");
      }
    });

    if (newAnimated.size > 0) {
      setAnimatedItems(newAnimated);
      setTimeout(() => {
        setAnimatedItems(new Map());
      }, 400);
    }

    setPreviousItems(items);
  }, [items]);

  const formatPrice = (price: number) => {
    return `₹${price.toLocaleString("en-IN")}`;
  };

  if (isEmpty) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-3xl px-4 py-8">
          <button
            onClick={() => navigate("/#/restaurants")}
            className="mb-6 flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to restaurants</span>
          </button>
          
          <EmptyState
            title="Your cart is empty"
            description="Looks like you haven't added any items to your cart yet. Start exploring restaurants and delicious dishes!"
            icon="search"
            actionLabel="Browse Restaurants"
            onAction={() => navigate("/#/restaurants")}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-4xl px-4 py-6">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm transition-transform hover:scale-105"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold">Your Cart</h1>
              <p className="text-sm text-muted-foreground">
                {totalItems} {totalItems === 1 ? "item" : "items"} from {restaurant?.name}
              </p>
            </div>
          </div>
          <Link to="/#/restaurants">
            <Button variant="outline" size="sm">
              Add more items
            </Button>
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            {/* Restaurant Banner */}
            {restaurant && (
              <div className="mb-4 flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <ShoppingBag className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">{restaurant.name}</h3>
                  <p className="text-sm text-muted-foreground">Delivery in 25-35 min</p>
                </div>
              </div>
            )}

            {/* Items List */}
            <div className="space-y-4">
              {items.map((cartItem) => (
                <AnimatedItem
                  key={cartItem.id}
                  animation={animatedItems.get(cartItem.id) || null}
                >
                  <div className="rounded-xl bg-white p-4 shadow-sm transition-all hover:shadow-md">
                    <div className="flex gap-4">
                      {/* Item Image */}
                      <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                        <img
                          src={cartItem.item.image}
                          alt={cartItem.item.name}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      {/* Item Details */}
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-semibold leading-tight">
                              {cartItem.item.name}
                            </h3>
                            <div className="flex h-5 w-5 items-center justify-center rounded border border-green-600 bg-white">
                              <div className="h-2 w-2 rounded-full bg-green-600" />
                            </div>
                          </div>
                          {cartItem.item.description && (
                            <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                              {cartItem.item.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-primary">
                            {formatPrice(
                              parseInt(cartItem.item.price.replace(/[^\d]/g, "")) *
                                cartItem.quantity
                            )}
                          </span>

                          {/* Quantity Controls */}
                          <div className="flex items-center gap-2">
                            <div className="flex items-center rounded-lg border bg-background shadow-sm">
                              <button
                                onClick={() => decrementQuantity(cartItem.id)}
                                className="flex h-9 w-9 items-center justify-center rounded-l-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                                disabled={cartItem.quantity <= 0}
                              >
                                <Minus className="h-4 w-4" />
                              </button>
                              <span className="w-10 text-center font-medium">
                                {cartItem.quantity}
                              </span>
                              <button
                                onClick={() => incrementQuantity(cartItem.id)}
                                className="flex h-9 w-9 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>

                            <button
                              onClick={() => removeItem(cartItem.id)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-500 transition-colors hover:bg-red-100 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Individual Item Subtotal */}
                    <div className="mt-3 flex items-center justify-between border-t pt-3 text-sm">
                      <span className="text-muted-foreground">
                        {cartItem.item.price} × {cartItem.quantity}
                      </span>
                      <span className="font-medium">
                        Subtotal: {formatPrice(
                          parseInt(cartItem.item.price.replace(/[^\d]/g, "")) *
                            cartItem.quantity
                        )}
                      </span>
                    </div>
                  </div>
                </AnimatedItem>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-xl bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold">Order Summary</h2>

              <div className="space-y-3">
                {/* Subtotal */}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">{formatPrice(subtotal)}</span>
                </div>

                {/* Delivery Fee */}
                <div className="flex justify-between text-sm">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <Truck className="h-4 w-4" />
                    Delivery Fee
                  </span>
                  <span className="font-medium">
                    {deliveryFee === 0 ? (
                      <span className="text-green-600">FREE</span>
                    ) : (
                      formatPrice(deliveryFee)
                    )}
                  </span>
                </div>

                {/* GST */}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">GST (5%)</span>
                  <span className="font-medium">{formatPrice(gst)}</span>
                </div>

                {/* Divider */}
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="font-semibold">Grand Total</span>
                    <span className="text-lg font-bold text-primary">
                      {formatPrice(grandTotal)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Checkout Button */}
              <Button className="mt-6 w-full gap-2 bg-primary py-6 text-lg font-semibold shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]">
                Proceed to Checkout
              </Button>

              {/* Safety Note */}
              <p className="mt-4 text-center text-xs text-muted-foreground">
                🔒 Your payment information is secure. We never store your card details.
              </p>
            </div>

            {/* Promo Code */}
            <div className="mt-4 rounded-xl bg-white p-4 shadow-sm">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Have a promo code?"
                  className="flex-1 rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <Button variant="outline" size="sm">
                  Apply
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
