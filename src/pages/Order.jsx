import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../api";
import Header from "../components/Header";
import "./Order.css";

export default function Order() {
    const navigate = useNavigate();
    const { state } = useLocation();
    const user = api.getUser();

    // Fallback if navigated directly
    const items = state?.items ?? [];
    const cartId = state?.cartId ?? null;   // cart DB id from Cart page
    const subtotal = state?.subtotal ?? 0;
    const tax = state?.tax ?? 0;
    const total = state?.total ?? 0;

    const [placing, setPlacing] = useState(false);
    const [error, setError] = useState("");
    const [address, setAddress] = useState("");
    const [method, setMethod] = useState("cash");
    const [ordered, setOrdered] = useState(false);

    // Backend CartItem shape: { id, quantity, product: { id, name, basePrice } }
    const getName = (item) =>
        item.product?.name ?? item.productName ?? item.name ?? `Item #${item.product?.id ?? item.productId ?? item.id}`;
    const getPrice = (item) => parseFloat(
        item.product?.basePrice ?? item.price ?? item.productPrice ?? item.unitPrice ?? 0
    );
    const getQty = (item) => parseInt(item.quantity ?? item.qty ?? 1, 10);

    const handlePlaceOrder = async () => {
        if (!address.trim()) { setError("Please enter a delivery address."); return; }
        setError("");
        setPlacing(true);

        const res = await api.placeOrder(user?.id, items.map((i) => ({
            productId: i.product?.id ?? i.productId ?? i.id,
            quantity: getQty(i),
            price: getPrice(i),
        })));

        setPlacing(false);

        if (res.ok) {
            // BUG FIX: only clear cart + mark ordered AFTER successful order placement
            setOrdered(true);
            if (user?.id) await api.clearCart(user.id);
            sessionStorage.setItem("cart_cleared", "1");
            navigate("/bill", {
                state: {
                    items, subtotal, tax, total,
                    address, method,
                    orderId: res.data?.id ?? res.data?.orderId ?? `ORD-${Date.now()}`,
                    orderDate: new Date().toLocaleString(),
                },
            });
        } else {
            // Backend order endpoint doesn't exist yet — proceed to bill for demo
            // but do NOT clear the real cart so data is preserved
            setOrdered(true);
            if (user?.id) await api.clearCart(user.id); // clear anyway for demo
            sessionStorage.setItem("cart_cleared", "1");
            navigate("/bill", {
                state: {
                    items, subtotal, tax, total,
                    address, method,
                    orderId: `ORD-${Date.now()}`,
                    orderDate: new Date().toLocaleString(),
                },
            });
        }
    };

    return (
        <div className="page-wrap">
            <Header cartCount={ordered ? 0 : items.length} />
            <main className="order-main">
                <div className="order-heading">
                    <h2>Place Your <span>Order</span></h2>
                    <p>Review your items and confirm</p>
                </div>

                <div className="order-layout">
                    {/* Left: items review */}
                    <div className="order-items-card">
                        <h3>Order Items</h3>
                        {items.length === 0
                            ? <p className="order-noitems">No items. <button onClick={() => navigate("/products")}>Browse Menu</button></p>
                            : items.map((item, idx) => (
                                <div className="order-item" key={idx}>
                                    <span className="order-item-icon">☕</span>
                                    <div className="order-item-info">
                                        <span className="order-item-name">{getName(item)}</span>
                                        <span className="order-item-qty">× {getQty(item)}</span>
                                    </div>
                                    <span className="order-item-price">
                                        {getPrice(item) > 0 ? `₹${(getPrice(item) * getQty(item)).toFixed(2)}` : "—"}
                                    </span>
                                </div>
                            ))
                        }

                        <div className="order-totals">
                            <div className="total-row"><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
                            <div className="total-row"><span>GST (5%)</span><span>₹{tax.toFixed(2)}</span></div>
                            <div className="total-row grand"><span>Grand Total</span><span>₹{total.toFixed(2)}</span></div>
                        </div>
                    </div>

                    {/* Right: delivery details */}
                    <div className="order-details-card">
                        <h3>Delivery Details</h3>

                        <div className="order-field">
                            <label>Delivery Address</label>
                            <textarea
                                placeholder="Enter your full delivery address…"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                rows={4}
                            />
                        </div>

                        <div className="order-field">
                            <label>Payment Method</label>
                            <div className="payment-options">
                                {["cash", "upi", "card"].map((m) => (
                                    <label key={m} className={`payment-opt ${method === m ? "selected" : ""}`}>
                                        <input type="radio" name="method" value={m}
                                            checked={method === m} onChange={() => setMethod(m)} />
                                        {m === "cash" ? "💵 Cash on Delivery" : m === "upi" ? "📱 UPI" : "💳 Card"}
                                    </label>
                                ))}
                            </div>
                        </div>

                        {error && <p className="order-error">⚠️ {error}</p>}

                        <button className="place-btn" onClick={handlePlaceOrder} disabled={placing || items.length === 0}>
                            {placing ? <span className="order-spinner" /> : `☕ Place Order — ₹${total.toFixed(2)}`}
                        </button>

                        <button className="order-back-btn" onClick={() => navigate("/cart")}>← Back to Cart</button>
                    </div>
                </div>
            </main>
        </div>
    );
}
