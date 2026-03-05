import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import Header from "../components/Header";
import "./Cart.css";

export default function Cart() {
    const navigate = useNavigate();
    // Re-read user fresh each render so fallback/null-id users also work
    const user = api.getUser();
    const [items, setItems] = useState([]);
    const [cartId, setCartId] = useState(null);   // cart's own DB id, needed for /clear
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [removeError, setRemoveError] = useState("");

    // Run fetchCart once on mount
    useEffect(() => { fetchCart(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

    async function fetchCart() {
        setLoading(true);
        setError("");

        // Allow both numeric id AND email-as-id (fallback login users)
        const uid = user?.id ?? user?.email;
        if (!uid) {
            setError("Please sign in to view your cart.");
            setLoading(false);
            return;
        }

        // GET /api/cart/{userId}
        const res = await api.getCart(uid);
        if (res.ok) {
            const list = Array.isArray(res.data)
                ? res.data
                : res.data?.items ?? res.data?.cartItems ?? res.data?.content ?? [];
            setItems(list);
            // Store the cart's own id if returned (used for clearCart)
            const cid = res.data?.id ?? res.data?.cartId ?? null;
            if (cid) setCartId(cid);
        } else if (res.status === 404) {
            // 404 = no cart yet — show empty cart, not an error
            setItems([]);
        } else {
            setError("Could not load your cart. Please try again.");
        }
        setLoading(false);
    }

    // BUG FIX: guard the state update behind a successful API response
    async function handleRemove(item) {
        setRemoveError("");
        const itemId = item.id ?? item.itemId;
        if (!itemId) {
            // No server-side id — remove optimistically from local state only
            setItems((prev) => prev.filter((i) => i !== item));
            return;
        }
        const res = await api.removeFromCart(itemId);
        if (res.ok || res.status === 404) {
            // 404 means already deleted on server — remove from UI
            setItems((prev) => prev.filter((i) => (i.id ?? i.itemId) !== itemId));
        } else {
            setRemoveError("Failed to remove item. Please try again.");
        }
    }

    // Backend returns CartItem with a nested `product` object: { id, quantity, product: { id, name, basePrice } }
    const getPrice = (item) => parseFloat(
        item.product?.basePrice ?? item.price ?? item.productPrice ?? item.unitPrice ?? 0
    );
    const getQty = (item) => parseInt(item.quantity ?? item.qty ?? 1, 10);
    const getName = (item) =>
        item.product?.name ?? item.productName ?? item.name ?? `Product #${item.product?.id ?? item.productId ?? item.id}`;

    const subtotal = items.reduce((sum, i) => sum + getPrice(i) * getQty(i), 0);
    const tax = subtotal * 0.05;
    const total = subtotal + tax;

    const handleProceed = () => {
        if (items.length === 0) return;
        navigate("/order", { state: { items, subtotal, tax, total, cartId } });
    };

    return (
        <div className="page-wrap">
            <Header cartCount={items.length} />
            <main className="cart-main">
                <div className="cart-heading">
                    <h2>Your <span>Cart</span></h2>
                    <p>{items.length} item{items.length !== 1 ? "s" : ""}</p>
                </div>

                {loading && (
                    <div className="cart-loading"><span className="brew-spinner" /><p>Loading cart…</p></div>
                )}
                {error && <div className="cart-error"><p>⚠️ {error}</p></div>}
                {removeError && <div className="cart-error"><p>⚠️ {removeError}</p></div>}

                {!loading && !error && items.length === 0 && (
                    <div className="cart-empty">
                        <span>🛒</span>
                        <p>Your cart is empty</p>
                        <button onClick={() => navigate("/products")}>Browse Menu</button>
                    </div>
                )}

                {!loading && items.length > 0 && (
                    <div className="cart-layout">
                        <div className="cart-items">
                            {items.map((item, idx) => (
                                <div className="cart-item" key={item.id ?? item.productId ?? idx}>
                                    <div className="cart-item-icon">☕</div>
                                    <div className="cart-item-info">
                                        <h4>{getName(item)}</h4>
                                        <p className="cart-item-qty">Qty: {getQty(item)}</p>
                                    </div>
                                    <div className="cart-item-right">
                                        <span className="cart-item-price">
                                            {getPrice(item) > 0
                                                ? `₹${(getPrice(item) * getQty(item)).toFixed(2)}`
                                                : "—"}
                                        </span>
                                        <button
                                            className="remove-btn"
                                            onClick={() => handleRemove(item)}
                                            title="Remove item"
                                        >✕</button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="cart-summary">
                            <h3>Order Summary</h3>
                            <div className="summary-row"><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
                            <div className="summary-row"><span>GST (5%)</span><span>₹{tax.toFixed(2)}</span></div>
                            <div className="summary-row total"><span>Total</span><span>₹{total.toFixed(2)}</span></div>
                            <button className="proceed-btn" onClick={handleProceed}>Proceed to Order →</button>
                            <button className="back-btn" onClick={() => navigate("/products")}>← Continue Shopping</button>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
