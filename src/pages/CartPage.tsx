import { useCart } from "@/contexts/CartContext";

export default function CartPage() {
    const { items } = useCart();
    
    return (
        <div style={{ padding: 40 }}>
            <h1>Your Cart</h1>
            <p>Total Items: {items.length}</p>
        </div>
    );
}
