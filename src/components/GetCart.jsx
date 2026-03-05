import { useState } from "react";
import "./ApiSection.css";

const BASE_URL = "http://localhost:8080/api";

export default function GetCart({ onResponse }) {
    const [userId, setUserId] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!userId) return;
        setLoading(true);
        const url = `${BASE_URL}/cart/${userId}`;
        try {
            const response = await fetch(url);
            const data = await response.json();
            onResponse({ status: response.status, ok: response.ok, data });
        } catch (error) {
            onResponse({ status: "ERROR", ok: false, data: error.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="api-card">
            <div className="card-header get-cart-header">
                <span className="method-badge get">GET</span>
                <h2>Get Cart</h2>
                <code className="endpoint">/api/cart/:userId</code>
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
                <button className="btn btn-secondary" type="submit" disabled={loading}>
                    {loading ? <span className="spinner" /> : "📦 Get Cart"}
                </button>
            </form>
        </div>
    );
}
