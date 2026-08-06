import { useCart } from "@/contexts/CartContext";
import { EmptyState } from "@/components/EmptyState";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Truck } from "lucide-react";

export default function CartPage() {
    const { items, restaurant, incrementQuantity, decrementQuantity, removeItem } = useCart();
    const navigate = useNavigate();
    
    if (items.length === 0) {
        return (
            <div style={{ padding: 40 }}>
                <EmptyState
                    title="Your cart is empty"
                    description="Looks like you haven't added any items to your cart yet."
                    icon="search"
                    actionLabel="Browse Restaurants"
                    onAction={() => navigate("/#/restaurants")}
                />
            </div>
        );
    }
    
    // Calculate totals
    const subtotal = items.reduce((sum, cartItem) => {
        const price = parseInt(cartItem.item.price.replace(/[^0-9]/g, "")) || 0;
        return sum + (price * cartItem.quantity);
    }, 0);
    
    const deliveryFee = subtotal > 0 ? 40 : 0;
    const gst = Math.round(subtotal * 0.05);
    const grandTotal = subtotal + deliveryFee + gst;
    
    const formatPrice = (price: number) => {
        return `₹${price.toLocaleString("en-IN")}`;
    };
    
    const totalItems = items.reduce((sum, cartItem) => sum + cartItem.quantity, 0);
    
    const handleCheckout = () => {
        console.log("CHECKOUT CLICKED");
        navigate("/checkout");
    };
    
    return (
        <div style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
            {/* Header */}
            <div style={{ marginBottom: 24, display: "flex", alignItems: "center", gap: 16 }}>
                <button
                    onClick={() => navigate(-1)}
                    style={{ 
                        width: 40, 
                        height: 40, 
                        borderRadius: "50%", 
                        border: "none", 
                        background: "white",
                        shadow: "0 1px 3px rgba(0,0,0,0.1)",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                    }}
                >
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h1 style={{ margin: 0, fontSize: 24, fontWeight: "bold" }}>Your Cart</h1>
                    <p style={{ margin: 0, color: "#6b7280", fontSize: 14 }}>
                        {totalItems} {totalItems === 1 ? "item" : "items"} from {restaurant?.name}
                    </p>
                </div>
            </div>
            
            {/* Main Grid */}
            <div style={{ 
                display: "grid", 
                gridTemplateColumns: "1fr",
                gap: 24
            }}>
                {/* Cart Items */}
                <div>
                    {/* Restaurant Banner */}
                    {restaurant && (
                        <div style={{ 
                            padding: 16, 
                            borderRadius: 12, 
                            background: "white", 
                            shadow: "0 1px 3px rgba(0,0,0,0.1)",
                            marginBottom: 16,
                            display: "flex",
                            alignItems: "center",
                            gap: 12
                        }}>
                            <div style={{ 
                                width: 48, 
                                height: 48, 
                                borderRadius: 8, 
                                background: "#3b82f6/10",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                            }}>
                                🛒
                            </div>
                            <div>
                                <h3 style={{ margin: 0, fontWeight: 600 }}>{restaurant.name}</h3>
                                <p style={{ margin: 0, color: "#6b7280", fontSize: 14 }}>Delivery in 25-35 min</p>
                            </div>
                        </div>
                    )}
                    
                    {/* Items List */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        {items.map((cartItem) => (
                            <div 
                                key={cartItem.id} 
                                style={{ 
                                    padding: 16, 
                                    borderRadius: 12, 
                                    background: "white", 
                                    shadow: "0 1px 3px rgba(0,0,0,0.1)",
                                    display: "flex",
                                    gap: 16,
                                    alignItems: "center"
                                }}
                            >
                                {/* Item Image */}
                                <div style={{ 
                                    width: 80, 
                                    height: 80, 
                                    borderRadius: 8, 
                                    overflow: "hidden",
                                    background: "#f3f4f6",
                                    flexShrink: 0
                                }}>
                                    <img 
                                        src={cartItem.item.image} 
                                        alt={cartItem.item.name}
                                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                    />
                                </div>
                                
                                {/* Item Details */}
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                        <div>
                                            <h3 style={{ margin: 0, fontWeight: 600 }}>{cartItem.item.name}</h3>
                                            {cartItem.item.description && (
                                                <p style={{ margin: "4px 0 0", color: "#6b7280", fontSize: 13 }}>
                                                    {cartItem.item.description}
                                                </p>
                                            )}
                                        </div>
                                        <div style={{ 
                                            width: 20, 
                                            height: 20, 
                                            borderRadius: "50%", 
                                            border: "2px solid #22c55e", 
                                            background: "white",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center"
                                        }}>
                                            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e" }} />
                                        </div>
                                    </div>
                                    
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
                                        <span style={{ fontWeight: 600, color: "#3b82f6" }}>
                                            {formatPrice(parseInt(cartItem.item.price.replace(/[^0-9]/g, "")) * cartItem.quantity)}
                                        </span>
                                        
                                        {/* Quantity Controls */}
                                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                            <div style={{ 
                                                display: "flex", 
                                                border: "1px solid #e5e7eb", 
                                                borderRadius: 8,
                                                overflow: "hidden"
                                            }}>
                                                <button 
                                                    onClick={() => decrementQuantity(cartItem.id)}
                                                    style={{ 
                                                        width: 36, 
                                                        height: 36, 
                                                        border: "none", 
                                                        background: "transparent",
                                                        cursor: "pointer",
                                                        fontSize: 18
                                                    }}
                                                >
                                                    -
                                                </button>
                                                <span style={{ 
                                                    width: 40, 
                                                    textAlign: "center", 
                                                    lineHeight: "36px",
                                                    fontWeight: 500
                                                }}>
                                                    {cartItem.quantity}
                                                </span>
                                                <button 
                                                    onClick={() => incrementQuantity(cartItem.id)}
                                                    style={{ 
                                                        width: 36, 
                                                        height: 36, 
                                                        border: "none", 
                                                        background: "transparent",
                                                        cursor: "pointer",
                                                        fontSize: 18
                                                    }}
                                                >
                                                    +
                                                </button>
                                            </div>
                                            
                                            <button 
                                                onClick={() => removeItem(cartItem.id)}
                                                style={{ 
                                                    padding: "8px 12px",
                                                    border: "1px solid #fecaca",
                                                    background: "#fef2f2",
                                                    borderRadius: 8,
                                                    cursor: "pointer",
                                                    color: "#ef4444",
                                                    fontSize: 13
                                                }}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                
                {/* Order Summary - Desktop: Right side, Mobile: Below */}
                <div style={{ 
                    padding: 24, 
                    borderRadius: 12, 
                    background: "white", 
                    shadow: "0 1px 3px rgba(0,0,0,0.1)",
                    height: "fit-content"
                }}>
                    <h2 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 600 }}>Order Summary</h2>
                    
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ color: "#6b7280" }}>Subtotal</span>
                            <span style={{ fontWeight: 500 }}>{formatPrice(subtotal)}</span>
                        </div>
                        
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ color: "#6b7280", display: "flex", alignItems: "center", gap: 6 }}>
                                <Truck size={16} />
                                Delivery Fee
                            </span>
                            <span style={{ fontWeight: 500 }}>
                                {deliveryFee === 0 ? (
                                    <span style={{ color: "#22c55e" }}>FREE</span>
                                ) : (
                                    formatPrice(deliveryFee)
                                )}
                            </span>
                        </div>
                        
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ color: "#6b7280" }}>GST (5%)</span>
                            <span style={{ fontWeight: 500 }}>{formatPrice(gst)}</span>
                        </div>
                        
                        <div style={{ borderTop: "1px solid #e5e7eb", paddingTop: 12, display: "flex", justifyContent: "space-between" }}>
                            <span style={{ fontWeight: 600 }}>Grand Total</span>
                            <span style={{ fontSize: 20, fontWeight: 700, color: "#3b82f6" }}>
                                {formatPrice(grandTotal)}
                            </span>
                        </div>
                    </div>
                    
                    <button
                        onClick={handleCheckout}
                        style={{ 
                            width: "100%", 
                            marginTop: 24,
                            padding: "16px 24px",
                            background: "#3b82f6",
                            color: "white",
                            border: "none",
                            borderRadius: 12,
                            fontSize: 16,
                            fontWeight: 600,
                            cursor: "pointer",
                            boxShadow: "0 4px 6px rgba(59, 130, 246, 0.3)"
                        }}
                    >
                        Proceed to Checkout
                    </button>
                    
                    <p style={{ marginTop: 16, textAlign: "center", fontSize: 12, color: "#9ca3af" }}>
                        🔒 Your payment information is secure.
                    </p>
                </div>
            </div>
        </div>
    );
}
