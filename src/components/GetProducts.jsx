import { useState } from "react";
import "./ApiSection.css";

const BASE_URL = "http://localhost:8080/api";

export default function GetProducts({ onResponse }) {
    const [loading, setLoading] = useState(false);

    const handleFetch = async () => {
        setLoading(true);
        const url = `${BASE_URL}/products`;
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
            <div className="card-header products-header">
                <span className="method-badge get">GET</span>
                <h2>Get All Products</h2>
                <code className="endpoint">/api/products</code>
            </div>
            <div className="card-body">
                <p className="helper-text">Fetches all available coffee products from the backend.</p>
                <button className="btn btn-tertiary" onClick={handleFetch} disabled={loading}>
                    {loading ? <span className="spinner" /> : "☕ Fetch Products"}
                </button>
            </div>
        </div>
    );
}
