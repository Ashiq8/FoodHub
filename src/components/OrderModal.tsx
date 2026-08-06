import { X, MapPin, CreditCard, Truck, Utensils } from "lucide-react";
import type { Order } from "@/contexts/OrdersContext";
import { getPaymentMethodLabel } from "@/contexts/OrdersContext";
import { Button } from "@/components/Button";

interface OrderModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
}

export function OrderModal({ order, isOpen, onClose }: OrderModalProps) {
  if (!isOpen || !order) return null;

  const formatPrice = (price: number) => `₹${price.toLocaleString("en-IN")}`;
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl animate-slideIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-6 py-4">
          <div>
            <h2 className="text-xl font-bold">Order Details</h2>
            <p className="text-sm text-muted-foreground font-mono">{order.id}</p>
          </div>
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Restaurant Info */}
          <div className="flex items-center gap-4 rounded-xl bg-muted/50 p-4">
            {order.restaurant.image && (
              <img
                src={order.restaurant.image}
                alt={order.restaurant.name}
                className="h-16 w-16 rounded-lg object-cover"
              />
            )}
            <div>
              <h3 className="font-semibold text-lg">{order.restaurant.name}</h3>
              <p className="text-sm text-muted-foreground">
                Ordered on {formatDate(order.createdAt)}
              </p>
            </div>
          </div>

          {/* Items */}
          <div>
            <h4 className="mb-3 flex items-center gap-2 font-semibold">
              <Utensils className="h-5 w-5 text-primary" />
              Items Ordered
            </h4>
            <div className="space-y-3 rounded-xl border p-4">
              {order.items.map((orderItem) => (
                <div
                  key={orderItem.id}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
                      {orderItem.quantity}x
                    </div>
                    <div>
                      <p className="font-medium">{orderItem.item.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {orderItem.item.description?.slice(0, 40)}
                        {(orderItem.item.description?.length || 0) > 40 ? "..." : ""}
                      </p>
                    </div>
                  </div>
                  <span className="font-medium">{formatPrice(orderItem.price)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Price Breakdown */}
          <div>
            <h4 className="mb-3 font-semibold">Price Details</h4>
            <div className="rounded-xl border p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Truck className="h-4 w-4" />
                  Delivery Fee
                </span>
                <span className="font-medium">
                  {order.deliveryFee === 0 ? (
                    <span className="text-green-600">FREE</span>
                  ) : (
                    formatPrice(order.deliveryFee)
                  )}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">GST (5%)</span>
                <span className="font-medium">{formatPrice(order.gst)}</span>
              </div>
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between">
                  <span className="font-semibold">Grand Total</span>
                  <span className="text-xl font-bold text-primary">
                    {formatPrice(order.grandTotal)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment & Delivery */}
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Payment Method */}
            <div className="rounded-xl border p-4">
              <h4 className="mb-2 flex items-center gap-2 font-semibold text-sm">
                <CreditCard className="h-4 w-4 text-primary" />
                Payment Method
              </h4>
              <p className="text-sm text-muted-foreground">
                {getPaymentMethodLabel(order.paymentMethod)}
              </p>
            </div>

            {/* Delivery Address */}
            <div className="rounded-xl border p-4">
              <h4 className="mb-2 flex items-center gap-2 font-semibold text-sm">
                <MapPin className="h-4 w-4 text-primary" />
                Delivery Address
              </h4>
              <p className="text-sm text-muted-foreground">
                {order.deliveryAddress.fullName}
              </p>
              <p className="text-sm text-muted-foreground">
                {order.deliveryAddress.address}, {order.deliveryAddress.city}
              </p>
              <p className="text-sm text-muted-foreground">
                {order.deliveryAddress.state} - {order.deliveryAddress.zipCode}
              </p>
              <p className="text-sm text-muted-foreground">
                {order.deliveryAddress.phone}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 border-t bg-white px-6 py-4">
          <Button onClick={onClose} variant="outline" className="w-full">
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
