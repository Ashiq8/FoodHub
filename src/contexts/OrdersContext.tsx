import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { CartItem, Restaurant, MenuItem } from "@/contexts/CartContext";

// ─── Types ────────────────────────────────────────────────────────────────────

export type OrderStatus = "preparing" | "out_for_delivery" | "delivered";

export interface OrderItem {
  id: string;
  item: MenuItem;
  quantity: number;
  price: number;
}

export interface DeliveryAddress {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface Order {
  id: string;
  restaurant: Restaurant;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  gst: number;
  grandTotal: number;
  paymentMethod: string;
  deliveryAddress: DeliveryAddress;
  status: OrderStatus;
  createdAt: string;
  estimatedDelivery: string;
}

interface OrdersContextType {
  orders: Order[];
  addOrder: (order: Omit<Order, "id" | "createdAt" | "status" | "estimatedDelivery">) => void;
  getOrderById: (id: string) => Order | undefined;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
}

const OrdersContext = createContext<OrdersContextType | undefined>(undefined);

// Helper to get status display info
export function getStatusInfo(status: OrderStatus) {
  switch (status) {
    case "preparing":
      return { label: "Preparing", color: "bg-amber-100 text-amber-800", icon: "👨‍🍳" };
    case "out_for_delivery":
      return { label: "Out for Delivery", color: "bg-blue-100 text-blue-800", icon: "🚴" };
    case "delivered":
      return { label: "Delivered", color: "bg-green-100 text-green-800", icon: "✅" };
    default:
      return { label: "Unknown", color: "bg-gray-100 text-gray-800", icon: "❓" };
  }
}

// Helper to get payment method display
export function getPaymentMethodLabel(method: string) {
  switch (method) {
    case "cod":
      return "Cash on Delivery";
    case "upi":
      return "UPI";
    case "card":
      return "Credit/Debit Card";
    default:
      return method;
  }
}

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);

  const addOrder = useCallback((orderData: Omit<Order, "id" | "createdAt" | "status" | "estimatedDelivery">) => {
    const newOrder: Order = {
      ...orderData,
      id: `ORD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      status: "preparing",
      estimatedDelivery: "25-35 min",
    };

    setOrders((prev) => [newOrder, ...prev]);
  }, []);

  const getOrderById = useCallback((id: string) => {
    return orders.find((order) => order.id === id);
  }, [orders]);

  const updateOrderStatus = useCallback((id: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === id ? { ...order, status } : order
      )
    );
  }, []);

  return (
    <OrdersContext.Provider value={{ orders, addOrder, getOrderById, updateOrderStatus }}>
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrdersContext);
  if (context === undefined) {
    throw new Error("useOrders must be used within an OrdersProvider");
  }
  return context;
}
