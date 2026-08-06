import { createContext, useContext, useState, useCallback, useMemo, type ReactNode } from "react";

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
  id: string; // unique cart item id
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
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Helper to parse price string like "₹280" to number
function parsePrice(priceStr: string): number {
  const match = priceStr.match(/[\d,]+/);
  if (match) {
    return parseInt(match[0].replace(/,/g, ""), 10);
  }
  return 0;
}

// Helper to parse delivery fee string like "₹40" to number
function parseDeliveryFee(feeStr: string | undefined): number {
  if (!feeStr) return 40; // default delivery fee
  return parsePrice(feeStr);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  // Get the restaurant from the first item (all items should be from same restaurant)
  const restaurant = useMemo<Restaurant | null>(() => {
    return items.length > 0 ? items[0].restaurant : null;
  }, [items]);

  // Calculate totals
  const { subtotal, totalItems } = useMemo(() => {
    let sub = 0;
    let total = 0;
    for (const cartItem of items) {
      sub += parsePrice(cartItem.item.price) * cartItem.quantity;
      total += cartItem.quantity;
    }
    return { subtotal, totalItems: total };
  }, [items]);

  const deliveryFee = useMemo(() => {
    if (items.length === 0) return 0;
    return parseDeliveryFee(restaurant?.deliveryFee);
  }, [items, restaurant]);

  const gst = useMemo(() => {
    // GST is 5% of subtotal
    return Math.round(subtotal * 0.05);
  }, [subtotal]);

  const grandTotal = useMemo(() => {
    return subtotal + deliveryFee + gst;
  }, [subtotal, deliveryFee, gst]);

  const addItem = useCallback((item: MenuItem, restaurant: Restaurant) => {
    setItems((prev) => {
      // Check if item already exists in cart
      const existingIndex = prev.findIndex(
        (cartItem) => cartItem.item.id === item.id && cartItem.restaurant.id === restaurant.id
      );

      if (existingIndex >= 0) {
        // Increment quantity
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + 1,
        };
        return updated;
      } else {
        // Add new item with unique id
        return [
          ...prev,
          {
            id: `${item.id}-${Date.now()}`,
            item,
            restaurant,
            quantity: 1,
          },
        ];
      }
    });
  }, []);

  const removeItem = useCallback((cartItemId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== cartItemId));
  }, []);

  const updateQuantity = useCallback((cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.id !== cartItemId));
    } else {
      setItems((prev) =>
        prev.map((item) =>
          item.id === cartItemId ? { ...item, quantity } : item
        )
      );
    }
  }, []);

  const incrementQuantity = useCallback((cartItemId: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === cartItemId ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  }, []);

  const decrementQuantity = useCallback((cartItemId: string) => {
    setItems((prev) => {
      return prev
        .map((item) =>
          item.id === cartItemId ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0);
    });
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo<CartContextType>(
    () => ({
      items,
      addItem,
      removeItem,
      updateQuantity,
      incrementQuantity,
      decrementQuantity,
      clearCart,
      totalItems,
      subtotal,
      deliveryFee,
      gst,
      grandTotal,
      restaurant,
      isEmpty: items.length === 0,
    }),
    [
      items,
      addItem,
      removeItem,
      updateQuantity,
      incrementQuantity,
      decrementQuantity,
      clearCart,
      totalItems,
      subtotal,
      deliveryFee,
      gst,
      grandTotal,
      restaurant,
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
