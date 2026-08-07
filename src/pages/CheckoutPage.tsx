import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useOrders } from "@/contexts/OrdersContext";
import { Button } from "@/components/Button";
import { ArrowLeft, Truck, CreditCard, Smartphone, Banknote, Check, MapPin, Phone, Mail, User, Building2, Hash } from "lucide-react";

interface DeliveryAddress {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
}

interface FormErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  paymentMethod?: string;
}

type PaymentMethod = "cod" | "upi" | "card";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, deliveryFee, gst, grandTotal, restaurant, clearCart } = useCart();
  const { addOrder } = useOrders();
  
  const [formData, setFormData] = useState<DeliveryAddress>({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
  });
  
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | "">("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const formatPrice = (price: number) => `₹${price.toLocaleString("en-IN")}`;
  
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^[6-9]\d{9}$/.test(formData.phone.replace(/\D/g, ""))) {
      newErrors.phone = "Enter a valid 10-digit phone number";
    }
    
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email address";
    }
    
    if (!formData.address.trim()) {
      newErrors.address = "Address is required";
    }
    
    if (!formData.city.trim()) {
      newErrors.city = "City is required";
    }
    
    if (!formData.state.trim()) {
      newErrors.state = "State is required";
    }
    
    if (!formData.zipCode.trim()) {
      newErrors.zipCode = "ZIP code is required";
    } else if (!/^\d{6}$/.test(formData.zipCode.replace(/\D/g, ""))) {
      newErrors.zipCode = "Enter a valid 6-digit ZIP code";
    }
    
    if (!paymentMethod) {
      newErrors.paymentMethod = "Please select a payment method";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleInputChange = (field: keyof DeliveryAddress, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };
  
  const handlePaymentSelect = (method: PaymentMethod) => {
    setPaymentMethod(method);
    if (errors.paymentMethod) {
      setErrors(prev => ({ ...prev, paymentMethod: undefined }));
    }
  };
  
  const handlePlaceOrder = async () => {
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Generate order ID
    const orderId = `ORD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    
    // Prepare order data
    const orderItems = items.map((cartItem) => ({
      id: cartItem.id,
      item: cartItem.item,
      quantity: cartItem.quantity,
      price: parseFloat(cartItem.item.price.replace(/[^0-9.]/g, "")) * cartItem.quantity,
    }));
    
    // Save order to orders context
    addOrder({
      restaurant: restaurant!,
      items: orderItems,
      subtotal,
      deliveryFee,
      gst,
      grandTotal,
      paymentMethod,
      deliveryAddress: formData,
    });
    
    // Clear cart
    clearCart();
    
    // Navigate to success page with order details
    navigate(`/order-success?orderId=${orderId}&deliveryTime=25-35`, {
      replace: true
    });
  };
  
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-4">Add items to your cart to proceed with checkout</p>
          <Button onClick={() => navigate("/#/restaurants")}>Browse Restaurants</Button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-6xl px-4 py-6">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <button
            onClick={() => navigate("/#/cart")}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm hover:bg-muted transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold">Checkout</h1>
            <p className="text-sm text-muted-foreground">Complete your order</p>
          </div>
        </div>
        
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Section - Delivery & Payment */}
          <div className="lg:col-span-2 space-y-6">
            {/* Delivery Address */}
            <div className="rounded-xl bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold">Delivery Address</h2>
              </div>
              
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Full Name */}
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium">Full Name *</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => handleInputChange("fullName", e.target.value)}
                      placeholder="Rahul Sharma"
                      className={`w-full rounded-lg border ${errors.fullName ? "border-red-500" : "border-input"} bg-background py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary`}
                    />
                  </div>
                  {errors.fullName && <p className="mt-1 text-sm text-red-500">{errors.fullName}</p>}
                </div>
                
                {/* Phone */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Phone Number *</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      placeholder="9876543210"
                      className={`w-full rounded-lg border ${errors.phone ? "border-red-500" : "border-input"} bg-background py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary`}
                    />
                  </div>
                  {errors.phone && <p className="mt-1 text-sm text-red-500">{errors.phone}</p>}
                </div>
                
                {/* Email */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Email *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      placeholder="rahul@example.com"
                      className={`w-full rounded-lg border ${errors.email ? "border-red-500" : "border-input"} bg-background py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary`}
                    />
                  </div>
                  {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
                </div>
                
                {/* Address */}
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium">Street Address *</label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <textarea
                      value={formData.address}
                      onChange={(e) => handleInputChange("address", e.target.value)}
                      placeholder="123 MG Road, Apartment 4B"
                      rows={2}
                      className={`w-full rounded-lg border ${errors.address ? "border-red-500" : "border-input"} bg-background py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary resize-none`}
                    />
                  </div>
                  {errors.address && <p className="mt-1 text-sm text-red-500">{errors.address}</p>}
                </div>
                
                {/* City */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium">City *</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => handleInputChange("city", e.target.value)}
                    placeholder="Mumbai"
                    className={`w-full rounded-lg border ${errors.city ? "border-red-500" : "border-input"} bg-background py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-primary`}
                  />
                  {errors.city && <p className="mt-1 text-sm text-red-500">{errors.city}</p>}
                </div>
                
                {/* State */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium">State *</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => handleInputChange("state", e.target.value)}
                    placeholder="Maharashtra"
                    className={`w-full rounded-lg border ${errors.state ? "border-red-500" : "border-input"} bg-background py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-primary`}
                  />
                  {errors.state && <p className="mt-1 text-sm text-red-500">{errors.state}</p>}
                </div>
                
                {/* ZIP Code */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium">ZIP Code *</label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      value={formData.zipCode}
                      onChange={(e) => handleInputChange("zipCode", e.target.value)}
                      placeholder="400001"
                      maxLength={6}
                      className={`w-full rounded-lg border ${errors.zipCode ? "border-red-500" : "border-input"} bg-background py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary`}
                    />
                  </div>
                  {errors.zipCode && <p className="mt-1 text-sm text-red-500">{errors.zipCode}</p>}
                </div>
              </div>
            </div>
            
            {/* Payment Method */}
            <div className="rounded-xl bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold">Payment Method</h2>
              </div>
              
              <div className="grid gap-3 sm:grid-cols-3">
                {/* Cash on Delivery */}
                <button
                  onClick={() => handlePaymentSelect("cod")}
                  className={`flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-all ${
                    paymentMethod === "cod"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <Banknote className={`h-8 w-8 ${paymentMethod === "cod" ? "text-primary" : "text-muted-foreground"}`} />
                  <span className={`text-sm font-medium ${paymentMethod === "cod" ? "text-primary" : ""}`}>Cash on Delivery</span>
                  {paymentMethod === "cod" && <Check className="h-4 w-4 text-primary" />}
                </button>
                
                {/* UPI */}
                <button
                  onClick={() => handlePaymentSelect("upi")}
                  className={`flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-all ${
                    paymentMethod === "upi"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <Smartphone className={`h-8 w-8 ${paymentMethod === "upi" ? "text-primary" : "text-muted-foreground"}`} />
                  <span className={`text-sm font-medium ${paymentMethod === "upi" ? "text-primary" : ""}`}>UPI</span>
                  {paymentMethod === "upi" && <Check className="h-4 w-4 text-primary" />}
                </button>
                
                {/* Card */}
                <button
                  onClick={() => handlePaymentSelect("card")}
                  className={`flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-all ${
                    paymentMethod === "card"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <CreditCard className={`h-8 w-8 ${paymentMethod === "card" ? "text-primary" : "text-muted-foreground"}`} />
                  <span className={`text-sm font-medium ${paymentMethod === "card" ? "text-primary" : ""}`}>Credit / Debit Card</span>
                  {paymentMethod === "card" && <Check className="h-4 w-4 text-primary" />}
                </button>
              </div>
              {errors.paymentMethod && <p className="mt-2 text-sm text-red-500">{errors.paymentMethod}</p>}
            </div>
          </div>
          
          {/* Right Section - Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-xl bg-white p-6 shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
                <Truck className="h-5 w-5 text-primary" />
                Order Summary
              </h2>
              
              {restaurant && (
                <div className="mb-4 rounded-lg bg-muted/50 p-3">
                  <p className="font-medium">{restaurant.name}</p>
                  <p className="text-sm text-muted-foreground">{items.length} items</p>
                </div>
              )}
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">{formatPrice(subtotal)}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-1.5">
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
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">GST (5%)</span>
                  <span className="font-medium">{formatPrice(gst)}</span>
                </div>
                
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="font-semibold">Grand Total</span>
                    <span className="text-xl font-bold text-primary">
                      {formatPrice(grandTotal)}
                    </span>
                  </div>
                </div>
              </div>
              
              <button
                onClick={handlePlaceOrder}
                disabled={isSubmitting}
                className="mt-6 w-full rounded-lg bg-primary py-4 text-lg font-semibold text-white shadow-lg transition-all hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Processing...
                  </>
                ) : (
                  "Place Order"
                )}
              </button>
              
              <p className="mt-4 text-center text-xs text-muted-foreground">
                🔒 Your payment information is secure
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
