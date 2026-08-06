import { useCart } from "@/contexts/CartContext";

export default function CartPage() {
    const { items, restaurant } = useCart();
    
    return (
        <div style={{ padding: 40 }}>
            <h1>Your Cart</h1>
            <p>Total Items: {items.length}</p>
            
            <div style={{ marginTop: 20 }}>
                {restaurant && <h2>Restaurant: {restaurant.name}</h2>}
                
                <ul style={{ marginTop: 16, listStyle: "none", padding: 0 }}>
                    {items.map((cartItem) => (
                        <li key={cartItem.id} style={{ padding: "8px 0", borderBottom: "1px solid #eee" }}>
                            {cartItem.item.name} - Quantity: {cartItem.quantity}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
