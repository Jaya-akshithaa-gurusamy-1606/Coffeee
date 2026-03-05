import { useState } from "react";
import "./ApiSection.css";

const BASE_URL = "http://localhost:8080/api";

export default function AddToCart({ onResponse }) {
    const [userId, setUserId] = useState("");
    const [productId, setProductId] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!userId || !productId) return;
        setLoading(true);
        const url = `${BASE_URL}/cart/add?userId=${userId}&productId=${productId}&quantity=${quantity}`;
        try {
            const response = await fetch(url, { method: "POST" });
            const text = await response.text();
            let parsed;
            try { parsed = JSON.parse(text); } catch { parsed = text; }
            onResponse({ status: response.status, ok: response.ok, data: parsed });
        } catch (error) {
            onResponse({ status: "ERROR", ok: false, data: error.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="api-card">
            <div className="card-header add-cart-header">
                <span className="method-badge post">POST</span>
                <h2>Add To Cart</h2>
                <code className="endpoint">/api/cart/add</code>
            </div>
            <form className="card-body" onSubmit={handleSubmit}>
                <div className="field-group">
                    <label>User ID</label>
                    <input
                        type="number"
                        placeholder="e.g. 1"
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        required
                    />
                </div>
                <div className="field-group">
                    <label>Product ID</label>
                    <input
                        type="number"
                        placeholder="e.g. 3"
                        value={productId}
                        onChange={(e) => setProductId(e.target.value)}
                        required
                    />
                </div>
                <div className="field-group">
                    <label>Quantity</label>
                    <input
                        type="number"
                        placeholder="e.g. 2"
                        min="1"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                    />
                </div>
                <button className="btn btn-primary" type="submit" disabled={loading}>
                    {loading ? <span className="spinner" /> : "🛒 Add To Cart"}
                </button>
            </form>
        </div>
    );
}
