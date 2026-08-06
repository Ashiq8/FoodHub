import { useCart } from "@/contexts/CartContext";

export default function CartPage() {
    const { items, restaurant, incrementQuantity, decrementQuantity } = useCart();
    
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
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
