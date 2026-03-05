import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import Header from "../components/Header";
import "./Products.css";

export default function Products() {
    const navigate = useNavigate();
    // NOTE: read user inside handlers to avoid stale-closure bugs
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cartCount, setCartCount] = useState(0);
    const [addedId, setAddedId] = useState(null);
    const [toast, setToast] = useState("");

    useEffect(() => {
        fetchProducts();
        // If the user just placed an order, cart was cleared — start at 0
        if (sessionStorage.getItem("cart_cleared") === "1") {
            sessionStorage.removeItem("cart_cleared");
            setCartCount(0);
        } else {
            refreshCartCount();
        }
    }, []);

    async function fetchProducts() {
        setLoading(true);
        const res = await api.getProducts();
        if (res.ok) {
            const list = Array.isArray(res.data) ? res.data : res.data?.content ?? [];
            setProducts(list);
        } else {
            setError("Could not load products. Make sure the backend is running.");
        }
        setLoading(false);
    }

    async function refreshCartCount() {
        const user = api.getUser(); // read fresh to avoid stale closure
        const uid = user?.id ?? user?.email;
        if (!uid) return;
        const res = await api.getCart(uid);
        if (res.ok) {
            const its = Array.isArray(res.data)
                ? res.data
                : res.data?.items ?? res.data?.cartItems ?? res.data?.content ?? [];
            setCartCount(its.length);
        }
    }

    async function handleAddToCart(product) {
        const user = api.getUser(); // read fresh each time
        const uid = user?.id ?? user?.email;
        if (!uid) {
            showToast("⚠️ Please sign in to use the cart.");
            return;
        }
        const productId = product.id ?? product.productId;
        if (!productId) { showToast("Product ID missing ✗"); return; }

        console.log(`[Cart] addToCart → userId=${uid}, productId=${productId}`);
        setAddedId(productId);
        const res = await api.addToCart(uid, product, 1);
        if (res.ok) {
            setCartCount((c) => c + 1);
            showToast(`${product.name ?? product.productName ?? "Item"} added to cart ✓`);
        } else {
            console.error("[addToCart] failed →", { status: res.status, data: res.data, networkError: res.networkError });
            const errMsg = res.data?.message ?? res.data;
            const detail = typeof errMsg === "string" ? errMsg : "";
            showToast(`Failed to add to cart ✗ ${detail}`.trim());
        }
        setTimeout(() => setAddedId(null), 800);
    }

    function showToast(msg) {
        setToast(msg);
        setTimeout(() => setToast(""), 2500);
    }

    const formatPrice = (p) => {
        if (p == null) return "";
        const num = parseFloat(p);
        return isNaN(num) ? p : `₹${num.toFixed(2)}`;
    };

    return (
        <div className="page-wrap">
            <Header cartCount={cartCount} />

            {toast && <div className="toast">{toast}</div>}

            <main className="products-main">
                <div className="products-heading">
                    <h2>Our <span>Menu</span></h2>
                    <p>Freshly brewed, handcrafted just for you</p>
                </div>

                {loading && (
                    <div className="products-loading">
                        <span className="brew-spinner" />
                        <p>Brewing the menu…</p>
                    </div>
                )}

                {error && !loading && (
                    <div className="products-error">
                        <p>⚠️ {error}</p>
                        <button onClick={fetchProducts}>Retry</button>
                    </div>
                )}

                {!loading && !error && products.length === 0 && (
                    <p className="products-empty">No products found on the server.</p>
                )}

                <div className="products-grid">
                    {products.map((p) => {
                        const pid = p.id ?? p.productId;
                        return (
                            <div className="product-card" key={pid}>
                                <div className="product-img">
                                    {p.imageUrl
                                        ? <img src={p.imageUrl} alt={p.name ?? p.productName} />
                                        : <span className="product-img-placeholder">☕</span>
                                    }
                                </div>
                                <div className="product-info">
                                    <h3 className="product-name">{p.name ?? p.productName}</h3>
                                    {p.description && <p className="product-desc">{p.description}</p>}
                                    <div className="product-footer">
                                        <span className="product-price">{formatPrice(p.basePrice ?? p.price)}</span>
                                        <button
                                            className={`add-btn ${addedId === pid ? "added" : ""}`}
                                            onClick={() => handleAddToCart(p)}
                                            disabled={addedId === pid}
                                        >
                                            {addedId === pid ? "✓ Added" : "+ Add"}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </main>
        </div>
    );
}
