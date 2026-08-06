import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Package, Search, RotateCcw, Eye } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/Button";
import { OrderModal } from "@/components/OrderModal";
import { useOrders, getStatusInfo, type Order } from "@/contexts/OrdersContext";
import { useCart } from "@/contexts/CartContext";
import type { MenuItem, Restaurant } from "@/contexts/CartContext";

export default function OrdersPage() {
  const { orders } = useOrders();
  const { addItem, clearCart } = useCart();
  const navigate = useNavigate();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const formatPrice = (price: number) => `₹${price.toLocaleString("en-IN")}`;
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleViewDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const handleReorder = (order: Order) => {
    // Clear current cart
    clearCart();

    // Add all items from the order to cart
    order.items.forEach((orderItem) => {
      const menuItem: MenuItem = {
        id: orderItem.item.id,
        name: orderItem.item.name,
        description: orderItem.item.description,
        price: orderItem.item.price,
        veg: orderItem.item.veg,
        image: orderItem.item.image,
      };

      const restaurant: Restaurant = {
        id: order.restaurant.id,
        name: order.restaurant.name,
        image: order.restaurant.image,
        deliveryFee: order.restaurant.deliveryFee,
      };

      // Add item multiple times based on quantity
      for (let i = 0; i < orderItem.quantity; i++) {
        addItem(menuItem, restaurant);
      }
    });

    // Navigate to cart
    navigate("/cart");
  };

  const getItemsSummary = (items: Order["items"]) => {
    if (items.length === 1) {
      return items[0].item.name;
    }
    return `${items[0].item.name} +${items.length - 1} more`;
  };

  if (orders.length === 0) {
    return (
      <div className="container mx-auto max-w-6xl px-4 py-8">
        <EmptyState
          title="No Orders Yet"
          description="Start exploring restaurants and place your first order."
          icon="no-results"
          actionLabel="Browse Restaurants"
          onAction={() => navigate("/restaurants")}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-6xl px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">My Orders</h1>
          <p className="mt-2 text-muted-foreground">
            View and track all your food orders
          </p>
        </div>

        {/* Orders List */}
        <div className="space-y-4">
          {orders.map((order, index) => {
            const statusInfo = getStatusInfo(order.status);
            return (
              <div
                key={order.id}
                className="animate-stagger rounded-2xl bg-white p-4 shadow-sm transition-all hover:shadow-md sm:p-6"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  {/* Restaurant Image */}
                  <div className="flex-shrink-0">
                    {order.restaurant.image ? (
                      <img
                        src={order.restaurant.image}
                        alt={order.restaurant.name}
                        className="h-20 w-20 rounded-xl object-cover sm:h-24 sm:w-24"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-primary/10 sm:h-24 sm:w-24">
                        <Package className="h-8 w-8 text-primary" />
                      </div>
                    )}
                  </div>

                  {/* Order Info */}
                  <div className="flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-lg">
                          {order.restaurant.name}
                        </h3>
                        <p className="font-mono text-sm text-muted-foreground">
                          {order.id}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${statusInfo.color}`}
                      >
                        <span>{statusInfo.icon}</span>
                        {statusInfo.label}
                      </span>
                    </div>

                    {/* Items Summary */}
                    <p className="mt-2 text-sm text-muted-foreground">
                      {getItemsSummary(order.items)}
                    </p>

                    {/* Price & Date */}
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
                      <span className="font-semibold text-primary">
                        {formatPrice(order.grandTotal)}
                      </span>
                      <span className="text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </span>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-4 flex flex-wrap gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDetails(order)}
                        className="gap-2"
                      >
                        <Eye className="h-4 w-4" />
                        View Details
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleReorder(order)}
                        className="gap-2 bg-primary"
                      >
                        <RotateCcw className="h-4 w-4" />
                        Reorder
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Modal */}
        <OrderModal
          order={selectedOrder}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      </div>
    </div>
  );
}
