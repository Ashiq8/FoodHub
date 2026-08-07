import { createContext, useContext, useState, useCallback, useMemo, useEffect, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "./AuthContext";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: string;
  veg: boolean;
  rating?: number;
  prepTime?: string;
  image: string;
  popular?: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  image?: string;
  logo?: string;
  deliveryFee?: string;
}

export interface CartItem {
  id: string; // unique cart item id (cart_items.id from DB)
  item: MenuItem;
  restaurant: Restaurant;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: MenuItem, restaurant: Restaurant) => void;
  removeItem: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  incrementQuantity: (cartItemId: string) => void;
  decrementQuantity: (cartItemId: string) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  deliveryFee: number;
  gst: number;
  grandTotal: number;
  restaurant: Restaurant | null;
  isEmpty: boolean;
  loading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Helper to parse price string like "₹280" to number
function parsePrice(priceStr: string): number {
  const match = priceStr.match(/[\d,]+/);
  if (match) {
    return parseFloat(match[0].replace(/,/g, ""));
  }
  return 0;
}

// Helper to parse delivery fee string like "₹40" to number
function parseDeliveryFee(feeStr: string | undefined): number {
  if (!feeStr) return 40; // default delivery fee
  return parsePrice(feeStr);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch cart items from Supabase
  const fetchCartItems = useCallback(async () => {
    if (!supabase || !user) {
      setItems([]);
      return;
    }

    setLoading(true);
    try {
      const { data: cartData, error } = await supabase
        .from("cart_items")
        .select("*")
        .eq("user_id", user.id);

      if (error) {
        console.error("Error fetching cart:", error);
        setItems([]);
        setLoading(false);
        return;
      }

      if (!cartData || cartData.length === 0) {
        setItems([]);
        setLoading(false);
        return;
      }

      // Fetch menu items details
      const menuItemIds = cartData.map((ci) => ci.menu_item_id);
      const { data: menuItems, error: menuError } = await supabase
        .from("menu_items")
        .select("*")
        .in("id", menuItemIds);

      if (menuError) {
        console.error("Error fetching menu items:", menuError);
        setItems([]);
        setLoading(false);
        return;
      }

      // Create a map of menu items by id
      const menuItemMap = new Map<string, MenuItem>(
        (menuItems || []).map((mi) => [
          mi.id,
          {
            id: mi.id,
            name: mi.name,
            description: mi.description || "",
            price: `₹${mi.price}`,
            veg: mi.is_veg ?? true,
            rating: mi.rating ?? 4.3,
            prepTime: mi.preparation_time ? `${mi.preparation_time} min` : "20 min",
            image:
              mi.image_url && mi.image_url.trim() !== ""
                ? mi.image_url
                : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&h=200&fit=crop",
            popular: mi.popular ?? false,
          },
        ])
      );

      // Get restaurant info from first item (we assume cart items are from same restaurant)
      let restaurantInfo: Restaurant | null = null;
      if (menuItems && menuItems.length > 0) {
        const firstMenuItem = menuItems[0];
        restaurantInfo = {
          id: firstMenuItem.restaurant_id,
          name: firstMenuItem.restaurant_name || "Restaurant",
          image: firstMenuItem.restaurant_image,
          logo: firstMenuItem.restaurant_logo,
          deliveryFee: firstMenuItem.restaurant_delivery_fee,
        };
      }

      // Build cart items - filter out any null values
      const cartItems: CartItem[] = [];
      for (const ci of cartData) {
        const menuItem = menuItemMap.get(ci.menu_item_id);
        if (menuItem && restaurantInfo) {
          cartItems.push({
            id: ci.id,
            item: menuItem,
            restaurant: restaurantInfo,
            quantity: ci.quantity,
          });
        }
      }

      setItems(cartItems);
    } catch (err) {
      console.error("Error in fetchCartItems:", err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Fetch cart when user logs in
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchCartItems();
    } else {
      setItems([]);
    }
  }, [isAuthenticated, user, fetchCartItems]);

  // Get the restaurant from the first item (all items should be from same restaurant)
  const restaurant = useMemo<Restaurant | null>(() => {
    return items.length > 0 ? items[0].restaurant : null;
  }, [items]);

  // Calculate cart summary
  const cartSummary = useMemo(() => {
    const calculatedSubtotal = items.reduce(
      (sum, item) => sum + parsePrice(item.item.price) * item.quantity,
      0
    );

    const deliveryFee = items.length === 0 ? 0 : parseDeliveryFee(restaurant?.deliveryFee);
    const gst = Math.round(calculatedSubtotal * 0.05);
    const total = calculatedSubtotal + deliveryFee + gst;

    return {
      subtotal: calculatedSubtotal,
      deliveryFee,
      gst,
      total,
      totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
    };
  }, [items, restaurant]);

  const addItem = useCallback(
    async (item: MenuItem, rest: Restaurant) => {
      console.log("CartContext received:", item.price, typeof item.price);
      if (!supabase || !user) return;

      try {
        // Check if item already exists in cart
        const existingItem = items.find(
          (ci) => ci.item.id === item.id && ci.restaurant.id === rest.id
        );

        if (existingItem) {
          // Update quantity by incrementing
          const { error } = await supabase
            .from("cart_items")
            .update({ quantity: existingItem.quantity + 1 })
            .eq("id", existingItem.id);

          if (!error) {
            setItems((prev) =>
              prev.map((ci) =>
                ci.id === existingItem.id
                  ? { ...ci, quantity: ci.quantity + 1 }
                  : ci
              )
            );
          }
        } else {
          // Insert new item
          const { data, error } = await supabase
            .from("cart_items")
            .insert({
              user_id: user.id,
              menu_item_id: item.id,
              quantity: 1,
            })
            .select()
            .single();

          if (!error && data) {
            setItems((prev) => [
              ...prev,
              {
                id: data.id,
                item,
                restaurant: rest,
                quantity: 1,
              },
            ]);
          }
        }
      } catch (err) {
        console.error("Error adding item to cart:", err);
      }
    },
    [user, items]
  );

  const removeItem = useCallback(
    async (cartItemId: string) => {
      if (!supabase) return;

      try {
        const { error } = await supabase
          .from("cart_items")
          .delete()
          .eq("id", cartItemId);

        if (!error) {
          setItems((prev) => prev.filter((ci) => ci.id !== cartItemId));
        }
      } catch (err) {
        console.error("Error removing item from cart:", err);
      }
    },
    []
  );

  const updateQuantity = useCallback(
    async (cartItemId: string, quantity: number) => {
      if (!supabase) return;

      if (quantity <= 0) {
        // Remove item if quantity is 0 or less
        const { error } = await supabase
          .from("cart_items")
          .delete()
          .eq("id", cartItemId);

        if (!error) {
          setItems((prev) => prev.filter((ci) => ci.id !== cartItemId));
        }
      } else {
        // Update quantity
        const { error } = await supabase
          .from("cart_items")
          .update({ quantity })
          .eq("id", cartItemId);

        if (!error) {
          setItems((prev) =>
            prev.map((ci) => (ci.id === cartItemId ? { ...ci, quantity } : ci))
          );
        }
      }
    },
    []
  );

  const incrementQuantity = useCallback(
    async (cartItemId: string) => {
      const item = items.find((ci) => ci.id === cartItemId);
      if (item) {
        await updateQuantity(cartItemId, item.quantity + 1);
      }
    },
    [items, updateQuantity]
  );

  const decrementQuantity = useCallback(
    async (cartItemId: string) => {
      const item = items.find((ci) => ci.id === cartItemId);
      if (item) {
        await updateQuantity(cartItemId, item.quantity - 1);
      }
    },
    [items, updateQuantity]
  );

  const clearCart = useCallback(async () => {
    if (!supabase || !user) {
      setItems([]);
      return;
    }

    try {
      const { error } = await supabase
        .from("cart_items")
        .delete()
        .eq("user_id", user.id);

      if (!error) {
        setItems([]);
      }
    } catch (err) {
      console.error("Error clearing cart:", err);
    }
  }, [user]);

  const value = useMemo<CartContextType>(
    () => ({
      items,
      addItem,
      removeItem,
      updateQuantity,
      incrementQuantity,
      decrementQuantity,
      clearCart,
      totalItems: cartSummary.totalItems,
      subtotal: cartSummary.subtotal,
      deliveryFee: cartSummary.deliveryFee,
      gst: cartSummary.gst,
      grandTotal: cartSummary.total,
      restaurant,
      isEmpty: items.length === 0,
      loading,
    }),
    [
      items,
      addItem,
      removeItem,
      updateQuantity,
      incrementQuantity,
      decrementQuantity,
      clearCart,
      cartSummary,
      restaurant,
      loading,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
