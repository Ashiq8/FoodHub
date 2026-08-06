import { useSearchParams, useNavigate } from "react-router-dom";
import { CheckCircle, Package, Clock, ArrowRight, ClipboardList } from "lucide-react";
import { Button } from "@/components/Button";

export default function OrderSuccessPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const orderId = searchParams.get("orderId") || `ORD-${Date.now().toString(36).toUpperCase()}`;
  const deliveryTime = searchParams.get("deliveryTime") || "25-35 minutes";
  
  // Generate a random delivery time for demo
  const estimatedTime = deliveryTime;
  
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Success Animation */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-green-100 animate-bounce">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-green-600 mb-2">
            Order Placed Successfully!
          </h1>
          <p className="text-muted-foreground">
            Thank you for your order. Your delicious food is being prepared.
          </p>
        </div>
        
        {/* Order Details Card */}
        <div className="rounded-xl bg-white p-6 shadow-lg">
          <div className="mb-6 rounded-lg bg-muted/50 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">Order ID</span>
              <span className="font-mono font-semibold text-primary">{orderId}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Estimated Delivery</span>
              <span className="font-medium flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-orange-500" />
                {estimatedTime} min
              </span>
            </div>
          </div>
          
          {/* What's Next */}
          <div className="space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              What's Next?
            </h3>
            
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
                  1
                </div>
                <div>
                  <p className="font-medium">Restaurant confirms your order</p>
                  <p className="text-sm text-muted-foreground">Usually within a few minutes</p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
                  2
                </div>
                <div>
                  <p className="font-medium">Food is being prepared</p>
                  <p className="text-sm text-muted-foreground">Our chef starts cooking your order</p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
                  3
                </div>
                <div>
                  <p className="font-medium">Out for delivery</p>
                  <p className="text-sm text-muted-foreground">Delivery partner picks up your order</p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-green-100 text-green-600 font-semibold text-sm">
                  ✓
                </div>
                <div>
                  <p className="font-medium text-green-600">Delivered to your doorstep</p>
                  <p className="text-sm text-muted-foreground">Enjoy your meal!</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="mt-6 flex flex-col gap-3">
          <Button
            onClick={() => navigate("/orders")}
            className="w-full py-6 text-lg font-semibold"
          >
            <ClipboardList className="mr-2 h-5 w-5" />
            View My Orders
          </Button>
          
          <Button
            variant="outline"
            onClick={() => navigate("/#/restaurants")}
            className="w-full"
          >
            Continue Shopping
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
        
        {/* Footer Note */}
        <p className="mt-6 text-center text-sm text-muted-foreground">
          You'll receive an SMS/email confirmation shortly.
          <br />
          For any queries, contact our support team.
        </p>
      </div>
    </div>
  );
}
