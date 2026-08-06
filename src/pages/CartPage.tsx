import { useCart } from "@/contexts/CartContext";
import { EmptyState } from "@/components/EmptyState";
import { useNavigate } from "react-router-dom";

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
    
    return (
        <div style={{ padding: 40 }}>
            <h1>Your Cart</h1>
            <p>Total Items: {items.length}</p>
            
            <div style={{ marginTop: 20 }}>
                {restaurant && <h2>Restaurant: {restaurant.name}</h2>}
                
                <ul style={{ marginTop: 16, listStyle: "none", padding: 0 }}>
                    {items.map((cartItem) => (
                        <li key={cartItem.id} style={{ padding: "8px 0", borderBottom: "1px solid #eee", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <span>{cartItem.item.name} - Quantity: {cartItem.quantity}</span>
                            <div style={{ display: "flex", gap: "8px" }}>
                                <button 
                                    onClick={() => decrementQuantity(cartItem.id)}
                                    style={{ padding: "4px 12px", cursor: "pointer" }}
                                >
                                    -
                                </button>
                                <button 
                                    onClick={() => incrementQuantity(cartItem.id)}
                                    style={{ padding: "4px 12px", cursor: "pointer" }}
                                >
                                    +
                                </button>
                                <button 
                                    onClick={() => removeItem(cartItem.id)}
                                    style={{ padding: "4px 12px", cursor: "pointer", color: "red" }}
                                >
                                    Remove
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
